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
  private baseUrl = 'http://139.59.165.92:5017';

  async getContentComments(contentId: string): Promise<Comment[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/content/${contentId}/comments`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Handle 401 and other errors gracefully
        if (response.status === 401) {
          console.warn('Comments API: Authentication required');
          return [];
        }
        if (response.status === 404) {
          console.warn('Comments API: Content not found');
          return [];
        }
        console.warn(`Comments API error: ${response.status}`);
        return [];
      }

      const result: CommentsResponse = await response.json();
      
      if (result.success) {
        return result.data;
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
      const response = await fetch(`${this.baseUrl}/api/v1/content/${contentId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commentData),
      });

      if (!response.ok) {
        console.warn(`Comments API error: ${response.status}`);
        return null;
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.warn('Comments service unavailable:', error);
      return null;
    }
  }

  async updateCommentStatus(commentId: string, status: 'approved' | 'pending' | 'rejected'): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/comments/${commentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        console.warn(`Comments API error: ${response.status}`);
      }
      
      return response.ok;
    } catch (error) {
      console.warn('Comments service unavailable:', error);
      return false;
    }
  }
}

export const commentsService = new CommentsService();
export type { Comment, CommentsResponse };