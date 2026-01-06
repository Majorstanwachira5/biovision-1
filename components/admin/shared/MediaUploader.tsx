'use client';

import { biovisionApi } from '@/lib/api-config';
import { getMediaUrl } from '@/lib/media-utils';
import { uploadUtils } from '@/lib/upload-utils';
import { AlertCircle, Eye, File, Image, Trash2, Upload, Video, X } from 'lucide-react';
import React, { useRef, useState } from 'react';

export interface MediaItem {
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
}

interface MediaUploaderProps {
  category: string; // product, content, user, outlet, etc.
  onMediaUploaded?: (media: MediaItem) => void;
  onMediaDeleted?: (mediaId: number) => void;
  allowMultiple?: boolean;
  allowedTypes?: string[]; // ['image/*', 'video/*', etc.]
  maxSize?: number; // in bytes
  existingMedia?: MediaItem[];
  className?: string;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  category,
  onMediaUploaded,
  onMediaDeleted,
  allowMultiple = false,
  allowedTypes = ['image/*', 'video/*'],
  maxSize = 10 * 1024 * 1024, // 10MB default
  existingMedia = [],
  className = ''
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mediaList, setMediaList] = useState<MediaItem[]>(existingMedia);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);

    if (!allowMultiple && fileArray.length > 1) {
      setError('Only one file is allowed');
      return;
    }

    for (const file of fileArray) {
      await uploadFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    // Validate file
    const validation = uploadUtils.validateFile(file, allowedTypes, maxSize);
    if (!validation.valid) {
      setError(validation.error!);
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      console.log('[MEDIA-UPLOADER] Uploading file:', file.name, 'to category:', category, 'size:', (file.size / 1024 / 1024).toFixed(2) + 'MB');

      // Better progress simulation based on file size
      const fileSize = file.size;
      const isLargeFile = fileSize > 5 * 1024 * 1024; // 5MB
      const progressStep = isLargeFile ? 5 : 15;
      const progressDelay = isLargeFile ? 500 : 200;

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + progressStep, 85));
      }, progressDelay);

      const metadata = {
        uploadedAt: new Date().toISOString(),
        originalSize: file.size,
        uploadedBy: 'admin'
      };

      // Use optimized upload with compression if needed
      let processedFile = file;
      if (uploadUtils.shouldCompress(file)) {
        console.log('[MEDIA-UPLOADER] Compressing image before upload');
        processedFile = await uploadUtils.compressImage(file);
        console.log('[MEDIA-UPLOADER] Compressed from', uploadUtils.formatFileSize(file.size), 'to', uploadUtils.formatFileSize(processedFile.size));
      }

      // Upload with uppercase category as API expects (GENERAL, PRODUCT, etc.)
      const response = await biovisionApi.uploadMedia(processedFile, category.toUpperCase(), metadata);

      clearInterval(progressInterval);
      setUploadProgress(100);

      console.log('[MEDIA-UPLOADER] Upload response:', JSON.stringify(response, null, 2));

      if (response && response.success && response.data) {
        const data = response.data;

        console.log('[MEDIA-UPLOADER] Upload successful!');
        console.log('[MEDIA-UPLOADER] File URL:', data.url);
        console.log('[MEDIA-UPLOADER] File ID:', data.id);

        // Map API response to MediaItem format
        const newMedia: MediaItem = {
          id: data.id || Date.now(),
          uuid: data.id || `temp-${Date.now()}`, // API uses id as uuid
          filename: data.filename || file.name,
          originalName: data.originalName || file.name,
          mimeType: data.mimeType || file.type,
          size: data.size || file.size,
          path: getMediaUrl(data.url || data.path || ''), // Use CDN-aware URL helper
          type: data.mediaType === 'IMAGE' ? 'image' :
                data.mediaType === 'VIDEO' ? 'video' :
                data.mediaType === 'DOCUMENT' ? 'document' : 'other',
          category: data.category || category,
          sizeFormatted: formatFileSize(data.size || file.size),
          isActive: data.isActive !== undefined ? data.isActive : true,
          isPublic: data.isPublic !== undefined ? data.isPublic : true,
          createdAt: data.createdAt || new Date().toISOString()
        };

        console.log('[MEDIA-UPLOADER] Generated media item:', {
          originalUrl: data.url || data.path,
          processedUrl: newMedia.path,
          filename: newMedia.filename,
          type: newMedia.type
        });

        setMediaList(prev => [...prev, newMedia]);
        onMediaUploaded?.(newMedia);
      }

    } catch (error) {
      console.error('[MEDIA-UPLOADER] Upload failed:', error);

      let errorMessage = 'Upload failed';
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('AbortError')) {
          errorMessage = 'Upload timed out. Please try a smaller file or check your connection.';
        } else if (error.message.includes('413') || error.message.includes('too large')) {
          errorMessage = 'File too large. Please reduce file size and try again.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else {
          errorMessage = error.message;
        }
      }

      setError(errorMessage);
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 1000); // Keep progress visible briefly
    }
  };

  const handleDelete = async (mediaId: number) => {
    if (!confirm('Are you sure you want to delete this media file?')) return;

    try {
      await biovisionApi.deleteMedia(mediaId.toString());
      setMediaList(prev => prev.filter(m => m.id !== mediaId));
      onMediaDeleted?.(mediaId);
      console.log('[MEDIA-UPLOADER] Media deleted:', mediaId);
    } catch (error) {
      console.error('[MEDIA-UPLOADER] Delete failed:', error);
      setError('Failed to delete media file');
    }
  };

  const formatFileSize = uploadUtils.formatFileSize;

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (type.startsWith('video/')) return <Video className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  return (
    <div className={`media-uploader ${className}`}>
      {/* Upload Area */}
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
        onDrop={(e) => {
          e.preventDefault();
          handleFileSelect(e.dataTransfer.files);
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        {uploading ? (
          <div className="space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-sm text-gray-600">Uploading... {uploadProgress}%</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-sm font-medium text-gray-900">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              JPG, PNG, JPEG, WEBP, PDF up to {formatFileSize(maxSize)}
            </p>
          </div>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileSelect(e.target.files)}
        accept={allowedTypes.join(',')}
        multiple={allowMultiple}
        className="hidden"
      />

      {/* Error Message */}
      {error && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Media List */}
      {mediaList.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Uploaded Media</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {mediaList.map((media) => (
              <div
                key={media.id}
                className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
              >
                {/* Preview */}
                <div className="flex-shrink-0">
                  {media.type === 'image' && media.path ? (
                    <img
                      src={media.path.startsWith('http') ? media.path : `${process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://35.176.76.88:5000'}${media.path.startsWith('/') ? media.path : '/api/v1/media/file/' + media.path}`}
                      alt={media.originalName}
                      className="w-12 h-12 object-cover rounded border"
                      crossOrigin="anonymous"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center">
                      {getFileIcon(media.mimeType)}
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {media.originalName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {media.sizeFormatted} • {media.category}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {media.path && (
                    <a
                      href={media.path.startsWith('http') ? media.path : `${process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://35.176.76.88:5000'}${media.path.startsWith('/') ? media.path : '/api/v1/media/file/' + media.path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(media.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaUploader;
