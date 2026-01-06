'use client';

import { biovisionApi } from '@/lib/api-config';
import { ChevronLeft, ChevronRight, Eye, File, Grid, Image, List, RefreshCw, Search, Trash2, Video } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface MediaItem {
  id: number;
  uuid: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  type: 'image' | 'video' | 'document' | 'other';
  category: string;
  sizeFormatted: string;
  isActive: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MediaGalleryProps {
  category?: string;
  onMediaSelect?: (media: MediaItem) => void;
  onMediaDeleted?: (mediaId: number) => void;
  allowMultipleSelection?: boolean;
  className?: string;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  category,
  onMediaSelect,
  onMediaDeleted,
  allowMultipleSelection = false,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [filteredMedia, setFilteredMedia] = useState<MediaItem[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>(category || 'all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    loadMedia();
  }, [currentPage, filterCategory]);

  useEffect(() => {
    filterMedia();
  }, [mediaList, searchQuery, filterType]);

  const loadMedia = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[MEDIA-GALLERY] Loading media...', { category: filterCategory, page: currentPage });

      const response = await biovisionApi.getMediaList(
        currentPage,
        itemsPerPage,
        filterCategory !== 'all' ? filterCategory : undefined
      );

      if (response.success && response.data) {
        const mediaData = Array.isArray(response.data) ? response.data : []; // response.data is already the array
        const pagination = (response as any).pagination || { totalPages: 1 }; // Assuming pagination is directly on response

        setMediaList(mediaData);
        setTotalPages(pagination.totalPages || 1);
        console.log('[MEDIA-GALLERY] Loaded media items:', mediaData.length);
      }
    } catch (error) {
      console.error('[MEDIA-GALLERY] Failed to load media:', error);
      setError('Failed to load media files');
    } finally {
      setLoading(false);
    }
  };

  const filterMedia = () => {
    let filtered = mediaList;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(media =>
        media.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        media.filename.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(media => media.type === filterType);
    }

    setFilteredMedia(filtered);
  };

  const handleMediaClick = (media: MediaItem) => {
    if (allowMultipleSelection) {
      setSelectedMedia(prev => {
        const isSelected = prev.find(m => m.id === media.id);
        if (isSelected) {
          return prev.filter(m => m.id !== media.id);
        } else {
          return [...prev, media];
        }
      });
    } else {
      setSelectedMedia([media]);
      onMediaSelect?.(media);
    }
  };

  const handleDelete = async (media: MediaItem) => {
    if (!confirm(`Are you sure you want to delete "${media.originalName}"?`)) return;

    try {
      await biovisionApi.deleteMedia(media.id.toString());
      setMediaList(prev => prev.filter(m => m.id !== media.id));
      setSelectedMedia(prev => prev.filter(m => m.id !== media.id));
      onMediaDeleted?.(media.id);
      console.log('[MEDIA-GALLERY] Media deleted:', media.id);
    } catch (error) {
      console.error('[MEDIA-GALLERY] Delete failed:', error);
      setError('Failed to delete media file');
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-6 h-6" />;
    if (type.startsWith('video/')) return <Video className="w-6 h-6" />;
    return <File className="w-6 h-6" />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className={`media-gallery ${className}`}>
      {/* Header */}
      <div className="mb-6 p-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-semibold text-gray-900">Media Gallery</h3>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
              title="Refresh Gallery"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
              <option value="other">Others</option>
            </select>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="product">Products</option>
              <option value="content">Content</option>
              <option value="user">Users</option>
              <option value="outlet">Outlets</option>
              <option value="general">General</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search media..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>


      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 mx-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Media Grid/List */}
      <div className="px-6">
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredMedia.map((media) => {
            const isSelected = selectedMedia.find(m => m.id === media.id);
            return (
              <div
                key={media.id}
                className={`group relative border-2 rounded-lg p-2 cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleMediaClick(media)}
              >
                {/* Preview */}
                <div className="aspect-square bg-gray-100 rounded mb-2 overflow-hidden">
                  {media.type === 'image' && media.path ? (
                    <img
                      src={media.path}
                      alt={media.originalName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      {getFileIcon(media.mimeType)}
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-900 truncate" title={media.originalName}>
                    {media.originalName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {media.sizeFormatted}
                  </p>
                </div>

                {/* Actions */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded">
                  <div className="flex">
                    {media.path && (
                      <a
                        href={media.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-blue-600 hover:bg-blue-50"
                        title="View"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Eye className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(media);
                      }}
                      className="p-1 text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredMedia.map((media) => {
            const isSelected = selectedMedia.find(m => m.id === media.id);
            return (
              <div
                key={media.id}
                className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleMediaClick(media)}
              >
                {/* Preview */}
                <div className="flex-shrink-0">
                  {media.type === 'image' && media.path ? (
                    <img
                      src={media.path}
                      alt={media.originalName}
                      className="w-16 h-16 object-cover rounded border"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded border flex items-center justify-center">
                      {getFileIcon(media.mimeType)}
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {media.originalName}
                  </h4>
                  <p className="text-sm text-gray-500">
                    {media.sizeFormatted} • {media.category} • {formatDate(media.createdAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {media.path && (
                    <a
                      href={media.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      title="View"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(media);
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 mx-6 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 text-gray-600 hover:bg-gray-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-600 hover:bg-gray-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredMedia.length === 0 && (
        <div className="text-center py-12 px-6">
          <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No media found</h3>
          <p className="text-gray-500">
            {searchQuery || filterType !== 'all' || filterCategory !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Upload some files to get started'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default MediaGallery;
