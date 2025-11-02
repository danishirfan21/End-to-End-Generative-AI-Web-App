'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { formatFileSize, isValidFileType } from '@/lib/utils';
import type { UploadProgress } from '@/types';

interface DocumentUploadProps {
  onUploadSuccess?: () => void;
}

export default function DocumentUpload({ onUploadSuccess }: DocumentUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({
    status: 'idle',
    progress: 0,
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      if (!isValidFileType(file)) {
        setUploadProgress({
          status: 'error',
          progress: 0,
          message: 'Invalid file type. Please upload PDF, TXT, or DOCX files.',
        });
        return;
      }

      setSelectedFile(file);
      setUploadProgress({ status: 'idle', progress: 0 });
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploadProgress({ status: 'uploading', progress: 0 });

      await api.uploadDocument(selectedFile, (progress) => {
        setUploadProgress({ status: 'uploading', progress });
      });

      // Simulate processing state
      setUploadProgress({ status: 'processing', progress: 100, message: 'Processing document...' });

      // Wait a bit for backend processing
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setUploadProgress({
        status: 'success',
        progress: 100,
        message: 'Document uploaded and processed successfully!',
      });

      // Reset after success
      setTimeout(() => {
        setSelectedFile(null);
        setUploadProgress({ status: 'idle', progress: 0 });
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      }, 2000);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload document';
      setUploadProgress({
        status: 'error',
        progress: 0,
        message,
      });
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadProgress({ status: 'idle', progress: 0 });
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-4">Upload Document</h2>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all
          ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'}
          ${selectedFile ? 'bg-gray-50' : ''}
        `}
      >
        <input {...getInputProps()} />

        {!selectedFile ? (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-lg font-medium text-gray-700">
                {isDragActive ? 'Drop your file here' : 'Drag & drop a file here'}
              </p>
              <p className="text-sm text-gray-500 mt-1">or click to browse</p>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Supported formats: PDF, TXT, DOCX (max 10MB)
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between bg-white p-4 rounded-lg">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-primary-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>
            {uploadProgress.status === 'idle' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile();
                }}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {(uploadProgress.status === 'uploading' || uploadProgress.status === 'processing') && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>
              {uploadProgress.status === 'uploading' ? 'Uploading...' : 'Processing...'}
            </span>
            <span>{uploadProgress.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary-600 h-2 transition-all duration-300 ease-out"
              style={{ width: `${uploadProgress.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Status Messages */}
      {uploadProgress.status === 'success' && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-800">
          <CheckCircle className="w-5 h-5" />
          <span>{uploadProgress.message}</span>
        </div>
      )}

      {uploadProgress.status === 'error' && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
          <AlertCircle className="w-5 h-5" />
          <span>{uploadProgress.message}</span>
        </div>
      )}

      {/* Upload Button */}
      {selectedFile && uploadProgress.status === 'idle' && (
        <button
          onClick={handleUpload}
          className="btn-primary w-full mt-4"
        >
          Upload and Process
        </button>
      )}
    </div>
  );
}
