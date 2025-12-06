/**
 * Complete TypeScript types for all backend API endpoints
 */

// ============================================================================
// AUTH TYPES
// ============================================================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role?: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
}

export interface AuthResponse {
  success?: boolean;
  user: User;
  access_token: string;
  refresh_token?: string;
  message?: string;
}

// ============================================================================
// USER TYPES
// ============================================================================

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role?: string | Role; // Can be either a role ID string or a full Role object
  role_id?: string;
  account_status?: string;
  is_verified?: boolean;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============================================================================
// PRODUCT TYPES
// ============================================================================

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  images?: string[];
  farmer_id?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  images?: string[];
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  category?: string;
  images?: string[];
  status?: string;
}

// ============================================================================
// OUTLET TYPES
// ============================================================================

export interface Outlet {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  email?: string;
  opening_hours?: string;
  farmer_id?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreateOutletRequest {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  email?: string;
  opening_hours?: string;
}

export interface UpdateOutletRequest {
  name?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  email?: string;
  opening_hours?: string;
  status?: string;
}

export interface NearbyOutletsRequest {
  latitude: number;
  longitude: number;
  radius?: number;
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export interface SendEmailRequest {
  email: string;
  subject: string;
  message: string;
  template?: string;
}

// ============================================================================
// CONTENT TYPES
// ============================================================================

export interface Content {
  id: string;
  title: string;
  body: string;
  excerpt?: string;
  featured_image?: string;
  status: 'draft' | 'published' | 'archived';
  type: string;
  author_id?: string;
  category_id?: string;
  tags?: string[];
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateContentRequest {
  title: string;
  body: string;
  excerpt?: string;
  featured_image?: string;
  status?: 'draft' | 'published';
  type: string;
  category_id?: string;
  tags?: string[];
}

export interface UpdateContentRequest {
  title?: string;
  body?: string;
  excerpt?: string;
  featured_image?: string;
  status?: 'draft' | 'published' | 'archived';
  type?: string;
  category_id?: string;
  tags?: string[];
}

// ============================================================================
// EVENT TYPES
// ============================================================================

export interface Event {
  id: string;
  title: string;
  slug: string;
  description?: string;
  eventType: string;
  startDatetime: string;
  endDatetime: string;
  locationType: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventRequest {
  title: string;
  slug: string;
  description?: string;
  eventType: string;
  startDatetime: string;
  endDatetime: string;
  locationType: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  status?: string;
}

export interface UpdateEventRequest {
  title?: string;
  slug?: string;
  description?: string;
  eventType?: string;
  startDatetime?: string;
  endDatetime?: string;
  locationType?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  status?: string;
}

// ============================================================================
// NEWSLETTER TYPES
// ============================================================================

export interface Newsletter {
  id: string;
  subject: string;
  body: string;
  html_content?: string;
  status: 'draft' | 'scheduled' | 'sent';
  scheduled_at?: string;
  sent_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateNewsletterRequest {
  subject: string;
  body: string;
  html_content?: string;
  scheduled_at?: string;
}

export interface UpdateNewsletterRequest {
  subject?: string;
  body?: string;
  html_content?: string;
  status?: 'draft' | 'scheduled' | 'sent';
  scheduled_at?: string;
}

export interface SubscribeRequest {
  email: string;
  first_name?: string;
  last_name?: string;
}

export interface UnsubscribeRequest {
  email: string;
}

// ============================================================================
// SURVEY TYPES
// ============================================================================

export interface Survey {
  id: string;
  title: string;
  description?: string;
  status: 'draft' | 'active' | 'closed';
  start_date?: string;
  end_date?: string;
  questions?: SurveyQuestion[];
  created_at: string;
  updated_at: string;
}

export interface SurveyQuestion {
  id: string;
  survey_id: string;
  question_text: string;
  question_type: 'text' | 'multiple_choice' | 'checkbox' | 'rating';
  options?: string[];
  required: boolean;
  order: number;
}

export interface CreateSurveyRequest {
  title: string;
  description?: string;
  start_date?: string;
  end_date?: string;
}

export interface UpdateSurveyRequest {
  title?: string;
  description?: string;
  status?: 'draft' | 'active' | 'closed';
  start_date?: string;
  end_date?: string;
}

export interface AddQuestionRequest {
  question_text: string;
  question_type: 'text' | 'multiple_choice' | 'checkbox' | 'rating';
  options?: string[];
  required?: boolean;
  order?: number;
}

export interface SubmitResponseRequest {
  responses: Array<{
    question_id: string;
    answer: any;
  }>;
}

export interface SurveyResults {
  survey_id: string;
  total_responses: number;
  questions: Array<{
    question_id: string;
    question_text: string;
    responses: any[];
  }>;
}

// ============================================================================
// SEARCH TYPES
// ============================================================================

export interface SearchRequest {
  query: string;
  filters?: {
    category?: string;
    price_min?: number;
    price_max?: number;
    location?: string;
  };
  page?: number;
  limit?: number;
}

export interface SearchResponse {
  results: Product[];
  total: number;
  page: number;
  limit: number;
}

// ============================================================================
// COMMENT TYPES
// ============================================================================

export interface Comment {
  id: string;
  content_id: string;
  user_id: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface CreateCommentRequest {
  content: string;
}

export interface UpdateCommentStatusRequest {
  status: 'pending' | 'approved' | 'rejected';
}

// ============================================================================
// MEDIA TYPES
// ============================================================================

export interface Media {
  id: string;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  url: string;
  category: string;
  uploaded_by?: string;
  created_at: string;
}

export interface UploadMediaResponse {
  id: string;
  url: string;
  filename: string;
}

// ============================================================================
// AUDIT LOG TYPES
// ============================================================================

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  resource: string;
  resource_id?: string;
  details?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface AuditLogFilters {
  user_id?: string;
  action?: string;
  resource?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

// ============================================================================
// OUTLET PRODUCT AVAILABILITY TYPES
// ============================================================================

export interface OutletProductAvailability {
  id: string;
  outlet_id: string;
  product_id: string;
  price: number;
  stock: number;
  outlet?: Outlet;
  product?: Product;
  created_at: string;
  updated_at: string;
}

export interface CreateAvailabilityRequest {
  outlet_id: string;
  product_id: string;
  price: number;
  stock: number;
}

export interface UpdateAvailabilityRequest {
  price?: number;
  stock?: number;
}

// ============================================================================
// SETTINGS TYPES
// ============================================================================

export interface UserSettings {
  id: string;
  user_id: string;
  notifications_enabled: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
  language: string;
  timezone: string;
  preferences?: any;
  created_at: string;
  updated_at: string;
}

export interface BlockedUser {
  id: string;
  user_id: string;
  blocked_user_id: string;
  created_at: string;
}

// ============================================================================
// CONTACT TYPES
// ============================================================================

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  phone?: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface CreateContactRequest {
  name: string;
  email: string;
  subject?: string;
  message: string;
  phone?: string;
}

// ============================================================================
// STATS TYPES
// ============================================================================

export interface PlatformStats {
  total_users: number;
  total_farmers: number;
  total_products: number;
  total_outlets: number;
  total_events: number;
  total_content: number;
  total_surveys: number;
  total_newsletters: number;
}

// ============================================================================
// ROLE & PERMISSION TYPES
// ============================================================================

export interface Role {
  id: string;
  title: string;
  description?: string;
  permissions: string[]; // Array of permission strings from the API
  role_permissions?: string[]; // Legacy field for backward compatibility
  created_at?: string;
  updated_at?: string;
}

export interface CreateRoleRequest {
  title: string;
  description?: string;
}

export interface UpdateRoleRequest {
  title?: string;
  description?: string;
}

export interface SetPermissionsRequest {
  permissions: string[];
}

// ============================================================================
// SUBMISSION TYPES
// ============================================================================

export interface Submission {
  id: string;
  title: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  submitter_id: string;
  reviewed_by?: string;
  reviewed_at?: string;
  feedback?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSubmissionRequest {
  title: string;
  content: string;
}

export interface UpdateSubmissionStatusRequest {
  status: 'pending' | 'approved' | 'rejected';
  feedback?: string;
}

// ============================================================================
// SITE CONTENT TYPES
// ============================================================================

export interface SiteContent {
  id: string;
  key: string;
  value: string;
  type: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSiteContentRequest {
  key: string;
  value: string;
  type: string;
  description?: string;
}

export interface UpdateSiteContentRequest {
  value?: string;
  type?: string;
  description?: string;
}

// ============================================================================
// PAGINATION & RESPONSE TYPES
// ============================================================================

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  error?: string;
  statusCode?: number;
}
