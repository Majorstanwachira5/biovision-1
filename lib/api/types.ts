// Comprehensive TypeScript types for unified-app API

// ============================================================================
// Enums
// ============================================================================

export enum Role {
  USER = 'USER',
  FARMER = 'FARMER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  CONTENT_MANAGER = 'CONTENT_MANAGER',
}

export enum ContentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum ContentType {
  ARTICLE = 'ARTICLE',
  NEWS = 'NEWS',
  BLOG = 'BLOG',
  PAGE = 'PAGE',
}

export enum EventStatus {
  UPCOMING = 'UPCOMING',
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum SurveyStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
}

export enum QuestionType {
  TEXT = 'TEXT',
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  CHECKBOX = 'CHECKBOX',
  RATING = 'RATING',
  DATE = 'DATE',
}

export enum MediaCategory {
  GENERAL = 'GENERAL',
  PRODUCT = 'PRODUCT',
  EVENT = 'EVENT',
  CONTENT = 'CONTENT',
  USER = 'USER',
}

export enum SubmissionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PUBLISHED = 'PUBLISHED',
}

export enum CommentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  FLAGGED = 'FLAGGED',
}

// ============================================================================
// User & Authentication Types
// ============================================================================

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: Role;
  isVerified: boolean;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: Role;
}

export interface AuthResponse {
  user: User;
  tokens: {
    access_token: string;
    refresh_token: string;
  };
  message: string;
}

export interface JWTPayload {
  sub: string;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}

// ============================================================================
// Product Types
// ============================================================================

export interface ProductImage {
  id: string;
  url: string;
  isDefault: boolean;
  order: number;
  productId: string;
  createdAt: string;
}

export interface OutletProductAvailability {
  id: string;
  productId: string;
  outletId: string;
  price: number;
  stock: number;
  outlet?: Outlet;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string; // Deprecated, use images array
  images?: ProductImage[];
  availability?: OutletProductAvailability[];
  userId: string;
  user?: User;
  categoryId?: string;
  category?: Category;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  stock: number;
  userId: string;
  categoryId?: string;
  images?: Array<{
    url: string;
    isDefault: boolean;
    order: number;
  }>;
  availability?: Array<{
    outletId: string;
    price: number;
    stock: number;
  }>;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Content Types
// ============================================================================

export interface Content {
  id: string;
  title: string;
  body: string;
  excerpt?: string;
  featuredImage?: string;
  status: ContentStatus;
  type: ContentType;
  slug?: string;
  publishedAt?: string;
  authorId: string;
  author?: User;
  categoryId?: string;
  category?: ContentCategory;
  tags?: string[];
  comments?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface ContentCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  text: string;
  status: CommentStatus;
  contentId: string;
  content?: Content;
  userId: string;
  user?: User;
  parentId?: string;
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentDto {
  content: string;
  contentId: string;
  parentId?: string;
}

// ============================================================================
// Event Types
// ============================================================================

export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location?: string;
  imageUrl?: string;
  status: EventStatus;
  maxAttendees?: number;
  registrations?: EventRegistration[];
  organizerId: string;
  organizer?: User;
  createdAt: string;
  updatedAt: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  event?: Event;
  userId: string;
  user?: User;
  registeredAt: string;
  attended?: boolean;
}

export interface CreateEventDto {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location?: string;
  imageUrl?: string;
  maxAttendees?: number;
}

// ============================================================================
// Survey Types
// ============================================================================

export interface Survey {
  id: string;
  title: string;
  description?: string;
  status: SurveyStatus;
  startDate?: string;
  endDate?: string;
  questions?: SurveyQuestion[];
  responses?: SurveyResponse[];
  creatorId: string;
  creator?: User;
  createdAt: string;
  updatedAt: string;
}

export interface SurveyQuestion {
  id: string;
  surveyId: string;
  questionText: string;
  questionType: QuestionType;
  options?: string[]; // For multiple choice/checkbox
  required: boolean;
  order: number;
  createdAt: string;
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  survey?: Survey;
  userId?: string;
  user?: User;
  answers: Record<string, any>;
  submittedAt: string;
}

export interface CreateSurveyDto {
  title: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  questions?: Array<{
    questionText: string;
    questionType: QuestionType;
    options?: string[];
    required: boolean;
    order: number;
  }>;
}

// ============================================================================
// Newsletter Types
// ============================================================================

export interface Newsletter {
  id: string;
  subject: string;
  body: string;
  sentAt?: string;
  scheduledFor?: string;
  creatorId: string;
  creator?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  subscribedAt: string;
  isActive: boolean;
}

export interface CreateNewsletterDto {
  subject: string;
  body: string;
  scheduledFor?: string;
}

// ============================================================================
// Outlet Types
// ============================================================================

export interface Outlet {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  email?: string;
  openingHours?: string;
  availability?: OutletProductAvailability[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOutletDto {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  email?: string;
  openingHours?: string;
}

// ============================================================================
// Media Types
// ============================================================================

export interface Media {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  category: MediaCategory;
  metadata?: Record<string, any>;
  uploadedById?: string;
  uploadedBy?: User;
  createdAt: string;
}

export interface MediaUploadResponse {
  id: string;
  url: string;
  filename: string;
}

// ============================================================================
// Audit Log Types
// ============================================================================

export interface AuditLog {
  id: string;
  userId: string;
  user?: User;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface AuditLogFilters {
  userId?: string;
  action?: string;
  resource?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

// ============================================================================
// Settings Types
// ============================================================================

export interface UserSettings {
  id: string;
  userId: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  privacy: {
    profileVisible: boolean;
    showEmail: boolean;
  };
  preferences: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface BlockedUser {
  id: string;
  userId: string;
  blockedUserId: string;
  blockedUser?: User;
  createdAt: string;
}

// ============================================================================
// Submission Types
// ============================================================================

export interface Submission {
  id: string;
  title: string;
  content: string;
  status: SubmissionStatus;
  submitterId: string;
  submitter?: User;
  reviewedById?: string;
  reviewedBy?: User;
  reviewedAt?: string;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubmissionDto {
  title: string;
  content: string;
}

// ============================================================================
// Notification Types
// ============================================================================

export interface Notification {
  id: string;
  userId: string;
  user?: User;
  type: string;
  title: string;
  message: string;
  read: boolean;
  data?: Record<string, any>;
  createdAt: string;
}

export interface SendEmailDto {
  email: string;
  subject?: string;
  message: string;
}

// ============================================================================
// Contact Types
// ============================================================================

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  phone?: string;
  read: boolean;
  repliedAt?: string;
  createdAt: string;
}

export interface CreateContactDto {
  name: string;
  email: string;
  subject?: string;
  message: string;
  phone?: string;
}

// ============================================================================
// Stats Types
// ============================================================================

export interface PlatformStats {
  totalProducts: number;
  totalOutlets: number;
  totalFarmers: number;
  totalCategories: number;
  totalUsers: number;
  totalContent: number;
  totalEvents: number;
}

// ============================================================================
// Site Content Types
// ============================================================================

export interface SiteContent {
  id: string;
  key: string;
  value: string;
  type: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSiteContentDto {
  key: string;
  value: string;
  type: string;
  description?: string;
}

// ============================================================================
// Role & Permission Types
// ============================================================================

export interface RolePermission {
  id: string;
  roleId: string;
  permission: string;
  createdAt: string;
}

export interface RoleWithPermissions {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PermissionDto {
  permissions: string[];
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}
