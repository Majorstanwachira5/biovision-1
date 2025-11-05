// User Service API Integration
// Functions to interact with the live User Service with JWT Authentication

const USER_SERVICE_CONFIG = {
  // Use local proxy to avoid CORS issues
  BASE_URL: '/api/user-service-proxy',
  // External API configuration (for server-side proxy)
  EXTERNAL_BASE_URL: 'http://139.59.165.92:3010/api/userservice/v1',
  FALLBACK_API_KEY: 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==',
};

// Interface definitions based on your User Service API
export interface UserServiceUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id?: string;
  account_status: 'active' | 'inactive' | 'suspended' | 'pending';
  created_at: string;
  updated_at: string;
  city?: string;
  phone?: string;
}

export interface UserServiceRole {
  id: string;
  title: string;
  description: string;
  is_client_role: boolean;
  permissions: string[];
  created_at?: string;
  updated_at?: string;
}

export interface UserServicePermission {
  id: string;
  name: string;
  description: string;
  module: string;
  action: string;
}

// Get JWT token from localStorage
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Create API client with JWT authentication
const createApiClient = () => {
  const token = getAuthToken();
  
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Use JWT token if available, fallback to API key
  if (token) {
    baseHeaders['Authorization'] = `Bearer ${token}`;
    console.log('[USER-SERVICE] Using JWT authentication');
  } else {
    baseHeaders['X-API-Key'] = USER_SERVICE_CONFIG.FALLBACK_API_KEY;
    console.log('[USER-SERVICE] Using fallback API key authentication');
  }

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const url = `${USER_SERVICE_CONFIG.BASE_URL}${endpoint}`;
    
    // Get fresh token for each request
    const currentToken = getAuthToken();
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add JWT token for authentication with the proxy
    if (currentToken) {
      requestHeaders['Authorization'] = `Bearer ${currentToken}`;
    }
    
    console.log(`[USER-SERVICE] Proxy Call: ${options.method || 'GET'} ${url}`, {
      hasToken: !!currentToken,
      endpoint
    });

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...requestHeaders,
          ...(options.headers || {}),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('[USER-SERVICE] API Error:', {
          status: response.status,
          statusText: response.statusText,
          data
        });
        throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log(`[USER-SERVICE] API Success: ${endpoint}`, data);
      return data;
    } catch (error) {
      console.error('[USER-SERVICE] API Call Failed:', {
        endpoint,
        error: error instanceof Error ? error.message : error
      });
      throw error;
    }
  };

  return { apiCall };
};

// Initialize API client
const { apiCall } = createApiClient();

export class UserServiceAPI {
  // ==== USER MANAGEMENT ====

  // Get all users
  static async getUsers(): Promise<{ data: UserServiceUser[]; total: number }> {
    const response = await apiCall('/users');
    const users = response.users || response.data || response || [];
    return {
      data: Array.isArray(users) ? users : [],
      total: response.total || response.count || (Array.isArray(users) ? users.length : 0)
    };
  }

  // Get user by ID
  static async getUserById(userId: string): Promise<UserServiceUser> {
    const response = await apiCall(`/users/${userId}`);
    return response.user || response.data || response;
  }

  // Create new user
  static async createUser(userData: Partial<UserServiceUser>): Promise<UserServiceUser> {
    const response = await apiCall('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response.user || response.data || response;
  }

  // Update user
  static async updateUser(userId: string, userData: Partial<UserServiceUser>): Promise<UserServiceUser> {
    const response = await apiCall(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    return response.user || response.data || response;
  }

  // Delete user
  static async deleteUser(userId: string): Promise<void> {
    await apiCall(`/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Update user status
  static async updateUserStatus(userId: string, status: string): Promise<UserServiceUser> {
    const response = await apiCall(`/users/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ account_status: status }),
    });
    return response.user || response.data || response;
  }

  // Assign role to user
  static async assignUserRole(userId: string, roleId: string): Promise<UserServiceUser> {
    const response = await apiCall(`/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role_id: roleId }),
    });
    return response.user || response.data || response;
  }

  // ==== ROLE MANAGEMENT ====

  // Get all roles
  static async getRoles(): Promise<{ data: UserServiceRole[]; total: number }> {
    const response = await apiCall('/roles');
    const roles = response.roles || response.data || response || [];
    return {
      data: Array.isArray(roles) ? roles : [],
      total: response.total || response.count || (Array.isArray(roles) ? roles.length : 0)
    };
  }

  // Get role by ID
  static async getRoleById(roleId: string): Promise<UserServiceRole> {
    const response = await apiCall(`/roles/${roleId}`);
    return response.role || response.data || response;
  }

  // Create new role
  static async createRole(roleData: Partial<UserServiceRole>): Promise<UserServiceRole> {
    const response = await apiCall('/roles', {
      method: 'POST',
      body: JSON.stringify(roleData),
    });
    return response.role || response.data || response;
  }

  // Update role
  static async updateRole(roleId: string, roleData: Partial<UserServiceRole>): Promise<UserServiceRole> {
    const response = await apiCall(`/roles/${roleId}`, {
      method: 'PUT',
      body: JSON.stringify(roleData),
    });
    return response.role || response.data || response;
  }

  // Delete role
  static async deleteRole(roleId: string): Promise<void> {
    await apiCall(`/roles/${roleId}`, {
      method: 'DELETE',
    });
  }

  // Get user's role with permissions
  static async getUserRoleWithPermissions(userId: string): Promise<{ role: UserServiceRole | null; permissions: string[] }> {
    try {
      const response = await apiCall(`/users/${userId}/role-permissions`);
      return {
        role: response.role || null,
        permissions: response.permissions || []
      };
    } catch (error) {
      console.warn('[USER-SERVICE] Failed to get user role permissions:', error);
      return { role: null, permissions: [] };
    }
  }

  // Get current user's permissions (alternative endpoint)
  static async getCurrentUserPermissions(): Promise<string[]> {
    try {
      const response = await apiCall('/auth/permissions');
      return response.permissions || response.data || [];
    } catch (error) {
      console.warn('[USER-SERVICE] Failed to get current user permissions:', error);
      return [];
    }
  }

  // Update role permissions
  static async updateRolePermissions(roleId: string, permissions: string[]): Promise<UserServiceRole> {
    const response = await apiCall(`/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permissions }),
    });
    return response.role || response.data || response;
  }

  // ==== PERMISSION MANAGEMENT ====

  // Get all permissions
  static async getPermissions(): Promise<{ data: UserServicePermission[]; total: number }> {
    const response = await apiCall('/permissions');
    const permissions = response.permissions || response.data || response || [];
    return {
      data: Array.isArray(permissions) ? permissions : [],
      total: response.total || response.count || (Array.isArray(permissions) ? permissions.length : 0)
    };
  }

  // Get permission by ID
  static async getPermissionById(permissionId: string): Promise<UserServicePermission> {
    const response = await apiCall(`/permissions/${permissionId}`);
    return response.permission || response.data || response;
  }

  // Create new permission
  static async createPermission(permissionData: Partial<UserServicePermission>): Promise<UserServicePermission> {
    const response = await apiCall('/permissions', {
      method: 'POST',
      body: JSON.stringify(permissionData),
    });
    return response.permission || response.data || response;
  }

  // Update permission
  static async updatePermission(permissionId: string, permissionData: Partial<UserServicePermission>): Promise<UserServicePermission> {
    const response = await apiCall(`/permissions/${permissionId}`, {
      method: 'PUT',
      body: JSON.stringify(permissionData),
    });
    return response.permission || response.data || response;
  }

  // Delete permission
  static async deletePermission(permissionId: string): Promise<void> {
    await apiCall(`/permissions/${permissionId}`, {
      method: 'DELETE',
    });
  }

  // ==== ANALYTICS ====

  // Get user analytics
  static async getUserAnalytics(): Promise<any> {
    try {
      const response = await apiCall('/analytics/users');
      return response.data || response;
    } catch (error) {
      console.warn('[USER-SERVICE] Analytics not available:', error);
      return {
        total_users: 0,
        active_users: 0,
        inactive_users: 0,
        roles_distribution: {}
      };
    }
  }

  // Get role analytics
  static async getRoleAnalytics(): Promise<any> {
    try {
      const response = await apiCall('/analytics/roles');
      return response.data || response;
    } catch (error) {
      console.warn('[USER-SERVICE] Role analytics not available:', error);
      return {
        total_roles: 0,
        user_role_distribution: {}
      };
    }
  }
}

// Utility functions for data transformation
export const transformUserServiceData = {
  // Transform User Service user to local format
  transformUser: (user: UserServiceUser): any => ({
    id: user.id,
    firstName: user.first_name || 'Unknown',
    lastName: user.last_name || 'User',
    email: user.email,
    role: user.role_id || 'consumer',
    status: user.account_status || 'pending',
    location: user.city || 'N/A',
    createdAt: user.created_at || new Date().toISOString(),
    updatedAt: user.updated_at || new Date().toISOString(),
    phone: user.phone
  }),

  // Transform local user format to User Service
  transformUserToService: (user: any): Partial<UserServiceUser> => ({
    first_name: user.firstName,
    last_name: user.lastName,
    email: user.email,
    role_id: user.role,
    account_status: user.status,
    city: user.location,
    phone: user.phone
  }),

  // Transform Role data
  transformRole: (role: UserServiceRole): any => ({
    id: role.id,
    title: role.title,
    description: role.description,
    is_client_role: role.is_client_role,
    permissions: role.permissions || [],
    created_at: role.created_at,
    updated_at: role.updated_at
  })
};

// Error handling wrapper
export const withErrorHandling = async <T>(
  operation: () => Promise<T>,
  fallbackValue: T,
  context: string = 'API Operation'
): Promise<T> => {
  try {
    return await operation();
  } catch (error) {
    console.error(`[USER-SERVICE] ${context} failed:`, error);
    return fallbackValue;
  }
};