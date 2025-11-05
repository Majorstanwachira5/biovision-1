'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface PermissionGuardProps {
  children: React.ReactNode;
  requiredPermissions?: string[]; // User must have AT LEAST ONE of these permissions
  requiredAllPermissions?: string[]; // User must have ALL of these permissions
  adminOnly?: boolean;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export default function PermissionGuard({
  children,
  requiredPermissions = [],
  requiredAllPermissions = [],
  adminOnly = false,
  fallback,
  redirectTo = '/admin'
}: PermissionGuardProps) {
  const { 
    isLoading, 
    isAuthenticated, 
    isAdmin, 
    hasPermission, 
    hasAnyPermission, 
    hasAllPermissions,
    role
  } = useAuth();
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated) {
      setHasAccess(false);
      if (redirectTo) {
        router.push('/login');
      }
      return;
    }

    // Check admin-only access
    if (adminOnly && !isAdmin()) {
      setHasAccess(false);
      return;
    }

    // Check if user has all required permissions
    if (requiredAllPermissions.length > 0) {
      if (!hasAllPermissions(requiredAllPermissions)) {
        setHasAccess(false);
        return;
      }
    }

    // Check if user has any of the required permissions
    if (requiredPermissions.length > 0) {
      if (!hasAnyPermission(requiredPermissions)) {
        setHasAccess(false);
        return;
      }
    }

    // If no specific requirements or all requirements met
    setHasAccess(true);
  }, [
    isLoading, 
    isAuthenticated, 
    adminOnly, 
    requiredPermissions, 
    requiredAllPermissions,
    isAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    router,
    redirectTo
  ]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return fallback || (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please log in to access this page.</p>
          <button 
            onClick={() => router.push('/login')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (hasAccess === false) {
    return fallback || (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-4">
          <div className="mb-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-2">
            You don't have permission to access this page.
          </p>
          {role && (
            <p className="text-sm text-gray-500 mb-4">
              Current role: <span className="font-medium">{role.displayName}</span>
            </p>
          )}
          <div className="space-y-2">
            <button 
              onClick={() => router.back()}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Go Back
            </button>
            <button 
              onClick={() => router.push(redirectTo)}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Convenience component for inline permission checking
export function PermissionCheck({ 
  requiredPermissions = [], 
  requiredAllPermissions = [],
  adminOnly = false,
  children, 
  fallback = null 
}: {
  requiredPermissions?: string[];
  requiredAllPermissions?: string[];
  adminOnly?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { isAdmin, hasAnyPermission, hasAllPermissions } = useAuth();

  // Check admin-only access
  if (adminOnly && !isAdmin()) {
    return <>{fallback}</>;
  }

  // Check if user has all required permissions
  if (requiredAllPermissions.length > 0) {
    if (!hasAllPermissions(requiredAllPermissions)) {
      return <>{fallback}</>;
    }
  }

  // Check if user has any of the required permissions
  if (requiredPermissions.length > 0) {
    if (!hasAnyPermission(requiredPermissions)) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}