// BioVision API Service Client - Updated for v1 API
// Comprehensive service to consume all endpoints from http://139.59.165.92:5017/api-docs

import {
  // Common Types
  ApiResponse,
  PaginatedResponse,
  HealthCheckResponse,
  DashboardStats,
  
  // Product Types
  Product,
  ProductCategory,
  CreateProductRequest,
  UpdateProductRequest,
  CreateProductCategoryRequest,
  UpdateProductCategoryRequest,
  ProductQueryParams,
  
  // Outlet Types
  Outlet,
  OutletOperationHours,
  CreateOutletRequest,
  UpdateOutletRequest,
  CreateOperationHoursRequest,
  UpdateOperationHoursRequest,
  OutletQueryParams,
  
  // Event Types
  Event,
  EventCategory,
  CreateEventRequest,
  UpdateEventRequest,
  CreateEventCategoryRequest,
  UpdateEventCategoryRequest,
  EventQueryParams,
  
  // Content Types
  Content,
  ContentCategory,
  ContentTag,
  CreateContentRequest,
  UpdateContentRequest,
  CreateContentCategoryRequest,
  UpdateContentCategoryRequest,
  CreateContentTagRequest,
  UpdateContentTagRequest,
  ContentQueryParams,
  
  // Newsletter Types
  Newsletter,
  NewsletterSubscriber,
  NewsletterLog,
  CreateNewsletterRequest,
  UpdateNewsletterRequest,
  CreateSubscriberRequest,
  UpdateSubscriberRequest,
  NewsletterQueryParams,
  
  // Survey Types
  Survey,
  SurveyQuestion,
  SurveyResponse,
  CreateSurveyRequest,
  UpdateSurveyRequest,
  CreateSurveyResponseRequest,
  SurveyQueryParams,
} from '@/types/biovisionApi';

// Base configuration for BioVision API
const BIOVISION_API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_BIOVISION_API_URL || 'http://139.59.165.92:5017',
  apiKey: process.env.NEXT_PUBLIC_BIOVISION_API_KEY || 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==',
  timeout: 30000, // 30 seconds
};

// Helper function to build query string from parameters
function buildQueryString(params: Record<string, any>): string {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(v => queryParams.append(key, v.toString()));
      } else {
        queryParams.append(key, value.toString());
      }
    }
  });
  return queryParams.toString();
}

// Helper function to make API requests with error handling
async function makeRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  // Use proxy route in production, direct API in development
  const useProxy = process.env.NODE_ENV === 'production' || process.env.USE_BIOVISION_PROXY === 'true';
  const url = useProxy 
    ? `/api/biovision${endpoint}` 
    : `${BIOVISION_API_CONFIG.baseUrl}${endpoint}`;
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  // Add API key if available (only when not using proxy)
  if (!useProxy && BIOVISION_API_CONFIG.apiKey) {
    defaultHeaders['X-API-Key'] = BIOVISION_API_CONFIG.apiKey;
    defaultHeaders['x-api-key'] = BIOVISION_API_CONFIG.apiKey;
    defaultHeaders['Authorization'] = `Bearer ${BIOVISION_API_CONFIG.apiKey}`;
  }

  // Add user token if available (client-side only)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const config: RequestInit = {
    mode: useProxy ? 'same-origin' : 'cors',
    credentials: useProxy ? 'same-origin' : 'omit',
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  // Add timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), BIOVISION_API_CONFIG.timeout);
  config.signal = controller.signal;

  console.log(`Making BioVision API request to: ${url}`);
  
  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);
    
    console.log(`BioVision API response status: ${response.status}`);

    if (!response.ok) {
      let errorText = '';
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          errorText = errorData.message || errorData.error || JSON.stringify(errorData);
        } else {
          errorText = await response.text();
        }
      } catch (e) {
        errorText = `HTTP ${response.status} - ${response.statusText}`;
      }

      console.error(`BioVision API Error ${response.status}:`, errorText);
      return {
        success: false,
        error: `HTTP ${response.status}: ${errorText}`,
        timestamp: new Date().toISOString(),
      };
    }

    const contentType = response.headers.get('content-type');
    let data: any = null;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    console.log('BioVision API response data:', data);

    // Handle different response formats
    if (typeof data === 'object' && data !== null) {
      // If the response already has a success field, return it as-is
      if ('success' in data) {
        return data;
      }
      
      // Otherwise, wrap in our standard format
      return {
        success: true,
        data: data,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      success: true,
      data: data as T,
      timestamp: new Date().toISOString(),
    };

  } catch (error) {
    clearTimeout(timeoutId);
    console.error(`BioVision API Request failed for URL: ${url}`);
    console.error('Error details:', error);

    let errorMessage = 'Unknown error occurred';
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Request timeout';
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage = `Network error: Unable to connect to BioVision API at ${url}`;
      } else {
        errorMessage = error.message;
      }
    }

    return {
      success: false,
      error: errorMessage,
      timestamp: new Date().toISOString(),
    };
  }
}

// ===== HEALTH CHECK SERVICE =====
export const healthService = {
  /**
   * Check API health status
   */
  async checkHealth(): Promise<ApiResponse<HealthCheckResponse>> {
    return makeRequest<HealthCheckResponse>('/health');
  },
};

// ===== PRODUCT CATEGORY SERVICES =====
export const productCategoryService = {
  /**
   * Get all product categories
   */
  async getCategories(params?: { search?: string; isActive?: boolean }): Promise<ApiResponse<ProductCategory[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/product-categories${queryString ? '?' + queryString : ''}`;
    return makeRequest<ProductCategory[]>(endpoint);
  },

  /**
   * Get a single product category by ID
   */
  async getCategoryById(id: string): Promise<ApiResponse<ProductCategory>> {
    return makeRequest<ProductCategory>(`/api/v1/product-categories/${id}`);
  },

  /**
   * Create a new product category
   */
  async createCategory(data: CreateProductCategoryRequest): Promise<ApiResponse<ProductCategory>> {
    return makeRequest<ProductCategory>('/api/v1/product-categories', {
      method: 'POST',
      body: JSON.stringify({ name: data.name }),
    });
  },

  /**
   * Update a product category
   */
  async updateCategory(id: string, data: UpdateProductCategoryRequest): Promise<ApiResponse<ProductCategory>> {
    return makeRequest<ProductCategory>(`/api/v1/product-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name: data.name }),
    });
  },

  /**
   * Delete a product category
   */
  async deleteCategory(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/product-categories/${id}`, {
      method: 'DELETE',
    });
  },
};

// ===== PRODUCT SERVICES =====
export const productService = {
  /**
   * Get all products with filtering and pagination
   */
  async getProducts(params?: ProductQueryParams): Promise<PaginatedResponse<Product[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/products${queryString ? '?' + queryString : ''}`;
    return makeRequest<Product[]>(endpoint);
  },

  /**
   * Get a single product by ID
   */
  async getProductById(id: string): Promise<ApiResponse<Product>> {
    return makeRequest<Product>(`/api/v1/products/${id}`);
  },

  /**
   * Create a new product
   */
  async createProduct(data: CreateProductRequest): Promise<ApiResponse<Product>> {
    return makeRequest<Product>('/api/v1/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update a product
   */
  async updateProduct(id: string, data: UpdateProductRequest): Promise<ApiResponse<Product>> {
    return makeRequest<Product>(`/api/v1/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a product
   */
  async deleteProduct(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/products/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Search products
   */
  async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
    const params = { q: query };
    const queryString = buildQueryString(params);
    return makeRequest<Product[]>(`/api/v1/products/search?${queryString}`);
  },

  /**
   * Get popular products
   */
  async getPopularProducts(): Promise<ApiResponse<Product[]>> {
    return makeRequest<Product[]>('/api/v1/products/popular');
  },

  /**
   * Get products by category
   */
  async getProductsByCategory(categoryId: string, params?: ProductQueryParams): Promise<PaginatedResponse<Product[]>> {
    const queryParams = { categoryId, ...params };
    const queryString = buildQueryString(queryParams);
    const endpoint = `/api/v1/products${queryString ? '?' + queryString : ''}`;
    return makeRequest<Product[]>(endpoint);
  },
};

// ===== OUTLET SERVICES =====
export const outletService = {
  /**
   * Get all outlets
   */
  async getOutlets(params?: OutletQueryParams): Promise<PaginatedResponse<Outlet[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/map/outlets${queryString ? '?' + queryString : ''}`;
    return makeRequest<Outlet[]>(endpoint);
  },

  /**
   * Get a single outlet by ID
   */
  async getOutletById(id: string): Promise<ApiResponse<Outlet>> {
    return makeRequest<Outlet>(`/api/v1/map/outlets/${id}`);
  },

  /**
   * Create a new outlet
   */
  async createOutlet(data: CreateOutletRequest): Promise<ApiResponse<Outlet>> {
    return makeRequest<Outlet>('/api/v1/map/outlets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an outlet
   */
  async updateOutlet(id: string, data: UpdateOutletRequest): Promise<ApiResponse<Outlet>> {
    return makeRequest<Outlet>(`/api/v1/map/outlets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete an outlet
   */
  async deleteOutlet(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/map/outlets/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get outlets near a location
   */
  async getNearbyOutlets(
    latitude: number, 
    longitude: number, 
    radius: number = 5000
  ): Promise<ApiResponse<Outlet[]>> {
    const params = { latitude, longitude, radius };
    const queryString = buildQueryString(params);
    return makeRequest<Outlet[]>(`/api/v1/map/outlets/nearby?${queryString}`);
  },

  /**
   * Get outlets within bounds
   */
  async getOutletsInBounds(
    north: number,
    south: number,
    east: number,
    west: number
  ): Promise<ApiResponse<Outlet[]>> {
    const params = { north, south, east, west };
    const queryString = buildQueryString(params);
    return makeRequest<Outlet[]>(`/api/v1/map/outlets/in-bounds?${queryString}`);
  },

  /**
   * Get outlet clusters
   */
  async getOutletClusters(
    north: number,
    south: number,
    east: number,
    west: number,
    zoom: number = 10
  ): Promise<ApiResponse<any[]>> {
    const params = { north, south, east, west, zoom };
    const queryString = buildQueryString(params);
    return makeRequest<any[]>(`/api/v1/map/outlets/clusters?${queryString}`);
  },

  /**
   * Geocode address
   */
  async geocodeAddress(address: string): Promise<ApiResponse<any>> {
    return makeRequest<any>('/api/v1/map/outlets/geocode', {
      method: 'POST',
      body: JSON.stringify({ address }),
    });
  },

  /**
   * Bulk upload outlets
   */
  async uploadOutlets(file: File): Promise<ApiResponse<any>> {
    const formData = new FormData();
    formData.append('file', file);
    
    return makeRequest<any>('/api/v1/map/outlets/upload', {
      method: 'POST',
      headers: {}, // Let browser set content-type for FormData
      body: formData,
    });
  },
};

// ===== OUTLET OPERATION HOURS SERVICES =====
export const operationHoursService = {
  /**
   * Get all outlet operation hours
   */
  async getAllOperationHours(): Promise<ApiResponse<OutletOperationHours[]>> {
    return makeRequest<OutletOperationHours[]>('/api/v1/map/outlet-operating-hours');
  },

  /**
   * Get operation hours by ID
   */
  async getOperationHoursById(id: string): Promise<ApiResponse<OutletOperationHours>> {
    return makeRequest<OutletOperationHours>(`/api/v1/map/outlet-operating-hours/${id}`);
  },

  /**
   * Create operation hours for an outlet
   */
  async createOperationHours(data: {
    outletId: string;
    dayOfWeek: number;
    openTime?: string;
    closeTime?: string;
    isClosed?: boolean;
  }): Promise<ApiResponse<OutletOperationHours>> {
    return makeRequest<OutletOperationHours>('/api/v1/map/outlet-operating-hours', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update operation hours
   */
  async updateOperationHours(id: string, data: {
    dayOfWeek?: number;
    openTime?: string;
    closeTime?: string;
    isClosed?: boolean;
  }): Promise<ApiResponse<OutletOperationHours>> {
    return makeRequest<OutletOperationHours>(`/api/v1/map/outlet-operating-hours/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete operation hours
   */
  async deleteOperationHours(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/map/outlet-operating-hours/${id}`, {
      method: 'DELETE',
    });
  },
};

// ===== OUTLET PRODUCT AVAILABILITY SERVICES =====
export const outletProductService = {
  /**
   * Get all outlet product availability
   */
  async getOutletProductAvailability(): Promise<ApiResponse<any[]>> {
    return makeRequest<any[]>('/api/v1/map/outlet-product-availability');
  },

  /**
   * Get product availability by outlet ID
   */
  async getProductsByOutlet(outletId: string): Promise<ApiResponse<any[]>> {
    return makeRequest<any[]>(`/api/v1/map/outlet-product-availability?outletId=${outletId}`);
  },

  /**
   * Get outlet availability by product ID
   */
  async getOutletsByProduct(productId: string): Promise<ApiResponse<any[]>> {
    return makeRequest<any[]>(`/api/v1/map/outlet-product-availability?productId=${productId}`);
  },

  /**
   * Create outlet product availability
   */
  async createOutletProduct(data: {
    outletId: string;
    productId: string;
    isAvailable?: boolean;
    stock?: number;
    price?: number;
  }): Promise<ApiResponse<any>> {
    return makeRequest<any>('/api/v1/map/outlet-product-availability', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update outlet product availability
   */
  async updateOutletProduct(id: string, data: {
    isAvailable?: boolean;
    stock?: number;
    price?: number;
  }): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/map/outlet-product-availability/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete outlet product availability
   */
  async deleteOutletProduct(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/map/outlet-product-availability/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Bulk create outlet product availability
   */
  async bulkCreateOutletProducts(data: {
    outletId: string;
    products: { productId: string; isAvailable?: boolean; stock?: number; price?: number }[];
  }): Promise<ApiResponse<any>> {
    return makeRequest<any>('/api/v1/map/outlet-product-availability/bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ===== EVENT CATEGORY SERVICES =====
export const eventCategoryService = {
  /**
   * Get all event categories (requires authentication)
   */
  async getCategories(): Promise<ApiResponse<EventCategory[]>> {
    return makeRequest<EventCategory[]>('/api/v1/event-categories');
  },

  /**
   * Get a single event category by ID
   */
  async getCategoryById(id: string): Promise<ApiResponse<EventCategory>> {
    return makeRequest<EventCategory>(`/api/v1/event-categories/${id}`);
  },

  /**
   * Create a new event category
   */
  async createCategory(data: CreateEventCategoryRequest): Promise<ApiResponse<EventCategory>> {
    return makeRequest<EventCategory>('/api/v1/event-categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update an event category
   */
  async updateCategory(id: string, data: UpdateEventCategoryRequest): Promise<ApiResponse<EventCategory>> {
    return makeRequest<EventCategory>(`/api/v1/event-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete an event category
   */
  async deleteCategory(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/event-categories/${id}`, {
      method: 'DELETE',
    });
  },
};

// ===== EVENT SERVICES =====
export const eventService = {
  /**
   * Get all events
   */
  async getEvents(params?: EventQueryParams): Promise<PaginatedResponse<Event[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/events${queryString ? '?' + queryString : ''}`;
    return makeRequest<Event[]>(endpoint);
  },

  /**
   * Get a single event by ID
   */
  async getEventById(id: string): Promise<ApiResponse<Event>> {
    return makeRequest<Event>(`/api/v1/events/${id}`);
  },

  /**
   * Create a new event
   */
  async createEvent(data: CreateEventRequest): Promise<ApiResponse<Event>> {
    return makeRequest<Event>('/api/v1/events', {
      method: 'POST',
      body: JSON.stringify({
        title: data.title,
        description: data.description,
        startDate: data.startDate,
        endDate: data.endDate,
        location: data.location,
        maxAttendees: data.maxAttendees,
      }),
    });
  },

  /**
   * Update an event
   */
  async updateEvent(id: string, data: UpdateEventRequest): Promise<ApiResponse<Event>> {
    return makeRequest<Event>(`/api/v1/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete an event
   */
  async deleteEvent(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/events/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Add resource to event
   */
  async addEventResource(eventId: string, resource: {
    name: string;
    type: string;
    url?: string;
  }): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/events/${eventId}/resources`, {
      method: 'POST',
      body: JSON.stringify(resource),
    });
  },

  /**
   * Register for event
   */
  async registerForEvent(eventId: string, userId: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/events/${eventId}/register`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
};

// ===== CONTENT SERVICES =====
export const contentService = {
  /**
   * Get all content
   */
  async getContent(params?: ContentQueryParams): Promise<PaginatedResponse<Content[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/content${queryString ? '?' + queryString : ''}`;
    return makeRequest<Content[]>(endpoint);
  },

  /**
   * Get a single content by ID
   */
  async getContentById(id: string): Promise<ApiResponse<Content>> {
    return makeRequest<Content>(`/api/v1/content/${id}`);
  },

  /**
   * Create new content
   */
  async createContent(data: CreateContentRequest): Promise<ApiResponse<Content>> {
    return makeRequest<Content>('/api/v1/content', {
      method: 'POST',
      body: JSON.stringify({
        title: data.title,
        body: data.content,
        excerpt: data.excerpt,
        status: data.status || 'draft',
        authorId: data.authorId,
        categoryId: data.categoryId,
      }),
    });
  },

  /**
   * Update content
   */
  async updateContent(id: string, data: UpdateContentRequest): Promise<ApiResponse<Content>> {
    return makeRequest<Content>(`/api/v1/content/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: data.title,
        body: data.content,
        excerpt: data.excerpt,
        status: data.status,
        categoryId: data.categoryId,
      }),
    });
  },

  /**
   * Delete content
   */
  async deleteContent(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/content/${id}`, {
      method: 'DELETE',
    });
  },
};

// ===== CONTENT CATEGORY SERVICES =====
export const contentCategoryService = {
  /**
   * Create a new content category
   */
  async createCategory(data: CreateContentCategoryRequest): Promise<ApiResponse<ContentCategory>> {
    return makeRequest<ContentCategory>('/api/v1/content/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ===== CONTENT TAG SERVICES =====
export const contentTagService = {
  /**
   * Create a new content tag
   */
  async createTag(data: CreateContentTagRequest): Promise<ApiResponse<ContentTag>> {
    return makeRequest<ContentTag>('/api/v1/content/tags', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ===== NEWSLETTER SERVICES =====
export const newsletterService = {
  /**
   * Get all newsletters
   */
  async getNewsletters(params?: NewsletterQueryParams): Promise<PaginatedResponse<Newsletter[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/newsletters${queryString ? '?' + queryString : ''}`;
    return makeRequest<Newsletter[]>(endpoint);
  },

  /**
   * Get a single newsletter by ID
   */
  async getNewsletterById(id: string): Promise<ApiResponse<Newsletter>> {
    return makeRequest<Newsletter>(`/api/v1/newsletters/${id}`);
  },

  /**
   * Create a new newsletter
   */
  async createNewsletter(data: CreateNewsletterRequest): Promise<ApiResponse<Newsletter>> {
    return makeRequest<Newsletter>('/api/v1/newsletters', {
      method: 'POST',
      body: JSON.stringify({
        title: data.subject, // API uses 'title' field
        subject: data.subject,
        content: data.content,
        scheduledAt: data.scheduledAt,
      }),
    });
  },

  /**
   * Update a newsletter
   */
  async updateNewsletter(id: string, data: UpdateNewsletterRequest): Promise<ApiResponse<Newsletter>> {
    return makeRequest<Newsletter>(`/api/v1/newsletters/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: data.subject,
        subject: data.subject,
        content: data.content,
        status: data.status,
        scheduledAt: data.scheduledAt,
      }),
    });
  },

  /**
   * Delete a newsletter
   */
  async deleteNewsletter(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/newsletters/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Send newsletter
   */
  async sendNewsletter(id: string): Promise<ApiResponse<{ success: boolean; message: string }>> {
    return makeRequest<{ success: boolean; message: string }>(`/api/v1/newsletters/${id}/send`, {
      method: 'POST',
    });
  },

  /**
   * Get newsletter logs
   */
  async getNewsletterLogs(newsletterId: string): Promise<ApiResponse<NewsletterLog[]>> {
    return makeRequest<NewsletterLog[]>(`/api/v1/newsletters/${newsletterId}/logs`);
  },
};

// ===== NEWSLETTER SUBSCRIBER SERVICES =====
export const newsletterSubscriberService = {
  /**
   * Get newsletter subscribers
   */
  async getSubscribers(newsletterId: string): Promise<ApiResponse<NewsletterSubscriber[]>> {
    return makeRequest<NewsletterSubscriber[]>(`/api/v1/newsletters/${newsletterId}/subscribers`);
  },

  /**
   * Subscribe to newsletter
   */
  async subscribeToNewsletter(newsletterId: string, data: CreateSubscriberRequest): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/newsletters/${newsletterId}/subscribers`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Unsubscribe from newsletter
   */
  async unsubscribeFromNewsletter(newsletterId: string, email: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/newsletters/${newsletterId}/subscribers`, {
      method: 'DELETE',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Bulk subscribe to newsletter
   */
  async bulkSubscribe(newsletterId: string, subscribers: CreateSubscriberRequest[]): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/newsletters/${newsletterId}/subscribers/bulk`, {
      method: 'POST',
      body: JSON.stringify({ subscribers }),
    });
  },

  /**
   * Get subscriber statistics
   */
  async getSubscriberStats(newsletterId: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/newsletters/${newsletterId}/subscribers/stats`);
  },

  /**
   * Get subscriber by ID
   */
  async getSubscriberById(newsletterId: string, subscriberId: string): Promise<ApiResponse<NewsletterSubscriber>> {
    return makeRequest<NewsletterSubscriber>(`/api/v1/newsletters/${newsletterId}/subscribers/${subscriberId}`);
  },
};

// ===== NEWSLETTER LOG SERVICES =====
export const newsletterLogService = {
  /**
   * Get log by ID
   */
  async getLogById(logId: string): Promise<ApiResponse<NewsletterLog>> {
    return makeRequest<NewsletterLog>(`/api/v1/newsletters/logs/${logId}`);
  },

  /**
   * Update log status
   */
  async updateLogStatus(logId: string, status: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/newsletters/logs/${logId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

// ===== SURVEY SERVICES =====
export const surveyService = {
  /**
   * Get all surveys
   */
  async getSurveys(params?: SurveyQueryParams): Promise<PaginatedResponse<Survey[]>> {
    const queryString = params ? buildQueryString(params) : '';
    const endpoint = `/api/v1/surveys${queryString ? '?' + queryString : ''}`;
    return makeRequest<Survey[]>(endpoint);
  },

  /**
   * Get a single survey by ID
   */
  async getSurveyById(id: string): Promise<ApiResponse<Survey>> {
    return makeRequest<Survey>(`/api/v1/surveys/${id}`);
  },

  /**
   * Create a new survey
   */
  async createSurvey(data: CreateSurveyRequest): Promise<ApiResponse<Survey>> {
    return makeRequest<Survey>('/api/v1/surveys', {
      method: 'POST',
      body: JSON.stringify({
        title: data.title,
        description: data.description,
        startDate: data.startDate,
        endDate: data.endDate,
      }),
    });
  },

  /**
   * Update a survey
   */
  async updateSurvey(id: string, data: UpdateSurveyRequest): Promise<ApiResponse<Survey>> {
    return makeRequest<Survey>(`/api/v1/surveys/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a survey
   */
  async deleteSurvey(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return makeRequest<{ success: boolean }>(`/api/v1/surveys/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Create survey section
   */
  async createSurveySection(data: {
    surveyId: string;
    title: string;
    description?: string;
    order?: number;
  }): Promise<ApiResponse<any>> {
    return makeRequest<any>('/api/v1/surveys/sections', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Reorder survey sections
   */
  async reorderSections(surveyId: string, sections: { id: string; order: number }[]): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/surveys/${surveyId}/sections/reorder`, {
      method: 'PUT',
      body: JSON.stringify({ sections }),
    });
  },

  /**
   * Create survey question
   */
  async createQuestion(data: {
    sectionId: string;
    text: string;
    type: 'text' | 'multiple_choice' | 'single_choice' | 'rating' | 'boolean';
    required?: boolean;
    options?: string[];
    order?: number;
  }): Promise<ApiResponse<any>> {
    return makeRequest<any>('/api/v1/surveys/questions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Reorder section questions
   */
  async reorderQuestions(sectionId: string, questions: { id: string; order: number }[]): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/surveys/sections/${sectionId}/questions/reorder`, {
      method: 'PUT',
      body: JSON.stringify({ questions }),
    });
  },

  /**
   * Start survey response
   */
  async startResponse(surveyId: string, respondentId: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/surveys/${surveyId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ respondentId }),
    });
  },

  /**
   * Submit survey response
   */
  async submitResponse(responseId: string, answers: { questionId: string; answer: any }[]): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/surveys/responses/${responseId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  /**
   * Get survey analytics
   */
  async getSurveyAnalytics(surveyId: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/surveys/${surveyId}/analytics`);
  },

  /**
   * Get question analytics
   */
  async getQuestionAnalytics(questionId: string): Promise<ApiResponse<any>> {
    return makeRequest<any>(`/api/v1/surveys/questions/${questionId}/analytics`);
  },
};

// ===== COMBINED BIOVISION SERVICE =====
export const biovisionService = {
  // System services
  health: healthService,
  
  // Product services
  productCategories: productCategoryService,
  products: productService,
  
  // Outlet services
  outlets: outletService,
  operationHours: operationHoursService,
  outletProducts: outletProductService,
  
  // Event services
  eventCategories: eventCategoryService,
  events: eventService,
  
  // Content services
  content: contentService,
  contentCategories: contentCategoryService,
  contentTags: contentTagService,
  
  // Newsletter services
  newsletters: newsletterService,
  newsletterSubscribers: newsletterSubscriberService,
  newsletterLogs: newsletterLogService,
  
  // Survey services
  surveys: surveyService,
  
  // Configuration
  config: BIOVISION_API_CONFIG,
  
  // Utility function to update configuration
  updateConfig(newConfig: Partial<typeof BIOVISION_API_CONFIG>) {
    Object.assign(BIOVISION_API_CONFIG, newConfig);
  },
};

// Removed individual service exports to avoid duplicate export error

// Export default service
export default biovisionService;
