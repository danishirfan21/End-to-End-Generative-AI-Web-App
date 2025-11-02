"""Document processing service for PDF, TXT, and DOCX files"""
import os
from typing import List, Tuple
from pathlib import Path
import PyPDF2
from docx import Document as DocxDocument
from app.utils.logger import app_logger as logger
from app.config import settings


class DocumentProcessor:
    """Handles document reading and text extraction"""

    def __init__(self):
        self.chunk_size = settings.chunk_size
        self.chunk_overlap = settings.chunk_overlap

    def extract_text(self, file_path: str, file_type: str) -> str:
        """
        Extract text from different file types

        Args:
            file_path: Path to the file
            file_type: Type of file (pdf, txt, docx)

        Returns:
            Extracted text content
        """
        try:
            if file_type == "pdf":
                return self._extract_from_pdf(file_path)
            elif file_type == "txt":
                return self._extract_from_txt(file_path)
            elif file_type == "docx":
                return self._extract_from_docx(file_path)
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
        except Exception as e:
            logger.error(f"Error extracting text from {file_path}: {str(e)}")
            raise

    def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        text = ""
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page_num, page in enumerate(pdf_reader.pages):
                    try:
                        page_text = page.extract_text()
                        if page_text:
                            text += page_text + "\n"
                    except Exception as e:
                        logger.warning(f"Error extracting page {page_num} from PDF: {str(e)}")
                        continue
        except Exception as e:
            logger.error(f"Error reading PDF file: {str(e)}")
            raise

        return text.strip()

    def _extract_from_txt(self, file_path: str) -> str:
        """Extract text from TXT file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                return file.read()
        except UnicodeDecodeError:
            # Try different encodings
            encodings = ['latin-1', 'cp1252', 'iso-8859-1']
            for encoding in encodings:
                try:
                    with open(file_path, 'r', encoding=encoding) as file:
                        logger.info(f"Successfully read TXT file with {encoding} encoding")
                        return file.read()
                except UnicodeDecodeError:
                    continue
            raise ValueError("Could not decode text file with any supported encoding")

    def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        try:
            doc = DocxDocument(file_path)
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text.strip()
        except Exception as e:
            logger.error(f"Error reading DOCX file: {str(e)}")
            raise

    def chunk_text(self, text: str) -> List[str]:
        """
        Split text into overlapping chunks

        Args:
            text: Input text to chunk

        Returns:
            List of text chunks
        """
        if not text:
            return []

        # Simple character-based chunking
        chunks = []
        start = 0
        text_length = len(text)

        while start < text_length:
            # Get chunk
            end = start + self.chunk_size
            chunk = text[start:end]

            # Try to break at sentence boundary
            if end < text_length:
                # Look for sentence ending
                last_period = chunk.rfind('.')
                last_newline = chunk.rfind('\n')
                last_break = max(last_period, last_newline)

                if last_break > self.chunk_size // 2:  # Only break if we're past halfway
                    chunk = chunk[:last_break + 1]
                    end = start + last_break + 1

            chunks.append(chunk.strip())

            # Move start position with overlap
            start = end - self.chunk_overlap
            if start <= 0:
                start = end

        return [chunk for chunk in chunks if chunk]  # Remove empty chunks

    def process_document(self, file_path: str, file_type: str) -> Tuple[str, List[str]]:
        """
        Process document: extract text and create chunks

        Args:
            file_path: Path to the document
            file_type: Type of document

        Returns:
            Tuple of (full_text, chunks)
        """
        logger.info(f"Processing document: {file_path} (type: {file_type})")

        # Extract text
        text = self.extract_text(file_path, file_type)

        if not text:
            raise ValueError("No text could be extracted from the document")

        # Create chunks
        chunks = self.chunk_text(text)

        logger.info(f"Document processed: {len(text)} characters, {len(chunks)} chunks")

        return text, chunks


# Singleton instance
document_processor = DocumentProcessor()
