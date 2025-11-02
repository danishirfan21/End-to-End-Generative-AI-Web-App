'use client';

import { Brain, Github } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AI Research Assistant</h1>
              <p className="text-xs text-gray-500">Powered by GPT-4 & RAG</p>
            </div>
          </div>

          <nav className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="View on GitHub"
            >
              <Github className="w-5 h-5 text-gray-600" />
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
