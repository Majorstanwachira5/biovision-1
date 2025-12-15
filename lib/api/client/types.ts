/**
 * Unified API Client Types
 * Shared types for the unified Axios-based API layer
 */

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
    requestId?: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface RequestConfig {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  skipAuth?: boolean;
  skipLogging?: boolean;
  signal?: AbortSignal;
}

export interface ServiceConfig {
  baseURL: string;
  timeout: number;
  apiKey?: string;
  requiresAuth: boolean;
  retries: number;
  retryDelay: number;
}

export interface UnifiedApiConfig {
  services: {
    backend: ServiceConfig;
    userService: ServiceConfig;
    mediaService: ServiceConfig;
    auditService: ServiceConfig;
    notificationService: ServiceConfig;
    supportService: ServiceConfig;
  };
  global: {
    enableLogging: boolean;
    logLevel: 'minimal' | 'detailed';
    defaultTimeout: number;
    defaultRetries: number;
    defaultRetryDelay: number;
  };
}

export interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: any;
  service?: string;
  requestId?: string;
}

// Legacy compatibility types
export interface LegacyApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface MediaUploadResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
    url: string;
    thumbnailUrl?: string;
    category: 'image' | 'video' | 'document';
    createdAt: string;
    updatedAt: string;
    metadata?: {
      width?: number;
      height?: number;
      duration?: number;
      format?: string;
    };
  };
}

export interface MediaListResponse {
  success: boolean;
  data: {
    files: Array<{
      id: string;
      filename: string;
      originalName: string;
      mimetype: string;
      size: number;
      url: string;
      thumbnailUrl?: string;
      category: 'image' | 'video' | 'document';
      createdAt: string;
      updatedAt: string;
      metadata?: any;
    }>;
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
