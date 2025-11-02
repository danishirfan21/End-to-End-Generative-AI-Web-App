export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>
            <p>AI Research Assistant - Full-Stack Generative AI Demo</p>
            <p className="text-xs text-gray-500 mt-1">
              FastAPI • Next.js • OpenAI • PostgreSQL • pgvector
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">
              Built with Next.js 14 & TypeScript
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
