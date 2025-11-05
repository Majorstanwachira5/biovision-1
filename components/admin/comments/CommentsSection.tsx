'use client';

import React, { useState, useEffect } from 'react';
import { MessageCircle, User, Clock, CheckCircle, XCircle, AlertCircle, Reply, Loader2 } from 'lucide-react';
import { commentsService, Comment } from '@/lib/api/commentsService';

interface CommentsSectionProps {
  contentId: string;
  onCommentCountChange?: (count: number) => void;
}

const CommentsSection: React.FC<CommentsSectionProps> = ({ contentId, onCommentCountChange }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    loadComments();
  }, [contentId]);

  const loadComments = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const commentsData = await commentsService.getContentComments(contentId);
      setComments(commentsData);
      onCommentCountChange?.(commentsData.length);
    } catch (err) {
      // Comments service is optional, don't show error to user
      console.warn('Comments service unavailable:', err);
      setComments([]);
      onCommentCountChange?.(0);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (commentId: string, newStatus: 'approved' | 'pending' | 'rejected') => {
    setUpdatingStatus(commentId);
    
    try {
      const success = await commentsService.updateCommentStatus(commentId, newStatus);
      
      if (success) {
        setComments(prev => prev.map(comment => 
          comment.id === commentId 
            ? { ...comment, status: newStatus }
            : comment
        ));
      } else {
        setError('Failed to update comment status');
      }
    } catch (err) {
      setError('Failed to update comment status');
      console.error('Error updating comment status:', err);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-800 bg-green-100 border-green-200';
      case 'pending':
        return 'text-yellow-800 bg-yellow-100 border-yellow-200';
      case 'rejected':
        return 'text-red-800 bg-red-100 border-red-200';
      default:
        return 'text-gray-800 bg-gray-100 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading comments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-center gap-2 text-yellow-700">
          <AlertCircle className="h-5 w-5" />
          <span>Comments service temporarily unavailable</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Comments ({comments.length})
        </h3>
      </div>

      {comments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No comments yet</p>
          <p className="text-sm mt-1">Comments will appear here when users engage with this content.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border border-gray-200 rounded-lg p-4 bg-white">
              {/* Comment Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-full">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{comment.authorName}</div>
                    <div className="text-sm text-gray-500">{comment.authorEmail}</div>
                    <div className="text-xs text-gray-400">{formatDate(comment.createdAt)}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(comment.status)}`}>
                    {comment.status.charAt(0).toUpperCase() + comment.status.slice(1)}
                  </span>
                  {getStatusIcon(comment.status)}
                </div>
              </div>

              {/* Comment Content */}
              <div className="mb-4">
                <p className="text-gray-700 leading-relaxed">{comment.content}</p>
              </div>

              {/* Comment Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  {comment.replies && comment.replies.length > 0 && (
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Reply className="h-3 w-3" />
                      {comment.replies.length} replies
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {updatingStatus === comment.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                  ) : (
                    <>
                      {comment.status !== 'approved' && (
                        <button
                          onClick={() => handleStatusChange(comment.id, 'approved')}
                          className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                        >
                          Approve
                        </button>
                      )}
                      {comment.status !== 'pending' && (
                        <button
                          onClick={() => handleStatusChange(comment.id, 'pending')}
                          className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors"
                        >
                          Pending
                        </button>
                      )}
                      {comment.status !== 'rejected' && (
                        <button
                          onClick={() => handleStatusChange(comment.id, 'rejected')}
                          className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentsSection;