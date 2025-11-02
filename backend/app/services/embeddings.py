"""Embeddings service using OpenAI API"""
from typing import List
import openai
from openai import OpenAI
from app.config import settings
from app.utils.logger import app_logger as logger


class EmbeddingService:
    """Handles text embeddings using OpenAI API"""

    def __init__(self):
        self.client = OpenAI(api_key=settings.openai_api_key)
        self.model = settings.openai_embedding_model
        self.dimensions = settings.vector_dimensions

    def get_embedding(self, text: str) -> List[float]:
        """
        Get embedding for a single text

        Args:
            text: Input text

        Returns:
            Embedding vector
        """
        try:
            # Replace newlines to avoid issues
            text = text.replace("\n", " ").strip()

            if not text:
                raise ValueError("Empty text provided for embedding")

            response = self.client.embeddings.create(
                model=self.model,
                input=text,
                encoding_format="float"
            )

            embedding = response.data[0].embedding

            logger.debug(f"Generated embedding for text (length: {len(text)} chars)")

            return embedding

        except Exception as e:
            logger.error(f"Error generating embedding: {str(e)}")
            raise

    def get_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """
        Get embeddings for multiple texts in batch

        Args:
            texts: List of input texts

        Returns:
            List of embedding vectors
        """
        try:
            if not texts:
                return []

            # Clean texts
            cleaned_texts = [text.replace("\n", " ").strip() for text in texts]

            # Filter out empty texts
            cleaned_texts = [text for text in cleaned_texts if text]

            if not cleaned_texts:
                raise ValueError("No valid texts provided for embedding")

            # OpenAI API supports batch embeddings
            response = self.client.embeddings.create(
                model=self.model,
                input=cleaned_texts,
                encoding_format="float"
            )

            embeddings = [item.embedding for item in response.data]

            logger.info(f"Generated {len(embeddings)} embeddings in batch")

            return embeddings

        except Exception as e:
            logger.error(f"Error generating batch embeddings: {str(e)}")
            raise


# Singleton instance
embedding_service = EmbeddingService()
