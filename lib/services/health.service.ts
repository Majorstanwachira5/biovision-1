/**
 * Health Service
 * Handles health check API calls
 */

import { apiRequest } from './api-client';

export const healthService = {
  /**
   * GET /
   * Health check
   */
  async checkHealth(): Promise<{ status: string; message: string }> {
    return apiRequest<{ status: string; message: string }>(
      '/',
      {},
      false // No auth required
    );
  },
};
