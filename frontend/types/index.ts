/**
 * Type definitions for the AI Research Assistant frontend
 */

export interface Document {
  id: number;
  filename: string;
  file_type: string;
  file_size: number;
  upload_date: string;
  total_chunks: number;
}

export interface DocumentListResponse {
  documents: Document[];
  total: number;
}

export interface UploadResponse {
  message: string;
  document: Document;
}

export interface ContextChunk {
  chunk_id: number;
  document_id: number;
  content: string;
  relevance_score: number;
  filename: string;
}

export interface QueryRequest {
  query: string;
  top_k?: number;
}

export interface QueryResponse {
  query: string;
  answer: string;
  context_chunks: ContextChunk[];
  total_tokens_used?: number;
}

export interface SummarizeRequest {
  document_id: number;
  max_length?: number;
}

export interface SummarizeResponse {
  document_id: number;
  filename: string;
  summary: string;
  total_tokens_used?: number;
}

export interface ErrorResponse {
  error: string;
  detail?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  contextChunks?: ContextChunk[];
  tokensUsed?: number;
}

export type UploadStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

export interface UploadProgress {
  status: UploadStatus;
  progress: number;
  message?: string;
}
