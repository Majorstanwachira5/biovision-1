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
            role: currentUser.role?.id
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


  // Permission checking functions using authService (Server-based)
  const hasPermission = (permission: string): boolean => {
    return authService.hasPermission(permission);
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    return authService.hasAnyPermission(permissions);
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    return authService.hasAllPermissions(permissions);
  };

  const isAdmin = (): boolean => {
    if (!authState.user) return false;
    // Check if user has system management permission (server-based check)
    if (authService.hasPermission('system:manage')) return true;

    // Fallback to role ID check if permissions not available
    const role = (authState.user.role?.id || '').toLowerCase();
    return role === 'super_admin' ||
      role === 'admin'
  };

  const getRoleName = (): string => {
    if (!authState.user) return 'User';

    // Use server-provided role title if available
    if (authState.user.role?.title) {
      return authState.user.role.title;
    }

    const role = (authState.user.role?.id || '').toLowerCase();

    // Map role IDs to display names (Fallback)
    const roleNames: Record<string, string> = {
      'super_admin': 'Super Admin',
      'admin': 'Admin',
      'content_manager': 'Content Manager',
      'organizer': 'Organizer',
      'analyst': 'Analyst',
      'consumer': 'Consumer',
      'producer': 'Producer',
      'researcher': 'Researcher'
    };

    return roleNames[role] || 'User';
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
    role: authState.user?.role ? { id: authState.user.role.id, displayName: getRoleName() } : null,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    getRoleName,
    getUserInitials,
    logout
  };
};
