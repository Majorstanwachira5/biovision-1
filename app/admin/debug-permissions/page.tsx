"use client";

import { authService } from '@/lib/api-config';
import { useEffect, useState } from 'react';

export default function DebugPermissionsPage() {
  const [user, setUser] = useState<any>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [tokenInfo, setTokenInfo] = useState<any>(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    const userPermissions = authService.getUserPermissions();
    const authToken = authService.getToken();
    const decodedToken = authService.getTokenInfo();

    setUser(currentUser);
    setPermissions(userPermissions);
    setToken(authToken);
    setTokenInfo(decodedToken);

    console.log('=== PERMISSION DEBUG ===');
    console.log('User:', currentUser);
    console.log('Permissions:', userPermissions);
    console.log('Token:', authToken);
    console.log('Token Info:', decodedToken);
  }, []);

  const contentPermissions = [
    'content:view',
    'content:list',
    'content:create',
    'content:update',
    'content:delete',
    'content:publish',
    'content:moderate',
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Permission Debug Page</h1>

      {/* User Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Current User</h2>
        {user ? (
          <div className="space-y-2">
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Name:</strong> {user.first_name} {user.last_name}</p>
            <p><strong>Role ID:</strong> {user.role_id}</p>
            <p><strong>Role:</strong> {JSON.stringify(user.role)}</p>
            <p><strong>Account Status:</strong> {user.account_status}</p>
            <p><strong>Verified:</strong> {user.is_verified ? 'Yes' : 'No'}</p>
          </div>
        ) : (
          <p className="text-red-600">No user logged in</p>
        )}
      </div>

      {/* Token Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">JWT Token</h2>
        {token ? (
          <div className="space-y-2">
            <p><strong>Token (first 50 chars):</strong> <code className="bg-gray-100 px-2 py-1 rounded text-sm">{token.substring(0, 50)}...</code></p>
            {tokenInfo && (
              <>
                <p><strong>User ID:</strong> {tokenInfo.user_id || tokenInfo.sub}</p>
                <p><strong>Role:</strong> {tokenInfo.role || tokenInfo.role_id}</p>
                <p><strong>Issued At:</strong> {new Date((tokenInfo.iat || 0) * 1000).toLocaleString()}</p>
                <p><strong>Expires At:</strong> {new Date((tokenInfo.exp || 0) * 1000).toLocaleString()}</p>
                <p><strong>Is Expired:</strong> {tokenInfo.exp && tokenInfo.exp < Date.now() / 1000 ? 'Yes (EXPIRED!)' : 'No'}</p>
              </>
            )}
          </div>
        ) : (
          <p className="text-red-600">No token found</p>
        )}
      </div>

      {/* All Permissions */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">All User Permissions ({permissions.length})</h2>
        {permissions.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {permissions.map((perm) => (
              <div key={perm} className="bg-green-50 border border-green-200 rounded px-3 py-2 text-sm">
                ✓ {perm}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-red-600">No permissions found</p>
        )}
      </div>

      {/* Content Permissions Check */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Content Management Permissions</h2>
        <div className="space-y-2">
          {contentPermissions.map((perm) => {
            const hasPermission = permissions.includes(perm) || permissions.includes('*');
            return (
              <div key={perm} className={`flex items-center gap-3 p-3 rounded ${hasPermission ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <span className="text-2xl">{hasPermission ? '✅' : '❌'}</span>
                <span className="font-mono text-sm">{perm}</span>
                {hasPermission ? (
                  <span className="ml-auto text-green-700 font-semibold">GRANTED</span>
                ) : (
                  <span className="ml-auto text-red-700 font-semibold">MISSING</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Permission Test */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Permission Tests</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="font-semibold">Can create content:</span>
            <span className={`px-3 py-1 rounded ${authService.hasPermission('content:create') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {authService.hasPermission('content:create') ? 'YES ✓' : 'NO ✗'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold">Can view content:</span>
            <span className={`px-3 py-1 rounded ${authService.hasPermission('content:view') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {authService.hasPermission('content:view') ? 'YES ✓' : 'NO ✗'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold">Can update content:</span>
            <span className={`px-3 py-1 rounded ${authService.hasPermission('content:update') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {authService.hasPermission('content:update') ? 'YES ✓' : 'NO ✗'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold">Can delete content:</span>
            <span className={`px-3 py-1 rounded ${authService.hasPermission('content:delete') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {authService.hasPermission('content:delete') ? 'YES ✓' : 'NO ✗'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold">Can publish content:</span>
            <span className={`px-3 py-1 rounded ${authService.hasPermission('content:publish') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {authService.hasPermission('content:publish') ? 'YES ✓' : 'NO ✗'}
            </span>
          </div>
        </div>
      </div>

      {/* Solution */}
      {!permissions.includes('content:create') && !permissions.includes('*') && (
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4 text-yellow-900">⚠️ Missing Permission</h2>
          <p className="text-yellow-900 mb-4">
            Your user account does not have the <code className="bg-yellow-100 px-2 py-1 rounded">content:create</code> permission.
          </p>
          <div className="bg-white rounded p-4 mb-4">
            <h3 className="font-semibold mb-2">To fix this, you need to:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Log in to your User Service admin panel</li>
              <li>Go to Roles & Permissions</li>
              <li>Find your role (currently: <strong>{user?.role?.title || user?.role || 'Unknown'}</strong>)</li>
              <li>Add the following permissions:
                <ul className="list-disc list-inside ml-6 mt-2">
                  <li><code>content:create</code></li>
                  <li><code>content:update</code></li>
                  <li><code>content:delete</code></li>
                  <li><code>content:publish</code></li>
                </ul>
              </li>
              <li>Log out and log back in to get a new token with updated permissions</li>
            </ol>
          </div>
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> The backend API checks permissions on every request. Even though the frontend allows you to access the content creation form, the API will reject requests without proper permissions.
          </p>
        </div>
      )}
    </div>
  );
}
