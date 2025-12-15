/**
 * Backward Compatible Media Service
 * Wrapper that maintains exact API compatibility with the original mediaService
 * Uses the new unified client under the hood
 */

import type { MediaListResponse, MediaUploadResponse } from './client/types';
import type { MediaFile } from './services/media.service';
import { mediaHelpers as newMediaHelpers, unifiedMediaService } from './services/media.service';

// Re-export types for backward compatibility
export type { MediaFile, MediaListResponse, MediaUploadResponse };

// Maintain the exact same interface as the original mediaService
export const mediaService = {
  /**
   * Upload a single file (image, video, or document)
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async uploadFile(file: File, category?: 'image' | 'video' | 'document'): Promise<MediaUploadResponse> {
    return unifiedMediaService.uploadFile({ file, category });
  },

  /**
   * Upload multiple files
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async uploadFiles(files: File[], category?: 'image' | 'video' | 'document'): Promise<{
    success: boolean;
    results: MediaUploadResponse[];
  }> {
    return unifiedMediaService.uploadFiles(files, category);
  },

  /**
   * Get list of media files with pagination and filtering
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async getFiles(params?: {
    page?: number;
    limit?: number;
    category?: 'image' | 'video' | 'document';
    search?: string;
    sortBy?: 'createdAt' | 'filename' | 'size';
    sortOrder?: 'asc' | 'desc';
  }): Promise<MediaListResponse> {
    return unifiedMediaService.getFiles(params);
  },

  /**
   * Get a specific media file by ID
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async getFileById(id: string): Promise<{ success: boolean; data: MediaFile }> {
    return unifiedMediaService.getFileById(id);
  },

  /**
   * Update media file metadata
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async updateFile(id: string, updates: {
    filename?: string;
    category?: 'image' | 'video' | 'document';
    metadata?: any;
  }): Promise<{ success: boolean; data: MediaFile }> {
    return unifiedMediaService.updateFile(id, updates);
  },

  /**
   * Delete a media file
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async deleteFile(id: string): Promise<{ success: boolean; message: string }> {
    return unifiedMediaService.deleteFile(id);
  },

  /**
   * Delete multiple files
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async deleteFiles(ids: string[]): Promise<{
    success: boolean;
    results: { id: string; success: boolean; message?: string }[];
  }> {
    return unifiedMediaService.deleteFiles(ids);
  },

  /**
   * Get media file URL for display
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  getFileUrl(filename: string): string {
    return unifiedMediaService.getFileUrl(filename);
  },

  /**
   * Get thumbnail URL for images and videos
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  getThumbnailUrl(filename: string): string {
    return unifiedMediaService.getThumbnailUrl(filename);
  },

  /**
   * Generate a download link for a file
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  getDownloadUrl(id: string): string {
    return unifiedMediaService.getDownloadUrl(id);
  },

  /**
   * Health check for media service
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return unifiedMediaService.healthCheck();
  },

  /**
   * Get media service statistics
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async getStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    byCategory: Record<string, number>;
    byType: Record<string, number>;
  }> {
    return unifiedMediaService.getStats();
  },

  /**
   * Upload image for specific entity (content, product, outlet, etc.)
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async uploadEntityImage(
    file: File,
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId?: string
  ): Promise<MediaUploadResponse> {
    return unifiedMediaService.uploadEntityImage(file, entityType, entityId);
  },

  /**
   * Upload video for specific entity
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async uploadEntityVideo(
    file: File,
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId?: string
  ): Promise<MediaUploadResponse> {
    return unifiedMediaService.uploadEntityVideo(file, entityType, entityId);
  },

  /**
   * Get media files for a specific entity
   * BACKWARD COMPATIBLE: Maintains exact same signature
   */
  async getEntityMedia(
    entityType: 'content' | 'product' | 'outlet' | 'event' | 'newsletter',
    entityId: string,
    category?: 'image' | 'video'
  ): Promise<MediaListResponse> {
    return unifiedMediaService.getEntityMedia(entityType, entityId, category);
  },
};

// Helper functions for common media operations
// BACKWARD COMPATIBLE: Maintains exact same interface
export const mediaHelpers = {
  /**
   * Check if file type is supported
   */
  isFileTypeSupported(file: File): boolean {
    return newMediaHelpers.isFileTypeSupported(file);
  },

  /**
   * Get file category from MIME type
   */
  getFileCategory(file: File): 'image' | 'video' | 'document' {
    return newMediaHelpers.getFileCategory(file);
  },

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    return newMediaHelpers.formatFileSize(bytes);
  },

  /**
   * Validate file size (default max 50MB)
   */
  validateFileSize(file: File, maxSizeMB = 50): { valid: boolean; message?: string } {
    return newMediaHelpers.validateFileSize(file, maxSizeMB);
  },

  /**
   * Create a preview URL for local files (before upload)
   */
  createPreviewUrl(file: File): string {
    return newMediaHelpers.createPreviewUrl(file);
  },

  /**
   * Cleanup preview URL to prevent memory leaks
   */
  cleanupPreviewUrl(url: string): void {
    return newMediaHelpers.cleanupPreviewUrl(url);
  },
};

export default mediaService;
