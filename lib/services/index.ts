/**
 * Unified API Services - Main Export
 * 
 * This file exports all API services and types for easy importing throughout the application.
 * 
 * Usage:
 * import { unifiedApi, useProducts, useUsers } from '@/lib/services';
 */

// Export the main API service
export { unifiedApi, default } from './unifiedApiService';

// Export all types
export type {
  ApiResponse,
  PaginationParams,
  User,
  Product,
  ProductImage,
  OutletProductAvailability,
  Outlet,
  Content,
  Event,
  Survey,
  SurveyQuestion,
  Newsletter,
  Comment,
  Media,
  AuditLog,
  Submission,
  Role,
  SiteContent,
  Stats,
  ContactSubmission,
} from './unifiedApiService';

// Export individual service modules for direct access
export {
  authApi,
  userApi,
  roleApi,
  productApi,
  outletApi,
  availabilityApi,
  contentApi,
  commentApi,
  eventApi,
  surveyApi,
  newsletterApi,
  mediaApi,
  auditApi,
  submissionApi,
  searchApi,
  notificationApi,
  settingsApi,
  siteContentApi,
  statsApi,
  contactApi,
} from './unifiedApiService';

// Export all hooks
export {
  // Users
  useUsers,
  useUser,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  
  // Roles
  useRoles,
  
  // Products
  useProducts,
  useProduct,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  
  // Outlets
  useOutlets,
  useNearbyOutlets,
  
  // Content
  useContent,
  useCreateContent,
  
  // Events
  useEvents,
  useCreateEvent,
  
  // Surveys
  useSurveys,
  useCreateSurvey,
  
  // Media
  useMedia,
  useUploadMedia,
  
  // Audit
  useAuditLogs,
  
  // Stats
  useStats,
  
  // Newsletters
  useNewsletters,
  
  // Submissions
  useSubmissions,
  
  // Search
  useSearch,
} from '../hooks/useUnifiedApi';
