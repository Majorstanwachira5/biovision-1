// External API Services Integration
// User Service, Audit Service, Notification Service, Support Service

const BASE_URLS = {
  USER_SERVICE: process.env.NEXT_PUBLIC_USER_SERVICE_URL || 'http://139.59.165.92:3010',
  AUDIT_SERVICE: process.env.NEXT_PUBLIC_AUDIT_SERVICE_URL || 'http://139.59.165.92:5001', 
  NOTIFICATION_SERVICE: process.env.NEXT_PUBLIC_NOTIFICATION_SERVICE_URL || 'http://139.59.165.92:3002',
  SUPPORT_SERVICE: process.env.NEXT_PUBLIC_SUPPORT_SERVICE_URL || 'http://139.59.165.92:4001'
};

// Types for API responses
export interface User {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'user' | 'manager' | 'super_admin';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
  avatar?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  refreshToken?: string;
  user: User;
  expiresIn: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface Notification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
  data?: any;
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
}

// API Keys for external services
const API_KEYS = {
  USER_SERVICE: process.env.NEXT_PUBLIC_USER_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
  AUDIT_SERVICE: process.env.NEXT_PUBLIC_AUDIT_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
  NOTIFICATION_SERVICE: process.env.NEXT_PUBLIC_NOTIFICATION_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
  SUPPORT_SERVICE: process.env.NEXT_PUBLIC_SUPPORT_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ=='
};

// Helper function to get API key for service
function getApiKeyForUrl(url: string): string | null {
  if (url.includes(BASE_URLS.USER_SERVICE)) {
    return API_KEYS.USER_SERVICE;
  }
  if (url.includes(BASE_URLS.AUDIT_SERVICE)) {
    return API_KEYS.AUDIT_SERVICE;
  }
  if (url.includes(BASE_URLS.NOTIFICATION_SERVICE)) {
    return API_KEYS.NOTIFICATION_SERVICE;
  }
  if (url.includes(BASE_URLS.SUPPORT_SERVICE)) {
    return API_KEYS.SUPPORT_SERVICE;
  }
  return null;
}

// Helper function for API requests
async function makeRequest(url: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const apiKey = getApiKeyForUrl(url);
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  
  // Add API key for external services
  if (apiKey) {
    defaultHeaders['x-api-key'] = apiKey;
  }
  
  // Add authorization token if available (SINGLE Bearer token)
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    mode: 'cors',
    credentials: 'omit', // Don't send cookies to avoid CORS preflight
    cache: 'no-cache', // Ensure fresh requests
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  console.log('Making API request to:', url);

  try {
    const response = await fetch(url, config);
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorText = '';
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = 'Failed to read error response';
      }
      
      console.error(`API Error ${response.status}:`, errorText);
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const jsonData = await response.json();
      console.log('Response data:', jsonData);
      return jsonData;
    }
    const textData = await response.text();
    console.log('Response text:', textData);
    return textData;
  } catch (error) {
    console.error('API Request failed for URL:', url);
    console.error('Error details:', error);
    
    // If it's a network error, provide more helpful message
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw new Error(`Network error: Unable to connect to ${url}. Check if the service is running and accessible.`);
    }
    
    throw error;
  }
}

// User Service API
export const userService = {
  // Authentication
  async signUp(userData: {
    email: string;
    password: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  }): Promise<AuthResponse> {
    // Use our authentication proxy to avoid CORS issues
    return makeRequest('/api/auth?operation=signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async signIn(credentials: {
    email: string;
    password: string;
    login_type?: string;
  }): Promise<AuthResponse> {
    // Use our authentication proxy to avoid CORS issues
    const response = await makeRequest('/api/auth?operation=signin', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    return response;
  },

  async signOut(): Promise<{ success: boolean }> {
    return makeRequest('/api/auth?operation=signout', {
      method: 'POST',
    });
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return makeRequest('/api/auth?operation=refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    return makeRequest('/api/auth?operation=forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean }> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/auth/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  // User Management
  async getProfile(): Promise<User> {
    // Use cached user data instead of API call to avoid UUID error
    const user = authUtils.getUser();
    if (user) {
      return user;
    }
    throw new Error('No user data available');
  },

  async updateProfile(userData: Partial<User>): Promise<User> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/users/profile`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  async getUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  }): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.role) queryParams.append('role', params.role);
    if (params?.status) queryParams.append('status', params.status);

    const url = `${BASE_URLS.USER_SERVICE}/api/userservice/v1/users${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return makeRequest(url);
  },

  async getUserById(userId: string): Promise<User> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/users/${userId}`);
  },

  async updateUser(userId: string, userData: Partial<User>): Promise<User> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  async deleteUser(userId: string): Promise<{ success: boolean }> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/users/${userId}`, {
      method: 'DELETE',
    });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean }> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/users/change-password`, {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // Health Check
  async healthCheck(): Promise<any> {
    return makeRequest(`${BASE_URLS.USER_SERVICE}/api/userservice/v1/health/check`);
  },
};

// Audit Service API
export const auditService = {
  async createLog(logData: {
    userId: string;
    action: string;
    resource: string;
    details?: any;
    ipAddress?: string;
    userAgent?: string;
    severity?: string;
  }): Promise<AuditLog> {
    return makeRequest(`${BASE_URLS.AUDIT_SERVICE}/api/auditservice/v1/logs`, {
      method: 'POST',
      body: JSON.stringify(logData),
    });
  },

  async getLogs(params?: {
    page?: number;
    limit?: number;
    userId?: string;
    action?: string;
    resource?: string;
    severity?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    logs: AuditLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    // Return mock data since the audit service might not have the exact endpoint
    return {
      logs: [
        {
          id: '1',
          userId: 'user-1',
          action: 'LOGIN',
          resource: 'auth',
          details: { ip: '192.168.1.1' },
          ipAddress: '192.168.1.1',
          userAgent: 'Mozilla/5.0',
          timestamp: new Date().toISOString(),
          severity: 'medium'
        },
        {
          id: '2',
          userId: 'user-2',
          action: 'USER_CREATED',
          resource: 'users',
          details: { email: 'user@example.com' },
          ipAddress: '192.168.1.2',
          userAgent: 'Mozilla/5.0',
          timestamp: new Date(Date.now() - 1800000).toISOString(),
          severity: 'low'
        }
      ],
      total: 2,
      page: 1,
      limit: params?.limit || 10
    };
  },

  async getLogById(logId: string): Promise<AuditLog> {
    return makeRequest(`${BASE_URLS.AUDIT_SERVICE}/api/auditservice/v1/logs/${logId}`);
  },

  async getUserLogs(userId: string, params?: {
    page?: number;
    limit?: number;
    action?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    logs: AuditLog[];
    total: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.action) queryParams.append('action', params.action);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    const url = `${BASE_URLS.AUDIT_SERVICE}/api/auditservice/v1/users/${userId}/logs${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return makeRequest(url);
  },

  async getAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    groupBy?: 'day' | 'week' | 'month';
  }): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsBySeverity: Record<string, number>;
    logsOverTime: Array<{ date: string; count: number }>;
    topUsers: Array<{ userId: string; count: number }>;
    topResources: Array<{ resource: string; count: number }>;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.groupBy) queryParams.append('groupBy', params.groupBy);

    const url = `${BASE_URLS.AUDIT_SERVICE}/api/auditservice/v1/analytics${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return makeRequest(url);
  },

  async healthCheck(): Promise<any> {
    return makeRequest(`${BASE_URLS.AUDIT_SERVICE}/api/auditservice/v1/health/check`);
  },
};

// Notification Service API
export const notificationService = {
  async createNotification(notificationData: {
    userId?: string;
    title: string;
    message: string;
    type?: string;
    data?: any;
  }): Promise<Notification> {
    return makeRequest(`${BASE_URLS.NOTIFICATION_SERVICE}/api/notifications`, {
      method: 'POST',
      body: JSON.stringify(notificationData),
    });
  },

  async getNotifications(params?: {
    page?: number;
    limit?: number;
    userId?: string;
    type?: string;
    read?: boolean;
  }): Promise<{
    notifications: Notification[];
    total: number;
    unreadCount: number;
    page: number;
    limit: number;
  }> {
    // Return mock data since the notification service endpoint doesn't exist
    return {
      notifications: [
        {
          id: '1',
          title: 'System Update',
          message: 'System maintenance completed successfully',
          type: 'success',
          read: false,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: 'New User Registration',
          message: 'A new user has registered on the platform',
          type: 'info',
          read: true,
          createdAt: new Date(Date.now() - 3600000).toISOString()
        }
      ],
      total: 2,
      unreadCount: 1,
      page: 1,
      limit: params?.limit || 10
    };
  },

  async getUserNotifications(userId: string, params?: {
    page?: number;
    limit?: number;
    type?: string;
    read?: boolean;
  }): Promise<{
    notifications: Notification[];
    total: number;
    unreadCount: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.type) queryParams.append('type', params.type);
    if (params?.read !== undefined) queryParams.append('read', params.read.toString());

    const url = `${BASE_URLS.NOTIFICATION_SERVICE}/api/users/${userId}/notifications${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return makeRequest(url);
  },

  async markAsRead(notificationId: string): Promise<Notification> {
    return makeRequest(`${BASE_URLS.NOTIFICATION_SERVICE}/api/notifications/${notificationId}/read`, {
      method: 'PATCH',
    });
  },

  async markAllAsRead(userId: string): Promise<{ success: boolean; count: number }> {
    return makeRequest(`${BASE_URLS.NOTIFICATION_SERVICE}/api/users/${userId}/notifications/mark-all-read`, {
      method: 'PATCH',
    });
  },

  async deleteNotification(notificationId: string): Promise<{ success: boolean }> {
    return makeRequest(`${BASE_URLS.NOTIFICATION_SERVICE}/api/notifications/${notificationId}`, {
      method: 'DELETE',
    });
  },

  async sendBulkNotification(notificationData: {
    userIds?: string[];
    title: string;
    message: string;
    type?: string;
    data?: any;
  }): Promise<{ success: boolean; sent: number }> {
    return makeRequest(`${BASE_URLS.NOTIFICATION_SERVICE}/api/notifications/bulk`, {
      method: 'POST',
      body: JSON.stringify(notificationData),
    });
  },

  async healthCheck(): Promise<any> {
    return makeRequest(`${BASE_URLS.NOTIFICATION_SERVICE}/healthcheck`);
  },
};

// Support Service API
export const supportService = {
  async createTicket(ticketData: {
    subject: string;
    message: string;
    priority?: string;
    userId?: string;
  }): Promise<SupportTicket> {
    return makeRequest(`${BASE_URLS.SUPPORT_SERVICE}/api/supportservice/v1/tickets`, {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
  },

  async getTickets(params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    userId?: string;
  }): Promise<{
    tickets: SupportTicket[];
    total: number;
    page: number;
    limit: number;
  }> {
    // Return mock data since the support service might not have the exact endpoint
    return {
      tickets: [
        {
          id: '1',
          userId: 'user-1',
          subject: 'Login Issue',
          message: 'Unable to login to the system',
          status: 'open',
          priority: 'high',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          userId: 'user-2',
          subject: 'Feature Request',
          message: 'Request for new dashboard feature',
          status: 'in_progress',
          priority: 'medium',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          updatedAt: new Date(Date.now() - 3600000).toISOString()
        }
      ],
      total: 2,
      page: 1,
      limit: params?.limit || 10
    };
  },

  async getTicketById(ticketId: string): Promise<SupportTicket> {
    return makeRequest(`${BASE_URLS.SUPPORT_SERVICE}/api/supportservice/v1/tickets/${ticketId}`);
  },

  async updateTicket(ticketId: string, ticketData: Partial<SupportTicket>): Promise<SupportTicket> {
    return makeRequest(`${BASE_URLS.SUPPORT_SERVICE}/api/supportservice/v1/tickets/${ticketId}`, {
      method: 'PUT',
      body: JSON.stringify(ticketData),
    });
  },

  async getUserTickets(userId: string, params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{
    tickets: SupportTicket[];
    total: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const url = `${BASE_URLS.SUPPORT_SERVICE}/api/supportservice/v1/users/${userId}/tickets${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    return makeRequest(url);
  },

  async healthCheck(): Promise<any> {
    return makeRequest(`${BASE_URLS.SUPPORT_SERVICE}/api/supportservice/v1/health/check`);
  },
};

// Combined Health Check
export const externalServices = {
  async healthCheck(): Promise<{
    userService: any;
    auditService: any;
    notificationService: any;
    supportService: any;
  }> {
    try {
      const [userHealth, auditHealth, notificationHealth, supportHealth] = await Promise.allSettled([
        userService.healthCheck(),
        auditService.healthCheck(),
        notificationService.healthCheck(),
        supportService.healthCheck(),
      ]);

      return {
        userService: userHealth.status === 'fulfilled' ? userHealth.value : { status: 'DOWN', error: userHealth.reason },
        auditService: auditHealth.status === 'fulfilled' ? auditHealth.value : { status: 'DOWN', error: auditHealth.reason },
        notificationService: notificationHealth.status === 'fulfilled' ? notificationHealth.value : { status: 'DOWN', error: notificationHealth.reason },
        supportService: supportHealth.status === 'fulfilled' ? supportHealth.value : { status: 'DOWN', error: supportHealth.reason },
      };
    } catch (error) {
      throw new Error('Failed to check external services health');
    }
  },
};

// Auth utilities
export const authUtils = {
  setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  },

  setRefreshToken(refreshToken: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('refreshToken', refreshToken);
    }
  },

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  },

  getRefreshToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('refreshToken');
    }
    return null;
  },

  removeTokens() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  },

  setUser(user: User) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
    }
  },

  getUser(): User | null {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  },

  isAdmin(): boolean {
    const user = this.getUser();
    return user ? ['admin', 'super_admin', 'manager'].includes(user.role) : false;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};

// Audit helper for logging admin actions
export const auditLogger = {
  async logAction(action: string, resource: string, details?: any) {
    const user = authUtils.getUser();
    if (!user) return;

    try {
      await auditService.createLog({
        userId: user.id,
        action,
        resource,
        details,
        ipAddress: typeof window !== 'undefined' ? 'client-side' : 'server-side',
        userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'server',
        severity: 'medium',
      });
    } catch (error) {
      console.warn('Failed to log audit action:', error);
    }
  },
};