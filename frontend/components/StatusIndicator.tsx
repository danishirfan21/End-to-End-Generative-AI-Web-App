'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

export default function StatusIndicator() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    const checkHealth = async () => {
      try {
        await api.healthCheck();
        setStatus('online');
      } catch (err) {
        setStatus('offline');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  if (status === 'checking') {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <AlertCircle className="w-4 h-4" />
        <span>Checking API status...</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 text-sm ${
        status === 'online' ? 'text-green-600' : 'text-red-600'
      }`}
    >
      {status === 'online' ? (
        <>
          <CheckCircle className="w-4 h-4" />
          <span>API Connected</span>
        </>
      ) : (
        <>
          <XCircle className="w-4 h-4" />
          <span>API Offline</span>
        </>
      )}
    </div>
  );
}
