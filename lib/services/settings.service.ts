/**
 * Settings Service
 * Handles user settings and preferences API calls
 */

import type { BlockedUser, UserSettings } from '@/types/api';
import { apiRequest } from './api-client';

export const settingsService = {
  /**
   * GET /api/settings
   * Get user settings
   */
  async getSettings(): Promise<UserSettings> {
    return apiRequest<UserSettings>('/api/settings');
  },

  /**
   * GET /api/blocked-users
   * Get blocked users
   */
  async getBlockedUsers(): Promise<BlockedUser[]> {
    return apiRequest<BlockedUser[]>('/api/blocked-users');
  },

  /**
   * POST /api/blocked-users
   * Block a user
   */
  async blockUser(userId: string): Promise<BlockedUser> {
    return apiRequest<BlockedUser>(
      '/api/blocked-users',
      {
        method: 'POST',
        body: JSON.stringify({ blocked_user_id: userId }),
      }
    );
  },

  /**
   * DELETE /api/blocked-users/{userId}
   * Unblock a user
   */
  async unblockUser(userId: string): Promise<void> {
    return apiRequest<void>(
      `/api/blocked-users/${userId}`,
      {
        method: 'DELETE',
      }
    );
  },
};
