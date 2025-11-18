// Real API Service for All Admin Modules
// Connects to actual backend services without mock data

import { mediaService, MediaUploadResponse } from './mediaService';

const API_URLS = {
  USER: process.env.NEXT_PUBLIC_USER_SERVICE_URL || 'http://139.59.165.92:3010/api/userservice/v1',
  MAIN: process.env.NEXT_PUBLIC_MAIN_API_URL || 'http://139.59.165.92:5017',
  MEDIA: process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://139.59.165.92:5015',
  PRODUCT_OUTLET: process.env.NEXT_PUBLIC_PRODUCT_OUTLET_API_URL || 'http://139.59.165.92:5011',
};

const API_KEY = process.env.NEXT_PUBLIC_USER_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==';

const AUTH_API_KEY = process.env.NEXT_PUBLIC_AUTH_SERVICE_API_KEY || 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

// Helper function for authenticated requests
async function authenticatedRequest(url: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const initialHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY,
    'api-key': API_KEY,
    'API-Key': API_KEY,
  };

  const headers: Record<string, string> = {
    ...initialHeaders,
    ...(options.headers as Record<string, string>), // Cast options.headers to Record<string, string>
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }

  return response.json();
}

// Helper function for authentication requests
async function authRequest(url: string, options: RequestInit = {}) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'X-API-Key': AUTH_API_KEY,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }
  return response.json();
}
// Content Management API
export const contentManagementApi = {
  async getAll(params?: { page?: number; limit?: number; category?: string; published?: boolean }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.published !== undefined) queryParams.append('published', params.published.toString());

    return authenticatedRequest(`${API_URLS.MAIN}/api/content?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/content/${id}`);
  },

  async create(content: any) {
    // Map the payload to API expected format
    const payload = {
      title: content.title,
      body: content.body || content.content || content.richContent,
      type: content.type || 'article', // Default to 'article' if no type specified
      excerpt: content.excerpt || content.story,
      status: content.status || (content.published ? 'published' : 'draft'),
      // Remove fields that API doesn't accept in create requests
      // slug, authorId, categoryIds, featuredImageUrl are not accepted
    };
    
    console.log('[CONTENT-API] Creating content with payload:', payload);
    return authenticatedRequest(`${API_URLS.MAIN}/api/v1/content`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(id: string, content: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/content/${id}`, {
      method: 'PUT',
      body: JSON.stringify(content),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/content/${id}`, {
      method: 'DELETE',
    });
  },

  async getCategories() {
    return authenticatedRequest(`${API_URLS.MAIN}/api/content/categories`);
  },

  // Media integration for content
  async uploadImage(file: File, contentId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityImage(file, 'content', contentId);
  },

  async uploadVideo(file: File, contentId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityVideo(file, 'content', contentId);
  },

  async getMedia(contentId: string, category?: 'image' | 'video') {
    return mediaService.getEntityMedia('content', contentId, category);
  },
};

// Shop/Products Management API
export const shopApi = {
  async getAll(params?: { page?: number; limit?: number; category?: string; search?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.search) queryParams.append('search', params.search);

    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/products?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/products/${id}`);
  },

  async create(product: any) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/products`, {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  async update(id: string, product: any) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/products/${id}`, {
      method: 'DELETE',
    });
  },

  async getCategories() {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/products/categories`);
  },

  async getOrders(params?: { page?: number; limit?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/orders?${queryParams}`);
  },

  // Media integration for products
  async uploadProductImage(file: File, productId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityImage(file, 'product', productId);
  },

  async getProductMedia(productId: string, category?: 'image' | 'video') {
    return mediaService.getEntityMedia('product', productId, category);
  },
};

// Event Management API
export const eventApi = {
  async getAll(params?: { page?: number; limit?: number; category?: string; featured?: boolean }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.featured !== undefined) queryParams.append('featured', params.featured.toString());

    return authenticatedRequest(`${API_URLS.MAIN}/api/events?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/events/${id}`);
  },

  async create(event: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/events`, {
      method: 'POST',
      body: JSON.stringify(event),
    });
  },

  async update(id: string, event: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(event),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/events/${id}`, {
      method: 'DELETE',
    });
  },

  async getRegistrations(eventId: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/events/${eventId}/registrations`);
  },

  // Media integration for events
  async uploadEventImage(file: File, eventId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityImage(file, 'event', eventId);
  },

  async uploadEventVideo(file: File, eventId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityVideo(file, 'event', eventId);
  },

  async getEventMedia(eventId: string, category?: 'image' | 'video') {
    return mediaService.getEntityMedia('event', eventId, category);
  },
};

// Newsletter Management API
export const newsletterApi = {
  async getAll(params?: { page?: number; limit?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    return authenticatedRequest(`${API_URLS.MAIN}/api/newsletters?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/newsletters/${id}`);
  },

  async create(newsletter: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/newsletters`, {
      method: 'POST',
      body: JSON.stringify(newsletter),
    });
  },

  async send(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/newsletters/${id}/send`, {
      method: 'POST',
    });
  },

  async getSubscribers(params?: { page?: number; limit?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return authenticatedRequest(`${API_URLS.MAIN}/api/subscribers?${queryParams}`);
  },

  async getAnalytics(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/newsletters/${id}/analytics`);
  },

  // Media integration for newsletters
  async uploadNewsletterImage(file: File, newsletterId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityImage(file, 'newsletter', newsletterId);
  },

  async getNewsletterMedia(newsletterId: string, category?: 'image' | 'video') {
    return mediaService.getEntityMedia('newsletter', newsletterId, category);
  },
};

// Survey Management API
export const surveyApi = {
  async getAll(params?: { page?: number; limit?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys/${id}`);
  },

  async create(survey: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys`, {
      method: 'POST',
      body: JSON.stringify(survey),
    });
  },

  async update(id: string, survey: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys/${id}`, {
      method: 'PUT',
      body: JSON.stringify(survey),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys/${id}`, {
      method: 'DELETE',
    });
  },

  async getResponses(id: string, params?: { page?: number; limit?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys/${id}/responses?${queryParams}`);
  },

  async getAnalytics(id: string) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/surveys/${id}/analytics`);
  },
};

// Outlet Management API
export const outletApi = {
  async getAll(params?: { page?: number; limit?: number; region?: string; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.region) queryParams.append('region', params.region);
    if (params?.status) queryParams.append('status', params.status);

    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/outlets?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/outlets/${id}`);
  },

  async create(outlet: any) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/outlets`, {
      method: 'POST',
      body: JSON.stringify(outlet),
    });
  },

  async update(id: string, outlet: any) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/outlets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(outlet),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/outlets/${id}`, {
      method: 'DELETE',
    });
  },

  async getPerformance(id: string, period?: string) {
    const queryParams = new URLSearchParams();
    if (period) queryParams.append('period', period);
    return authenticatedRequest(`${API_URLS.PRODUCT_OUTLET}/api/outlets/${id}/performance?${queryParams}`);
  },

  // Media integration for outlets
  async uploadOutletImage(file: File, outletId?: string): Promise<MediaUploadResponse> {
    return mediaService.uploadEntityImage(file, 'outlet', outletId);
  },

  async getOutletMedia(outletId: string, category?: 'image' | 'video') {
    return mediaService.getEntityMedia('outlet', outletId, category);
  },
};

// Settings Management API
export const settingsApi = {
  async getAll() {
    return authenticatedRequest(`${API_URLS.MAIN}/api/settings`);
  },

  async update(settings: any) {
    return authenticatedRequest(`${API_URLS.MAIN}/api/settings`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  async getSystemStatus() {
    return authenticatedRequest(`${API_URLS.MAIN}/api/system/status`);
  },
};

// User Management API
export const userApi = {
  async getAll(params?: { page?: number; limit?: number; role?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.role) queryParams.append('role', params.role);
    return authenticatedRequest(`${API_URLS.USER}/users?${queryParams}`);
  },
  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.USER}/users/${id}`);
  },
};

// Auth API
export const authApi = {
  async login(credentials: any) {
    return authRequest(`${API_URLS.MAIN}/api/auth/login`, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
};

// Media API
export const mediaApi = {
  // General media operations
  uploadFile: mediaService.uploadFile,
  uploadFiles: mediaService.uploadFiles,
  getFiles: mediaService.getFiles,
  getFileById: mediaService.getFileById,
  updateFile: mediaService.updateFile,
  deleteFile: mediaService.deleteFile,
  deleteFiles: mediaService.deleteFiles,
  getFileUrl: mediaService.getFileUrl,
  getThumbnailUrl: mediaService.getThumbnailUrl,
  getDownloadUrl: mediaService.getDownloadUrl,
  getStats: mediaService.getStats,
  healthCheck: mediaService.healthCheck,
};

// Export all APIs
export const realApiService = {
  content: contentManagementApi,
  shop: shopApi,
  events: eventApi,
  newsletter: newsletterApi,
  surveys: surveyApi,
  outlets: outletApi,
  settings: settingsApi,
  users: userApi,
  auth: authApi,
  media: mediaApi,
};

export default realApiService;