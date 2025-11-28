/**
 * Content Service
 * Handles all content management API calls
 */

import type {
    Content,
    CreateContentRequest,
    PaginatedResponse,
    PaginationParams,
    UpdateContentRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const contentService = {
  /**
   * GET /content
   * Get all content with optional filters
   */
  async getContent(params?: PaginationParams & { status?: string; type?: string }): Promise<PaginatedResponse<Content>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.type) queryParams.append('type', params.type);

    const endpoint = `/content${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Content>>(endpoint);
  },

  /**
   * GET /content/{id}
   * Get content by ID
   */
  async getContentById(id: string): Promise<Content> {
    return apiRequest<Content>(`/content/${id}`);
  },

  /**
   * POST /content
   * Create new content (Admin only)
   */
  async createContent(data: CreateContentRequest): Promise<Content> {
    return apiRequest<Content>(
      '/content',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /content/{id}
   * Update content (Admin only)
   */
  async updateContent(id: string, data: UpdateContentRequest): Promise<Content> {
    return apiRequest<Content>(
      `/content/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /content/{id}
   * Delete content (Admin only)
   */
  async deleteContent(id: string): Promise<void> {
    return apiRequest<void>(
      `/content/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
