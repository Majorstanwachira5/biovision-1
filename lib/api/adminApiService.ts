// Import from constants for consistency
import { API_BASE_URL } from '../constants';
// Note: Unified backend doesn't use /api prefix

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// User Management Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin?: string;
}

// Content Management Types
export interface Content {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: 'published' | 'draft' | 'archived';
  category: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  featured: boolean;
}

// Product Management Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  status: 'active' | 'inactive';
  images: string[];
  createdAt: string;
  updatedAt: string;
}

// Outlet Management Types
export interface Outlet {
  id: string;
  name: string;
  location: string;
  contact: string;
  email: string;
  status: 'active' | 'inactive';
  manager: string;
  createdAt: string;
}

// Event Management Types
export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  category: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  attendees: number;
  maxAttendees?: number;
}

// Survey Management Types
export interface Survey {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'draft' | 'closed';
  questions: SurveyQuestion[];
  responses: number;
  createdAt: string;
  closedAt?: string;
}

export interface SurveyQuestion {
  id: string;
  question: string;
  type: 'text' | 'multiple-choice' | 'checkbox' | 'rating';
  required: boolean;
  options?: string[];
}

// Newsletter Types
export interface Newsletter {
  id: string;
  subject: string;
  content: string;
  status: 'draft' | 'sent' | 'scheduled';
  recipients: number;
  openRate?: number;
  clickRate?: number;
  sentAt?: string;
  scheduledAt?: string;
}

// Analytics Types
export interface AdminAnalytics {
  totalUsers: number;
  activeUsers: number;
  totalContent: number;
  totalProducts: number;
  totalOutlets: number;
  totalEvents: number;
  totalSurveys: number;
  userGrowth: number;
  contentGrowth: number;
  lastUpdated: string;
}

// Settings Types
export interface AdminSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  maxUploadSize: number;
  supportedFileTypes: string[];
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
}

class AdminApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          data: data.data,
          error: data.message || 'Request failed',
        };
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        data: {} as T,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // User Management APIs
  async getUsers(): Promise<ApiResponse<User[]>> {
    return this.request<User[]>('/users');
  }

  async getUserById(id: string): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/${id}`);
  }

  async createUser(userData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUser(id: string, userData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Content Management APIs
  async getContent(): Promise<ApiResponse<Content[]>> {
    return this.request<Content[]>('/content');
  }

  async getContentById(id: string): Promise<ApiResponse<Content>> {
    return this.request<Content>(`/content/${id}`);
  }

  async createContent(contentData: Partial<Content>): Promise<ApiResponse<Content>> {
    return this.request<Content>('/content', {
      method: 'POST',
      body: JSON.stringify(contentData),
    });
  }

  async updateContent(id: string, contentData: Partial<Content>): Promise<ApiResponse<Content>> {
    return this.request<Content>(`/content/${id}`, {
      method: 'PUT',
      body: JSON.stringify(contentData),
    });
  }

  async deleteContent(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/content/${id}`, {
      method: 'DELETE',
    });
  }

  async publishContent(id: string): Promise<ApiResponse<Content>> {
    return this.request<Content>(`/content/${id}/publish`, {
      method: 'PATCH',
    });
  }

  // Product Management APIs
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>('/products');
  }

  async getProductById(id: string): Promise<ApiResponse<Product>> {
    return this.request<Product>(`/products/${id}`);
  }

  async createProduct(productData: Partial<Product>): Promise<ApiResponse<Product>> {
    return this.request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id: string, productData: Partial<Product>): Promise<ApiResponse<Product>> {
    return this.request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Outlet Management APIs
  async getOutlets(): Promise<ApiResponse<Outlet[]>> {
    return this.request<Outlet[]>('/outlets');
  }

  async getOutletById(id: string): Promise<ApiResponse<Outlet>> {
    return this.request<Outlet>(`/outlets/${id}`);
  }

  async createOutlet(outletData: Partial<Outlet>): Promise<ApiResponse<Outlet>> {
    return this.request<Outlet>('/outlets', {
      method: 'POST',
      body: JSON.stringify(outletData),
    });
  }

  async updateOutlet(id: string, outletData: Partial<Outlet>): Promise<ApiResponse<Outlet>> {
    return this.request<Outlet>(`/outlets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(outletData),
    });
  }

  async deleteOutlet(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/outlets/${id}`, {
      method: 'DELETE',
    });
  }

  // Event Management APIs
  async getEvents(): Promise<ApiResponse<Event[]>> {
    return this.request<Event[]>('/events');
  }

  async getEventById(id: string): Promise<ApiResponse<Event>> {
    return this.request<Event>(`/events/${id}`);
  }

  async createEvent(eventData: Partial<Event>): Promise<ApiResponse<Event>> {
    return this.request<Event>('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async updateEvent(id: string, eventData: Partial<Event>): Promise<ApiResponse<Event>> {
    return this.request<Event>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  }

  async deleteEvent(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/events/${id}`, {
      method: 'DELETE',
    });
  }

  // Survey Management APIs
  async getSurveys(): Promise<ApiResponse<Survey[]>> {
    return this.request<Survey[]>('/surveys');
  }

  async getSurveyById(id: string): Promise<ApiResponse<Survey>> {
    return this.request<Survey>(`/surveys/${id}`);
  }

  async createSurvey(surveyData: Partial<Survey>): Promise<ApiResponse<Survey>> {
    return this.request<Survey>('/surveys', {
      method: 'POST',
      body: JSON.stringify(surveyData),
    });
  }

  async updateSurvey(id: string, surveyData: Partial<Survey>): Promise<ApiResponse<Survey>> {
    return this.request<Survey>(`/surveys/${id}`, {
      method: 'PUT',
      body: JSON.stringify(surveyData),
    });
  }

  async deleteSurvey(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/surveys/${id}`, {
      method: 'DELETE',
    });
  }

  async publishSurvey(id: string): Promise<ApiResponse<Survey>> {
    return this.request<Survey>(`/surveys/${id}/publish`, {
      method: 'PATCH',
    });
  }

  // Newsletter APIs
  async getNewsletters(): Promise<ApiResponse<Newsletter[]>> {
    return this.request<Newsletter[]>('/newsletter');
  }

  async createNewsletter(newsletterData: Partial<Newsletter>): Promise<ApiResponse<Newsletter>> {
    return this.request<Newsletter>('/newsletter', {
      method: 'POST',
      body: JSON.stringify(newsletterData),
    });
  }

  async sendNewsletter(id: string): Promise<ApiResponse<Newsletter>> {
    return this.request<Newsletter>(`/newsletter/${id}/send`, {
      method: 'POST',
    });
  }

  // Analytics APIs
  async getAnalytics(): Promise<ApiResponse<AdminAnalytics>> {
    return this.request<AdminAnalytics>('/analytics');
  }

  async getUserAnalytics(period: string = '30d'): Promise<ApiResponse<any>> {
    return this.request<any>(`/analytics/users?period=${period}`);
  }

  async getContentAnalytics(): Promise<ApiResponse<any>> {
    return this.request<any>('/analytics/content');
  }

  // Settings APIs
  async getSettings(): Promise<ApiResponse<AdminSettings>> {
    return this.request<AdminSettings>('/settings');
  }

  async updateSettings(settings: Partial<AdminSettings>): Promise<ApiResponse<AdminSettings>> {
    return this.request<AdminSettings>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // Media/File Upload APIs
  async uploadFile(file: File): Promise<ApiResponse<{ url: string; filename: string }>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.request<{ url: string; filename: string }>('/media/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  }

  // Search APIs
  async search(query: string, type?: string): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams({ q: query });
    if (type) params.append('type', type);
    
    return this.request<any[]>(`/search?${params.toString()}`);
  }

  // Health Check
  async healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>> {
    return this.request<{ status: string; timestamp: string }>('/health');
  }
}

// Export singleton instance
export const adminApiService = new AdminApiService();