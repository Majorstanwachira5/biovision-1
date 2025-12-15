/**
 * Unified API Client Exports
 * Main entry point for the unified Axios-based API layer
 */

// Core client
export { UnifiedApiClient, unifiedApiClient } from './axios-client';

// Configuration
export { API_CONFIG } from './config';

// Types
export type {
    ApiError, ApiResponse, LegacyApiResponse, MediaListResponse, MediaUploadResponse, PaginationMeta,
    RequestConfig,
    ServiceConfig,
    UnifiedApiConfig
} from './types';

// Services
export { mediaHelpers, unifiedMediaService } from '../services/media.service';

// Backward compatible exports
export { mediaHelpers as legacyMediaHelpers, mediaService } from '../mediaService.unified';

// Default export is the main client
export default unifiedApiClient;
