// Real API Service for All Admin Modules
// Connects to actual backend services without mock data

import { mediaService, MediaUploadResponse } from './mediaService';

const API_URLS = {
  API: '/api', // Use Next.js API routes/rewrites for proper CORS handling
};

const API_KEY = process.env.NEXT_PUBLIC_API_KEY || 'your_api_key_here';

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

// Content Management API
export const contentManagementApi = {
  async getAll(params?: { page?: number; limit?: number; category?: string; published?: boolean }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.published !== undefined) queryParams.append('published', params.published.toString());

    return authenticatedRequest(`${API_URLS.API}/content?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/content/${id}`);
  },

  async create(content: any) {
    // Map the payload to API expected format
    const payload = {
      title: content.title,
      body: content.body || content.content || content.richContent,
      type: content.type || 'article', // Default to 'article' if no type specified
      excerpt: content.excerpt || content.story,
      status: content.status || (content.published ? 'published' : 'draft'),
      slug: content.slug,
      featuredImage: content.featuredImage,
      images: content.images,
      // Remove fields that API doesn't accept in create requests
      // authorId, categoryIds are not accepted
    };

    console.log('[CONTENT-API] Creating content with payload:', payload);
    return authenticatedRequest(`${API_URLS.API}/content`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(id: string, content: any) {
    return authenticatedRequest(`${API_URLS.API}/content/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(content),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.API}/content/${id}`, {
      method: 'DELETE',
    });
  },

  async getCategories() {
    return authenticatedRequest(`${API_URLS.API}/content/categories`);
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

    return authenticatedRequest(`${API_URLS.API}/products?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/products/${id}`);
  },

  async create(product: any) {
    return authenticatedRequest(`${API_URLS.API}/products`, {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  async update(id: string, product: any) {
    return authenticatedRequest(`${API_URLS.API}/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(product),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.API}/products/${id}`, {
      method: 'DELETE',
    });
  },

  async getCategories() {
    return authenticatedRequest(`${API_URLS.API}/products/categories`);
  },

  async getOrders(params?: { page?: number; limit?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    return authenticatedRequest(`${API_URLS.API}/orders?${queryParams}`);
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

    return authenticatedRequest(`${API_URLS.API}/events?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/events/${id}`);
  },

  async create(event: any) {
    return authenticatedRequest(`${API_URLS.API}/events`, {
      method: 'POST',
      body: JSON.stringify(event),
    });
  },

  async update(id: string, event: any) {
    return authenticatedRequest(`${API_URLS.API}/events/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(event),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.API}/events/${id}`, {
      method: 'DELETE',
    });
  },

  async getRegistrations(eventId: string) {
    return authenticatedRequest(`${API_URLS.API}/events/${eventId}/registrations`);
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

    return authenticatedRequest(`${API_URLS.API}/newsletters?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/newsletters/${id}`);
  },

  async create(newsletter: any) {
    return authenticatedRequest(`${API_URLS.API}/newsletters`, {
      method: 'POST',
      body: JSON.stringify(newsletter),
    });
  },

  async send(id: string) {
    return authenticatedRequest(`${API_URLS.API}/newsletters/${id}/send`, {
      method: 'POST',
    });
  },

  async getSubscribers(params?: { page?: number; limit?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return authenticatedRequest(`${API_URLS.API}/subscribers?${queryParams}`);
  },

  async getAnalytics(id: string) {
    return authenticatedRequest(`${API_URLS.API}/newsletters/${id}/analytics`);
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

    return authenticatedRequest(`${API_URLS.API}/surveys?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/surveys/${id}`);
  },

  async create(survey: any) {
    return authenticatedRequest(`${API_URLS.API}/surveys`, {
      method: 'POST',
      body: JSON.stringify(survey),
    });
  },

  async update(id: string, survey: any) {
    return authenticatedRequest(`${API_URLS.API}/surveys/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(survey),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.API}/surveys/${id}`, {
      method: 'DELETE',
    });
  },

  async getResponses(id: string, params?: { page?: number; limit?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return authenticatedRequest(`${API_URLS.API}/surveys/${id}/responses?${queryParams}`);
  },

  async getAnalytics(id: string) {
    return authenticatedRequest(`${API_URLS.API}/surveys/${id}/analytics`);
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

    return authenticatedRequest(`${API_URLS.API}/outlets?${queryParams}`);
  },

  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/outlets/${id}`);
  },

  async create(outlet: any) {
    return authenticatedRequest(`${API_URLS.API}/outlets`, {
      method: 'POST',
      body: JSON.stringify(outlet),
    });
  },

  async update(id: string, outlet: any) {
    return authenticatedRequest(`${API_URLS.API}/outlets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(outlet),
    });
  },

  async delete(id: string) {
    return authenticatedRequest(`${API_URLS.API}/outlets/${id}`, {
      method: 'DELETE',
    });
  },

  async getPerformance(id: string, period?: string) {
    const queryParams = new URLSearchParams();
    if (period) queryParams.append('period', period);
    return authenticatedRequest(`${API_URLS.API}/outlets/${id}/performance?${queryParams}`);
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
    return authenticatedRequest(`${API_URLS.API}/settings`);
  },

  async update(settings: any) {
    return authenticatedRequest(`${API_URLS.API}/settings`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  async getSystemStatus() {
    return authenticatedRequest(`${API_URLS.API}/system/status`);
  },
};

// User Management API
export const userApi = {
  async getAll(params?: { page?: number; limit?: number; role?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.role) queryParams.append('role', params.role);
    return authenticatedRequest(`${API_URLS.API}/users?${queryParams}`);
  },
  async getById(id: string) {
    return authenticatedRequest(`${API_URLS.API}/users/${id}`);
  },
};

// Auth API
export const authApi = {
  async login(credentials: any) {
    return authenticatedRequest(`${API_URLS.API}/auth/login`, {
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
