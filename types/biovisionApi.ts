// BioVision API Types and Interfaces
// Based on http://139.59.165.92:5017/api-docs specifications

// ===== Common Types =====
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
    totalPages: number;
  };
}

export interface SortParams {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams {
  search?: string;
  query?: string;
}

// ===== Product Related Types =====
export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  productsCount?: number;
}

export interface CreateProductCategoryRequest {
  name: string;
  description?: string;
  parentId?: string;
  isActive?: boolean;
}

export interface UpdateProductCategoryRequest {
  name?: string;
  description?: string;
  parentId?: string;
  isActive?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  short_description?: string;
  certification_status?: string;
  certification_body?: string;
  certification_id?: string;
  certification_valid_until?: string;
  categoryId: string;
  category?: ProductCategory;
  images?: string[];
  price?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  short_description?: string;
  certification_status?: string;
  certification_body?: string;
  certification_id?: string;
  certification_valid_until?: string;
  categoryId: string;
  price?: number;
  images?: string[];
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  short_description?: string;
  certification_status?: string;
  certification_body?: string;
  certification_id?: string;
  certification_valid_until?: string;
  categoryId?: string;
  price?: number;
  images?: string[];
}

// ===== Outlet Related Types =====
export interface OutletOperationHours {
  id: string;
  outletId: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  openTime: string; // HH:mm format
  closeTime: string; // HH:mm format
  isClosed: boolean;
  isActive: boolean;
}

export interface Outlet {
  id: string;
  name: string;
  description?: string;
  address?: string;
  region?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  email?: string;
  website?: string;
  images?: string[];
  operationHours?: OutletOperationHours[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOutletRequest {
  name: string;
  description?: string;
  address?: string;
  region?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  email?: string;
  website?: string;
}

export interface UpdateOutletRequest {
  name?: string;
  description?: string;
  address?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  email?: string;
  website?: string;
}

export interface CreateOperationHoursRequest {
  outletId: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  openTime: string;
  closeTime: string;
  isClosed?: boolean;
}

export interface UpdateOperationHoursRequest {
  dayOfWeek?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
}

// ===== Event Related Types =====
export interface EventCategory {
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  eventsCount?: number;
}

export interface CreateEventCategoryRequest {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface UpdateEventCategoryRequest {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  short_description?: string;
  categoryId: string;
  category?: EventCategory;
  startDate: string;
  endDate?: string;
  location?: string;
  venue?: string;
  maxAttendees?: number;
  currentAttendees?: number;
  registrationFee?: number;
  images?: string[];
  isActive: boolean;
  isPaid: boolean;
  isOnline: boolean;
  meetingLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  short_description?: string;
  categoryId: string;
  startDate: string;
  endDate?: string;
  location?: string;
  venue?: string;
  maxAttendees?: number;
  registrationFee?: number;
  isPaid?: boolean;
  isOnline?: boolean;
  meetingLink?: string;
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  short_description?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  venue?: string;
  maxAttendees?: number;
  registrationFee?: number;
  isPaid?: boolean;
  isOnline?: boolean;
  meetingLink?: string;
}

// ===== Content Related Types =====
export interface ContentCategory {
  id: string;
  name: string;
  description?: string;
  slug: string;
  parentId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  contentsCount?: number;
}

export interface CreateContentCategoryRequest {
  name: string;
  description?: string;
  slug?: string;
  parentId?: string;
}

export interface UpdateContentCategoryRequest {
  name?: string;
  description?: string;
  slug?: string;
  parentId?: string;
}

export interface ContentTag {
  id: string;
  name: string;
  slug: string;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  contentsCount?: number;
}

export interface CreateContentTagRequest {
  name: string;
  slug?: string;
  color?: string;
}

export interface UpdateContentTagRequest {
  name?: string;
  slug?: string;
  color?: string;
}

export interface Content {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  slug: string;
  categoryId?: string;
  category?: ContentCategory;
  tags?: ContentTag[];
  authorId?: string;
  featuredImage?: string;
  images?: string[];
  status: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  isFeature: boolean;
  viewsCount?: number;
  likesCount?: number;
  sharesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContentRequest {
  title: string;
  content: string;
  excerpt?: string;
  slug?: string;
  categoryId?: string;
  tagIds?: string[];
  authorId?: string;
  featuredImage?: string;
  status?: 'draft' | 'published';
  publishedAt?: string;
  isFeature?: boolean;
}

export interface UpdateContentRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  slug?: string;
  categoryId?: string;
  tagIds?: string[];
  authorId?: string;
  featuredImage?: string;
  status?: 'draft' | 'published' | 'archived';
  publishedAt?: string;
  isFeature?: boolean;
}

// ===== Newsletter Related Types =====
export interface NewsletterSubscriber {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  subscribedAt: string;
  unsubscribedAt?: string;
  interests?: string[];
  metadata?: Record<string, any>;
}

export interface CreateSubscriberRequest {
  email: string;
  firstName?: string;
  lastName?: string;
  interests?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateSubscriberRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  interests?: string[];
  metadata?: Record<string, any>;
}

export interface Newsletter {
  id: string;
  subject: string;
  content: string;
  htmlContent?: string;
  templateId?: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  scheduledAt?: string;
  sentAt?: string;
  recipientCount?: number;
  openCount?: number;
  clickCount?: number;
  bounceCount?: number;
  unsubscribeCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNewsletterRequest {
  subject: string;
  content: string;
  htmlContent?: string;
  templateId?: string;
  scheduledAt?: string;
  recipientSegments?: string[];
}

export interface UpdateNewsletterRequest {
  subject?: string;
  content?: string;
  htmlContent?: string;
  templateId?: string;
  scheduledAt?: string;
  status?: 'draft' | 'scheduled';
}

export interface NewsletterLog {
  id: string;
  newsletterId: string;
  subscriberId: string;
  action: 'sent' | 'opened' | 'clicked' | 'bounced' | 'unsubscribed';
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

// ===== Survey Related Types =====
export interface SurveyQuestion {
  id: string;
  surveyId: string;
  type: 'text' | 'textarea' | 'radio' | 'checkbox' | 'select' | 'rating' | 'date';
  question: string;
  description?: string;
  isRequired: boolean;
  order: number;
  options?: string[]; // For radio, checkbox, select types
  minRating?: number; // For rating type
  maxRating?: number; // For rating type
  metadata?: Record<string, any>;
}

export interface Survey {
  id: string;
  title: string;
  description?: string;
  isActive: boolean;
  isPublic: boolean;
  startDate?: string;
  endDate?: string;
  maxResponses?: number;
  currentResponses?: number;
  questions?: SurveyQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateSurveyRequest {
  title: string;
  description?: string;
  isPublic?: boolean;
  startDate?: string;
  endDate?: string;
  maxResponses?: number;
  questions?: Omit<SurveyQuestion, 'id' | 'surveyId'>[];
}

export interface UpdateSurveyRequest {
  title?: string;
  description?: string;
  isActive?: boolean;
  isPublic?: boolean;
  startDate?: string;
  endDate?: string;
  maxResponses?: number;
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  respondentId?: string;
  respondentEmail?: string;
  answers: Record<string, any>; // questionId -> answer
  submittedAt: string;
  ipAddress?: string;
  userAgent?: string;
  completionTime?: number; // in seconds
}

export interface CreateSurveyResponseRequest {
  surveyId: string;
  respondentId?: string;
  respondentEmail?: string;
  answers: Record<string, any>;
}

// ===== Query Parameters =====
export interface ProductQueryParams extends PaginationParams, SortParams, SearchParams {
  categoryId?: string;
  isActive?: boolean;
  certification_status?: string;
}

export interface OutletQueryParams extends PaginationParams, SortParams, SearchParams {
  region?: string;
  isActive?: boolean;
  latitude?: number;
  longitude?: number;
  radius?: number; // for location-based search
}

export interface EventQueryParams extends PaginationParams, SortParams, SearchParams {
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  isActive?: boolean;
  isPaid?: boolean;
  isOnline?: boolean;
}

export interface ContentQueryParams extends PaginationParams, SortParams, SearchParams {
  categoryId?: string;
  tagId?: string;
  status?: 'draft' | 'published' | 'archived';
  authorId?: string;
  isFeature?: boolean;
}

export interface NewsletterQueryParams extends PaginationParams, SortParams, SearchParams {
  status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  startDate?: string;
  endDate?: string;
}

export interface SurveyQueryParams extends PaginationParams, SortParams, SearchParams {
  isActive?: boolean;
  isPublic?: boolean;
  startDate?: string;
  endDate?: string;
}

// ===== Health Check Response =====
export interface HealthCheckResponse {
  status: 'up' | 'down';
  timestamp: string;
  version?: string;
  environment?: string;
  database?: {
    status: 'connected' | 'disconnected';
    latency?: number;
  };
  dependencies?: Record<string, {
    status: 'up' | 'down';
    latency?: number;
  }>;
}

// ===== Error Types =====
export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp?: string;
  path?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

// ===== Statistics Types =====
export interface DashboardStats {
  products: {
    total: number;
    active: number;
    byCategory: Record<string, number>;
  };
  outlets: {
    total: number;
    active: number;
    byRegion: Record<string, number>;
  };
  events: {
    total: number;
    upcoming: number;
    ongoing: number;
    byCategory: Record<string, number>;
  };
  content: {
    total: number;
    published: number;
    draft: number;
    byCategory: Record<string, number>;
  };
  newsletters: {
    total: number;
    subscribers: number;
    sent: number;
    avgOpenRate: number;
    avgClickRate: number;
  };
  surveys: {
    total: number;
    active: number;
    totalResponses: number;
    avgCompletionRate: number;
  };
}

// Export all types
export type {
  ApiResponse,
  PaginationParams,
  PaginatedResponse,
  SortParams,
  SearchParams,
  ProductCategory,
  CreateProductCategoryRequest,
  UpdateProductCategoryRequest,
  Product,
  CreateProductRequest,
  UpdateProductRequest,
  Outlet,
  CreateOutletRequest,
  UpdateOutletRequest,
  OutletOperationHours,
  CreateOperationHoursRequest,
  UpdateOperationHoursRequest,
  EventCategory,
  CreateEventCategoryRequest,
  UpdateEventCategoryRequest,
  Event,
  CreateEventRequest,
  UpdateEventRequest,
  ContentCategory,
  CreateContentCategoryRequest,
  UpdateContentCategoryRequest,
  ContentTag,
  CreateContentTagRequest,
  UpdateContentTagRequest,
  Content,
  CreateContentRequest,
  UpdateContentRequest,
  NewsletterSubscriber,
  CreateSubscriberRequest,
  UpdateSubscriberRequest,
  Newsletter,
  CreateNewsletterRequest,
  UpdateNewsletterRequest,
  NewsletterLog,
  Survey,
  CreateSurveyRequest,
  UpdateSurveyRequest,
  SurveyQuestion,
  SurveyResponse,
  CreateSurveyResponseRequest,
  ProductQueryParams,
  OutletQueryParams,
  EventQueryParams,
  ContentQueryParams,
  NewsletterQueryParams,
  SurveyQueryParams,
  HealthCheckResponse,
  ApiError,
  ValidationError,
  DashboardStats,
};