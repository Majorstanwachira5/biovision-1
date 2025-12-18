/**
 * Supervisor Analytics API Service
 * Team performance and project progress tracking for admins
 */

import { unifiedApiClient } from '../api/client/axios-client';
import type {
  TeamPerformanceResponse,
  TeamPerformanceQuery,
  ProjectProgressResponse,
  ProjectProgressQuery,
  PendingApprovalsResponse,
} from '../../types/analytics';

export const supervisorAnalyticsService = {
  /**
   * Get team performance metrics
   */
  getTeamPerformance: async (params?: TeamPerformanceQuery): Promise<TeamPerformanceResponse> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/supervisor-analytics/team-performance?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get project progress tracking
   */
  getProjectProgress: async (params?: ProjectProgressQuery): Promise<ProjectProgressResponse> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/supervisor-analytics/project-progress?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get individual user performance metrics
   */
  getUserPerformance: async (userId: string, projectId?: string): Promise<any> => {
    const params = projectId ? `?projectId=${projectId}` : '';
    const response = await unifiedApiClient.backend.get(
      `/supervisor-analytics/user/${userId}/performance${params}`
    );
    return response.data;
  },

  /**
   * Get pending approvals queue
   */
  getPendingApprovals: async (projectId?: string): Promise<PendingApprovalsResponse> => {
    const params = projectId ? `?projectId=${projectId}` : '';
    const response = await unifiedApiClient.backend.get(
      `/supervisor-analytics/pending-approvals${params}`
    );
    return response.data;
  },

  /**
   * Get team activity timeline
   */
  getTeamActivity: async (startDate?: string, endDate?: string): Promise<any> => {
    const searchParams = new URLSearchParams();
    if (startDate) searchParams.append('startDate', startDate);
    if (endDate) searchParams.append('endDate', endDate);

    const response = await unifiedApiClient.backend.get(
      `/supervisor-analytics/team-activity?${searchParams.toString()}`
    );
    return response.data;
  },
};

export default supervisorAnalyticsService;
