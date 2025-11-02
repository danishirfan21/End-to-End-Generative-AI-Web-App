# Quick Start Guide

Get your AI Research Assistant up and running in 5 minutes!

## Prerequisites

- Python 3.10+
- Docker (for PostgreSQL with pgvector)
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Step 1: Clone and Navigate

```bash
cd "End-to-End Generative AI Web App"
```

## Step 2: Start Database

```bash
docker-compose up -d
```

This starts PostgreSQL with pgvector on port 5432.

## Step 3: Set Up Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

## Step 4: Verify Setup (Optional but Recommended)

```bash
python check_setup.py
```

This will check:
- Python version
- Environment variables
- Database connection
- pgvector extension

## Step 5: Run the Backend

```bash
uvicorn app.main:app --reload
```

The API will be available at:
- **API**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## Step 6: Test the API

### Option A: Using the Interactive Docs

1. Open http://localhost:8000/docs
2. Try the endpoints using the "Try it out" buttons

### Option B: Using cURL

**Upload a document:**
```bash
curl -X POST "http://localhost:8000/api/v1/documents/upload" \
  -F "file=@your_document.pdf"
```

**Query the documents:**
```bash
curl -X POST "http://localhost:8000/api/v1/query" \
  -H "Content-Type: application/json" \
  -d '{"query": "What is this document about?", "top_k": 5}'
```

**Summarize a document:**
```bash
curl -X POST "http://localhost:8000/api/v1/summarize" \
  -H "Content-Type: application/json" \
  -d '{"document_id": 1, "max_length": 500}'
```

## Common Issues

### "Connection refused" error
- Make sure PostgreSQL is running: `docker-compose ps`
- If not running: `docker-compose up -d`

### "OpenAI API error"
- Check your API key in `.env`
- Verify you have credits at platform.openai.com
- Ensure you have access to gpt-4-turbo

### "pgvector extension not found"
- The extension should be automatically created
- If not, manually run: `docker exec -it ai_research_db psql -U postgres -d ai_research -c "CREATE EXTENSION vector;"`

## Next Steps

1. **Explore the API**: Use the interactive docs at http://localhost:8000/docs
2. **Read the docs**: Check `BACKEND_SETUP.md` for detailed information
3. **Build the frontend**: Follow the frontend setup guide (coming soon)
4. **Deploy to AWS**: See deployment documentation

## Project Structure

```
.
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── api/      # API routes
│   │   ├── services/ # Business logic
│   │   ├── models.py # Database models
│   │   └── main.py   # FastAPI app
│   └── requirements.txt
├── frontend/         # Next.js frontend (to be implemented)
├── docker-compose.yml
└── README.md
```

## Features Implemented

- Document upload (PDF, TXT, DOCX)
- Intelligent text chunking
- Vector embeddings with OpenAI
- RAG-based querying
- Document summarization
- PostgreSQL with pgvector for similarity search
- Comprehensive API documentation
- Error handling and logging

## What's Next?

The backend is complete and production-ready! Next steps:
1. Build the Next.js frontend
2. Add authentication
3. Deploy to AWS
4. Add monitoring and analytics

Need help? Check the detailed guides:
- `backend/BACKEND_SETUP.md` - Backend details
- `IMPLEMENTATION_NOTES.md` - Technical deep dive
- `README.md` - Project overview

Happy building!
