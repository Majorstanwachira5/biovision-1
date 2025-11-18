import {
  UserServiceUser,
  UserListResponse,
  RoleListResponse,
  PermissionListResponse,
  CreateUserRequest,
  UpdateUserRequest,
  UserQueryParams,
  UserRole,
  UserStatus,
  ROLE_PERMISSIONS,
} from '@/types/userService';
import { seedData } from '@/lib/data/seedData';
import { API_CONFIG } from '../api-config';

// Base URL for our API proxy - route to the actual user service
const API_BASE_URL = '/api/user-service';

// Helper function to build query string
function buildQueryString(params: Record<string, any>): string {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value.toString());
    }
  });
  return queryParams.toString();
}

// Helper function to make API requests with error handling
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  try {
    const response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        // ...options.headers,
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
        'Authorization': 'Bearer ' + '', // Add token if available
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      return { data: null, error: errorData.error || `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    console.error('API request failed:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error.message : 'Network error' 
    };
  }
}

// Convert seed data user to UserService format (for fallback)
function convertSeedUserToUserService(seedUser: any): UserServiceUser {
  return {
    id: seedUser.id,
    email: seedUser.email,
    firstName: seedUser.name.split(' ')[0],
    lastName: seedUser.name.split(' ').slice(1).join(' ') || 'User',
    role: seedUser.role === 'admin' ? UserRole.ADMIN : 
          seedUser.role === 'moderator' ? UserRole.CONTENT_MANAGER : 
          UserRole.CONSUMER,
    status: seedUser.status === 'active' ? UserStatus.ACTIVE :
            seedUser.status === 'suspended' ? UserStatus.SUSPENDED :
            UserStatus.INACTIVE,
    permissions: ROLE_PERMISSIONS[seedUser.role === 'admin' ? UserRole.ADMIN : 
                                  seedUser.role === 'moderator' ? UserRole.CONTENT_MANAGER : 
                                  UserRole.CONSUMER] || [],
    createdAt: seedUser.joinDate || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    profile: {
      location: seedUser.location,
      phone: seedUser.email.replace('@', '+'),
    },
    activity: {
      surveysCompleted: seedUser.surveys_completed || 0,
      eventsAttended: seedUser.events_attended || 0,
      contentCreated: 0,
      ordersPlaced: 0,
    },
  };
}

// Generate fallback UserListResponse from seed data
function generateFallbackUsers(params: UserQueryParams = {}): UserListResponse {
  const seedUsers = seedData.users.map(convertSeedUserToUserService);
  
  // Apply filters
  let filteredUsers = [...seedUsers];
  
  if (params.search) {
    const searchLower = params.search.toLowerCase();
    filteredUsers = filteredUsers.filter(user =>
      user.email.toLowerCase().includes(searchLower) ||
      user.firstName.toLowerCase().includes(searchLower) ||
      user.lastName.toLowerCase().includes(searchLower) ||
      user.profile?.location?.toLowerCase().includes(searchLower)
    );
  }
  
  if (params.role) {
    filteredUsers = filteredUsers.filter(user => user.role === params.role);
  }
  
  if (params.status) {
    filteredUsers = filteredUsers.filter(user => user.status === params.status);
  }
  
  // Apply sorting
  if (params.sortBy) {
    filteredUsers.sort((a, b) => {
      let aVal: any = a[params.sortBy as keyof UserServiceUser];
      let bVal: any = b[params.sortBy as keyof UserServiceUser];
      
      if (params.sortBy === 'email') {
        aVal = a.email;
        bVal = b.email;
      } else if (params.sortBy === 'lastName') {
        aVal = a.lastName;
        bVal = b.lastName;
      } else if (params.sortBy === 'createdAt') {
        aVal = new Date(a.createdAt);
        bVal = new Date(b.createdAt);
      } else if (params.sortBy === 'updatedAt') {
        aVal = new Date(a.updatedAt);
        bVal = new Date(b.updatedAt);
      }
      
      if (aVal < bVal) return params.sortOrder === 'desc' ? 1 : -1;
      if (aVal > bVal) return params.sortOrder === 'desc' ? -1 : 1;
      return 0;
    });
  }
  
  // Apply pagination
  const page = params.page || 1;
  const limit = params.limit || 20;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
  
  return {
    users: paginatedUsers,
    total: filteredUsers.length,
    page,
    limit,
    hasMore: endIndex < filteredUsers.length,
  };
}

// User Service API class
export class UserService {
  // Get list of users with optional filtering
  static async getUsers(params: UserQueryParams = {}): Promise<{
    data: UserListResponse | null;
    error: string | null;
    usingFallback: boolean;
  }> {
    const queryString = buildQueryString({ operation: 'users', ...params });
    const { data, error } = await apiRequest<UserListResponse>(
      `${API_BASE_URL}?${queryString}`
    );

    return { data, error, usingFallback: false };
  }

  // Get single user by ID
  static async getUser(id: string): Promise<{
    data: UserServiceUser | null;
    error: string | null;
    usingFallback: boolean;
  }> {
    const queryString = buildQueryString({ operation: 'user', id });
    const { data, error } = await apiRequest<UserServiceUser>(
      `${API_BASE_URL}?${queryString}`,
      
    );

    return { data, error, usingFallback: false };
  }

  // Create new user
  static async createUser(userData: CreateUserRequest): Promise<{
    data: UserServiceUser | null;
    error: string | null;
  }> {
    return apiRequest<UserServiceUser>(`${API_BASE_URL}?operation=create-user`, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Update existing user
  static async updateUser(userData: UpdateUserRequest): Promise<{
    data: UserServiceUser | null;
    error: string | null;
  }> {
    return apiRequest<UserServiceUser>(`${API_BASE_URL}?operation=update-user`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Delete user
  static async deleteUser(id: string): Promise<{
    data: { success: boolean } | null;
    error: string | null;
  }> {
    return apiRequest<{ success: boolean }>(`${API_BASE_URL}?id=${id}`, {
      method: 'DELETE',
    });
  }

  // Get all roles
  static async getRoles(): Promise<{
    data: RoleListResponse | null;
    error: string | null;
    usingFallback: boolean;
  }> {
    const { data, error } = await apiRequest<RoleListResponse>(
      `${API_BASE_URL}?operation=roles`
    );

    return { data, error, usingFallback: false };
  }

  // Get all permissions
  static async getPermissions(): Promise<{
    data: PermissionListResponse | null;
    error: string | null;
    usingFallback: boolean;
  }> {
    const { data, error } = await apiRequest<PermissionListResponse>(
      `${API_BASE_URL}?operation=permissions`
    );

    return { data, error, usingFallback: false };
  }

  // Utility method to check if User Service is available
  static async checkHealth(): Promise<boolean> {
    try {
      const { error } = await apiRequest<any>(`${API_BASE_URL}?operation=roles`);
      return error === null;
    } catch {
      return false;
    }
  }
}

// Export default instance
export default UserService;