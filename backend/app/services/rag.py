"""RAG (Retrieval Augmented Generation) service"""
from typing import List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import text
from openai import OpenAI
from app.models import Document, DocumentChunk, QueryHistory
from app.services.embeddings import embedding_service
from app.config import settings
from app.utils.logger import app_logger as logger


class RAGService:
    """Handles RAG pipeline: retrieval and generation"""

    def __init__(self):
        self.client = OpenAI(api_key=settings.openai_api_key)
        self.llm_model = settings.openai_llm_model
        self.max_tokens = settings.openai_max_tokens
        self.temperature = settings.openai_temperature

    def retrieve_similar_chunks(
        self,
        query_embedding: List[float],
        top_k: int,
        db: Session
    ) -> List[Tuple[DocumentChunk, float, str]]:
        """
        Retrieve most similar document chunks using vector similarity

        Args:
            query_embedding: Query embedding vector
            top_k: Number of results to return
            db: Database session

        Returns:
            List of tuples (chunk, similarity_score, filename)
        """
        try:
            # Convert embedding to string format for SQL
            embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"

            # Use pgvector's cosine similarity operator <=>
            # Lower distance = higher similarity
            query = text("""
                SELECT
                    dc.id,
                    dc.document_id,
                    dc.chunk_index,
                    dc.content,
                    dc.token_count,
                    d.filename,
                    1 - (dc.embedding <=> :embedding::vector) as similarity
                FROM document_chunks dc
                JOIN documents d ON dc.document_id = d.id
                ORDER BY dc.embedding <=> :embedding::vector
                LIMIT :limit
            """)

            result = db.execute(
                query,
                {"embedding": embedding_str, "limit": top_k}
            )

            chunks_with_scores = []
            for row in result:
                # Reconstruct chunk object
                chunk = DocumentChunk(
                    id=row.id,
                    document_id=row.document_id,
                    chunk_index=row.chunk_index,
                    content=row.content,
                    token_count=row.token_count
                )
                chunks_with_scores.append((chunk, row.similarity, row.filename))

            logger.info(f"Retrieved {len(chunks_with_scores)} similar chunks")

            return chunks_with_scores

        except Exception as e:
            logger.error(f"Error retrieving similar chunks: {str(e)}")
            raise

    def generate_response(
        self,
        query: str,
        context_chunks: List[Tuple[DocumentChunk, float, str]]
    ) -> Tuple[str, int]:
        """
        Generate response using LLM with retrieved context

        Args:
            query: User query
            context_chunks: Retrieved context chunks with scores and filenames

        Returns:
            Tuple of (response_text, tokens_used)
        """
        try:
            # Build context from chunks
            context_parts = []
            for i, (chunk, score, filename) in enumerate(context_chunks, 1):
                context_parts.append(
                    f"[Source {i} - {filename} (Relevance: {score:.2f})]\n{chunk.content}\n"
                )

            context = "\n---\n".join(context_parts)

            # Build prompt
            system_prompt = """You are an AI research assistant. Your task is to answer questions based on the provided document excerpts.

Guidelines:
1. Base your answers primarily on the provided context
2. If the context doesn't contain enough information, acknowledge this limitation
3. Cite sources by referencing [Source N] when using specific information
4. Be concise and accurate
5. If asked to summarize, focus on key points"""

            user_prompt = f"""Context from documents:

{context}

---

Question: {query}

Please provide a comprehensive answer based on the context above."""

            # Call OpenAI API
            response = self.client.chat.completions.create(
                model=self.llm_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )

            answer = response.choices[0].message.content
            tokens_used = response.usage.total_tokens

            logger.info(f"Generated response using {tokens_used} tokens")

            return answer, tokens_used

        except Exception as e:
            logger.error(f"Error generating response: {str(e)}")
            raise

    def query(
        self,
        query: str,
        top_k: int,
        db: Session
    ) -> Tuple[str, List[Tuple[DocumentChunk, float, str]], int]:
        """
        Complete RAG pipeline: embed query, retrieve context, generate response

        Args:
            query: User query
            top_k: Number of chunks to retrieve
            db: Database session

        Returns:
            Tuple of (answer, context_chunks, tokens_used)
        """
        logger.info(f"Processing query: {query[:100]}...")

        # Step 1: Embed the query
        query_embedding = embedding_service.get_embedding(query)

        # Step 2: Retrieve similar chunks
        context_chunks = self.retrieve_similar_chunks(query_embedding, top_k, db)

        if not context_chunks:
            return "I couldn't find any relevant information in the documents to answer your question.", [], 0

        # Step 3: Generate response
        answer, tokens_used = self.generate_response(query, context_chunks)

        # Step 4: Store query history
        try:
            chunk_ids = [chunk.id for chunk, _, _ in context_chunks]
            scores = [score for _, score, _ in context_chunks]

            query_history = QueryHistory(
                query=query,
                response=answer,
                context_chunks=chunk_ids,
                query_embedding=query_embedding,
                relevance_scores=scores
            )
            db.add(query_history)
            db.commit()
        except Exception as e:
            logger.warning(f"Could not save query history: {str(e)}")

        return answer, context_chunks, tokens_used

    def summarize_document(
        self,
        document_id: int,
        max_length: int,
        db: Session
    ) -> Tuple[str, int]:
        """
        Generate a summary of a document

        Args:
            document_id: ID of the document to summarize
            max_length: Maximum length of summary in tokens
            db: Database session

        Returns:
            Tuple of (summary, tokens_used)
        """
        try:
            # Get document
            document = db.query(Document).filter(Document.id == document_id).first()
            if not document:
                raise ValueError(f"Document with ID {document_id} not found")

            # Get all chunks for the document
            chunks = db.query(DocumentChunk).filter(
                DocumentChunk.document_id == document_id
            ).order_by(DocumentChunk.chunk_index).all()

            if not chunks:
                raise ValueError(f"No chunks found for document {document_id}")

            # Combine chunks
            full_text = "\n\n".join([chunk.content for chunk in chunks])

            # Truncate if too long (rough estimation: 1 token ≈ 4 characters)
            max_chars = max_length * 4 * 3  # 3x for input context
            if len(full_text) > max_chars:
                full_text = full_text[:max_chars] + "..."

            # Generate summary
            system_prompt = "You are an AI assistant specialized in summarizing documents. Provide clear, concise, and comprehensive summaries."

            user_prompt = f"""Please provide a comprehensive summary of the following document.

Document: {document.filename}

Content:
{full_text}

Summary:"""

            response = self.client.chat.completions.create(
                model=self.llm_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=max_length,
                temperature=0.5  # Lower temperature for summaries
            )

            summary = response.choices[0].message.content
            tokens_used = response.usage.total_tokens

            logger.info(f"Generated summary for document {document_id} using {tokens_used} tokens")

            return summary, tokens_used

        except Exception as e:
            logger.error(f"Error summarizing document: {str(e)}")
            raise


# Singleton instance
rag_service = RAGService()
