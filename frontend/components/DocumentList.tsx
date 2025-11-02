'use client';

import { useEffect, useState } from 'react';
import { FileText, Trash2, Calendar, Archive, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { formatFileSize, formatRelativeTime } from '@/lib/utils';
import type { Document } from '@/types';

interface DocumentListProps {
  onDocumentSelect?: (doc: Document) => void;
  refreshTrigger?: number;
}

export default function DocumentList({ onDocumentSelect, refreshTrigger }: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.listDocuments();
      setDocuments(response.documents);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load documents';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [refreshTrigger]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      setDeletingId(id);
      await api.deleteDocument(id);
      setDocuments(documents.filter((doc) => doc.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete document';
      alert(`Error: ${message}`);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Document Library</h2>
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Document Library</h2>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={loadDocuments} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Document Library</h2>
        <button
          onClick={loadDocuments}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="Refresh"
        >
          <RefreshCw className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-12">
          <Archive className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No documents uploaded yet</p>
          <p className="text-gray-400 text-sm mt-2">Upload a document to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div
                className="flex items-center gap-3 flex-1 cursor-pointer"
                onClick={() => onDocumentSelect?.(doc)}
              >
                <FileText className="w-8 h-8 text-primary-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{doc.filename}</h3>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                    <span className="uppercase font-medium">{doc.file_type}</span>
                    <span>•</span>
                    <span>{formatFileSize(doc.file_size)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatRelativeTime(doc.upload_date)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {doc.total_chunks} chunks indexed
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleDelete(doc.id)}
                disabled={deletingId === doc.id}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                title="Delete document"
              >
                {deletingId === doc.id ? (
                  <RefreshCw className="w-5 h-5 text-red-600 animate-spin" />
                ) : (
                  <Trash2 className="w-5 h-5 text-red-600" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          Total: <span className="font-medium">{documents.length}</span> document
          {documents.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
