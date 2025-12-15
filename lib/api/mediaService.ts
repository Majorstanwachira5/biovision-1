// Media Service API Wrapper
// Integrates with the media service at http://68.183.45.149:5000/api-docs/

import { getMediaUrl, getThumbnailUrl } from '../media-utils';

const MEDIA_SERVICE_URL = process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://68.183.45.149:5000';

export interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  category: 'image' | 'video' | 'document';
  createdAt: string;
  updatedAt: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    format?: string;
  };
}

export interface MediaUploadResponse {
  success: boolean;
  message: string;
  data: MediaFile;
}

export interface MediaListResponse {
  success: boolean;
  data: {
    files: MediaFile[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Helper function for media service requests
async function makeMediaRequest(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const defaultHeaders: Record<string, string> = {};

  // Add authorization token if available (if needed)
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  // CRITICAL: For file uploads (FormData), DO NOT set Content-Type header
  // The browser must set it automatically with the correct boundary parameter
  // For regular requests, set JSON content type
  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
    defaultHeaders['Accept'] = 'application/json';
  } else {
    // For FormData, explicitly ensure no Content-Type header is set
    // Remove it from options.headers if it exists
    if (options.headers && 'Content-Type' in options.headers) {
      const { 'Content-Type': removed, ...restHeaders } = options.headers as any;
      options.headers = restHeaders;
    }
  }

  // Increase timeout for uploads
  const uploadTimeout = parseInt(process.env.NEXT_PUBLIC_UPLOAD_TIMEOUT || '120000');
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), uploadTimeout);

  const config: RequestInit = {
    mode: 'cors',
    credentials: 'omit',
    signal: controller.signal,
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  const url = `${MEDIA_SERVICE_URL}${endpoint}`;
  console.log('Making media service request to:', url);
  console.log('Request config:', {
    method: config.method,
    headers: config.headers,
    bodyType: config.body instanceof FormData ? 'FormData' : typeof config.body,
    timeout: uploadTimeout,
    formDataEntries: config.body instanceof FormData ? Array.from(config.body.entries()).map(([key, value]) => [key, value instanceof File ? `File: ${value.name} (${value.size} bytes)` : value]) : null
  });

  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    console.log('Media service response status:', response.status);
    console.log('Media service response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      let errorText = '';
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = 'Failed to read error response';
      }

      console.error(`Media Service Error ${response.status}:`, errorText);
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const jsonData = await response.json();
      console.log('Media service response data:', jsonData);
      return jsonData;
    }

    const textData = await response.text();
    console.log('Media service response text:', textData);
    return textData;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('Media Service API Request failed for URL:', url);
    console.error('Error details:', error);

    // Handle timeout errors
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(`Upload timeout after ${uploadTimeout/1000} seconds. Please try with a smaller file or check your connection.`);
    }

    // If it's a network error, provide more helpful message
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw new Error(`Network error: Unable to connect to media service at ${url}. Check if the service is running and accessible.`);
    }

    // Provide more user-friendly error messages
    if (error instanceof Error) {
      if (error.message.includes('500')) {
        throw new Error('Media service is temporarily unavailable. Please try again later.');
      }
      if (error.message.includes('404')) {
        throw new Error('Upload endpoint not found. Please contact support.');
      }
      if (error.message.includes('401') || error.message.includes('403')) {
        throw new Error('Authentication failed. Please check API configuration.');
      }
    }

    throw error;
  }
}

// Media Service API
export const mediaService = {
  /**
   * Upload a single file (image, video, or document)
   */
  async uploadFile(file: File, category?: 'image' | 'video' | 'document'): Promise<MediaUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    if (category) {
      formData.append('category', category);
    }

    return makeMediaRequest('/api/v1/media/upload', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Upload multiple files
   */
  async uploadFiles(files: File[], category?: 'image' | 'video' | 'document'): Promise<{
    success: boolean;
    results: MediaUploadResponse[];
  }> {
    const uploadPromises = files.map(file => this.uploadFile(file, category));

    try {
      const results = await Promise.allSettled(uploadPromises);
      return {
        success: true,
        results: results.map(result =>
          result.status === 'fulfilled'
            ? result.value
            : { success: false, message: result.reason?.message || 'Upload failed', data: null as any }
        ),
      };
    } catch (error) {
      throw new Error(`Multiple file upload failed: ${error}`);
    }
  },

  /**
   * Get list of media files with pagination and filtering
   */
  async getFiles(params?: {
    page?: number;
    limit?: number;
    category?: 'image' | 'video' | 'document';
    search?: string;
    sortBy?: 'createdAt' | 'filename' | 'size';
    sortOrder?: 'asc' | 'desc';
  }): Promise<MediaListResponse> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const endpoint = `/api/v1/media${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return makeMediaRequest(endpoint);
  },

  /**
   * Get a specific media file by ID
   */
  async getFileById(id: string): Promise<{ success: boolean; data: MediaFile }> {
    return makeMediaRequest(`/api/v1/media/${id}`);
  },

  /**
   * Update media file metadata
   */
  async updateFile(id: string, updates: {
    filename?: string;
    category?: 'image' | 'video' | 'document';
    metadata?: any;
  }): Promise<{ success: boolean; data: MediaFile }> {
    return makeMediaRequest(`/api/v1/media/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  /**
   * Delete a media file
   */
  async deleteFile(id: string): Promise<{ success: boolean; message: string }> {
    return makeMediaRequest(`/api/v1/media/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Delete multiple files
   */
  async deleteFiles(ids: string[]): Promise<{
    success: boolean;
    results: { id: string; success: boolean; message?: string }[];
  }> {
    return makeMediaRequest('/api/v1/media/bulk-delete', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    });
  },

  /**
   * Get media file URL for display
   */
  getFileUrl(filename: string): string {
    return getMediaUrl(filename);
  },

  /**
   * Get thumbnail URL for images and videos
   */
  getThumbnailUrl(filename: string): string {
    return getThumbnailUrl(filename);
  },

  /**
   * Generate a download link for a file
   */
  getDownloadUrl(id: string): string {
    return `${MEDIA_SERVICE_URL}/api/v1/media/download/${id}`;
  },

  /**
   * Health check for media service
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return makeMediaRequest('/api/v1/health');
  },

  /**
   * Get media service statistics
   */
  async getStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    byCategory: Record<string, number>;
    byType: Record<string, number>;
  }> {
    return makeMediaRequest('/api/v1/media/stats');
  },

  /**
   * Upload image for specific entity (content, product, outlet, etc.)
   */
  async uploadEntityImage(
    file: File,
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId?: string
  ): Promise<MediaUploadResponse> {
    // Use the standard upload endpoint since /entity endpoint may not exist
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'image');

    // Add entity metadata as additional form fields (if the service supports it)
    formData.append('entityType', entityType);
    if (entityId) {
      formData.append('entityId', entityId);
    }

    return makeMediaRequest('/api/v1/media/upload', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Upload video for specific entity
   */
  async uploadEntityVideo(
    file: File,
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId?: string
  ): Promise<MediaUploadResponse> {
    // Use the standard upload endpoint since /entity endpoint may not exist
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'video');

    // Add entity metadata as additional form fields (if the service supports it)
    formData.append('entityType', entityType);
    if (entityId) {
      formData.append('entityId', entityId);
    }

    return makeMediaRequest('/api/v1/media/upload', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Get media files for a specific entity
   */
  async getEntityMedia(
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId: string,
    category?: 'image' | 'video'
  ): Promise<MediaListResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append('entityType', entityType);
    queryParams.append('entityId', entityId);

    if (category) {
      queryParams.append('category', category);
    }

    return makeMediaRequest(`/api/v1/media/entity?${queryParams.toString()}`);
  },
};

// Helper functions for common media operations
export const mediaHelpers = {
  /**
   * Check if file type is supported
   */
  isFileTypeSupported(file: File): boolean {
    const supportedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/mpeg',
      'video/quicktime',
      'application/pdf',
    ];

    return supportedTypes.includes(file.type);
  },

  /**
   * Get file category from MIME type
   */
  getFileCategory(file: File): 'image' | 'video' | 'document' {
    if (file.type.startsWith('image/')) {
      return 'image';
    }

    if (file.type.startsWith('video/')) {
      return 'video';
    }

    return 'document';
  },

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * Validate file size (default max 50MB)
   */
  validateFileSize(file: File, maxSizeMB = 50): { valid: boolean; message?: string } {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;

    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        message: `File size (${this.formatFileSize(file.size)}) exceeds maximum allowed size of ${maxSizeMB}MB`,
      };
    }

    return { valid: true };
  },

  /**
   * Create a preview URL for local files (before upload)
   */
  createPreviewUrl(file: File): string {
    return URL.createObjectURL(file);
  },

  /**
   * Cleanup preview URL to prevent memory leaks
   */
  cleanupPreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  },
};

export default mediaService;
