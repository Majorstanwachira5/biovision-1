/**
 * Submission Service
 * Handles story submission API calls
 */

import type {
    CreateSubmissionRequest,
    PaginatedResponse,
    PaginationParams,
    Submission,
    UpdateSubmissionStatusRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const submissionService = {
  /**
   * GET /submissions
   * Get all submissions (Admin/Manager only)
   */
  async getSubmissions(params?: PaginationParams & { status?: string }): Promise<PaginatedResponse<Submission>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const endpoint = `/submissions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Submission>>(endpoint);
  },

  /**
   * GET /submissions/my
   * Get my submissions
   */
  async getMySubmissions(): Promise<Submission[]> {
    return apiRequest<Submission[]>('/submissions/my');
  },

  /**
   * GET /submissions/{id}
   * Get submission details
   */
  async getSubmission(id: string): Promise<Submission> {
    return apiRequest<Submission>(`/submissions/${id}`);
  },

  /**
   * POST /submissions
   * Submit a new story
   */
  async createSubmission(data: CreateSubmissionRequest): Promise<Submission> {
    return apiRequest<Submission>(
      '/submissions',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /submissions/{id}/status
   * Update submission status (Admin/Manager only)
   */
  async updateStatus(id: string, data: UpdateSubmissionStatusRequest): Promise<Submission> {
    return apiRequest<Submission>(
      `/submissions/${id}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /submissions/{id}
   * Delete a submission (Admin only)
   */
  async deleteSubmission(id: string): Promise<void> {
    return apiRequest<void>(
      `/submissions/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
