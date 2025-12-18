/**
 * Field Data Admin API Service
 * Administrative operations for field data submissions
 */

import { unifiedApiClient } from '../api/client/axios-client';
import type {
  FieldDataSubmissionAdmin,
  UpdateSubmissionStatusDto,
  BulkApprovalDto,
  SubmissionStatus,
} from '../../types/field-data';

export const fieldDataAdminService = {
  /**
   * Get all field data submissions (admin view with all users)
   */
  getAll: async (params?: {
    status?: SubmissionStatus;
    userId?: string;
    projectId?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: FieldDataSubmissionAdmin[]; total: number; page: number; limit: number }> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/field-data?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get pending submissions for review
   */
  getPendingReview: async (page = 1, limit = 20): Promise<{ data: FieldDataSubmissionAdmin[]; total: number }> => {
    const response = await unifiedApiClient.backend.get(
      `/field-data?status=PENDING_REVIEW&page=${page}&limit=${limit}`
    );
    return response.data;
  },

  /**
   * Get a single submission by ID (admin view)
   */
  getById: async (id: string): Promise<FieldDataSubmissionAdmin> => {
    const response = await unifiedApiClient.backend.get(`/field-data/${id}`);
    return response.data;
  },

  /**
   * Update submission status (approve/reject)
   */
  updateStatus: async (id: string, data: UpdateSubmissionStatusDto): Promise<FieldDataSubmissionAdmin> => {
    const response = await unifiedApiClient.backend.patch(`/field-data/${id}`, data);
    return response.data;
  },

  /**
   * Approve a submission
   */
  approve: async (id: string, reviewNotes?: string): Promise<FieldDataSubmissionAdmin> => {
    return fieldDataAdminService.updateStatus(id, {
      status: 'APPROVED' as SubmissionStatus,
      reviewNotes,
    });
  },

  /**
   * Reject a submission
   */
  reject: async (id: string, reviewNotes: string): Promise<FieldDataSubmissionAdmin> => {
    return fieldDataAdminService.updateStatus(id, {
      status: 'REJECTED' as SubmissionStatus,
      reviewNotes,
    });
  },

  /**
   * Bulk approve/reject submissions
   */
  bulkUpdateStatus: async (data: BulkApprovalDto): Promise<{ updated: number; failed: number }> => {
    const response = await unifiedApiClient.backend.post('/field-data/bulk-update', data);
    return response.data;
  },

  /**
   * Get submissions by project (admin view)
   */
  getByProject: async (
    projectId: string,
    page = 1,
    limit = 20
  ): Promise<{ data: FieldDataSubmissionAdmin[]; total: number }> => {
    const response = await unifiedApiClient.backend.get(
      `/field-data/project/${projectId}?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  /**
   * Get submissions by user (admin view)
   */
  getByUser: async (
    userId: string,
    page = 1,
    limit = 20
  ): Promise<{ data: FieldDataSubmissionAdmin[]; total: number }> => {
    const response = await unifiedApiClient.backend.get(
      `/field-data/user/${userId}?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  /**
   * Delete a submission (admin only)
   */
  delete: async (id: string): Promise<{ message: string }> => {
    const response = await unifiedApiClient.backend.delete(`/field-data/${id}`);
    return response.data;
  },

  /**
   * Export submissions to CSV/Excel
   */
  exportSubmissions: async (params?: {
    status?: SubmissionStatus;
    projectId?: string;
    fromDate?: string;
    toDate?: string;
    format?: 'CSV' | 'EXCEL';
  }): Promise<Blob> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/field-data/export?${searchParams.toString()}`,
      { responseType: 'blob' as any }
    );
    return response.data;
  },
};

export default fieldDataAdminService;
