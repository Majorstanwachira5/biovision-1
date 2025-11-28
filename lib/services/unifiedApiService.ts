/**
 * Unified API Service
 * Complete integration layer for all backend API endpoints
 * This service provides type-safe methods for all backend operations
 */

import { authService } from '../api-config';

// ============================================================================
// CONFIGURATION
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  phoneNumber?: string;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  categoryId?: string;
  userId: string;
  images?: ProductImage[];
  availability?: OutletProductAvailability[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id?: string;
  url: string;
  isDefault: boolean;
  order: number;
}

export interface OutletProductAvailability {
  id?: string;
  outletId: string;
  productId?: string;
  price: number;
  stock: number;
  outlet?: Outlet;
}

export interface Outlet {
  id: string;
  name: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Content {
  id: string;
  title: string;
  slug: string;
  type: string;
  body: string;
  featuredImage?: string;
  images?: string[];
  authorId: string;
  status?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  location?: string;
  imageUrl?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Survey {
  id: string;
  title: string;
  description?: string;
  status: string;
  questions?: SurveyQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface SurveyQuestion {
  id: string;
  surveyId: string;
  question: string;
  type: string;
  isRequired: boolean;
  order: number;
  options?: string[];
}

export interface Newsletter {
  id: string;
  subject: string;
  body: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  contentId: string;
  userId: string;
  content: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Media {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  category?: string;
  userId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface Submission {
  id: string;
  userId: string;
  title: string;
  content: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions?: string[];
}

export interface SiteContent {
  key: string;
  section: string;
  value: any;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  totalProducts: number;
  totalOutlets: number;
  totalFarmers: number;
  totalCategories: number;
  totalUsers: number;
  totalContent: number;
  totalEvents: number;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  createdAt: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function getHeaders(isFormData: boolean = false): HeadersInit {
  const headers: HeadersInit = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
    headers['Accept'] = 'application/json';
  }

  const token = authService.getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  isFormData: boolean = false
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    ...options,
    headers: {
      ...getHeaders(isFormData),
      ...options.headers,
    },
    mode: 'cors',
    credentials: 'omit',
  };

  // Remove Content-Type for FormData to let browser set it with boundary
  if (isFormData && config.headers) {
    delete (config.headers as any)['Content-Type'];
  }

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      data: data.data || data,
      success: true,
      message: data.message,
    };
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// ============================================================================
// AUTH SERVICE
// ============================================================================

export const authApi = {
  async login(email: string, password: string) {
    return request<{ user: User; tokens: { access_token: string; refresh_token: string } }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  },

  async register(userData: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }) {
    return request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async verifyOtp(email: string, otp: string) {
    return request<{ verified: boolean }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },
};

// ============================================================================
// USER SERVICE
// ============================================================================

export const userApi = {
  async getAll(params?: PaginationParams & { role?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.role) query.append('role', params.role);
    
    return request<User[]>(`/users?${query.toString()}`);
  },

  async getById(id: string) {
    return request<User>(`/users/${id}`);
  },

  async create(userData: Partial<User>) {
    return request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async update(id: string, userData: Partial<User>) {
    return request<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(userData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// ROLE SERVICE
// ============================================================================

export const roleApi = {
  async getAll() {
    return request<Role[]>('/roles');
  },

  async getById(id: string) {
    return request<Role>(`/roles/${id}`);
  },

  async create(roleData: { name: string; description?: string }) {
    return request<Role>('/roles', {
      method: 'POST',
      body: JSON.stringify(roleData),
    });
  },

  async update(id: string, roleData: Partial<Role>) {
    return request<Role>(`/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(roleData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/roles/${id}`, {
      method: 'DELETE',
    });
  },

  async getPermissions(roleId: string) {
    return request<{ permissions: string[] }>(`/roles/${roleId}/permissions`);
  },

  async setPermissions(roleId: string, permissions: string[]) {
    return request<{ message: string }>(`/roles/${roleId}/permissions`, {
      method: 'POST',
      body: JSON.stringify({ permissions }),
    });
  },
};

// ============================================================================
// PRODUCT SERVICE
// ============================================================================

export const productApi = {
  async getAll(params?: PaginationParams & { status?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.status) query.append('status', params.status);
    
    return request<Product[]>(`/products?${query.toString()}`);
  },

  async getById(id: string) {
    return request<Product>(`/products/${id}`);
  },

  async create(productData: {
    name: string;
    description?: string;
    price: number;
    stock: number;
    categoryId?: string;
    images?: ProductImage[];
    availability?: OutletProductAvailability[];
  }) {
    return request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  async update(id: string, productData: Partial<Product>) {
    return request<Product>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(productData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// OUTLET SERVICE
// ============================================================================

export const outletApi = {
  async getAll() {
    return request<Outlet[]>('/outlets');
  },

  async getById(id: string) {
    return request<Outlet>(`/outlets/${id}`);
  },

  async getNearby(latitude: number, longitude: number, radius?: number) {
    const query = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    });
    if (radius) query.append('radius', radius.toString());
    
    return request<Outlet[]>(`/outlets/nearby?${query.toString()}`);
  },

  async create(outletData: {
    name: string;
    location?: string;
    latitude?: number;
    longitude?: number;
  }) {
    return request<Outlet>('/outlets', {
      method: 'POST',
      body: JSON.stringify(outletData),
    });
  },

  async update(id: string, outletData: Partial<Outlet>) {
    return request<Outlet>(`/outlets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(outletData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/outlets/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// OUTLET PRODUCT AVAILABILITY SERVICE
// ============================================================================

export const availabilityApi = {
  async getAll(params?: { outletId?: string; productId?: string }) {
    const query = new URLSearchParams();
    if (params?.outletId) query.append('outletId', params.outletId);
    if (params?.productId) query.append('productId', params.productId);
    
    return request<OutletProductAvailability[]>(`/outlet-product-availability?${query.toString()}`);
  },

  async getById(id: string) {
    return request<OutletProductAvailability>(`/outlet-product-availability/${id}`);
  },

  async create(data: {
    outletId: string;
    productId: string;
    price: number;
    stock: number;
  }) {
    return request<OutletProductAvailability>('/outlet-product-availability', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: Partial<OutletProductAvailability>) {
    return request<OutletProductAvailability>(`/outlet-product-availability/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/outlet-product-availability/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// CONTENT SERVICE
// ============================================================================

export const contentApi = {
  async getAll(params?: PaginationParams & { status?: string; type?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.status) query.append('status', params.status);
    if (params?.type) query.append('type', params.type);
    
    return request<Content[]>(`/content?${query.toString()}`);
  },

  async getById(id: string) {
    return request<Content>(`/content/${id}`);
  },

  async create(contentData: {
    title: string;
    slug: string;
    type: string;
    body: string;
    featuredImage?: string;
    images?: string[];
    status?: string;
  }) {
    return request<Content>('/content', {
      method: 'POST',
      body: JSON.stringify(contentData),
    });
  },

  async update(id: string, contentData: Partial<Content>) {
    return request<Content>(`/content/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(contentData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/content/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// COMMENT SERVICE
// ============================================================================

export const commentApi = {
  async getByContent(contentId: string) {
    return request<Comment[]>(`/content/${contentId}/comments`);
  },

  async create(contentId: string, content: string) {
    return request<Comment>(`/content/${contentId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  async updateStatus(commentId: string, status: string) {
    return request<Comment>(`/comments/${commentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async delete(commentId: string) {
    return request<{ message: string }>(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// EVENT SERVICE
// ============================================================================

export const eventApi = {
  async getAll(params?: PaginationParams) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    
    return request<Event[]>(`/events?${query.toString()}`);
  },

  async getById(id: string) {
    return request<Event>(`/events/${id}`);
  },

  async create(eventData: {
    title: string;
    description?: string;
    startDate: string;
    endDate?: string;
    location?: string;
    imageUrl?: string;
  }) {
    return request<Event>('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  },

  async update(id: string, eventData: Partial<Event>) {
    return request<Event>(`/events/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(eventData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/events/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// SURVEY SERVICE
// ============================================================================

export const surveyApi = {
  async getAll(params?: PaginationParams & { status?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.status) query.append('status', params.status);
    
    return request<Survey[]>(`/surveys?${query.toString()}`);
  },

  async getById(id: string) {
    return request<Survey>(`/surveys/${id}`);
  },

  async create(surveyData: {
    title: string;
    description?: string;
    status: string;
  }) {
    return request<Survey>('/surveys', {
      method: 'POST',
      body: JSON.stringify(surveyData),
    });
  },

  async update(id: string, surveyData: Partial<Survey>) {
    return request<Survey>(`/surveys/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(surveyData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/surveys/${id}`, {
      method: 'DELETE',
    });
  },

  async addQuestion(surveyId: string, questionData: {
    question: string;
    type: string;
    isRequired: boolean;
    order: number;
    options?: string[];
  }) {
    return request<SurveyQuestion>(`/surveys/${surveyId}/questions`, {
      method: 'POST',
      body: JSON.stringify(questionData),
    });
  },

  async submitResponse(surveyId: string, answers: Array<{ questionId: string; answer: string }>, userId?: string) {
    return request<{ message: string }>(`/surveys/${surveyId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ userId, answers }),
    });
  },

  async getResults(surveyId: string) {
    return request<any>(`/surveys/${surveyId}/results`);
  },
};

// ============================================================================
// NEWSLETTER SERVICE
// ============================================================================

export const newsletterApi = {
  async subscribe(email: string, firstName?: string, lastName?: string) {
    return request<{ message: string }>('/newsletters/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email, firstName, lastName }),
    });
  },

  async unsubscribe(email: string) {
    return request<{ message: string }>('/newsletters/unsubscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async getAll(params?: PaginationParams) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    
    return request<Newsletter[]>(`/newsletters?${query.toString()}`);
  },

  async getById(id: string) {
    return request<Newsletter>(`/newsletters/${id}`);
  },

  async create(newsletterData: {
    subject: string;
    body: string;
  }) {
    return request<Newsletter>('/newsletters', {
      method: 'POST',
      body: JSON.stringify(newsletterData),
    });
  },

  async update(id: string, newsletterData: Partial<Newsletter>) {
    return request<Newsletter>(`/newsletters/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(newsletterData),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/newsletters/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// MEDIA SERVICE
// ============================================================================

export const mediaApi = {
  async upload(file: File, category?: string, metadata?: Record<string, any>) {
    const formData = new FormData();
    formData.append('file', file);
    if (category) formData.append('category', category);
    if (metadata) formData.append('metadata', JSON.stringify(metadata));

    return request<Media>('/media/upload', {
      method: 'POST',
      body: formData,
    }, true);
  },

  async getAll(params?: PaginationParams & { userId?: string; type?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.userId) query.append('userId', params.userId);
    if (params?.type) query.append('type', params.type);
    
    return request<Media[]>(`/media?${query.toString()}`);
  },

  async getById(id: string) {
    return request<Media>(`/media/${id}`);
  },

  async delete(id: string) {
    return request<{ message: string }>(`/media/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// AUDIT SERVICE
// ============================================================================

export const auditApi = {
  async getAll(params?: PaginationParams & {
    userId?: string;
    action?: string;
    resource?: string;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.userId) query.append('userId', params.userId);
    if (params?.action) query.append('action', params.action);
    if (params?.resource) query.append('resource', params.resource);
    if (params?.dateFrom) query.append('dateFrom', params.dateFrom);
    if (params?.dateTo) query.append('dateTo', params.dateTo);
    
    return request<AuditLog[]>(`/admin/audit-logs?${query.toString()}`);
  },
};

// ============================================================================
// SUBMISSION SERVICE
// ============================================================================

export const submissionApi = {
  async getAll() {
    return request<Submission[]>('/submissions');
  },

  async getMy() {
    return request<Submission[]>('/submissions/my');
  },

  async getById(id: string) {
    return request<Submission>(`/submissions/${id}`);
  },

  async create(submissionData: {
    title: string;
    content: string;
  }) {
    return request<Submission>('/submissions', {
      method: 'POST',
      body: JSON.stringify(submissionData),
    });
  },

  async updateStatus(id: string, status: string) {
    return request<Submission>(`/submissions/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async delete(id: string) {
    return request<{ message: string }>(`/submissions/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// SEARCH SERVICE
// ============================================================================

export const searchApi = {
  async search(query: string) {
    return request<any[]>(`/search?q=${encodeURIComponent(query)}`);
  },

  async initIndex() {
    return request<{ message: string }>('/search/init', {
      method: 'POST',
    });
  },

  async reindex() {
    return request<{ message: string; count: number }>('/search/reindex', {
      method: 'POST',
    });
  },
};

// ============================================================================
// NOTIFICATION SERVICE
// ============================================================================

export const notificationApi = {
  async sendEmail(email: string, message: string) {
    return request<{ success: boolean; message: string }>('/notifications/send-email', {
      method: 'POST',
      body: JSON.stringify({ email, message }),
    });
  },
};

// ============================================================================
// SETTINGS SERVICE
// ============================================================================

export const settingsApi = {
  async getSettings() {
    return request<any>('/api/settings');
  },

  async getBlockedUsers() {
    return request<User[]>('/api/blocked-users');
  },

  async blockUser(username: string) {
    return request<{ message: string }>('/api/blocked-users', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  },

  async unblockUser(userId: string) {
    return request<{ message: string }>(`/api/blocked-users/${userId}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// SITE CONTENT SERVICE
// ============================================================================

export const siteContentApi = {
  async getAll(section?: string) {
    const query = section ? `?section=${section}` : '';
    return request<SiteContent[]>(`/site-content${query}`);
  },

  async getByKey(key: string) {
    return request<SiteContent>(`/site-content/${key}`);
  },

  async create(data: {
    key: string;
    section: string;
    value: any;
  }) {
    return request<SiteContent>('/site-content', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(key: string, data: Partial<SiteContent>) {
    return request<SiteContent>(`/site-content/${key}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async delete(key: string) {
    return request<{ message: string }>(`/site-content/${key}`, {
      method: 'DELETE',
    });
  },
};

// ============================================================================
// STATS SERVICE
// ============================================================================

export const statsApi = {
  async getStats() {
    return request<Stats>('/stats');
  },
};

// ============================================================================
// CONTACT SERVICE
// ============================================================================

export const contactApi = {
  async submit(data: {
    name: string;
    email: string;
    subject?: string;
    message: string;
  }) {
    return request<ContactSubmission>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getAll() {
    return request<ContactSubmission[]>('/contact');
  },

  async getById(id: string) {
    return request<ContactSubmission>(`/contact/${id}`);
  },
};

// ============================================================================
// EXPORT ALL SERVICES
// ============================================================================

export const unifiedApi = {
  auth: authApi,
  users: userApi,
  roles: roleApi,
  products: productApi,
  outlets: outletApi,
  availability: availabilityApi,
  content: contentApi,
  comments: commentApi,
  events: eventApi,
  surveys: surveyApi,
  newsletters: newsletterApi,
  media: mediaApi,
  audit: auditApi,
  submissions: submissionApi,
  search: searchApi,
  notifications: notificationApi,
  settings: settingsApi,
  siteContent: siteContentApi,
  stats: statsApi,
  contact: contactApi,
};

export default unifiedApi;
