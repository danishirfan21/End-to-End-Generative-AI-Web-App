# 🧠 AI Research Assistant

> A complete, production-ready **End-to-End Generative AI Web Application** demonstrating RAG (Retrieval Augmented Generation) from data ingestion to deployment.

[![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://www.python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green.svg)](https://fastapi.tiangolo.com/)

## 🎯 Overview

An AI-powered research assistant that enables users to:
- 📄 **Upload documents** (PDF, TXT, DOCX)
- 🔍 **Query using RAG** - Ask questions and get AI-powered answers with source citations
- ✨ **Generate summaries** - One-click document summarization
- 🎨 **Beautiful UI** - Modern, responsive interface

Perfect for demonstrating **full-stack AI/ML engineering skills** in your portfolio!

## ✨ Key Features

### Document Management
- ✅ Upload PDF, TXT, and DOCX files (drag-and-drop)
- ✅ Automatic text extraction and intelligent chunking
- ✅ Document library with delete functionality
- ✅ Real-time upload progress tracking

### RAG Pipeline
- ✅ Vector embeddings using OpenAI text-embedding-3-small
- ✅ PostgreSQL with pgvector for similarity search
- ✅ Context-aware answers using GPT-4 Turbo
- ✅ Source citations with relevance scores
- ✅ Query history tracking

### AI Summarization
- ✅ GPT-4 powered document summaries
- ✅ Adjustable summary length (100-2000 tokens)
- ✅ Copy to clipboard functionality

### Production Ready
- ✅ TypeScript for type safety
- ✅ Comprehensive error handling
- ✅ Structured logging
- ✅ Docker support
- ✅ API documentation (Swagger/OpenAPI)
- ✅ Responsive design

## Tech Stack

### Backend
- **FastAPI**: High-performance Python web framework
- **PostgreSQL + pgvector**: Vector database for embeddings
- **OpenAI API**: text-embedding-3-small for embeddings, gpt-4-turbo for generation
- **Python Libraries**: PyPDF2, python-docx, langchain

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Modern styling

### Deployment
- **AWS**: EC2/ECS for hosting
- **Docker**: Containerized deployment

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   └── (Next.js app)
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Python 3.10+ and Node.js 18+
- Docker (for PostgreSQL)
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Step 1: Start Database
```bash
docker-compose up -d
```

### Step 2: Start Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows | source venv/bin/activate (Mac/Linux)
pip install -r requirements.txt
cp .env.example .env
# Add your OPENAI_API_KEY to .env
uvicorn app.main:app --reload
```
Backend runs at: **http://localhost:8000** | Docs: **http://localhost:8000/docs**

### Step 3: Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: **http://localhost:3000**

### Step 4: Use the App! 🎉
1. Open http://localhost:3000
2. Upload a document (PDF/TXT/DOCX)
3. Ask questions about your documents
4. Generate summaries

**For detailed setup**, see [QUICKSTART.md](QUICKSTART.md)

## API Endpoints

- `POST /api/documents/upload` - Upload documents
- `POST /api/query` - Query documents using RAG
- `POST /api/summarize` - Summarize documents
- `GET /api/documents` - List all documents
- `DELETE /api/documents/{id}` - Delete a document

## 📸 Screenshots & Demo

### Main Interface
- **Left Panel**: Document upload and library
- **Right Panel**: Query interface or summarization
- **Header**: API status indicator
- **Footer**: Tech stack information

### Key Workflows

**1. Document Upload Flow**
```
Upload File → Extract Text → Chunk → Generate Embeddings → Store in DB ✅
```

**2. Query Flow**
```
User Question → Embed Query → Vector Search → Retrieve Context → GPT-4 Answer ✅
```

**3. Summary Flow**
```
Select Document → Fetch Chunks → Send to GPT-4 → Generate Summary ✅
```

## 📚 Documentation

This project includes comprehensive documentation:

- **[QUICKSTART.md](QUICKSTART.md)** - Get running in 5 minutes
- **[BACKEND_SETUP.md](backend/BACKEND_SETUP.md)** - Detailed backend guide
- **[FRONTEND_SETUP.md](FRONTEND_SETUP.md)** - Detailed frontend guide
- **[IMPLEMENTATION_NOTES.md](IMPLEMENTATION_NOTES.md)** - Technical deep dive
- **[PROJECT_COMPLETE.md](PROJECT_COMPLETE.md)** - Project summary

## 🎯 What This Demonstrates

This project showcases:

1. **Full-Stack AI Engineering**: Backend + Frontend + Database
2. **RAG Implementation**: From scratch with real-world use case
3. **LLM Integration**: OpenAI embeddings and GPT-4
4. **Vector Databases**: PostgreSQL with pgvector
5. **Modern Web Development**: Next.js 14, TypeScript, Tailwind
6. **Production Practices**: Error handling, logging, types, Docker
7. **API Design**: RESTful API with OpenAPI docs

Perfect for **portfolio projects** and **job applications**!

## 🏗️ Architecture Overview

```
┌─────────────────┐
│   Next.js UI    │ ← User interacts here
└────────┬────────┘
         │ REST API
         ▼
┌─────────────────┐
│  FastAPI Server │ ← Business logic & RAG
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌────────┐
│OpenAI  │ │ Postgres│ ← Vector storage
│  API   │ │pgvector │
└────────┘ └────────┘
```

## 🔧 Technology Decisions

### Why FastAPI?
- Fast, modern Python web framework
- Automatic OpenAPI documentation
- Type hints with Pydantic
- Async support

### Why Next.js 14?
- Server and client components
- Built-in optimization
- Great developer experience
- Production-ready

### Why pgvector?
- Native PostgreSQL extension
- Efficient similarity search
- Familiar SQL interface
- Production-proven

### Why OpenAI?
- State-of-the-art embeddings
- GPT-4 for high-quality responses
- Well-documented API
- Reliable service

## 🚀 Deployment

### AWS Deployment (Recommended)

**Backend**: ECS/EC2 with Docker
**Frontend**: S3 + CloudFront or ECS
**Database**: RDS PostgreSQL with pgvector
**Storage**: S3 for documents (optional)

See [PROJECT_COMPLETE.md](PROJECT_COMPLETE.md) for detailed deployment guide.

### Other Options
- **Vercel** (Frontend) + **Railway/Render** (Backend)
- **DigitalOcean App Platform**
- **Google Cloud Run**

## 🤝 Contributing

Contributions are welcome! Areas for improvement:

- [ ] Authentication system
- [ ] Rate limiting
- [ ] Advanced search filters
- [ ] Multi-user support
- [ ] Batch upload
- [ ] Additional file formats
- [ ] Fine-tuned models
- [ ] Performance optimizations

## 📊 Project Stats

- **Files Created**: 50+
- **Lines of Code**: 4,500+
- **Technologies**: 15+
- **Development Time**: Equivalent to 2-3 weeks

## 🐛 Troubleshooting

**Backend won't start?**
- Check Python version (3.10+)
- Ensure virtual environment is activated
- Verify `.env` file exists with OPENAI_API_KEY

**Frontend errors?**
- Run `npm install` again
- Check Node version (18+)
- Clear `.next` folder: `rm -rf .next`

**Database issues?**
- Ensure Docker is running
- Check Docker logs: `docker-compose logs`
- Restart: `docker-compose restart`

**OpenAI errors?**
- Verify API key is valid
- Check account has credits
- Ensure model access (gpt-4-turbo)

For more help, see the detailed setup guides!

## 📝 Environment Variables

### Backend (.env)
```env
OPENAI_API_KEY=your_key_here
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ai_research
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## ⭐ Star This Project

If you find this useful, please give it a star! It helps others discover this project.

## 📄 License

MIT - Feel free to use this project for learning, portfolio, or commercial purposes.

---

**Built with ❤️ using FastAPI, Next.js, OpenAI, and PostgreSQL**

*Perfect for demonstrating AI/ML engineering skills!*
