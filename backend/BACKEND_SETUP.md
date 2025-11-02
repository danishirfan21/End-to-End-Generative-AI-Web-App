# Backend Setup Guide

This guide will help you set up and run the AI Research Assistant backend.

## Prerequisites

- Python 3.10 or higher
- PostgreSQL 15+ with pgvector extension
- OpenAI API key

## Setup Steps

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Set Up Database

#### Option A: Using Docker (Recommended)

From the project root directory:

```bash
docker-compose up -d
```

This will start PostgreSQL with pgvector extension on port 5432.

#### Option B: Manual PostgreSQL Setup

1. Install PostgreSQL 15+
2. Install pgvector extension
3. Create database:

```sql
CREATE DATABASE ai_research;
CREATE EXTENSION vector;
```

### 4. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your configuration:

```env
# Required
OPENAI_API_KEY=your_openai_api_key_here

# Optional (defaults provided)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ai_research
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_LLM_MODEL=gpt-4-turbo
```

### 5. Run the Application

#### Development Mode (with auto-reload)

```bash
uvicorn app.main:app --reload
```

#### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The API will be available at:
- Main API: http://localhost:8000
- Interactive docs: http://localhost:8000/docs
- Alternative docs: http://localhost:8000/redoc

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   └── routes/
│   │       ├── documents.py    # Document upload/management
│   │       └── query.py         # RAG queries and summarization
│   ├── services/
│   │   ├── document_processor.py  # Document text extraction
│   │   ├── embeddings.py          # OpenAI embeddings
│   │   └── rag.py                 # RAG pipeline
│   ├── utils/
│   │   └── logger.py              # Logging configuration
│   ├── config.py                  # Application settings
│   ├── database.py                # Database connection
│   ├── models.py                  # SQLAlchemy models
│   ├── schemas.py                 # Pydantic schemas
│   └── main.py                    # FastAPI application
├── requirements.txt
├── Dockerfile
└── .env.example
```

## API Endpoints

### Document Management

- `POST /api/v1/documents/upload` - Upload a document
- `GET /api/v1/documents` - List all documents
- `GET /api/v1/documents/{id}` - Get document details
- `DELETE /api/v1/documents/{id}` - Delete a document

### Queries

- `POST /api/v1/query` - Query documents using RAG
- `POST /api/v1/summarize` - Summarize a document

### Health Check

- `GET /health` - API health status

## Testing the API

### 1. Upload a Document

```bash
curl -X POST "http://localhost:8000/api/v1/documents/upload" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@your_document.pdf"
```

### 2. Query Documents

```bash
curl -X POST "http://localhost:8000/api/v1/query" \
  -H "accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"query": "What is this document about?", "top_k": 5}'
```

### 3. Summarize a Document

```bash
curl -X POST "http://localhost:8000/api/v1/summarize" \
  -H "accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"document_id": 1, "max_length": 500}'
```

## Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify pgvector extension is installed

### OpenAI API Errors

- Verify your API key is correct
- Check you have sufficient credits
- Ensure you have access to gpt-4-turbo and text-embedding-3-small models

### File Upload Issues

- Check MAX_UPLOAD_SIZE setting
- Ensure uploads/ directory is writable
- Verify file type is supported (PDF, TXT, DOCX)

## Logs

Logs are stored in the `logs/` directory:
- `app.log` - All application logs
- `error.log` - Error logs only

## Docker Deployment

Build and run with Docker:

```bash
docker build -t ai-research-backend .
docker run -p 8000:8000 --env-file .env ai-research-backend
```

## Next Steps

- Set up the Next.js frontend
- Configure AWS deployment
- Add authentication
- Implement rate limiting
