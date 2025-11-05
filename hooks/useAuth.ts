'use client';

import { useState, useEffect } from 'react';
import { authService } from '@/lib/api-config';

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
    
    // Role-based permission mapping
    const rolePermissions: Record<string, string[]> = {
      // Super Admin - Full access
      '2c0c9b69-557a-4d1c-ace3-5655d1543fee': [
        'analytics:view', 'users:view', 'content:view', 'products:view', 
        'outlets:view', 'surveys:view', 'events:view', 'newsletters:view', 
        'media:view', 'system:manage'
      ],
      // Admin - Most permissions
      'a16eae8a-2faf-4d6d-bada-9f7a664cbdcb': [
        'analytics:view', 'users:view', 'content:view', 'products:view', 
        'outlets:view', 'surveys:view', 'events:view', 'newsletters:view', 
        'media:view', 'system:manage'
      ],
      // Admin_2 - Most permissions
      '14c97db4-76a3-4d69-90cb-ffdd59b689b1': [
        'analytics:view', 'users:view', 'content:view', 'products:view', 
        'outlets:view', 'surveys:view', 'events:view', 'newsletters:view', 
        'media:view', 'system:manage'
      ],
      // Content Manager - Content, events, newsletters, analytics
      'dcc8ff64-07c8-4d69-86c7-173173ec6e4c': [
        'analytics:view', 'content:view', 'events:view', 'newsletters:view', 'media:view'
      ],
      // Producer - Products, content, outlets, surveys
      'b1c80e0c-300b-48bd-89c6-317480ad6dd3': [
        'products:view', 'content:view', 'media:view', 'outlets:view', 'surveys:view'
      ],
      // Organizer - Events, content, newsletters
      'd826ce64-8a9b-47eb-a90e-b80376baac7e': [
        'events:view', 'content:view', 'newsletters:view', 'media:view'
      ],
      // Analyst - Analytics, surveys, users, products, events, content
      '82065658-b493-4504-aa1f-039302052a65': [
        'analytics:view', 'surveys:view', 'users:view', 'products:view', 
        'events:view', 'content:view'
      ],
      // Researcher - Surveys, analytics, content
      'b46814f4-4111-4a59-aa47-d8d534f4880b': [
        'surveys:view', 'analytics:view', 'content:view', 'media:view'
      ],
      // Consumer - Products, content, events
      '848ef73c-f127-4784-82ab-3d5b8d0c504a': [
        'products:view', 'content:view', 'events:view'
      ]
    };
    
    const userPermissions = rolePermissions[authState.user.role_id] || [];
    const hasIt = userPermissions.includes(permission);
    console.log(`[AUTH] Permission check: ${permission} = ${hasIt} for role ${authState.user.role_id}`);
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
    const roleId = authState.user.role_id;
    // Super Admin and Admin roles
    return roleId === '2c0c9b69-557a-4d1c-ace3-5655d1543fee' || // Super Admin
           roleId === 'a16eae8a-2faf-4d6d-bada-9f7a664cbdcb' || // Admin_2
           roleId === '14c97db4-76a3-4d69-90cb-ffdd59b689b1';   // Admin
  };

  const getRoleName = (): string => {
    if (!authState.user) return 'User';
    const roleId = authState.user.role_id;
    
    // Map role IDs to display names
    const roleNames: Record<string, string> = {
      '2c0c9b69-557a-4d1c-ace3-5655d1543fee': 'Super Admin',
      'a16eae8a-2faf-4d6d-bada-9f7a664cbdcb': 'Admin',
      'dcc8ff64-07c8-4d69-86c7-173173ec6e4c': 'Content Manager',
      '14c97db4-76a3-4d69-90cb-ffdd59b689b1': 'Admin',
      'd826ce64-8a9b-47eb-a90e-b80376baac7e': 'Organizer',
      '82065658-b493-4504-aa1f-039302052a65': 'Analyst',
      '848ef73c-f127-4784-82ab-3d5b8d0c504a': 'Consumer',
      'b1c80e0c-300b-48bd-89c6-317480ad6dd3': 'Producer',
      'b46814f4-4111-4a59-aa47-d8d534f4880b': 'Researcher'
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