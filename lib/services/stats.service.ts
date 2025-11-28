/**
 * Stats Service
 * Handles platform statistics API calls
 */

import type { PlatformStats } from '@/types/api';
import { apiRequest } from './api-client';

export const statsService = {
  /**
   * GET /stats
   * Get platform statistics
   */
  async getStats(): Promise<PlatformStats> {
    return apiRequest<PlatformStats>('/stats');
  },
};
