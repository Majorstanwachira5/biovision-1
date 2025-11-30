'use client';

import { authService } from '@/lib/services';
import { useEffect, useState } from 'react';

export interface AuthState {
  user: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });

  useEffect(() => {
    const initAuth = () => {
      try {
        const currentUser = authService.getCurrentUser();
        const isAuthenticated = authService.isAuthenticated();

        if (currentUser && isAuthenticated) {
          console.log('[AUTH] User authenticated:', {
            email: currentUser.email,
            role_id: currentUser.role_id
          });

          setAuthState({
            user: currentUser,
            isAuthenticated: true,
            isLoading: false
          });
        } else {
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      } catch (error) {
        console.error('[AUTH] Error initializing auth:', error);
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false
        });
      }
    };

    initAuth();

    // Listen for storage changes (cross-tab logout/login)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token' || e.key === 'user_info') {
        initAuth();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
    };
  }, []);


  // Permission checking functions using simple role-based logic
  const hasPermission = (permission: string): boolean => {
    if (!authState.user?.role_id) return false;
    const roleId = authState.user.role_id.toLowerCase();

    // Role-based permission mapping
    const rolePermissions: Record<string, string[]> = {
      // Super Admin - Full access
      'super_admin': [
        'analytics:view', 'users:view', 'content:view', 'products:view',
        'outlets:view', 'surveys:view', 'events:view', 'newsletters:view',
        'media:view', 'system:manage'
      ],
      // Admin - Most permissions
      'admin': [
        'analytics:view', 'users:view', 'content:view', 'products:view',
        'outlets:view', 'surveys:view', 'events:view', 'newsletters:view',
        'media:view', 'system:manage'
      ],
      // Admin_2 - Most permissions
      'admin_2': [
        'analytics:view', 'users:view', 'content:view', 'products:view',
        'outlets:view', 'surveys:view', 'events:view', 'newsletters:view',
        'media:view', 'system:manage'
      ],
      // Content Manager - Content, events, newsletters, analytics
      'content_manager': [
        'analytics:view', 'content:view', 'events:view', 'newsletters:view', 'media:view'
      ],
      // Producer - Products, content, outlets, surveys
      'producer': [
        'products:view', 'content:view', 'media:view', 'outlets:view', 'surveys:view'
      ],
      // Organizer - Events, content, newsletters
      'organizer': [
        'events:view', 'content:view', 'newsletters:view', 'media:view'
      ],
      // Analyst - Analytics, surveys, users, products, events, content
      'analyst': [
        'analytics:view', 'surveys:view', 'users:view', 'products:view',
        'events:view', 'content:view'
      ],
      // Researcher - Surveys, analytics, content
      'researcher': [
        'surveys:view', 'analytics:view', 'content:view', 'media:view'
      ],
      // Consumer - Products, content, events
      'consumer': [
        'products:view', 'content:view', 'events:view'
      ]
    };

    const userPermissions = rolePermissions[roleId] || [];
    const hasIt = userPermissions.includes(permission);
    console.log(`[AUTH] Permission check: ${permission} = ${hasIt} for role ${roleId}`);
    return hasIt;
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some(permission => hasPermission(permission));
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    return permissions.every(permission => hasPermission(permission));
  };

  const isAdmin = (): boolean => {
    if (!authState.user) return false;
    const roleId = (authState.user.role_id || '').toLowerCase();
    // Super Admin and Admin roles
    return roleId === 'super_admin' ||
      roleId === 'admin_2' ||
      roleId === 'admin' ||
      roleId === 'super_admin_2';
  };

  const getRoleName = (): string => {
    if (!authState.user) return 'User';
    const roleId = (authState.user.role_id || '').toLowerCase();

    // Map role IDs to display names
    const roleNames: Record<string, string> = {
      'super_admin': 'Super Admin',
      'admin': 'Admin',
      'admin_2': 'Admin',
      'content_manager': 'Content Manager',
      'organizer': 'Organizer',
      'analyst': 'Analyst',
      'consumer': 'Consumer',
      'producer': 'Producer',
      'researcher': 'Researcher'
    };

    return roleNames[roleId] || 'User';
  };

  const getUserInitials = (): string => {
    if (!authState.user) return 'U';
    const firstName = authState.user.first_name || authState.user.firstName || '';
    const lastName = authState.user.last_name || authState.user.lastName || '';
    return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'U';
  };

  const logout = () => {
    authService.clearAuth();
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false
    });
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  return {
    ...authState,
    role: authState.user ? { id: authState.user.role_id, displayName: getRoleName() } : null,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    getRoleName,
    getUserInitials,
    logout
  };
};
