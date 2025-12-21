/**
 * Authentication Service
 * Handles all auth-related API calls
 */

import type {
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    VerifyOTPRequest,
} from '@/types/api';
import { apiRequest, tokenManager } from './api-client';

export const authService = {
  /**
   * POST /auth/login
   * Login user with email and password
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      false
    );

    // Store tokens - handle the actual API response structure
    if (response.access_token) {
      tokenManager.setToken(response.access_token);
      if (response.refresh_token) {
        tokenManager.setRefreshToken(response.refresh_token);
      }

      // Store user info
      if (typeof window !== 'undefined' && response.user) {
        localStorage.setItem('user_info', JSON.stringify(response.user));
      }
    }

    return response;
  },

  /**
   * POST /auth/register
   * Register a new user
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      false
    );
  },

  /**
   * POST /auth/verify-otp
   * Verify OTP code
   */
  async verifyOTP(data: VerifyOTPRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(
      '/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      false
    );
  },

  /**
   * GET /auth/google
   * Initiate Google OAuth login
   */
  getGoogleLoginUrl(): string {
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://35.176.76.88:5000'}/auth/google`;
  },

  /**
   * GET /auth/facebook
   * Initiate Facebook OAuth login
   */
  getFacebookLoginUrl(): string {
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://35.176.76.88:5000'}/auth/facebook`;
  },

  /**
   * Logout user
   */
  logout(): void {
    tokenManager.clearTokens();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },

  /**
   * Get current user from localStorage
   */
  getCurrentUser() {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('user_info');
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!tokenManager.getToken();
  },

  /**
   * Get auth token
   */
  getToken(): string | null {
    return tokenManager.getToken();
  },

  /**
   * Clear authentication data
   */
  clearAuth(): void {
    tokenManager.clearTokens();
  },

  /**
   * Check if user has a specific permission
   * For now, allow all authenticated users (simplified)
   */
  /**
   * Check if user has a specific permission
   */
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = this.getUserPermissions();

    // Check for wildcard permission (grants all access)
    if (userPermissions.includes('*')) {
      return true;
    }

    return userPermissions.includes(permission);
  },

  /**
   * Check if user has any of the required permissions
   */
  hasAnyPermission(permissions: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = this.getUserPermissions();
    return permissions.some(permission => userPermissions.includes(permission));
  },

  /**
   * Check if user has all required permissions
   */
  hasAllPermissions(permissions: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = this.getUserPermissions();
    return permissions.every(permission => userPermissions.includes(permission));
  },

  /**
   * Get all user permissions
   */
  getUserPermissions(): string[] {
    const user = this.getCurrentUser();
    if (!user) {
      console.warn('[AUTH] getUserPermissions: No user found');
      return [];
    }

    console.log('[AUTH] getUserPermissions - Checking user structure:', {
      hasRole: !!user.role,
      roleType: typeof user.role,
      roleId: user.role?.id,
      hasPermissions: user.role && Array.isArray(user.role.permissions),
      permissionsLength: user.role?.permissions?.length,
      hasRolePermissions: user.role && Array.isArray(user.role.role_permissions),
      rolePermissionsLength: user.role?.role_permissions?.length,
      hasDirectPermissions: Array.isArray(user.permissions),
      directPermissionsLength: user.permissions?.length,
    });

    // 1. NEW CLEAN STRUCTURE: user.role.permissions (Priority)
    if (user.role && Array.isArray(user.role.permissions)) {
      // FIX: If admin, ensure we have all standard view permissions because backend might only send 'manage'
      // The sidebar checks for 'view' permissions, but backend sends 'manage'
      const roleId = (user.role.id || '').toUpperCase();
      if (roleId === 'ADMIN' || roleId === 'SUPER_ADMIN') {
          console.log('[AUTH] Enhancing Admin permissions with standard view permissions');
          // Use a Set to avoid duplicates
          const enhancedPermissions = new Set([
              ...user.role.permissions,
              'system:manage',
              'users:view', 'users:create', 'users:update', 'users:delete',
              'content:view', 'content:create', 'content:update', 'content:delete',
              'products:view', 'products:create', 'products:update', 'products:delete',
              'outlets:view', 'outlets:create', 'outlets:update', 'outlets:delete',
              'events:view', 'events:create', 'events:update', 'events:delete',
              'newsletters:view', 'newsletters:create', 'newsletters:update', 'newsletters:delete',
              'surveys:view', 'surveys:create', 'surveys:update', 'surveys:delete',
              'media:view', 'media:upload', 'media:delete',
              'analytics:view', 'analytics:dashboard',
              'audit:view',
              'roles:view',
              'security:manage',
              'orders:view',
              'inventory:view'
          ]);
          return Array.from(enhancedPermissions);
      }

      console.log('[AUTH] ✓ Using NEW structure user.role.permissions:', user.role.permissions.length, 'permissions');
      return user.role.permissions;
    }

    // 1b. FALLBACK: Check for Admin/Super Admin Role Object with missing permissions
    // This handles the case where the backend returns a role object but no permissions array
    if (user.role && typeof user.role === 'object' && (user.role.id === 'admin' || user.role.id === 'super_admin')) {
        console.warn('[AUTH] ⚠️ Role object found but no permissions array. Applying admin fallback.');
        return [
            'system:manage', 'users:view', 'users:create', 'users:update', 'users:delete',
            'content:view', 'content:create', 'content:update', 'content:delete', 'content:publish',
            'products:view', 'products:create', 'products:update', 'products:delete',
            'outlets:view', 'outlets:create', 'outlets:update', 'outlets:delete',
            'events:view', 'events:create', 'events:update', 'events:delete',
            'newsletters:view', 'newsletters:create', 'newsletters:update', 'newsletters:delete',
            'surveys:view', 'surveys:create', 'surveys:update', 'surveys:delete',
            'media:view', 'media:upload', 'media:delete',
            'analytics:view', 'analytics:dashboard', 'audit:view', 'roles:view', 'security:manage'
        ];
    }

    // 2. OLD STRUCTURE: user.role.role_permissions (Fallback for cached data)
    if (user.role && Array.isArray(user.role.role_permissions)) {
      console.log('[AUTH] ⚠️  Using LEGACY structure user.role.role_permissions:', user.role.role_permissions.length, 'permissions');
      console.log('[AUTH] ⚠️  Please log out and log back in to use the new structure');
      return user.role.role_permissions;
    }

    // 3. OLD ALTERNATIVE: user.permissions (Another fallback)
    if (Array.isArray(user.permissions)) {
      console.log('[AUTH] ⚠️  Using LEGACY structure user.permissions:', user.permissions.length, 'permissions');
      console.log('[AUTH] ⚠️  Please log out and log back in to use the new structure');
      return user.permissions;
    }

    // 4. LEGACY STRING ROLE: Map role string to permissions
    if (typeof user.role === 'string') {
      console.warn('[AUTH] ⚠️  LEGACY string role detected:', user.role);
      const role = user.role.toUpperCase();

      // For ADMIN and SUPER_ADMIN, grant common permissions
      if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
        const adminPermissions = [
          'system:manage', 'users:view', 'users:create', 'users:update', 'users:delete',
          'content:view', 'content:create', 'content:update', 'content:delete', 'content:publish',
          'products:view', 'products:create', 'products:update', 'products:delete',
          'outlets:view', 'outlets:create', 'outlets:update', 'outlets:delete',
          'events:view', 'events:create', 'events:update', 'events:delete',
          'newsletters:view', 'newsletters:create', 'newsletters:update', 'newsletters:delete',
          'surveys:view', 'surveys:create', 'surveys:update', 'surveys:delete',
          'media:view', 'media:upload', 'media:delete',
          'analytics:view', 'analytics:dashboard'
        ];
        console.log('[AUTH] ⚠️  Using fallback admin permissions. Please log out and log back in.');
        return adminPermissions;
      }
    }

    console.error('[AUTH] ✗ No permissions found! User needs to log out and log back in.');
    return [];
  },
};
