/**
 * Utility functions
 */

import { format, formatDistanceToNow } from 'date-fns';

/**
 * Format file size to human-readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

/**
 * Format date to readable string
 */
export function formatDate(date: string | Date, formatString: string = 'PPpp'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatString);
}

/**
 * Get file type icon name
 */
export function getFileTypeIcon(fileType: string): string {
  switch (fileType.toLowerCase()) {
    case 'pdf':
      return 'FileText';
    case 'docx':
    case 'doc':
      return 'FileText';
    case 'txt':
      return 'FileText';
    default:
      return 'File';
  }
}

/**
 * Truncate text to specified length
 */
export function truncate(text: string, length: number = 100): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validate file type
 */
export function isValidFileType(file: File): boolean {
  const validTypes = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  return validTypes.includes(file.type) || /\.(pdf|txt|docx)$/i.test(file.name);
}

/**
 * Get file extension
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}

/**
 * Class name helper (simple version)
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
