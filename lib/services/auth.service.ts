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
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://192.168.0.102:5000'}/auth/google`;
  },

  /**
   * GET /auth/facebook
   * Initiate Facebook OAuth login
   */
  getFacebookLoginUrl(): string {
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://192.168.0.102:5000'}/auth/facebook`;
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
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // If user has role field, check it
    const role = (user.role || '').toUpperCase();
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
      return true;
    }

    return true; // Allow all authenticated users for now
  },

  /**
   * Check if user has any of the required permissions
   */
  hasAnyPermission(permissions: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = this.getUserPermissions();
    return permissions.some(permission =>
      userPermissions.includes(permission) || this.hasPermission(permission)
    );
  },

  /**
   * Check if user has all required permissions
   */
  hasAllPermissions(permissions: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const userPermissions = this.getUserPermissions();
    return permissions.every(permission =>
      userPermissions.includes(permission) || this.hasPermission(permission)
    );
  },

  /**
   * Get all user permissions
   */
  getUserPermissions(): string[] {
    const user = this.getCurrentUser();
    if (!user) return [];

    // Return basic permissions based on role
    const role = (user.role || '').toUpperCase();
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
      return ['analytics:dashboard', 'users:view', 'content:view', 'all:access'];
    }

    return ['basic:access'];
  },
};
