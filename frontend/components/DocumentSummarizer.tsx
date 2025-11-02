'use client';

import { useState } from 'react';
import { FileText, Sparkles, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { api } from '@/lib/api';
import type { Document, SummarizeResponse } from '@/types';

interface DocumentSummarizerProps {
  documents: Document[];
}

export default function DocumentSummarizer({ documents }: DocumentSummarizerProps) {
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [maxLength, setMaxLength] = useState(500);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<SummarizeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!selectedDocId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await api.summarize({
        document_id: selectedDocId,
        max_length: maxLength,
      });
      setSummary(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate summary';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!summary) return;

    try {
      await navigator.clipboard.writeText(summary.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-4">Document Summarizer</h2>

      {/* Document Selection */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Document
          </label>
          <select
            value={selectedDocId || ''}
            onChange={(e) => setSelectedDocId(Number(e.target.value))}
            className="input"
            disabled={loading}
          >
            <option value="">Choose a document...</option>
            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.filename}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Summary Length (tokens)
          </label>
          <input
            type="range"
            min="100"
            max="2000"
            step="100"
            value={maxLength}
            onChange={(e) => setMaxLength(Number(e.target.value))}
            className="w-full"
            disabled={loading}
          />
          <div className="flex justify-between text-sm text-gray-500 mt-1">
            <span>Concise (100)</span>
            <span className="font-medium">{maxLength}</span>
            <span>Detailed (2000)</span>
          </div>
        </div>

        <button
          onClick={handleSummarize}
          disabled={!selectedDocId || loading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          {loading ? 'Generating Summary...' : 'Generate Summary'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}

      {/* Summary Result */}
      {summary && (
        <div className="border-t border-gray-200 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              <h3 className="font-semibold text-gray-900">{summary.filename}</h3>
            </div>
            <button
              onClick={handleCopy}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Copy summary"
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-600" />
              ) : (
                <Copy className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>

          <div className="prose prose-sm max-w-none bg-gray-50 p-4 rounded-lg">
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc ml-4 mb-3">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal ml-4 mb-3">{children}</ol>,
                li: ({ children }) => <li className="mb-1">{children}</li>,
              }}
            >
              {summary.summary}
            </ReactMarkdown>
          </div>

          {summary.total_tokens_used && (
            <p className="text-xs text-gray-500 mt-3">
              Tokens used: {summary.total_tokens_used}
            </p>
          )}
        </div>
      )}

      {documents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No documents available</p>
          <p className="text-sm mt-1">Upload a document first to generate summaries</p>
        </div>
      )}
    </div>
  );
}
