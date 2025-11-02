"""API routes for document management"""
import os
import shutil
from typing import List
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Document, DocumentChunk
from app.schemas import DocumentResponse, DocumentListResponse, UploadResponse
from app.services.document_processor import document_processor
from app.services.embeddings import embedding_service
from app.config import settings
from app.utils.logger import app_logger as logger

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload a document (PDF, TXT, or DOCX)

    The document will be processed, chunked, and embedded for RAG queries.
    """
    try:
        # Validate file type
        file_extension = os.path.splitext(file.filename)[1].lower()
        allowed_extensions = {".pdf": "pdf", ".txt": "txt", ".docx": "docx"}

        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file type. Allowed types: {', '.join(allowed_extensions.keys())}"
            )

        file_type = allowed_extensions[file_extension]

        # Create upload directory if it doesn't exist
        upload_dir = settings.upload_dir
        os.makedirs(upload_dir, exist_ok=True)

        # Save file
        file_path = os.path.join(upload_dir, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        file_size = os.path.getsize(file_path)

        # Check file size
        if file_size > settings.max_upload_size:
            os.remove(file_path)
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File too large. Maximum size: {settings.max_upload_size / (1024*1024):.1f}MB"
            )

        logger.info(f"File uploaded: {file.filename} ({file_size} bytes)")

        # Process document
        try:
            full_text, chunks = document_processor.process_document(file_path, file_type)
        except Exception as e:
            os.remove(file_path)
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Error processing document: {str(e)}"
            )

        # Create document record
        document = Document(
            filename=file.filename,
            file_type=file_type,
            file_size=file_size,
            file_path=file_path,
            total_chunks=len(chunks)
        )
        db.add(document)
        db.commit()
        db.refresh(document)

        logger.info(f"Document record created: ID={document.id}")

        # Generate embeddings and store chunks
        try:
            embeddings = embedding_service.get_embeddings_batch(chunks)

            for idx, (chunk_text, embedding) in enumerate(zip(chunks, embeddings)):
                chunk = DocumentChunk(
                    document_id=document.id,
                    chunk_index=idx,
                    content=chunk_text,
                    embedding=embedding,
                    token_count=len(chunk_text) // 4  # Rough estimation
                )
                db.add(chunk)

            db.commit()
            logger.info(f"Created {len(chunks)} chunks with embeddings for document {document.id}")

        except Exception as e:
            # Rollback document if embedding fails
            db.delete(document)
            db.commit()
            os.remove(file_path)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error generating embeddings: {str(e)}"
            )

        return UploadResponse(
            message="Document uploaded and processed successfully",
            document=DocumentResponse.model_validate(document)
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error uploading document: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred"
        )


@router.get("", response_model=DocumentListResponse)
async def list_documents(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    List all uploaded documents
    """
    try:
        documents = db.query(Document).offset(skip).limit(limit).all()
        total = db.query(Document).count()

        return DocumentListResponse(
            documents=[DocumentResponse.model_validate(doc) for doc in documents],
            total=total
        )
    except Exception as e:
        logger.error(f"Error listing documents: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving documents"
        )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific document by ID
    """
    document = db.query(Document).filter(Document.id == document_id).first()

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document with ID {document_id} not found"
        )

    return DocumentResponse.model_validate(document)


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete a document and all its chunks
    """
    document = db.query(Document).filter(Document.id == document_id).first()

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document with ID {document_id} not found"
        )

    try:
        # Delete file from disk
        if os.path.exists(document.file_path):
            os.remove(document.file_path)

        # Delete chunks
        db.query(DocumentChunk).filter(DocumentChunk.document_id == document_id).delete()

        # Delete document
        db.delete(document)
        db.commit()

        logger.info(f"Deleted document {document_id}")

    except Exception as e:
        logger.error(f"Error deleting document: {str(e)}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error deleting document"
        )
