/**
 * Data Quality Score API Service
 * Quality assessment and scoring for field data submissions
 */

import { unifiedApiClient } from '../api/client/axios-client';
import type {
  SubmissionQualityScore,
  ProjectQualityStats,
  UserQualityStats,
  QualityScoreQuery,
} from '../../types/analytics';

export const dataQualityService = {
  /**
   * Get quality score for a specific submission
   */
  getSubmissionScore: async (submissionId: string): Promise<SubmissionQualityScore> => {
    const response = await unifiedApiClient.backend.get(
      `/data-quality-score/submission/${submissionId}`
    );
    return response.data;
  },

  /**
   * Calculate/recalculate quality score for a submission
   */
  calculateSubmissionScore: async (submissionId: string): Promise<SubmissionQualityScore> => {
    const response = await unifiedApiClient.backend.post(
      `/data-quality-score/submission/${submissionId}/calculate`,
      {}
    );
    return response.data;
  },

  /**
   * Get quality statistics for a project
   */
  getProjectStats: async (projectId: string, params?: QualityScoreQuery): Promise<ProjectQualityStats> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/data-quality-score/project/${projectId}/stats?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get quality statistics for a user
   */
  getUserStats: async (userId: string, params?: QualityScoreQuery): Promise<UserQualityStats> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/data-quality-score/user/${userId}/stats?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get overall quality score trends
   */
  getQualityTrends: async (startDate?: string, endDate?: string): Promise<any> => {
    const searchParams = new URLSearchParams();
    if (startDate) searchParams.append('startDate', startDate);
    if (endDate) searchParams.append('endDate', endDate);

    const response = await unifiedApiClient.backend.get(
      `/data-quality-score/trends?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get low quality submissions for review
   */
  getLowQualitySubmissions: async (threshold = 60, limit = 50): Promise<any> => {
    const response = await unifiedApiClient.backend.get(
      `/data-quality-score/low-quality?threshold=${threshold}&limit=${limit}`
    );
    return response.data;
  },
};

export default dataQualityService;
