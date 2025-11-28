/**
 * Site Content Service
 * Handles site content management API calls
 */

import type {
    CreateSiteContentRequest,
    SiteContent,
    UpdateSiteContentRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const siteContentService = {
  /**
   * GET /site-content
   * Get all site content
   */
  async getAllSiteContent(): Promise<SiteContent[]> {
    return apiRequest<SiteContent[]>('/site-content');
  },

  /**
   * GET /site-content/{key}
   * Get content by key
   */
  async getSiteContent(key: string): Promise<SiteContent> {
    return apiRequest<SiteContent>(`/site-content/${key}`);
  },

  /**
   * POST /site-content
   * Create site content (Admin only)
   */
  async createSiteContent(data: CreateSiteContentRequest): Promise<SiteContent> {
    return apiRequest<SiteContent>(
      '/site-content',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /site-content/{key}
   * Update site content (Admin only)
   */
  async updateSiteContent(key: string, data: UpdateSiteContentRequest): Promise<SiteContent> {
    return apiRequest<SiteContent>(
      `/site-content/${key}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /site-content/{key}
   * Delete site content (Admin only)
   */
  async deleteSiteContent(key: string): Promise<void> {
    return apiRequest<void>(
      `/site-content/${key}`,
      {
        method: 'DELETE',
      }
    );
  },
};
