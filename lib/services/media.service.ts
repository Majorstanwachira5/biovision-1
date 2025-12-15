/**
 * Media Service
 * Handles all media file management API calls
 * Updated to use unified Axios client while maintaining backward compatibility
 */

import type {
    Media,
    PaginatedResponse,
    PaginationParams,
    UploadMediaResponse,
} from '../../types/api';
import { mediaHelpers, unifiedMediaService } from '../api/services/media.service';

// Backward compatibility wrapper that maintains the exact same API
export const mediaService = {
  /**
   * POST /media/upload
   * Upload a file
   * @param file - File to upload
   * @param category - File category (defaults to 'general')
   */
  async uploadFile(file: File, category: string = 'general'): Promise<UploadMediaResponse> {
    try {
      // Map category to the unified service format
      const categoryMap: Record<string, 'image' | 'video' | 'document'> = {
        'general': 'document',
        'image': 'image',
        'video': 'video',
        'document': 'document'
      };

      const mappedCategory = categoryMap[category] || 'document';

      const result = await unifiedMediaService.uploadFile({
        file,
        category: mappedCategory
      });

      // Transform response to match original format
      if (result.success && result.data) {
        return {
          id: result.data.id,
          url: result.data.url,
          filename: result.data.filename
        } as UploadMediaResponse;
      } else {
        throw new Error(result.message || 'Upload failed');
      }

    } catch (error: any) {
      // Maintain original error format
      throw new Error(error.message || 'Upload failed');
    }
  },

  /**
   * GET /media
   * Get all media files
   */
  async getMedia(params?: PaginationParams & { category?: string; type?: string }): Promise<PaginatedResponse<Media>> {
    try {
      const result = await unifiedMediaService.getFiles({
        page: params?.page,
        limit: params?.limit,
        category: params?.category as 'image' | 'video' | 'document',
        search: params?.type
      });

      // Transform response to match original format
      if (result.success && result.data) {
        // Map unified service response to legacy format
        const mappedData = result.data.files?.map((file: any) => ({
          id: file.id,
          filename: file.filename,
          original_name: file.originalName,
          mime_type: file.mimetype,
          size: file.size,
          url: file.url,
          category: file.category,
          uploaded_by: undefined, // Not available in unified service
          created_at: file.createdAt
        })) || [];

        return {
          data: mappedData,
          total: result.data.total || 0,
          page: result.data.page || params?.page || 1,
          limit: result.data.limit || params?.limit || 20,
          total_pages: result.data.totalPages || Math.ceil((result.data.total || 0) / (params?.limit || 20))
        } as PaginatedResponse<Media>;
      } else {
        throw new Error('Failed to fetch media');
      }

    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch media');
    }
  },

  /**
   * GET /media/{id}
   * Get a media file by ID
   */
  async getMediaById(id: string): Promise<Media> {
    try {
      const result = await unifiedMediaService.getFileById(id);

      if (result.success && result.data) {
        // Map unified service response to legacy format
        return {
          id: result.data.id,
          filename: result.data.filename,
          original_name: result.data.originalName,
          mime_type: result.data.mimetype,
          size: result.data.size,
          url: result.data.url,
          category: result.data.category,
          uploaded_by: undefined, // Not available in unified service
          created_at: result.data.createdAt
        } as Media;
      } else {
        throw new Error('Media file not found');
      }

    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch media file');
    }
  },

  /**
   * DELETE /media/{id}
   * Delete a media file
   */
  async deleteMedia(id: string): Promise<void> {
    try {
      const result = await unifiedMediaService.deleteFile(id);

      if (!result.success) {
        throw new Error(result.message || 'Failed to delete media file');
      }

    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete media file');
    }
  },

  // Additional methods for enhanced functionality (backward compatible)

  /**
   * Get multiple files (alias for getMedia)
   */
  async getFiles(params?: PaginationParams & { category?: string; type?: string }): Promise<PaginatedResponse<Media>> {
    return this.getMedia(params);
  },

  /**
   * Delete multiple files
   */
  async deleteFiles(ids: string[]): Promise<{ success: boolean; results: any[] }> {
    try {
      return await unifiedMediaService.deleteFiles(ids);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete files');
    }
  },

  /**
   * Get file URL for display
   */
  getFileUrl(filename: string): string {
    return unifiedMediaService.getFileUrl(filename);
  },

  /**
   * Get thumbnail URL
   */
  getThumbnailUrl(filename: string): string {
    return unifiedMediaService.getThumbnailUrl(filename);
  },

  /**
   * Upload multiple files
   */
  async uploadFiles(files: File[], category: string = 'general'): Promise<{ success: boolean; results: any[] }> {
    try {
      const categoryMap: Record<string, 'image' | 'video' | 'document'> = {
        'general': 'document',
        'image': 'image',
        'video': 'video',
        'document': 'document'
      };

      const mappedCategory = categoryMap[category] || 'document';
      return await unifiedMediaService.uploadFiles(files, mappedCategory);

    } catch (error: any) {
      throw new Error(error.message || 'Failed to upload files');
    }
  }
};

// Re-export helper functions for convenience
export { mediaHelpers };
