'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/api-config';
import { Shield, Lock, ArrowLeft, Home } from 'lucide-react';

interface AdminPageGuardProps {
  children: React.ReactNode;
  requiredPermissions: string[]; // User must have AT LEAST ONE of these permissions
  requiredAllPermissions?: string[]; // User must have ALL of these permissions
  pageName?: string;
  description?: string;
}

export default function AdminPageGuard({ 
  children, 
  requiredPermissions,
  requiredAllPermissions = [],
  pageName = 'Admin Page',
  description = 'You need specific permissions to access this page.'
}: AdminPageGuardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    const token = authService.getToken();
    
    if (!currentUser || !token) {
      console.log('[ADMIN-PAGE-GUARD] No authentication found');
      setIsLoading(false);
      setHasAccess(false);
      return;
    }

    setUser(currentUser);

    // Check if user has any of the required permissions
    const hasAnyPermission = authService.hasAnyPermission(requiredPermissions);

    // Check if user has all required permissions (if specified)
    const hasAllRequiredPermissions = requiredAllPermissions.length === 0 || 
      authService.hasAllPermissions(requiredAllPermissions);

    const accessGranted = hasAnyPermission && hasAllRequiredPermissions;

    console.log('[ADMIN-PAGE-GUARD] Permission check:', {
      pageName,
      userEmail: currentUser.email,
      userRole: currentUser.role_id,
      hasAnyPermission,
      hasAllRequiredPermissions,
      accessGranted
    });

    setHasAccess(accessGranted);
    setIsLoading(false);
  }, []); // Empty dependency array - only run once

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Access Denied
              </h1>
              <h2 className="text-lg font-semibold text-gray-700 mb-2">
                {pageName}
              </h2>
              <p className="text-gray-600 mb-4">
                {description}
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <Shield className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
                <div className="text-left">
                  <h3 className="text-sm font-semibold text-red-800 mb-1">
                    Required Permissions
                  </h3>
                  <div className="text-xs text-red-700">
                    <div className="mb-2">
                      <strong>At least one of:</strong>
                      <ul className="list-disc list-inside ml-2 mt-1">
                        {requiredPermissions.map(permission => (
                          <li key={permission} className="text-xs">
                            {permission}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {requiredAllPermissions.length > 0 && (
                      <div>
                        <strong>All of these:</strong>
                        <ul className="list-disc list-inside ml-2 mt-1">
                          {requiredAllPermissions.map(permission => (
                            <li key={permission} className="text-xs">
                              {permission}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {user && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6 text-left">
                <h3 className="text-sm font-semibold text-gray-800 mb-1">
                  Your Account
                </h3>
                <p className="text-xs text-gray-600">
                  <strong>Email:</strong> {user.email}
                </p>
                <p className="text-xs text-gray-600">
                  <strong>Role:</strong> {user.role?.title || 'Unknown'}
                </p>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => router.back()}
                className="w-full flex items-center justify-center px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </button>
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                <Home className="w-4 h-4 mr-2" />
                Go to Dashboard
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                If you believe you should have access to this page, please contact your administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Higher-order component for easy wrapping
export function withAdminPageGuard<P extends object>(
  Component: React.ComponentType<P>,
  requiredPermissions: string[],
  requiredAllPermissions?: string[],
  pageName?: string,
  description?: string
) {
  return function ProtectedComponent(props: P) {
    return (
      <AdminPageGuard
        requiredPermissions={requiredPermissions}
        requiredAllPermissions={requiredAllPermissions}
        pageName={pageName}
        description={description}
      >
        <Component {...props} />
      </AdminPageGuard>
    );
  };
}