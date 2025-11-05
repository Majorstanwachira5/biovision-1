'use client';

import React from 'react';
import { 
  Shield, 
  Crown, 
  Users, 
  Package, 
  FileText, 
  Calendar, 
  BarChart3,
  Settings,
  Key,
  Eye,
  Edit,
  Trash2,
  CheckCircle
} from 'lucide-react';

interface RoleInfo {
  id: string;
  title: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  permissions: string[];
}

// Role definitions with proper icons and colors
export const ROLE_DEFINITIONS: Record<string, RoleInfo> = {
  // Super Admin
  '2c0c9b69-557a-4d1c-ace3-5655d1543fee': {
    id: '2c0c9b69-557a-4d1c-ace3-5655d1543fee',
    title: 'Super Admin',
    description: 'Full system access with role and permission management',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: <Crown className="w-4 h-4 text-yellow-600" />,
    permissions: ['*'] // All permissions
  },

  // Admin_2 (Rehema)
  'a16eae8a-2faf-4d6d-bada-9f7a664cbdcb': {
    id: 'a16eae8a-2faf-4d6d-bada-9f7a664cbdcb',
    title: 'Admin_2',
    description: 'Administrative access to most system features',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: <Shield className="w-4 h-4 text-blue-600" />,
    permissions: [
      'dashboard:read',
      'users:view', 'users:list', 'users:update', 'users:delete',
      'products:view', 'products:list', 'products:update', 'products:delete',
      'events:view', 'events:list', 'events:update', 'events:delete',
      'content:view', 'content:list', 'content:update', 'content:delete',
      'surveys:view', 'surveys:list', 'surveys:update', 'surveys:delete',
      'newsletters:view', 'newsletters:list', 'newsletters:update', 'newsletters:delete',
      'analytics:view', 'analytics:dashboard', 'outlets:view', 'outlets:list', 'outlets:update',
      'system:manage'
    ]
  },

  // Content Manager
  'dcc8ff64-07c8-4d69-86c7-173173ec6e4c': {
    id: 'dcc8ff64-07c8-4d69-86c7-173173ec6e4c',
    title: 'Content Manager',
    description: 'Manages content, events, and newsletters',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: <FileText className="w-4 h-4 text-green-600" />,
    permissions: [
      'dashboard:read',
      'content:view', 'content:list', 'content:update', 'content:delete',
      'events:view', 'events:list', 'events:update', 'events:delete',
      'newsletters:view', 'newsletters:list', 'newsletters:update', 'newsletters:delete',
      'analytics:view'
    ]
  },

  // Admin
  '14c97db4-76a3-4d69-90cb-ffdd59b689b1': {
    id: '14c97db4-76a3-4d69-90cb-ffdd59b689b1',
    title: 'Admin',
    description: 'General administrative access',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: <Settings className="w-4 h-4 text-purple-600" />,
    permissions: [
      'dashboard:read', 'users:view', 'users:list', 'users:update', 'users:delete',
      'products:view', 'products:list', 'products:update', 'events:view', 'events:list', 'events:update',
      'content:view', 'content:list', 'content:update', 'system:manage'
    ]
  },

  // Organizer
  'd826ce64-8a9b-47eb-a90e-b80376baac7e': {
    id: 'd826ce64-8a9b-47eb-a90e-b80376baac7e',
    title: 'Event Organizer',
    description: 'Manages events and newsletters',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    icon: <Calendar className="w-4 h-4 text-orange-600" />,
    permissions: [
      'dashboard:read', 'events:view', 'events:list', 'events:update', 'events:delete',
      'newsletters:view', 'newsletters:list', 'newsletters:update', 'analytics:view'
    ]
  },

  // Analyst
  '82065658-b493-4504-aa1f-039302052a65': {
    id: '82065658-b493-4504-aa1f-039302052a65',
    title: 'Data Analyst',
    description: 'Analytics, surveys, and reporting access',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    icon: <BarChart3 className="w-4 h-4 text-indigo-600" />,
    permissions: [
      'dashboard:read', 'analytics:view', 'analytics:dashboard',
      'surveys:view', 'surveys:list', 'surveys:update', 'surveys:delete',
      'users:view', 'products:view', 'events:view', 'content:view'
    ]
  },

  // Consumer
  '848ef73c-f127-4784-82ab-3d5b8d0c504a': {
    id: '848ef73c-f127-4784-82ab-3d5b8d0c504a',
    title: 'Consumer',
    description: 'Basic read access to products and content',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: <Eye className="w-4 h-4 text-gray-600" />,
    permissions: [
      'dashboard:read', 'products:view', 'events:view', 'content:view'
    ]
  },

  // Producer
  'b1c80e0c-300b-48bd-89c6-317480ad6dd3': {
    id: 'b1c80e0c-300b-48bd-89c6-317480ad6dd3',
    title: 'Producer',
    description: 'Product and content management',
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    icon: <Package className="w-4 h-4 text-teal-600" />,
    permissions: [
      'dashboard:read', 'products:view', 'products:list', 'products:update', 'products:delete',
      'content:view', 'content:list', 'content:update', 'analytics:view'
    ]
  },

  // Researcher
  'b46814f4-4111-4a59-aa47-d8d534f4880b': {
    id: 'b46814f4-4111-4a59-aa47-d8d534f4880b',
    title: 'Researcher',
    description: 'Surveys, analytics, and content research',
    color: 'bg-pink-100 text-pink-800 border-pink-200',
    icon: <BarChart3 className="w-4 h-4 text-pink-600" />,
    permissions: [
      'dashboard:read', 'surveys:view', 'surveys:list', 'surveys:update', 'surveys:delete',
      'analytics:view', 'analytics:dashboard', 'content:view'
    ]
  }
};

interface RoleDisplayProps {
  roleId?: string;
  roleName?: string;
  showPermissions?: boolean;
  compact?: boolean;
  className?: string;
}

export default function RoleDisplay({ 
  roleId, 
  roleName, 
  showPermissions = false, 
  compact = false,
  className = '' 
}: RoleDisplayProps) {
  // Get role info from definitions or create a fallback
  const roleInfo = roleId ? ROLE_DEFINITIONS[roleId] : null;
  
  const displayRole = roleInfo || {
    title: roleName || 'Unknown Role',
    description: 'Custom role',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: <Shield className="w-4 h-4 text-gray-600" />,
    permissions: []
  };

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${displayRole.color} ${className}`}>
        {displayRole.icon}
        <span>{displayRole.title}</span>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${displayRole.color} border`}>
            {displayRole.icon}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{displayRole.title}</h3>
            <p className="text-sm text-gray-600">{displayRole.description}</p>
          </div>
        </div>
      </div>

      {showPermissions && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <h4 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Key className="w-4 h-4" />
            Permissions ({displayRole.permissions.length})
          </h4>
          {displayRole.permissions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {displayRole.permissions.slice(0, 8).map((permission, index) => (
                <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span>{permission === '*' ? 'All Permissions' : permission}</span>
                </div>
              ))}
              {displayRole.permissions.length > 8 && (
                <div className="text-xs text-gray-500 col-span-2">
                  +{displayRole.permissions.length - 8} more permissions
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-500">No specific permissions defined</p>
          )}
        </div>
      )}
    </div>
  );
}

// Helper function to get role info
export function getRoleInfo(roleId?: string): RoleInfo | null {
  return roleId ? ROLE_DEFINITIONS[roleId] || null : null;
}

// Helper function to check if user has permission based on role
export function hasRolePermission(roleId: string, permission: string): boolean {
  const roleInfo = ROLE_DEFINITIONS[roleId];
  if (!roleInfo) return false;
  
  // Super admin has all permissions
  if (roleInfo.permissions.includes('*')) return true;
  
  // Check specific permission
  return roleInfo.permissions.includes(permission);
}

// Component to show current user's role
interface CurrentUserRoleProps {
  user: any;
  showPermissions?: boolean;
}

export function CurrentUserRole({ user, showPermissions = false }: CurrentUserRoleProps) {
  if (!user) return null;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <Users className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-blue-900">Your Account</h3>
          <p className="text-sm text-blue-700">{user.email}</p>
        </div>
      </div>
      
      <RoleDisplay 
        roleId={user.role_id} 
        roleName={user.role?.title}
        showPermissions={showPermissions}
        className="mt-3 bg-white"
      />
    </div>
  );
}