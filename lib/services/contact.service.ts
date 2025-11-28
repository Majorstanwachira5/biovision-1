/**
 * Contact Service
 * Handles contact form submissions API calls
 */

import type {
    ContactSubmission,
    CreateContactRequest,
    PaginatedResponse,
    PaginationParams,
} from '@/types/api';
import { apiRequest } from './api-client';

export const contactService = {
  /**
   * POST /contact
   * Submit a contact form
   */
  async submitContact(data: CreateContactRequest): Promise<ContactSubmission> {
    return apiRequest<ContactSubmission>(
      '/contact',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      false // No auth required
    );
  },

  /**
   * GET /contact
   * Get all contact submissions (Admin only)
   */
  async getContacts(params?: PaginationParams & { status?: string }): Promise<PaginatedResponse<ContactSubmission>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const endpoint = `/contact${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<ContactSubmission>>(endpoint);
  },

  /**
   * GET /contact/{id}
   * Get a contact submission by ID (Admin only)
   */
  async getContact(id: string): Promise<ContactSubmission> {
    return apiRequest<ContactSubmission>(`/contact/${id}`);
  },
};
