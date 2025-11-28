/**
 * Media Service
 * Handles all media file management API calls
 */

import type {
    Media,
    PaginatedResponse,
    PaginationParams,
    UploadMediaResponse,
} from '@/types/api';
import { apiRequest } from './api-client';

export const mediaService = {
  /**
   * POST /media/upload
   * Upload a file
   */
  async uploadFile(file: File, category: string = 'general'): Promise<UploadMediaResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    return apiRequest<UploadMediaResponse>(
      '/media/upload',
      {
        method: 'POST',
        body: formData,
      },
      true, // Include auth
      true  // Is FormData
    );
  },

  /**
   * GET /media
   * Get all media files
   */
  async getMedia(params?: PaginationParams & { category?: string; type?: string }): Promise<PaginatedResponse<Media>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.type) queryParams.append('type', params.type);

    const endpoint = `/media${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Media>>(endpoint);
  },

  /**
   * GET /media/{id}
   * Get a media file by ID
   */
  async getMediaById(id: string): Promise<Media> {
    return apiRequest<Media>(`/media/${id}`);
  },

  /**
   * DELETE /media/{id}
   * Delete a media file
   */
  async deleteMedia(id: string): Promise<void> {
    return apiRequest<void>(
      `/media/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
