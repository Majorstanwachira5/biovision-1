'use client';

import React, { useState } from 'react';
import { X, FileText, Calendar, User, Eye, Tag } from 'lucide-react';
import CommentsSection from '@/components/admin/comments/CommentsSection';

interface ContentItem {
  id: string;
  type: string;
  category?: string;
  title: string;
  slug?: string;
  excerpt: string;
  body: string;
  status: 'approved' | 'pending' | 'rejected' | 'draft' | 'published';
  author: string;
  publishedAt: string | null;
  viewCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ViewContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: ContentItem;
}

const ViewContentModal: React.FC<ViewContentModalProps> = ({
  isOpen,
  onClose,
  content
}) => {
  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
      case 'approved':
        return 'text-green-800 bg-green-100 border-green-200';
      case 'pending':
      case 'draft':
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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Background overlay */}
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>

      {/* Modal container */}
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Modal content */}
        <div className="relative w-full max-w-4xl transform rounded-[25px] bg-white p-6 sm:p-8 transition-all duration-300 ease-in-out max-h-[95vh] overflow-y-auto shadow-2xl">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Content Details</h2>
                <p className="text-sm text-gray-500">View content information</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          {/* Content Header Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(content.status)}`}>
                {content.status.charAt(0).toUpperCase() + content.status.slice(1)}
              </span>
              <span className="text-sm text-gray-600">
                ID: {content.id.slice(-8)}
              </span>
              <span className="text-sm text-gray-600 capitalize">
                Type: {content.type}
              </span>
              {content.category && (
                <span className="text-sm text-gray-600">
                  Category: {content.category}
                </span>
              )}
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.title}</h1>
            {content.slug && (
              <p className="text-sm text-gray-500 mb-2">Slug: {content.slug}</p>
            )}
          </div>

          {/* Excerpt */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Tag className="h-5 w-5" />
              Excerpt
            </h3>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-gray-700 leading-relaxed">{content.excerpt}</p>
            </div>
          </div>

          {/* Content Body */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Content Body
            </h3>
            <div className="p-4 bg-white border border-gray-200 rounded-lg max-h-96 overflow-y-auto">
              <div 
                className="prose max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: content.body || '<p>No content body available.</p>'
                }}
              />
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            
            {/* Author & Dates */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <User className="h-5 w-5" />
                Author & Dates
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Author:</span>
                  <span className="font-medium text-gray-900">{content.author}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="font-medium text-gray-900">{formatDate(content.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Updated:</span>
                  <span className="font-medium text-gray-900">{formatDate(content.updatedAt)}</span>
                </div>
                {content.publishedAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Published:</span>
                    <span className="font-medium text-gray-900">{formatDate(content.publishedAt)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Statistics */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Statistics
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Views:</span>
                  <span className="font-medium text-gray-900">{content.viewCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Comments:</span>
                  <span className="font-medium text-gray-900">{content.commentCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(content.status)}`}>
                    {content.status.charAt(0).toUpperCase() + content.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="mb-6">
            <CommentsSection 
              contentId={content.id}
              onCommentCountChange={(count) => {
                // Update comment count in parent if needed
                console.log(`Comments updated: ${count}`);
              }}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewContentModal;