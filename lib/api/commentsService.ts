import { biovisionApi } from '../api-config';

interface Comment {
  id: string;
  contentId: string;
  content: string;
  authorName: string;
  authorEmail: string;
  parentId: string | null;
  status: 'approved' | 'pending' | 'rejected';
  createdAt: string;
  updatedAt: string;
  replies: string[];
}

interface CommentsResponse {
  success: boolean;
  data: Comment[];
}

class CommentsService {
  async getContentComments(contentId: string): Promise<Comment[]> {
    try {
      const response = await biovisionApi.getContentComments(contentId);
      
      if (response.success) {
        return response.data;
      } else {
        console.warn('Comments API: Request unsuccessful');
        return [];
      }
    } catch (error) {
      console.warn('Comments service unavailable:', error);
      return [];
    }
  }

  async createComment(contentId: string, commentData: {
    content: string;
    authorName: string;
    authorEmail: string;
    parentId?: string;
  }): Promise<Comment | null> {
    try {
      const response = await biovisionApi.createComment(contentId, commentData);

      if (response.success) {
        return response.data;
      } else {
        console.warn(`Comments API error: ${response.message}`);
        return null;
      }
    } catch (error) {
      console.warn('Comments service unavailable:', error);
      return null;
    }
  }

  async updateCommentStatus(commentId: string, status: 'approved' | 'pending' | 'rejected'): Promise<boolean> {
    try {
      const response = await biovisionApi.updateCommentStatus(commentId, status);
      
      if (!response.success) {
        console.warn(`Comments API error: ${response.message}`);
      }
      
      return response.success;
    } catch (error) {
      console.warn('Comments service unavailable:', error);
      return false;
    }
  }
}

export const commentsService = new CommentsService();
export type { Comment, CommentsResponse };