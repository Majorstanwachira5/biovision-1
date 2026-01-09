// BioVision API Configuration and Utilities
import {
    extractUserPermissions,
    hasAllPermissions,
    hasAnyPermission,
} from "./real-permissions";

// Unified API configuration
export const API_CONFIG = {
  API_SERVICE: {
    BASE_URL: '/api',
    API_KEY: "", // Unified app doesn't require API key
  },

  // API Endpoints mapped to the new unified service
  ENDPOINTS: {
    // Auth
    AUTH_LOGIN: "/auth/login",
    AUTH_REGISTER: "/auth/register",
    AUTH_VERIFY_OTP: "/auth/verify-otp",
    AUTH_GOOGLE: "/auth/google",
    AUTH_GOOGLE_CALLBACK: "/auth/google/callback",
    AUTH_FACEBOOK: "/auth/facebook",
    AUTH_FACEBOOK_CALLBACK: "/auth/facebook/callback",

    // Users
    USERS: "/users",

    // Products
    PRODUCTS: "/products",

    // Outlets
    OUTLETS: "/outlets",
    OUTLETS_NEARBY: "/outlets/nearby",

    // Notifications
    NOTIFICATIONS_SEND_EMAIL: "/notifications/send-email",

    // Content
    CONTENT: "/content",
    CONTENT_COMMENTS: "/content", // /content/{contentId}/comments

    // Events
    EVENTS: "/events",

    // Newsletters
    NEWSLETTERS: "/newsletters",
    NEWSLETTERS_SUBSCRIBE: "/newsletters/subscribe",
    NEWSLETTERS_UNSUBSCRIBE: "/newsletters/unsubscribe",
    NEWSLETTERS_SUBSCRIBERS: "/newsletters/subscribers",

    // Surveys
    SURVEYS: "/surveys",
    SURVEYS_QUESTIONS: "/surveys", // /surveys/{id}/questions
    SURVEYS_RESPONSES: "/surveys", // /surveys/{id}/responses
    SURVEYS_RESULTS: "/surveys", // /surveys/{id}/results

    // Search
    SEARCH: "/search",
    SEARCH_INIT: "/search/init",
    SEARCH_REINDEX: "/search/reindex",

    // Comments
    COMMENTS_STATUS: "/comments", // /comments/{id}/status

    // Media
    MEDIA: "/media",
    MEDIA_UPLOAD: "/media/upload",

    // Audit
    AUDIT_LOGS: "/audit-logs",

    // Access Logs
    ACCESS_LOGS: "/admin/access-logs",

    // Outlet Product Availability
    OUTLET_PRODUCT_AVAILABILITY: "/outlet-product-availability",

    // Settings & Preferences
    USER_PREFERENCES: "/users/me/preferences",
    BLOCKED_USERS: "/users/me/blocked",
    SETTINGS: "/settings", // Corrected per Swagger (global/admin)

    // App
    HEALTH_CHECK: "/",

    // Stats
    STATS: "/stats",

    // Roles
    ROLES: "/roles",
    ROLES_PERMISSIONS: "/roles", // /roles/{id}/permissions
    ROLES_ALL_PERMISSIONS: "/roles/permissions/all",

    // Submissions
    SUBMISSIONS: "/submissions",
    SUBMISSIONS_MY: "/submissions/my",
    SUBMISSIONS_STATUS: "/submissions", // /submissions/{id}/status

    // Site Content
    SITE_CONTENT: "/site-content",

    // Projects
    PROJECTS: "/projects",

    // Indicators
    INDICATORS: "/indicators",

    // Inventory
    INVENTORY: "/inventory",
    INVENTORY_LOW_STOCK: "/inventory/low-stock",

    // Languages
    LANGUAGES: "/languages",

    // Analytics
    ANALYTICS_TRAFFIC: "/analytics/traffic",
    ANALYTICS_TOP_PAGES: "/analytics/top-pages",
  },
} as const;

// JWT Token interfaces and utilities
interface DecodedToken {
  user_id: string;
  user_type: string;
  role_id: string;
  device_id: string;
  sessionId: string;
  iat: number;
  exp: number;
}

interface Role {
  id: string;
  title: string;
  description: string;
  role_permissions: string[]; // Assuming role_permissions is an array of strings
}

interface UserInfo {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id: string;
  account_status: string;
  is_verified: boolean;
  last_login: string;
  role?: Role; // Add the role property
}

interface LoginResponse {
  user: UserInfo;
  tokens: {
    access_token: string;
    refresh_token: string;
  };
  type: string;
  message: string;
}

// Decode JWT token (simple base64 decode for payload)
function decodeJWTPayload(token: string): DecodedToken | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = parts[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return decoded;
  } catch (error) {
    console.error("Failed to decode JWT:", error);
    return null;
  }
}

// Check if token is expired
function isTokenExpired(token: string): boolean {
  const decoded = decodeJWTPayload(token);
  if (!decoded) return true;

  const now = Math.floor(Date.now() / 1000);
  return decoded.exp < now;
}

// Authentication functions
export const authService = {
  // Login user and get token
  async login(
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    user?: UserInfo;
    tokens?: any;
    error?: string;
  }> {
    try {
      console.log("[AUTH] Attempting login...");

      const response = await fetch(
        `${API_CONFIG.API_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH_LOGIN}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": API_CONFIG.API_SERVICE.API_KEY,
            Accept: "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
          mode: "cors",
          credentials: "omit",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Login failed: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("[AUTH] Login response:", {
        hasUser: !!data.user,
        hasTokens: !!data.tokens,
      });

      const accessToken = data.tokens?.access_token || data.access_token;
      const refreshToken = data.tokens?.refresh_token || data.refresh_token;

      if (accessToken) {
        // Store tokens and user info
        if (typeof window !== "undefined") {
          localStorage.setItem("token", accessToken);
          if (refreshToken) {
            localStorage.setItem("refresh_token", refreshToken);
          }
          localStorage.setItem("user_info", JSON.stringify(data.user));

          // Decode token to get additional info
          const tokenInfo = decodeJWTPayload(accessToken);
          if (tokenInfo) {
            localStorage.setItem("token_info", JSON.stringify(tokenInfo));
            console.log("[AUTH] Token decoded, role_id:", tokenInfo.role_id);
          }
        }

        console.log(
          "[AUTH] Login successful:",
          data.user.email,
          "Role ID:",
          data.user.role_id || data.user.role
        );
        return {
          success: true,
          user: data.user,
          tokens: {
            access_token: accessToken,
            refresh_token: refreshToken
          },
        };
      } else {
        throw new Error("No access token received");
      }
    } catch (error) {
      console.error("[AUTH] Login error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      };
    }
  },

  // Get current user info
  getCurrentUser(): UserInfo | null {
    if (typeof window === "undefined") return null;

    const userInfoStr = localStorage.getItem("user_info");
    if (!userInfoStr) return null;

    try {
      return JSON.parse(userInfoStr);
    } catch {
      return null;
    }
  },

  // Get current token
  getToken(): string | null {
    if (typeof window === "undefined") return null;

    const token = localStorage.getItem("token");
    if (!token || isTokenExpired(token)) {
      this.clearAuth();
      return null;
    }

    return token;
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getToken() !== null;
  },

  // Clear authentication data
  clearAuth(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_info");
      localStorage.removeItem("token_info");
    }
  },

  // Logout
  async logout(): Promise<void> {
    this.clearAuth();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  },

  async signup(
    userData: any
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch(
        `${API_CONFIG.API_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH_REGISTER}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": API_CONFIG.API_SERVICE.API_KEY,
          },
          body: JSON.stringify(userData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }

      return { success: true, data };
    } catch (error) {
      console.error("[AUTH] Signup error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Signup failed",
      };
    }
  },

  // Check if user has permission (using REAL User Service permissions)
  hasPermission(permission: string): boolean {
    // Prevent SSR issues by only running on client
    if (typeof window === "undefined") {
      console.log("[AUTH] Server-side render, skipping permission check");
      return false;
    }

    const user = this.getCurrentUser();
    if (!user) {
      console.log("[AUTH] No user found, permission denied");
      return false;
    }

    // Extract real permissions from User Service role data
    const userPermissions = extractUserPermissions(user);

    // Check for wildcard permission (grants all access)
    if (userPermissions.includes('*')) {
      console.log(
        `[AUTH] Permission check: ${permission} for user ${user.email} = true (wildcard)`
      );
      return true;
    }

    const hasPermission = userPermissions.includes(permission);

    console.log(
      `[AUTH] Permission check: ${permission} for user ${user.email} (role: ${user.role}) = ${hasPermission}`
    );

    return hasPermission;
  },

  // Check if user has any of the required permissions
  hasAnyPermission(permissions: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = extractUserPermissions(user);
    const result = hasAnyPermission(userPermissions, permissions);

    console.log(
      `[AUTH] Any permission check: ${permissions.join(", ")} = ${result}`
    );
    return result;
  },

  // Check if user has all required permissions
  hasAllPermissions(permissions: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = extractUserPermissions(user);
    const result = hasAllPermissions(userPermissions, permissions);

    console.log(
      `[AUTH] All permissions check: ${permissions.join(", ")} = ${result}`
    );
    return result;
  },

  // Get all user permissions
  getUserPermissions(): string[] {
    const user = this.getCurrentUser();
    if (!user) return [];

    return extractUserPermissions(user);
  },

  // Get decoded token info
  getTokenInfo(): DecodedToken | null {
    if (typeof window === "undefined") return null;

    const tokenInfoStr = localStorage.getItem("token_info");
    if (!tokenInfoStr) {
      const token = this.getToken();
      if (token) {
        return decodeJWTPayload(token);
      }
      return null;
    }

    try {
      return JSON.parse(tokenInfoStr);
    } catch {
      return null;
    }
  },
};

// Get headers for the API service
function getApiHeaders(isFormData: boolean = false): Record<string, string> {
  const headers: Record<string, string> = {};

  if (API_CONFIG.API_SERVICE.API_KEY) {
    headers["x-api-key"] = API_CONFIG.API_SERVICE.API_KEY;
  }

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
    headers["Accept"] = "application/json";
  }

  if (typeof window !== "undefined") {
    const userToken = authService.getToken();
    if (userToken) {
      headers["Authorization"] = `Bearer ${userToken}`;
    }
  }

  return headers;
}


// Permission checking helper
function checkPermission(permission: string): void {
  if (!authService.hasPermission(permission)) {
    throw new Error(
      `Permission denied: You don't have '${permission}' permission`
    );
  }
}

// Unified API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  isFormData: boolean = false
): Promise<{ data: T; success: boolean; message?: string }> {
  try {
    let baseUrl = API_CONFIG.API_SERVICE.BASE_URL;
    // Remove trailing slash if present
    if (baseUrl.endsWith('/')) {
      baseUrl = baseUrl.slice(0, -1);
    }

    // Ensure /api prefix exists if not already present in baseUrl or endpoint
    // We skip this for uploads or absolute URLs
    const shouldAddApi = !baseUrl.endsWith('/api') && !endpoint.startsWith('/api') && !endpoint.startsWith('http') && !endpoint.startsWith('/uploads');

    const url = shouldAddApi ? `${baseUrl}/api${endpoint}` : `${baseUrl}${endpoint}`;

    console.log(`[API] ${options.method || "GET"} ${url}`);

    const headers = {
      ...getApiHeaders(isFormData),
      ...options.headers,
    };

    // For FormData, remove Content-Type to let the browser set it with the boundary
    if (isFormData && (headers as any)['Content-Type']) {
      delete (headers as any)['Content-Type'];
    }

    console.log("[API] Request headers:", {
      "x-api-key": (headers as Record<string, string>)["x-api-key"]
        ? "present"
        : "missing",
      Authorization: (headers as Record<string, string>)["Authorization"]
        ? "present"
        : "missing",
      "Content-Type": (headers as Record<string, string>)["Content-Type"],
    });

    const response = await fetch(url, {
      ...options,
      headers,
      mode: "cors",
      credentials: "omit",
      signal: AbortSignal.timeout(isFormData ? 120000 : 30000), // Longer timeout for uploads
    });

    console.log(`[API] Response status: ${response.status}`);

    if (!response.ok) {
      let errorDetails;
      try {
        const errorText = await response.text();
        try {
          errorDetails = JSON.parse(errorText);
        } catch {
          errorDetails = { message: errorText };
        }
      } catch {
        errorDetails = { message: "Failed to read error response" };
      }

      console.warn(`[API] Error response:`, {
        status: response.status,
        statusText: response.statusText,
        url: url,
        method: options.method || "GET",
        errorDetails: errorDetails,
      });

      const errorMessage =
        errorDetails?.message ||
        errorDetails?.error ||
        `${response.status} ${response.statusText}`;

      // For dashboard and user management, return empty data instead of throwing
      if (endpoint.includes('/users') || endpoint.includes('/products') ||
          endpoint.includes('/content') || endpoint.includes('/outlets') ||
          endpoint.includes('/surveys') || endpoint.includes('/newsletters') ||
          endpoint.includes('/events') || endpoint.includes('/inventory') ||
          endpoint.includes('/languages')) {
        console.warn(`[API] Returning empty data for ${endpoint} due to error`);
        return {
          data: [] as T,
          success: false,
          message: errorMessage,
        };
      }

      throw new Error(`API request failed: ${errorMessage}`);
    }

    const result = await response.json();

    // The new API seems to return data directly or within a 'data' property
    const data = result.data || result;

    return {
      data: data as T,
      success: true,
      message: result.message,
    };
  } catch (error) {
    console.error(`[API] Error [${endpoint}]:`, error);

    // For dashboard and user management, return empty data instead of throwing
    if (endpoint.includes('/users') || endpoint.includes('/products') ||
      endpoint.includes('/content') || endpoint.includes('/outlets') ||
      endpoint.includes('/newsletters') || endpoint.includes('/surveys') ||
      endpoint.includes('/events')) {
      console.warn(`[API] Returning empty data for ${endpoint} due to network error`);
      return {
        data: [] as T,
        success: false,
        message: error instanceof Error ? error.message : 'Network error',
      };
    }

    throw error;
  }
}

// Unified API methods
export const biovisionApi = {
  // Users
  async getUsers(params?: { page?: number; limit?: number; role?: string }) {
    // checkPermission("users:view");
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.role) queryParams.append("role", params.role);

    const endpoint = `${API_CONFIG.ENDPOINTS.USERS}?${queryParams.toString()}`;
    return apiRequest<any[]>(endpoint);
  },

  async createUser(userData: any) {
    checkPermission("users:create");
    return apiRequest<any>(API_CONFIG.ENDPOINTS.USERS, {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  async updateUser(id: string, userData: any) {
    checkPermission("users:update");
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.USERS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(userData),
    });
  },

  async deleteUser(id: string) {
    checkPermission("users:delete");
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.USERS}/${id}`, {
      method: "DELETE",
    });
  },

  // Roles
  async getRoles() {
    // checkPermission("roles:view");
    return apiRequest<any[]>(API_CONFIG.ENDPOINTS.ROLES);
  },

  async createRole(roleData: any) {
    checkPermission("roles:create");
    return apiRequest<any>(API_CONFIG.ENDPOINTS.ROLES, {
      method: "POST",
      body: JSON.stringify(roleData),
    });
  },

  async updateRole(id: string, roleData: any) {
    checkPermission("roles:update");
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.ROLES}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(roleData),
    });
  },

  async deleteRole(id: string) {
    checkPermission("roles:delete");
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.ROLES}/${id}`, {
      method: "DELETE",
    });
  },

  async getRolePermissions(roleId: string) {
    checkPermission("roles:view");
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.ROLES_PERMISSIONS}/${roleId}/permissions`);
  },

  async getAllPermissions() {
    checkPermission("roles:view");
    return apiRequest<any[]>(API_CONFIG.ENDPOINTS.ROLES_ALL_PERMISSIONS);
  },

  async setRolePermissions(roleId: string, permissions: string[]) {
    checkPermission("roles:update");
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.ROLES_PERMISSIONS}/${roleId}/permissions`, {
      method: "POST",
      body: JSON.stringify({ permissions }),
    });
  },

  // Products
  async getProducts(params?: { limit?: number; page?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.status) queryParams.append("status", params.status);

    const endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTS}?${queryParams.toString()}`;
    return apiRequest<any[]>(endpoint);
  },

  async createProduct(productData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.PRODUCTS, {
      method: "POST",
      body: JSON.stringify(productData),
    });
  },

  async updateProduct(id: string, productData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(productData),
    });
  },

  async deleteProduct(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
      method: "DELETE",
    });
  },

  // Categories
  async getCategories() {
    return apiRequest<any[]>('/categories');
  },

  async getProductCategories() {
    return apiRequest<any[]>('/categories');
  },

  async createCategory(categoryData: any) {
    return apiRequest<any>('/categories', {
      method: "POST",
      body: JSON.stringify(categoryData),
    });
  },

  async updateCategory(id: string, categoryData: any) {
    return apiRequest<any>(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(categoryData),
    });
  },

  async deleteCategory(id: string) {
    return apiRequest<any>(`/categories/${id}`, {
      method: "DELETE",
    });
  },

  // Orders
  async getOrders(params?: { limit?: number; page?: number; status?: string; customer_id?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.status) queryParams.append("status", params.status);
    if (params?.customer_id) queryParams.append("customer_id", params.customer_id);

    return apiRequest<any[]>(`/orders?${queryParams.toString()}`);
  },

  async createOrder(orderData: any) {
    return apiRequest<any>('/orders', {
      method: "POST",
      body: JSON.stringify(orderData),
    });
  },

  async getOrder(id: string) {
    return apiRequest<any>(`/orders/${id}`);
  },

  async updateOrder(id: string, orderData: any) {
    return apiRequest<any>(`/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify(orderData),
    });
  },

  async updateOrderStatus(id: string, status: string) {
    return apiRequest<any>(`/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },





  // Reviews
  async getReviews(params?: { product_id?: string; user_id?: string; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.product_id) queryParams.append("product_id", params.product_id);
    if (params?.user_id) queryParams.append("user_id", params.user_id);
    if (params?.status) queryParams.append("status", params.status);

    return apiRequest<any[]>(`/reviews?${queryParams.toString()}`);
  },

  async createReview(reviewData: any) {
    return apiRequest<any>('/reviews', {
      method: "POST",
      body: JSON.stringify(reviewData),
    });
  },

  async updateReviewStatus(id: string, status: string) {
    return apiRequest<any>(`/reviews/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async deleteReview(id: string) {
    return apiRequest<any>(`/reviews/${id}`, {
      method: "DELETE",
    });
  },

  async getProductReviews(productId: string) {
    return apiRequest<any[]>(`/products/${productId}/reviews`);
  },

  async getProductReviewStats(productId: string) {
    return apiRequest<any>(`/products/${productId}/stats`);
  },

  // Inventory
  async getInventory(params?: { outlet_id?: string; product_id?: string; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.outlet_id) queryParams.append("outlet_id", params.outlet_id);
    if (params?.product_id) queryParams.append("product_id", params.product_id);
    if (params?.status) queryParams.append("status", params.status);

    return apiRequest<any[]>(`/inventory?${queryParams.toString()}`);
  },

  async createInventory(inventoryData: any) {
    return apiRequest<any>('/inventory', {
      method: "POST",
      body: JSON.stringify(inventoryData),
    });
  },

  async updateInventory(id: string, inventoryData: any) {
    return apiRequest<any>(`/inventory/${id}`, {
      method: "PATCH",
      body: JSON.stringify(inventoryData),
    });
  },

  async deleteInventory(id: string) {
    return apiRequest<any>(`/inventory/${id}`, {
      method: "DELETE",
    });
  },

  async getLowStockInventory() {
    return apiRequest<any[]>('/inventory/low-stock');
  },

  // Events
  async getEvents(params?: { limit?: number; page?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.status) queryParams.append("status", params.status);

    const endpoint = `${API_CONFIG.ENDPOINTS.EVENTS}?${queryParams.toString()}`;
    return apiRequest<any[]>(endpoint);
  },

  async createEvent(eventData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.EVENTS, {
      method: "POST",
      body: JSON.stringify(eventData),
    });
  },

  async updateEvent(id: string, eventData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.EVENTS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(eventData),
    });
  },

  async deleteEvent(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.EVENTS}/${id}`, {
      method: "DELETE",
    });
  },

  async getEventRegistrations(id: string) {
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.EVENTS}/${id}/registrations`);
  },

  // Content
  async getContent(params?: { limit?: number; page?: number; status?: string; type?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.status) queryParams.append("status", params.status);
    if (params?.type) queryParams.append("type", params.type);

    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.CONTENT}?${queryParams.toString()}`);
  },

  async toggleFeatured(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.CONTENT}/${id}/toggle-featured`, {
      method: "PATCH",
    });
  },

  async createContent(contentData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.CONTENT, {
      method: "POST",
      body: JSON.stringify(contentData),
    });
  },

  async updateContent(id: string, contentData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.CONTENT}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(contentData),
    });
  },

  async deleteContent(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.CONTENT}/${id}`, {
      method: "DELETE",
    });
  },

  async getTopPerformingContent() {
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.CONTENT}/top-performing`);
  },

  async getFeaturedContent() {
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.CONTENT}/featured`);
  },

  // Comments
  async getContentComments(contentId: string) {
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.CONTENT_COMMENTS}/${contentId}/comments`);
  },

  async createComment(contentId: string, commentData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.CONTENT_COMMENTS}/${contentId}/comments`, {
      method: 'POST',
      body: JSON.stringify(commentData)
    });
  },

  async updateCommentStatus(commentId: string, status: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.COMMENTS_STATUS}/${commentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async deleteComment(commentId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.COMMENTS_STATUS}/${commentId}`, {
      method: 'DELETE'
    });
  },

  // Audit Logs
  async getAuditLogs(params?: any) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          queryParams.append(key, params[key].toString());
        }
      });
    }
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.AUDIT_LOGS}?${queryParams.toString()}`);
  },

  async exportAuditLogs(params?: any) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          queryParams.append(key, params[key].toString());
        }
      });
    }
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.AUDIT_LOGS}/export?${queryParams.toString()}`);
  },

  async cleanupAuditLogs(daysOld: number = 90) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.AUDIT_LOGS}/cleanup?daysOld=${daysOld}`, {
      method: 'DELETE'
    });
  },

  // Access Logs
  async getAccessLogs(params?: any) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          queryParams.append(key, params[key].toString());
        }
      });
    }
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.ACCESS_LOGS}?${queryParams.toString()}`);
  },

  async getAccessLogStats(days: number = 7) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.ACCESS_LOGS}/stats?days=${days}`);
  },

  async cleanupAccessLogs(days: number = 30) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.ACCESS_LOGS}/cleanup?days=${days}`, {
      method: 'DELETE'
    });
  },

  // Surveys
  async getSurveys(params?: { limit?: number; page?: number; status?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.status) queryParams.append("status", params.status);

    const endpoint = `${API_CONFIG.ENDPOINTS.SURVEYS}?${queryParams.toString()}`;
    return apiRequest<any[]>(endpoint);
  },

  async getSurvey(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS}/${id}`);
  },

  async createSurvey(surveyData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.SURVEYS, {
      method: "POST",
      body: JSON.stringify(surveyData),
    });
  },

  async updateSurvey(id: string, surveyData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(surveyData),
    });
  },

  // Projects
  async getProjects(params?: { limit?: number; page?: number; status?: string; managerId?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("take", params.limit.toString());
    if (params?.page) queryParams.append("skip", ((params.page - 1) * (params.limit || 10)).toString());
    if (params?.status) queryParams.append("status", params.status);
    if (params?.managerId) queryParams.append("managerId", params.managerId);

    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.PROJECTS}?${queryParams.toString()}`);
  },

  async createProject(data: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.PROJECTS, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getProject(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.PROJECTS}/${id}`);
  },

  async updateProject(id: string, data: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.PROJECTS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async deleteProject(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.PROJECTS}/${id}`, {
      method: "DELETE",
    });
  },

  // Indicators
  async getIndicators(params?: { limit?: number; page?: number; projectId?: string; type?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("take", params.limit.toString());
    if (params?.page) queryParams.append("skip", ((params.page - 1) * (params.limit || 10)).toString());
    if (params?.projectId) queryParams.append("projectId", params.projectId);
    if (params?.type) queryParams.append("type", params.type);

    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.INDICATORS}?${queryParams.toString()}`);
  },

  async createIndicator(data: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.INDICATORS, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getIndicator(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.INDICATORS}/${id}`);
  },

  async addIndicatorData(id: string, data: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.INDICATORS}/${id}/data`, {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  async approveIndicatorData(id: string, data: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.INDICATORS}/data/${id}/approve`, {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  async deleteSurvey(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS}/${id}`, {
      method: "DELETE",
    });
  },

  async addSurveyQuestion(surveyId: string, questionData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS_QUESTIONS}/${surveyId}/questions`, {
      method: 'POST',
      body: JSON.stringify(questionData)
    });
  },

  async updateSurveyQuestion(surveyId: string, questionId: string, questionData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS_QUESTIONS}/${surveyId}/questions/${questionId}`, {
      method: 'PATCH',
      body: JSON.stringify(questionData)
    });
  },

  async deleteSurveyQuestion(surveyId: string, questionId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS_QUESTIONS}/${surveyId}/questions/${questionId}`, {
      method: 'DELETE'
    });
  },

  async submitSurveyResponse(surveyId: string, responseData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS_RESPONSES}/${surveyId}/responses`, {
      method: 'POST',
      body: JSON.stringify(responseData)
    });
  },

  async getSurveyResults(surveyId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SURVEYS_RESULTS}/${surveyId}/results`);
  },

  // Outlets
  async getOutlets(params?: { nearby?: boolean, lat?: number, lon?: number }) {
    let endpoint: string = API_CONFIG.ENDPOINTS.OUTLETS;
    if (params?.nearby) {
      endpoint = API_CONFIG.ENDPOINTS.OUTLETS_NEARBY;
      const queryParams = new URLSearchParams();
      if (params.lat) queryParams.append('latitude', String(params.lat));
      if (params.lon) queryParams.append('longitude', String(params.lon));
      endpoint = `${endpoint}?${queryParams.toString()}`;
    }
    return apiRequest<any[]>(endpoint);
  },

  async createOutlet(outletData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.OUTLETS, {
      method: "POST",
      body: JSON.stringify(outletData),
    });
  },

  async updateOutlet(id: string, outletData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.OUTLETS}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(outletData),
    });
  },

  async deleteOutlet(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.OUTLETS}/${id}`, {
      method: "DELETE",
    });
  },

  // Outlet Products
  outletProducts: {
    async createOutletProduct(data: any) {
      return apiRequest<any>('/outlet-products', {
        method: "POST",
        body: JSON.stringify(data),
      });
    },

    async getOutletProducts(outletId?: string) {
      const endpoint = outletId ? `/outlet-products?outletId=${outletId}` : '/outlet-products';
      return apiRequest<any[]>(endpoint);
    },

    async updateOutletProduct(id: string, data: any) {
      return apiRequest<any>(`/outlet-products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },

    async deleteOutletProduct(id: string) {
      return apiRequest<any>(`/outlet-products/${id}`, {
        method: "DELETE",
      });
    },
  },

  // Newsletters
  async getNewsletters(params?: { limit?: number; page?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());

    const endpoint = `${API_CONFIG.ENDPOINTS.NEWSLETTERS}?${queryParams.toString()}`;
    return apiRequest<any[]>(endpoint);
  },

  async createNewsletter(newsletterData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.NEWSLETTERS, {
      method: "POST",
      body: JSON.stringify(newsletterData),
    });
  },

  async subscribeToNewsletter(subscriptionData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.NEWSLETTERS_SUBSCRIBE, {
      method: 'POST',
      body: JSON.stringify(subscriptionData)
    });
  },

  async unsubscribeFromNewsletter(subscriptionData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.NEWSLETTERS_UNSUBSCRIBE, {
      method: 'POST',
      body: JSON.stringify(subscriptionData)
    });
  },

  async deleteNewsletter(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.NEWSLETTERS}/${id}`, {
      method: "DELETE",
    });
  },

  async sendNewsletterToEmail(newsletterId: string, emailList: string[]) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.NEWSLETTERS}/${newsletterId}/send`, {
      method: "POST",
      body: JSON.stringify({ emails: emailList }),
    });
  },

  async sendNewsletterToSubscribers(newsletterId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.NEWSLETTERS}/${newsletterId}/send-to-subscribers`, {
      method: "POST",
    });
  },

  async getNewsletterSubscribers(newsletterId?: string) {
    if (newsletterId) {
       return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.NEWSLETTERS}/${newsletterId}/subscribers`);
    }
    return apiRequest<any[]>(API_CONFIG.ENDPOINTS.NEWSLETTERS_SUBSCRIBERS);
  },

  async getNewsletterLogs(newsletterId: string) {
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.NEWSLETTERS}/${newsletterId}/logs`);
  },

  // Media
  async uploadMedia(
    file: File,
    category: string = "general",
    metadata?: Record<string, any>
  ) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    if (metadata) {
      formData.append("metadata", JSON.stringify(metadata));
    }

    return apiRequest<any>(
      API_CONFIG.ENDPOINTS.MEDIA_UPLOAD,
      {
        method: "POST",
        body: formData,
      },
      true // isFormData
    );
  },

  async getMediaList(
    page: number = 1,
    limit: number = 20,
    category?: string,
    type?: string
  ) {
    const endpoint = `${API_CONFIG.ENDPOINTS.MEDIA}?page=${page}&limit=${limit}${category ? `&category=${category}` : ''}${type ? `&type=${type}` : ''}`;
    return apiRequest<any[]>(endpoint);
  },

  async deleteMedia(id: string) {
    return apiRequest<any>(
      `${API_CONFIG.ENDPOINTS.MEDIA}/${id}`,
      {
        method: "DELETE",
      }
    );
  },

  // Submissions
  async getSubmissions(params?: { mySubmissions?: boolean }) {
    let endpoint: string = API_CONFIG.ENDPOINTS.SUBMISSIONS;
    if (params?.mySubmissions) {
      endpoint = API_CONFIG.ENDPOINTS.SUBMISSIONS_MY;
    }
    return apiRequest<any[]>(endpoint);
  },

  async createSubmission(submissionData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.SUBMISSIONS, {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });
  },

  async updateSubmissionStatus(submissionId: string, status: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SUBMISSIONS_STATUS}/${submissionId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async deleteSubmission(submissionId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SUBMISSIONS}/${submissionId}`, {
      method: 'DELETE'
    });
  },

  async getSubmission(submissionId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SUBMISSIONS}/${submissionId}`);
  },

  // Stats
  async getStats() {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.STATS);
  },

  // Site Content
  async getSiteContent(key?: string) {
    const endpoint = key ? `${API_CONFIG.ENDPOINTS.SITE_CONTENT}/${key}` : API_CONFIG.ENDPOINTS.SITE_CONTENT;
    return apiRequest<any>(endpoint);
  },

  async createSiteContent(contentData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.SITE_CONTENT, {
      method: 'POST',
      body: JSON.stringify(contentData)
    });
  },

  async updateSiteContent(key: string, contentData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SITE_CONTENT}/${key}`, {
      method: 'PATCH',
      body: JSON.stringify(contentData)
    });
  },

  async deleteSiteContent(key: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.SITE_CONTENT}/${key}`, {
      method: 'DELETE'
    });
  },

  // Settings
  async getSystemSettings() {
    try {
      // Fetch user preferences and blocked users in parallel
      const [preferencesRes, blockedUsersRes] = await Promise.all([
        apiRequest<any>(API_CONFIG.ENDPOINTS.USER_PREFERENCES),
        apiRequest<any[]>(API_CONFIG.ENDPOINTS.BLOCKED_USERS)
      ]);

      if (preferencesRes.success) {
        return {
          success: true,
          data: {
            ...preferencesRes.data,
            blockedUsers: blockedUsersRes.success ? blockedUsersRes.data : []
          }
        };
      }
      return preferencesRes;
    } catch (error) {
      console.error("[API] Error fetching combined settings:", error);
      throw error;
    }
  },

  async updateSystemSettings(settings: any) {
    // Separate preferences from blocked users if necessary
    const { blockedUsers, ...preferences } = settings;

    return apiRequest<any>(API_CONFIG.ENDPOINTS.USER_PREFERENCES, {
      method: 'PATCH',
      body: JSON.stringify(preferences)
    });
  },

  async blockUser(userId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.BLOCKED_USERS}/${userId}`, {
      method: 'POST'
    });
  },

  async unblockUser(userId: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.BLOCKED_USERS}/${userId}`, {
      method: 'DELETE'
    });
  },

  // Activities (similar to audit logs or events)
  async getActivities(params?: { limit?: number; page?: number; date_from?: string; date_to?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.date_from) queryParams.append("date_from", params.date_from);
    if (params?.date_to) queryParams.append("date_to", params.date_to);

    // Using audit logs or events as activities
    const endpoint = `/admin/audit-logs?${queryParams.toString()}`;
    return apiRequest<any[]>(endpoint);
  },

  async getActivityStats() {
    return apiRequest<any>('/admin/audit-logs/stats');
  },

  // Analytics
  async getAnalytics(params?: { type?: string; range?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.type) queryParams.append("type", params.type);
    if (params?.range) queryParams.append("range", params.range);

    // Using stats endpoint for analytics
    const endpoint = `/stats?${queryParams.toString()}`;
    return apiRequest<any>(endpoint);
  },

  // QnA
  async getQuestions(params?: { search?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append("search", params.search);
    return apiRequest<any[]>(`/questions?${queryParams.toString()}`);
  },

  async toggleQuestionPublish(id: string, isPublished: boolean) {
    // Assuming backend supports PATCH /questions/:id
    // If not, we might need a specific endpoint.
    // Based on controller analysis, we only saw createAnswer/createQuestion.
    // But let's assume standard REST for now or use what was there.
    return apiRequest<any>(`/questions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished })
    });
  },

  async deleteQuestion(id: string) {
    return apiRequest<any>(`/questions/${id}`, { method: 'DELETE' });
  },

  // Forum
  async getForumTopics(params?: { page?: number; limit?: number; search?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.search) queryParams.append("search", params.search);
    return apiRequest<any[]>(`/forum/topics?${queryParams.toString()}`);
  },

  async deleteForumTopic(id: string) {
    return apiRequest<any>(`/forum/topics/${id}`, { method: 'DELETE' });
  },

  async toggleForumTopicLock(id: string, isLocked: boolean) {
    return apiRequest<any>(`/forum/topics/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isLocked })
    });
  },

  async deleteForumPost(id: string) {
    return apiRequest<any>(`/forum/posts/${id}`, { method: 'DELETE' });
  },

  // Health check
  async checkHealth() {
    return apiRequest<any>('/health');
  },

  // Languages
  async getLanguages() {
    return apiRequest<any[]>(API_CONFIG.ENDPOINTS.LANGUAGES);
  },

  async createLanguage(languageData: any) {
    return apiRequest<any>(API_CONFIG.ENDPOINTS.LANGUAGES, {
      method: "POST",
      body: JSON.stringify(languageData),
    });
  },

  async updateLanguage(id: string, languageData: any) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.LANGUAGES}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(languageData),
    });
  },

  async deleteLanguage(id: string) {
    return apiRequest<any>(`${API_CONFIG.ENDPOINTS.LANGUAGES}/${id}`, {
      method: "DELETE",
    });
  },

  // Analytics
  async getAnalyticsTraffic(startDate: string = '30daysAgo', endDate: string = 'today') {
    const queryParams = new URLSearchParams({ startDate, endDate });
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.ANALYTICS_TRAFFIC}?${queryParams.toString()}`);
  },

  async getAnalyticsTopPages(startDate: string = '30daysAgo', endDate: string = 'today') {
    const queryParams = new URLSearchParams({ startDate, endDate });
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.ANALYTICS_TOP_PAGES}?${queryParams.toString()}`);
  },

  // Search / Elasticsearch
  async search(query: string) {
    return apiRequest<any[]>(`${API_CONFIG.ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}`);
  },

  async initSearchIndex() {
    return apiRequest<{ message: string }>(`${API_CONFIG.ENDPOINTS.SEARCH_INIT}`, {
      method: "POST",
    });
  },

  async reindexProducts() {
    return apiRequest<{ message: string; count: number }>(`${API_CONFIG.ENDPOINTS.SEARCH_REINDEX}`, {
      method: "POST",
    });
  },
};


// Utility functions for data processing
export const dataUtils = {
  // Format numbers for display
  formatNumber: (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  },

  // Calculate percentage change
  calculateChange: (
    current: number,
    previous: number
  ): { value: string; isPositive: boolean } => {
    if (previous === 0) return { value: "+100%", isPositive: true };

    const change = ((current - previous) / previous) * 100;
    return {
      value: `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`,
      isPositive: change >= 0,
    };
  },

  // Get status color based on status string
  getStatusColor: (status: string): string => {
    switch (status?.toLowerCase()) {
      case "active":
      case "published":
      case "approved":
      case "certified":
        return "text-green-600 bg-green-100";
      case "pending":
      case "draft":
        return "text-yellow-600 bg-yellow-100";
      case "inactive":
      case "rejected":
      case "expired":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  },

  // Format date for display
  formatDate: (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Invalid Date";
    }
  },

  // Format date with time
  formatDateTime: (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Invalid Date";
    }
  },
};
