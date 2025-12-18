/**
 * Unified Media Service
 * Media API operations using the unified Axios client
 * Maintains backward compatibility with existing mediaService
 */

import { unifiedApiClient } from '../client/axios-client';
import { MediaListResponse, MediaUploadResponse } from '../client/types';

// Re-export types for backward compatibility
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

export interface MediaUploadParams {
  file: File;
  category?: 'image' | 'video' | 'document';
  entityType?: 'content' | 'product' | 'outlet' | 'event' | 'newsletter';
  entityId?: string;
}

export interface MediaListParams {
  page?: number;
  limit?: number;
  category?: 'image' | 'video' | 'document';
  search?: string;
  sortBy?: 'createdAt' | 'filename' | 'size';
  sortOrder?: 'asc' | 'desc';
}

export interface MediaUpdateParams {
  filename?: string;
  category?: 'image' | 'video' | 'document';
  metadata?: any;
}

class UnifiedMediaService {
  private readonly baseEndpoint = '/api/media';

  /**
   * Upload a single file (image, video, or document)
   */
  async uploadFile(params: MediaUploadParams): Promise<MediaUploadResponse> {
    const { file, category, entityType, entityId } = params;

    const formData = new FormData();
    formData.append('file', file);

    if (category) {
      formData.append('category', category);
    }

    // Add entity metadata if provided
    if (entityType) {
      formData.append('entityType', entityType);
    }
    if (entityId) {
      formData.append('entityId', entityId);
    }

    try {
      const response = await unifiedApiClient.mediaService.post(
        `${this.baseEndpoint}/upload`,
        formData,
        {
          headers: {
            // Let browser set Content-Type with boundary for FormData
          },
          timeout: 120000, // 2 minutes for file uploads
        }
      );

      return response.data as MediaUploadResponse;
    } catch (error: any) {
      // Enhanced error handling for media uploads
      if (error.message?.includes('Failed to fetch')) {
        throw new Error('Network error: Unable to connect to media service. Check if the service is running and accessible.');
      }

      if (error.status === 413) {
        throw new Error('File too large. Please choose a smaller file.');
      }

      if (error.status === 415) {
        throw new Error('Unsupported file type. Please choose a valid image, video, or document file.');
      }

      throw error;
    }
  }

  /**
   * Upload multiple files
   */
  async uploadFiles(files: File[], category?: 'image' | 'video' | 'document'): Promise<{
    success: boolean;
    results: MediaUploadResponse[];
  }> {
    const uploadPromises = files.map(file =>
      this.uploadFile({ file, category }).catch(error => ({
        success: false,
        message: error.message || 'Upload failed',
        data: null as any,
      }))
    );

    try {
      const results = await Promise.all(uploadPromises);
      return {
        success: true,
        results,
      };
    } catch (error) {
      throw new Error(`Multiple file upload failed: ${error}`);
    }
  }

  /**
   * Get list of media files with pagination and filtering
   */
  async getFiles(params?: MediaListParams): Promise<MediaListResponse> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const endpoint = `${this.baseEndpoint}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    const response = await unifiedApiClient.get<MediaListResponse>('mediaService', endpoint);
    return response.data;
  }

  /**
   * Get a specific media file by ID
   */
  async getFileById(id: string): Promise<{ success: boolean; data: MediaFile }> {
    const response = await unifiedApiClient.get<{ success: boolean; data: MediaFile }>(
      'mediaService',
      `${this.baseEndpoint}/${id}`
    );
    return response.data;
  }

  /**
   * Update media file metadata
   */
  async updateFile(id: string, updates: MediaUpdateParams): Promise<{ success: boolean; data: MediaFile }> {
    const response = await unifiedApiClient.put<{ success: boolean; data: MediaFile }>(
      'mediaService',
      `${this.baseEndpoint}/${id}`,
      updates
    );
    return response.data;
  }

  /**
   * Delete a media file
   */
  async deleteFile(id: string): Promise<{ success: boolean; message: string }> {
    const response = await unifiedApiClient.delete<{ success: boolean; message: string }>(
      'mediaService',
      `${this.baseEndpoint}/${id}`
    );
    return response.data;
  }

  /**
   * Delete multiple files
   */
  async deleteFiles(ids: string[]): Promise<{
    success: boolean;
    results: { id: string; success: boolean; message?: string }[];
  }> {
    // Use the direct client for DELETE with body data
    const response = await unifiedApiClient.mediaService.delete(`${this.baseEndpoint}/bulk-delete`, {
      data: { ids },
    });

    // Normalize the response manually since we're using direct client
    return {
      success: true,
      results: response.data?.results || response.data,
    };
  }

  /**
   * Get media file URL for display
   */
  getFileUrl(filename: string): string {
    const baseURL = unifiedApiClient.mediaService.defaults.baseURL;
    return `${baseURL}${this.baseEndpoint}/file/${filename}`;
  }

  /**
   * Get thumbnail URL for images and videos
   */
  getThumbnailUrl(filename: string): string {
    const baseURL = unifiedApiClient.mediaService.defaults.baseURL;
    return `${baseURL}${this.baseEndpoint}/thumbnail/${filename}`;
  }

  /**
   * Generate a download link for a file
   */
  getDownloadUrl(id: string): string {
    const baseURL = unifiedApiClient.mediaService.defaults.baseURL;
    return `${baseURL}${this.baseEndpoint}/download/${id}`;
  }

  /**
   * Health check for media service
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    // Use root endpoint since /health doesn't exist
    const response = await unifiedApiClient.get<any>(
      'mediaService',
      '/'
    );

    // Return a normalized health response
    return {
      status: response.success ? 'OK' : 'ERROR',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get media service statistics
   */
  async getStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    byCategory: Record<string, number>;
    byType: Record<string, number>;
  }> {
    const response = await unifiedApiClient.get<{
      totalFiles: number;
      totalSize: number;
      byCategory: Record<string, number>;
      byType: Record<string, number>;
    }>('mediaService', `${this.baseEndpoint}/stats`);
    return response.data;
  }

  /**
   * Upload image for specific entity (content, product, outlet, etc.)
   */
  async uploadEntityImage(
    file: File,
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId?: string
  ): Promise<MediaUploadResponse> {
    return this.uploadFile({
      file,
      category: 'image',
      entityType,
      entityId,
    });
  }

  /**
   * Upload video for specific entity
   */
  async uploadEntityVideo(
    file: File,
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId?: string
  ): Promise<MediaUploadResponse> {
    return this.uploadFile({
      file,
      category: 'video',
      entityType,
      entityId,
    });
  }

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

    const response = await unifiedApiClient.get<MediaListResponse>(
      'mediaService',
      `${this.baseEndpoint}/entity?${queryParams.toString()}`
    );
    return response.data;
  }
}

// Create singleton instance
export const unifiedMediaService = new UnifiedMediaService();

// Helper functions for common media operations (backward compatibility)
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

export default unifiedMediaService;
