'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { api } from '@/lib/api';
import { generateId } from '@/lib/utils';
import type { ChatMessage } from '@/types';

export default function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSources, setShowSources] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.query({
        query: userMessage.content,
        top_k: 5,
      });

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response.answer,
        timestamp: new Date(),
        contextChunks: response.context_chunks,
        tokensUsed: response.total_tokens_used,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get response';

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: `Sorry, I encountered an error: ${errorMessage}`,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card flex flex-col h-[600px]">
      <h2 className="text-2xl font-bold mb-4">Query Documents</h2>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <Bot className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">Ask me anything about your documents</p>
              <p className="text-sm mt-2">I'll search through them and provide answers</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className="flex gap-3">
              <div className="flex-shrink-0">
                {message.role === 'user' ? (
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-gray-600" />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <div
                  className={`p-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-primary-50 text-gray-900'
                      : 'bg-gray-50 text-gray-900'
                  }`}
                >
                  <ReactMarkdown
                    className="prose prose-sm max-w-none"
                    components={{
                      p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc ml-4 mb-2">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal ml-4 mb-2">{children}</ol>,
                      li: ({ children }) => <li className="mb-1">{children}</li>,
                      code: ({ children }) => (
                        <code className="bg-gray-200 px-1 py-0.5 rounded text-sm">{children}</code>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>

                {/* Context Sources */}
                {message.role === 'assistant' && message.contextChunks && message.contextChunks.length > 0 && (
                  <div>
                    <button
                      onClick={() => setShowSources(showSources === message.id ? null : message.id)}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {showSources === message.id ? 'Hide' : 'Show'} {message.contextChunks.length} source
                      {message.contextChunks.length !== 1 ? 's' : ''}
                    </button>

                    {showSources === message.id && (
                      <div className="mt-2 space-y-2">
                        {message.contextChunks.map((chunk, idx) => (
                          <div
                            key={chunk.chunk_id}
                            className="p-3 bg-white border border-gray-200 rounded text-sm"
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="w-4 h-4 text-gray-500" />
                              <span className="font-medium text-gray-700">{chunk.filename}</span>
                              <span className="text-xs text-gray-500">
                                (Relevance: {(chunk.relevance_score * 100).toFixed(0)}%)
                              </span>
                            </div>
                            <p className="text-gray-600 text-xs leading-relaxed">
                              {chunk.content.slice(0, 200)}
                              {chunk.content.length > 200 ? '...' : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {message.tokensUsed && (
                  <p className="text-xs text-gray-400">Tokens used: {message.tokensUsed}</p>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-gray-600" />
              </div>
            </div>
            <div className="flex-1">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-gray-500">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your documents..."
          className="input flex-1"
          disabled={loading}
        />
        <button type="submit" disabled={!input.trim() || loading} className="btn-primary">
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
