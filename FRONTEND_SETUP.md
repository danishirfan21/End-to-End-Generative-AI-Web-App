# Frontend Setup Guide

Complete guide to set up and run the AI Research Assistant frontend.

## Prerequisites

- Node.js 18+ and npm
- Backend API running (see backend setup guide)

## Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

This will install:
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Axios (API client)
- React Dropzone (file upload)
- React Markdown (response rendering)
- Lucide React (icons)
- date-fns (date formatting)

### 2. Configure Environment

Create the environment file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at **http://localhost:3000**

## Features Overview

### 1. Document Upload
- Drag-and-drop interface
- Supported formats: PDF, TXT, DOCX
- Max file size: 10MB
- Real-time upload progress
- Automatic processing status

### 2. Document Library
- View all uploaded documents
- Document metadata (name, size, date, chunks)
- Delete documents
- Refresh functionality

### 3. Query Interface (RAG)
- Chat-like interface
- Ask questions about uploaded documents
- View source citations with relevance scores
- Markdown formatting support
- Token usage tracking

### 4. Document Summarization
- Select any document
- Adjustable summary length (100-2000 tokens)
- Copy summary to clipboard
- Token usage display

### 5. Status Monitoring
- Real-time API connection status
- Health check every 30 seconds
- Visual indicators

## Project Structure

```
frontend/
├── app/                           # Next.js 14 App Router
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   ├── globals.css               # Global styles
│   └── favicon.ico
├── components/                    # React components
│   ├── ChatInterface.tsx         # RAG query interface
│   ├── DocumentList.tsx          # Document library
│   ├── DocumentUpload.tsx        # Upload with drag-drop
│   ├── DocumentSummarizer.tsx    # Summarization UI
│   ├── Header.tsx                # App header
│   ├── Footer.tsx                # App footer
│   └── StatusIndicator.tsx       # API status
├── lib/                          # Utilities
│   ├── api.ts                    # API client (Axios)
│   └── utils.ts                  # Helper functions
├── types/                        # TypeScript definitions
│   └── index.ts                  # All type definitions
├── public/                       # Static assets
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── tailwind.config.ts            # Tailwind config
├── next.config.mjs               # Next.js config
└── postcss.config.mjs            # PostCSS config
```

## Key Technologies

### Next.js 14 Features Used
- **App Router**: Modern routing with React Server Components
- **Client Components**: Interactive UI with `'use client'`
- **Metadata API**: SEO optimization
- **Font Optimization**: Google Fonts (Inter)

### Component Architecture
- **Functional Components**: All components use hooks
- **TypeScript**: Full type safety
- **Props Interface**: Typed component props
- **State Management**: React useState and useEffect

### Styling Approach
- **Tailwind CSS**: Utility-first styling
- **Custom Classes**: Defined in globals.css
- **Responsive Design**: Mobile-first approach
- **Custom Colors**: Primary theme colors

## API Client

The `lib/api.ts` file provides a centralized API client:

```typescript
import { api } from '@/lib/api';

// Upload document
await api.uploadDocument(file, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});

// List documents
const { documents, total } = await api.listDocuments();

// Query with RAG
const response = await api.query({
  query: "What is this about?",
  top_k: 5
});

// Summarize document
const summary = await api.summarize({
  document_id: 1,
  max_length: 500
});

// Delete document
await api.deleteDocument(1);

// Health check
await api.healthCheck();
```

## Component Details

### DocumentUpload Component
```tsx
<DocumentUpload onUploadSuccess={() => {
  // Callback when upload succeeds
}} />
```

Features:
- React Dropzone integration
- File validation
- Progress bar
- Success/error states

### ChatInterface Component
```tsx
<ChatInterface />
```

Features:
- Message history
- Markdown rendering
- Source citations
- Loading states
- Auto-scroll to bottom

### DocumentSummarizer Component
```tsx
<DocumentSummarizer documents={documents} />
```

Features:
- Document selection dropdown
- Length slider (100-2000 tokens)
- Copy to clipboard
- Token tracking

## Utility Functions

Located in `lib/utils.ts`:

```typescript
// Format file size
formatFileSize(1024000) // "1 MB"

// Format relative time
formatRelativeTime("2024-01-01") // "2 hours ago"

// Format date
formatDate(new Date()) // "Jan 1, 2024, 3:00 PM"

// Validate file type
isValidFileType(file) // true/false

// Truncate text
truncate("Long text...", 50) // "Long te..."

// Generate unique ID
generateId() // "1234567890-abc123"
```

## Styling Guide

### Custom Tailwind Classes

Defined in `app/globals.css`:

```css
.btn-primary     /* Primary button */
.btn-secondary   /* Secondary button */
.btn-outline     /* Outlined button */
.card           /* Card container */
.input          /* Input field */
```

### Using Colors

```tsx
// Primary colors (defined in tailwind.config.ts)
className="bg-primary-600 text-white"
className="border-primary-500"
className="hover:bg-primary-700"
```

## Development Workflow

### 1. Making Changes

```bash
# Edit files - changes hot reload automatically
# Check browser for instant updates
```

### 2. Type Checking

```bash
npm run build  # TypeScript errors will show
```

### 3. Linting

```bash
npm run lint
```

## Production Build

### Build for Production

```bash
npm run build
```

This creates an optimized production build in `.next/`

### Run Production Server

```bash
npm start
```

### Static Export (Optional)

For static hosting:

```bash
# Add to next.config.mjs:
output: 'export'

npm run build
# Deploy the 'out' directory
```

## Docker Deployment

### Build Image

```bash
docker build -t ai-research-frontend --build-arg NEXT_PUBLIC_API_URL=http://your-api-url .
```

### Run Container

```bash
docker run -p 3000:3000 ai-research-frontend
```

## Troubleshooting

### "API Offline" Error

**Cause**: Can't connect to backend

**Solutions**:
1. Ensure backend is running: `http://localhost:8000/health`
2. Check `NEXT_PUBLIC_API_URL` in `.env.local`
3. Verify CORS settings in backend config
4. Check browser console for network errors

### Upload Fails

**Possible causes**:
- File too large (max 10MB)
- Invalid file type (must be PDF, TXT, or DOCX)
- Backend processing error

**Check**:
1. Browser console for errors
2. Network tab in DevTools
3. Backend logs

### Build Errors

```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Type Errors

```bash
# Check TypeScript configuration
npx tsc --noEmit
```

## Environment Variables

All environment variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

**Available variables**:
- `NEXT_PUBLIC_API_URL`: Backend API URL (required)

**Setting in different environments**:

Development:
```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Production:
```bash
# Set in hosting platform (Vercel, AWS, etc.)
NEXT_PUBLIC_API_URL=https://api.your-domain.com
```

## Performance Optimization

The frontend is optimized for performance:

1. **Next.js optimizations**:
   - Automatic code splitting
   - Image optimization
   - Font optimization

2. **Bundle size**:
   - Tree-shaking unused code
   - Dynamic imports for large components

3. **Caching**:
   - Static assets cached
   - API responses can be cached

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS Safari, Chrome Android

## Next Steps

After frontend is running:

1. Test document upload
2. Try querying documents
3. Generate summaries
4. Customize styling (Tailwind)
5. Add authentication (optional)
6. Deploy to production

## Useful Commands

```bash
npm run dev       # Development server
npm run build     # Production build
npm start         # Production server
npm run lint      # Run ESLint
```

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript](https://www.typescriptlang.org/docs)

## Support

For issues:
1. Check browser console
2. Check backend logs
3. Review this documentation
4. Check IMPLEMENTATION_NOTES.md for technical details
