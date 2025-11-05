'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/lib/api-config';
import { Lock, Loader } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    const checkAuth = async () => {
      try {
        const token = authService.getToken();
        const user = authService.getCurrentUser();
        
        console.log('[AUTH-GUARD] Checking authentication:', {
          hasToken: !!token,
          hasUser: !!user,
          userEmail: user?.email,
          roleId: user?.role_id,
          hasRole: !!user?.role,
          hasRolePermissions: !!user?.role?.role_permissions,
          permissionCount: user?.role?.role_permissions?.length || 0,
          requireAdmin
        });
        
        if (!token || !user) {
          // No token or user, redirect to login
          console.log('[AUTH-GUARD] No authentication found, redirecting to login');
          if (requireAdmin) {
            router.push('/auth/signin'); // Use the main signin page
          } else {
            router.push('/auth/signin');
          }
          return;
        }

        // For admin access, check if user has admin permissions or just allow any authenticated user for now
        if (requireAdmin) {
          // Get all user permissions for debugging
          const userPermissions = authService.getUserPermissions();
          const hasAnalyticsDashboard = authService.hasPermission('analytics:dashboard');
          const hasUsersView = authService.hasPermission('users:view');
          const hasContentView = authService.hasPermission('content:view');
          const isSuperAdmin = user.role_id === '2c0c9b69-557a-4d1c-ace3-5655d1543fee';
          
          // Allow access if user has any admin-related permission or is authenticated (temporary fix)
          const hasAnyAdminAccess = hasAnalyticsDashboard || hasUsersView || hasContentView || isSuperAdmin || userPermissions.length > 0;
          
          console.log('[AUTH-GUARD] Admin access check:', {
            hasAnalyticsDashboard,
            hasUsersView,
            hasContentView,
            isSuperAdmin,
            hasAnyAdminAccess,
            permissionCount: userPermissions.length,
            userEmail: user.email,
            userRoleId: user.role_id,
            allPermissions: userPermissions
          });
          
          if (!hasAnyAdminAccess) {
            console.log('[AUTH-GUARD] Access denied - insufficient permissions');
            console.log('[AUTH-GUARD] User permissions:', userPermissions);
            setIsAuthenticated(true);
            setIsAuthorized(false);
            setIsLoading(false);
            return;
          }
        }

        // Set authenticated and authorized
        console.log('[AUTH-GUARD] Authentication successful');
        setIsAuthenticated(true);
        setIsAuthorized(true);

      } catch (error) {
        console.error('[AUTH-GUARD] Auth check failed:', error);
        authService.clearAuth();
        router.push('/auth/signin');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [mounted, pathname, router, requireAdmin]);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader className="w-6 h-6 animate-spin text-green-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-700">Access Denied</h2>
          <p className="text-gray-500 mb-4">You don't have permission to access this page</p>
          <button
            onClick={() => router.push('/auth/signin')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// HOC for admin routes
export function withAdminAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    return (
      <AuthGuard requireAdmin={true}>
        <Component {...props} />
      </AuthGuard>
    );
  };
}

// HOC for user routes
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    return (
      <AuthGuard requireAdmin={false}>
        <Component {...props} />
      </AuthGuard>
    );
  };
}