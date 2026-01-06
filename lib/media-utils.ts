/**
 * Media URL utilities for handling CDN and local media URLs
 */

/**
 * Get the full media URL for a given filename or path
 * Handles both CDN URLs and fallback to media service URLs
 */
export function getMediaUrl(filePathOrName: string): string {
  if (!filePathOrName) return '';

  // If it's already a full URL, return as is
  if (filePathOrName.startsWith('http://') || filePathOrName.startsWith('https://')) {
    return filePathOrName;
  }

  // Use CDN base URL if available
  const cdnBaseUrl = process.env.NEXT_PUBLIC_CDN_BASE_URL || process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  if (cdnBaseUrl) {
    // Remove leading slash if present to avoid double slashes
    const cleanPath = filePathOrName.startsWith('/') ? filePathOrName.slice(1) : filePathOrName;
    return `${cdnBaseUrl}/${cleanPath}`;
  }

  // Use the configured media service URL from environment
  const mediaServiceUrl = process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://35.176.76.88:5000';

  // If the path already includes the API endpoint, return as is with base URL
  if (filePathOrName.includes('/api/v1/media/file/')) {
    return `${mediaServiceUrl}${filePathOrName}`;
  }

  // Otherwise, construct the full API path
  const cleanPath = filePathOrName.startsWith('/') ? filePathOrName.slice(1) : filePathOrName;
  return `${mediaServiceUrl}/api/v1/media/file/${cleanPath}`;
}

/**
 * Get thumbnail URL for images and videos
 */
export function getThumbnailUrl(filePathOrName: string): string {
  if (!filePathOrName) return '';

  // If it's already a full URL, return as is (assuming it's already a thumbnail)
  if (filePathOrName.startsWith('http://') || filePathOrName.startsWith('https://')) {
    return filePathOrName;
  }

  // For local CDN, use the same URL as regular media (no separate thumbnail endpoint)
  const cdnBaseUrl = process.env.NEXT_PUBLIC_CDN_BASE_URL || process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  if (cdnBaseUrl) {
    const cleanPath = filePathOrName.startsWith('/') ? filePathOrName.slice(1) : filePathOrName;
    return `${cdnBaseUrl}/${cleanPath}`;
  }

  // Use the configured media service URL from environment
  const mediaServiceUrl = process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://35.176.76.88:5000';

  // If the path already includes the API endpoint, return as is with base URL
  if (filePathOrName.includes('/api/v1/media/thumbnail/')) {
    return `${mediaServiceUrl}${filePathOrName}`;
  }

  // Otherwise, construct the full API path for thumbnails
  const cleanPath = filePathOrName.startsWith('/') ? filePathOrName.slice(1) : filePathOrName;
  return `${mediaServiceUrl}/api/v1/media/thumbnail/${cleanPath}`;
}

/**
 * Check if we're using CDN for media serving
 */
export function isUsingCDN(): boolean {
  return !!(process.env.NEXT_PUBLIC_CDN_BASE_URL || process.env.NEXT_PUBLIC_MEDIA_BASE_URL);
}

/**
 * Get the base URL for media uploads (for display purposes)
 */
export function getMediaBaseUrl(): string {
  return process.env.NEXT_PUBLIC_CDN_BASE_URL ||
         process.env.NEXT_PUBLIC_MEDIA_BASE_URL ||
         process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL ||
         'http://35.176.76.88:5000';
}
