"""API routes for querying and summarization"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Document
from app.schemas import (
    QueryRequest, QueryResponse, ContextChunk,
    SummarizeRequest, SummarizeResponse
)
from app.services.rag import rag_service
from app.utils.logger import app_logger as logger

router = APIRouter(tags=["query"])


@router.post("/query", response_model=QueryResponse)
async def query_documents(
    request: QueryRequest,
    db: Session = Depends(get_db)
):
    """
    Query documents using RAG (Retrieval Augmented Generation)

    The system will:
    1. Find relevant document chunks based on semantic similarity
    2. Use GPT-4 to generate a comprehensive answer based on the context
    """
    try:
        # Check if there are any documents
        doc_count = db.query(Document).count()
        if doc_count == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No documents available. Please upload documents first."
            )

        # Process query using RAG
        answer, context_chunks, tokens_used = rag_service.query(
            query=request.query,
            top_k=request.top_k or 5,
            db=db
        )

        # Format context chunks for response
        formatted_chunks = [
            ContextChunk(
                chunk_id=chunk.id,
                document_id=chunk.document_id,
                content=chunk.content,
                relevance_score=score,
                filename=filename
            )
            for chunk, score, filename in context_chunks
        ]

        return QueryResponse(
            query=request.query,
            answer=answer,
            context_chunks=formatted_chunks,
            total_tokens_used=tokens_used
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing query: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing query: {str(e)}"
        )


@router.post("/summarize", response_model=SummarizeResponse)
async def summarize_document(
    request: SummarizeRequest,
    db: Session = Depends(get_db)
):
    """
    Generate a summary of a specific document using GPT-4
    """
    try:
        # Check if document exists
        document = db.query(Document).filter(Document.id == request.document_id).first()
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Document with ID {request.document_id} not found"
            )

        # Generate summary
        summary, tokens_used = rag_service.summarize_document(
            document_id=request.document_id,
            max_length=request.max_length or 500,
            db=db
        )

        return SummarizeResponse(
            document_id=request.document_id,
            filename=document.filename,
            summary=summary,
            total_tokens_used=tokens_used
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error summarizing document: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error summarizing document: {str(e)}"
        )
