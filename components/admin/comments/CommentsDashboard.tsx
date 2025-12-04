'use client';

import { Comment } from '@/lib/api/commentsService';
import { CheckCircle, Clock, MessageCircle, TrendingUp, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface CommentStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  todayCount: number;
  growthRate: number;
}

const CommentsDashboard: React.FC = () => {
  const [stats, setStats] = useState<CommentStats>({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    todayCount: 0,
    growthRate: 0
  });
  const [recentComments, setRecentComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCommentsData();
  }, []);

  const loadCommentsData = async () => {
    setLoading(true);
    try {
      // Fetch comments stats from backend
      // Note: This endpoint may need to be created on backend if it doesn't exist
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://139.59.165.92:5000'}/comments/stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const statsData = data.data || data;

        setStats({
          total: statsData.total || 0,
          approved: statsData.approved || 0,
          pending: statsData.pending || 0,
          rejected: statsData.rejected || statsData.spam || 0,
          todayCount: statsData.todayCount || 0,
          growthRate: statsData.growthRate || 0
        });
      } else {
        // If endpoint doesn't exist, set zeros
        setStats({
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          todayCount: 0,
          growthRate: 0
        });
      }

      setRecentComments([]);
    } catch (error) {
      console.error('Error loading comments data:', error);
      // Set zeros on error
      setStats({
        total: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
        todayCount: 0,
        growthRate: 0
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Comments</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <MessageCircle className="h-8 w-8 text-blue-600" />
          </div>
          <div className="mt-2 flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600">{stats.growthRate}%</span>
            <span className="text-gray-500 ml-1">growth rate</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            </div>
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Recent Comments */}
      <div className="bg-white rounded-lg shadow border">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Comments Activity</h3>
        </div>
        <div className="p-6">
          {recentComments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No recent comments</p>
              <p className="text-sm mt-1">Comment activity will appear here as users engage with content.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentComments.slice(0, 5).map((comment) => (
                <div key={comment.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{comment.authorName}</span>
                      <span className="text-sm text-gray-500">commented on content</span>
                    </div>
                    <p className="text-sm text-gray-700 mt-1">{comment.content.substring(0, 100)}...</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    comment.status === 'approved' ? 'bg-green-100 text-green-800' :
                    comment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {comment.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentsDashboard;
