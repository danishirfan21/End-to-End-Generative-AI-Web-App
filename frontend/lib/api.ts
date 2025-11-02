/**
 * API client for communicating with the FastAPI backend
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  Document,
  DocumentListResponse,
  UploadResponse,
  QueryRequest,
  QueryResponse,
  SummarizeRequest,
  SummarizeResponse,
  ErrorResponse,
} from '@/types';

class APIClient {
  private client: AxiosInstance;

  constructor() {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    this.client = axios.create({
      baseURL: `${baseURL}/api/v1`,
      timeout: 60000, // 60 seconds for long-running operations
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ErrorResponse>) => {
        if (error.response?.data) {
          throw new Error(error.response.data.error || error.response.data.detail || 'An error occurred');
        } else if (error.request) {
          throw new Error('No response from server. Please check your connection.');
        } else {
          throw new Error(error.message || 'An unexpected error occurred');
        }
      }
    );
  }

  /**
   * Upload a document
   */
  async uploadDocument(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<UploadResponse>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data;
  }

  /**
   * List all documents
   */
  async listDocuments(skip: number = 0, limit: number = 100): Promise<DocumentListResponse> {
    const response = await this.client.get<DocumentListResponse>('/documents', {
      params: { skip, limit },
    });

    return response.data;
  }

  /**
   * Get a specific document
   */
  async getDocument(documentId: number): Promise<Document> {
    const response = await this.client.get<Document>(`/documents/${documentId}`);
    return response.data;
  }

  /**
   * Delete a document
   */
  async deleteDocument(documentId: number): Promise<void> {
    await this.client.delete(`/documents/${documentId}`);
  }

  /**
   * Query documents using RAG
   */
  async query(request: QueryRequest): Promise<QueryResponse> {
    const response = await this.client.post<QueryResponse>('/query', request);
    return response.data;
  }

  /**
   * Summarize a document
   */
  async summarize(request: SummarizeRequest): Promise<SummarizeResponse> {
    const response = await this.client.post<SummarizeResponse>('/summarize', request);
    return response.data;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string }> {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/health`);
    return response.data;
  }
}

// Export singleton instance
export const api = new APIClient();
