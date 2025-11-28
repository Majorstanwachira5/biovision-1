/**
 * Comment Service
 * Handles all comment-related API calls
 */

import type {
    Comment,
    CreateCommentRequest,
    UpdateCommentStatusRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const commentService = {
  /**
   * GET /content/{contentId}/comments
   * Get comments for content
   */
  async getComments(contentId: string): Promise<Comment[]> {
    return apiRequest<Comment[]>(`/content/${contentId}/comments`);
  },

  /**
   * POST /content/{contentId}/comments
   * Create a comment on content
   */
  async createComment(contentId: string, data: CreateCommentRequest): Promise<Comment> {
    return apiRequest<Comment>(
      `/content/${contentId}/comments`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /comments/{id}/status
   * Update comment status (Admin only)
   */
  async updateStatus(commentId: string, data: UpdateCommentStatusRequest): Promise<Comment> {
    return apiRequest<Comment>(
      `/comments/${commentId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /comments/{id}
   * Delete a comment (Admin only)
   */
  async deleteComment(commentId: string): Promise<void> {
    return apiRequest<void>(
      `/comments/${commentId}`,
      {
        method: 'DELETE',
      }
    );
  },
};
