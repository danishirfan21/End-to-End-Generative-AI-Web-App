"""Pydantic schemas for request/response validation"""
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field


# Document Schemas
class DocumentBase(BaseModel):
    """Base schema for documents"""
    filename: str
    file_type: str


class DocumentCreate(DocumentBase):
    """Schema for creating a document"""
    file_size: int
    file_path: str


class DocumentResponse(DocumentBase):
    """Schema for document response"""
    id: int
    file_size: int
    upload_date: datetime
    total_chunks: int

    class Config:
        from_attributes = True


class DocumentListResponse(BaseModel):
    """Schema for listing documents"""
    documents: List[DocumentResponse]
    total: int


# Query Schemas
class QueryRequest(BaseModel):
    """Schema for query request"""
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: Optional[int] = Field(default=5, ge=1, le=20)


class ContextChunk(BaseModel):
    """Schema for context chunks in query response"""
    chunk_id: int
    document_id: int
    content: str
    relevance_score: float
    filename: str


class QueryResponse(BaseModel):
    """Schema for query response"""
    query: str
    answer: str
    context_chunks: List[ContextChunk]
    total_tokens_used: Optional[int] = None


# Summarization Schemas
class SummarizeRequest(BaseModel):
    """Schema for summarization request"""
    document_id: int
    max_length: Optional[int] = Field(default=500, ge=100, le=2000)


class SummarizeResponse(BaseModel):
    """Schema for summarization response"""
    document_id: int
    filename: str
    summary: str
    total_tokens_used: Optional[int] = None


# Upload Schema
class UploadResponse(BaseModel):
    """Schema for file upload response"""
    message: str
    document: DocumentResponse


# Error Schema
class ErrorResponse(BaseModel):
    """Schema for error responses"""
    error: str
    detail: Optional[str] = None
