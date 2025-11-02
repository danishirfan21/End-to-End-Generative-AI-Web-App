# AI Research Assistant - Frontend

Modern Next.js 14 frontend for the AI Research Assistant application.

## Features

- **Document Upload**: Drag-and-drop interface with progress tracking
- **Document Library**: View, manage, and delete uploaded documents
- **RAG Query Interface**: Chat-like interface to query documents with AI
- **Document Summarization**: Generate AI-powered summaries
- **Real-time Status**: Backend connection monitoring
- **Responsive Design**: Works on desktop, tablet, and mobile

## Tech Stack

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API communication
- **React Dropzone**: File upload with drag-and-drop
- **React Markdown**: Render markdown responses
- **Lucide React**: Beautiful icon library

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running (see `../backend/README.md`)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.local.example .env.local
```

3. Edit `.env.local` and configure:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

Build for production:
```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with Header/Footer
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ChatInterface.tsx  # Query interface
│   ├── DocumentList.tsx   # Document library
│   ├── DocumentUpload.tsx # Upload component
│   ├── DocumentSummarizer.tsx
│   ├── Header.tsx
│   ├── Footer.tsx
│   └── StatusIndicator.tsx
├── lib/                   # Utility libraries
│   ├── api.ts            # API client
│   └── utils.ts          # Helper functions
├── types/                 # TypeScript types
│   └── index.ts
├── public/               # Static assets
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## Key Components

### DocumentUpload
- Drag-and-drop file upload
- Support for PDF, TXT, DOCX
- Progress tracking
- Error handling

### DocumentList
- Display all uploaded documents
- Delete functionality
- Real-time updates
- Document metadata display

### ChatInterface
- Chat-like query interface
- Markdown rendering for responses
- Source document citations
- Token usage tracking

### DocumentSummarizer
- Document selection
- Adjustable summary length
- Copy to clipboard
- Token usage display

## API Integration

The frontend communicates with the FastAPI backend through the API client (`lib/api.ts`).

Available methods:
- `api.uploadDocument(file)` - Upload a document
- `api.listDocuments()` - Get all documents
- `api.deleteDocument(id)` - Delete a document
- `api.query(request)` - Query documents with RAG
- `api.summarize(request)` - Generate summary
- `api.healthCheck()` - Check API status

## Styling

The app uses Tailwind CSS with custom utility classes:

- `.btn-primary` - Primary button style
- `.btn-secondary` - Secondary button style
- `.btn-outline` - Outlined button style
- `.card` - Card container style
- `.input` - Input field style

Custom colors are defined in `tailwind.config.ts` under the `primary` theme.

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API URL (default: http://localhost:8000)

## Development Tips

1. **Hot Reload**: Changes are automatically reflected
2. **TypeScript**: Use types from `types/index.ts`
3. **API Errors**: Check browser console for detailed errors
4. **Styling**: Use Tailwind utility classes

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

Build Docker image:
```bash
docker build -t ai-research-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=https://your-api.com ai-research-frontend
```

### Static Export

For static hosting:
```bash
npm run build
# Deploy the 'out' directory
```

## Troubleshooting

### "API Offline" status
- Ensure backend is running on the correct port
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify CORS settings in backend

### Upload fails
- Check file size (max 10MB)
- Verify file type (PDF, TXT, DOCX)
- Check browser console for errors

### Queries not working
- Ensure documents are uploaded first
- Check network tab for API errors
- Verify OpenAI API key in backend

## Contributing

1. Follow TypeScript best practices
2. Use functional components with hooks
3. Add proper type definitions
4. Test on multiple browsers
5. Keep components modular and reusable

## License

MIT
