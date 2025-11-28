/**
 * Newsletter Service
 * Handles all newsletter and subscription API calls
 */

import type {
    CreateNewsletterRequest,
    Newsletter,
    PaginatedResponse,
    PaginationParams,
    SubscribeRequest,
    UnsubscribeRequest,
    UpdateNewsletterRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const newsletterService = {
  /**
   * POST /newsletters/subscribe
   * Subscribe to newsletter
   */
  async subscribe(data: SubscribeRequest): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      '/newsletters/subscribe',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      false // No auth required
    );
  },

  /**
   * POST /newsletters/unsubscribe
   * Unsubscribe from newsletter
   */
  async unsubscribe(data: UnsubscribeRequest): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      '/newsletters/unsubscribe',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      false // No auth required
    );
  },

  /**
   * GET /newsletters
   * Get all newsletters (Admin only)
   */
  async getNewsletters(params?: PaginationParams): Promise<PaginatedResponse<Newsletter>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const endpoint = `/newsletters${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Newsletter>>(endpoint);
  },

  /**
   * GET /newsletters/{id}
   * Get a newsletter by ID (Admin only)
   */
  async getNewsletter(id: string): Promise<Newsletter> {
    return apiRequest<Newsletter>(`/newsletters/${id}`);
  },

  /**
   * POST /newsletters
   * Create a new newsletter (Admin only)
   */
  async createNewsletter(data: CreateNewsletterRequest): Promise<Newsletter> {
    return apiRequest<Newsletter>(
      '/newsletters',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /newsletters/{id}
   * Update a newsletter (Admin only)
   */
  async updateNewsletter(id: string, data: UpdateNewsletterRequest): Promise<Newsletter> {
    return apiRequest<Newsletter>(
      `/newsletters/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /newsletters/{id}
   * Delete a newsletter (Admin only)
   */
  async deleteNewsletter(id: string): Promise<void> {
    return apiRequest<void>(
      `/newsletters/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
