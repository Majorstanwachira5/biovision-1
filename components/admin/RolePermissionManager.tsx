'use client';

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Check,
  AlertTriangle,
  Eye,
  Lock,
  Unlock,
  UserCog,
  Settings,
  FileText,
  Package,
  BarChart3,
  Database,
  Loader2,
  ChevronDown,
  ChevronRight,
  Search
} from 'lucide-react';
import { authService, biovisionApi } from '@/lib/api-config';
import RoleDisplay from './RoleDisplay';

interface Permission {
  id: string;
  name: string;
  module: string;
  description: string;
}

interface Role {
  id: string;
  title: string;
  description: string;
  is_client_role: boolean;
  permissions?: string[];
  user_count?: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  roles: Role[];
  onRolesUpdated: () => void;
}

const PERMISSION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  users: Users,
  roles: UserCog,
  content: FileText,
  products: Package,
  analytics: BarChart3,
  system: Settings,
  dashboard: Eye,
  default: Shield,
};

const CRITICAL_PERMISSIONS = [
  'users:delete',
  'roles:delete',
  'system:manage',
  'roles:edit'
];

// Helper functions for permission transformation
function getPermissionModule(title: string): string {
  const parts = title.split(':');
  return parts[0] || 'general';
}

function formatPermissionName(title: string): string {
  const parts = title.split(':');
  if (parts.length !== 2) return title;

  const [module, action] = parts;
  const actionMap: Record<string, string> = {
    'create': 'Create',
    'view': 'View',
    'list': 'List',
    'update': 'Edit',
    'delete': 'Delete',
    'manage': 'Manage',
    'manage_variants': 'Manage Variants',
    'manage_roles': 'Manage Roles',
    'manage_permissions': 'Manage Permissions',
    'manage_subscribers': 'Manage Subscribers',
    'register': 'Register',
    'config': 'Configure',
    'monitoring': 'Monitor',
    'publish': 'Publish',
    'moderate': 'Moderate',
    'respond': 'Respond',
    'analyze': 'Analyze',
    'send': 'Send',
    'analytics': 'Analytics',
    'export': 'Export',
    'dashboard': 'Dashboard',
    'report': 'Report',
    'refunds': 'Refunds',
    'receive': 'Receive',
    'upload': 'Upload',
    'basic': 'Basic',
    'advanced': 'Advanced',
    'admin': 'Admin',
    'local': 'Local'
  };

  const moduleMap: Record<string, string> = {
    'apiKeys': 'API Keys',
    'admin_users': 'Admin Users',
    'newsletters': 'Newsletters'
  };

  const formattedAction = actionMap[action] || action.charAt(0).toUpperCase() + action.slice(1);
  const formattedModule = moduleMap[module] || module.charAt(0).toUpperCase() + module.slice(1);

  return `${formattedAction} ${formattedModule}`;
}

export default function RolePermissionManager({ isOpen, onClose, roles, onRolesUpdated }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [originalPermissions, setOriginalPermissions] = useState<string[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateRole, setShowCreateRole] = useState(false);
  const [newRoleData, setNewRoleData] = useState({
    title: '',
    description: '',
    is_client_role: true
  });

  // Load all permissions when modal opens
  useEffect(() => {
    if (isOpen) {
      loadPermissions();
    }
  }, [isOpen]);

  // Clear messages
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      const response = await biovisionApi.getAllPermissions();

      if (response.success) {
        const rawPermissions = response.data || [];

        // Transform permissions
        const transformedPermissions = rawPermissions.map((perm: any) => ({
          id: perm.title, // Use title as ID to match frontend expectation
          name: formatPermissionName(perm.title),
          module: getPermissionModule(perm.title),
          description: perm.description || `Permission to ${perm.title.replace(':', ' ')}`
        }));

        setPermissions(transformedPermissions);

        // Auto-expand all modules initially
        const modules = new Set((transformedPermissions.map((p: any) => p.module) || []) as string[]);
        setExpandedModules(modules);
      } else {
        throw new Error(response.message || 'Failed to load permissions');
      }
    } catch (err) {
      console.error('[ROLE-PERMISSION-MANAGER] Error loading permissions:', err);
      setError('Failed to load permissions');
    } finally {
      setLoading(false);
    }
  };

  const loadRolePermissions = async (role: Role) => {
    try {
      setLoading(true);
      const response = await biovisionApi.getRolePermissions(role.id);

      if (response.success) {
        const perms = (response.data || []).map((p: any) => p.title); // Backend returns Permission objects, we need titles
        setRolePermissions(perms);
        setOriginalPermissions([...perms]);
      } else {
        // Fallback to role's existing permissions
        const perms = role.permissions || [];
        setRolePermissions(perms);
        setOriginalPermissions([...perms]);
      }
    } catch (err) {
      console.error('[ROLE-PERMISSION-MANAGER] Error loading role permissions:', err);
      const perms = role.permissions || [];
      setRolePermissions(perms);
      setOriginalPermissions([...perms]);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    loadRolePermissions(role);
  };

  const handlePermissionToggle = (permissionId: string) => {
    setRolePermissions(prev => {
      if (prev.includes(permissionId)) {
        return prev.filter(p => p !== permissionId);
      } else {
        return [...prev, permissionId];
      }
    });
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;

    // Check for critical permission removals
    const removedPermissions = originalPermissions.filter(p => !rolePermissions.includes(p));
    const criticalRemovals = removedPermissions.filter(p => CRITICAL_PERMISSIONS.includes(p));

    if (criticalRemovals.length > 0) {
      if (!confirm(`⚠️ Warning: You're removing critical permissions (${criticalRemovals.join(', ')}). This may affect system functionality. Continue?`)) {
        return;
      }
    }

    try {
      setLoading(true);
      const response = await biovisionApi.setRolePermissions(selectedRole.id, rolePermissions);

      if (response.success) {
        setSuccessMessage(`Successfully updated permissions for ${selectedRole.title}`);
        setOriginalPermissions([...rolePermissions]);
        onRolesUpdated();
      } else {
        throw new Error(response.message || 'Failed to update permissions');
      }
    } catch (err) {
      console.error('[ROLE-PERMISSION-MANAGER] Error saving permissions:', err);
      setError('Failed to save permissions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = async () => {
    if (!newRoleData.title.trim()) {
      setError('Role title is required');
      return;
    }

    try {
      setLoading(true);
      const response = await biovisionApi.createRole(newRoleData);

      if (response.success) {
        setSuccessMessage(`Role "${newRoleData.title}" created successfully`);
        setShowCreateRole(false);
        setNewRoleData({ title: '', description: '', is_client_role: true });
        onRolesUpdated();
      } else {
        throw new Error(response.message || 'Failed to create role');
      }
    } catch (err) {
      console.error('[ROLE-PERMISSION-MANAGER] Error creating role:', err);
      setError('Failed to create role');
    } finally {
      setLoading(false);
    }
  };

  const toggleModule = (module: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(module)) {
        newSet.delete(module);
      } else {
        newSet.add(module);
      }
      return newSet;
    });
  };

  // Group permissions by module
  const groupedPermissions = permissions.reduce((acc, permission) => {
    if (!acc[permission.module]) {
      acc[permission.module] = [];
    }
    acc[permission.module].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  // Filter permissions by search
  const filteredPermissions = searchQuery
    ? permissions.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.module.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : permissions;

  const hasUnsavedChanges = JSON.stringify(rolePermissions.sort()) !== JSON.stringify(originalPermissions.sort());

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Role & Permission Management</h2>
              <p className="text-sm text-gray-600">Manage roles and assign permissions for your organization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Messages */}
        {(error || successMessage) && (
          <div className="p-4 border-b">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {error}
              </div>
            )}
            {successMessage && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                <Check className="h-4 w-4" />
                {successMessage}
              </div>
            )}
          </div>
        )}

        <div className="flex h-[calc(90vh-120px)]">
          {/* Left Panel - Roles */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Roles ({roles.length})</h3>
                <button
                  onClick={() => setShowCreateRole(true)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <Plus className="h-4 w-4" />
                  New Role
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {roles.map(role => (
                <div
                  key={role.id}
                  onClick={() => handleRoleSelect(role)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedRole?.id === role.id
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <RoleDisplay roleId={role.id} roleName={role.title} compact={true} />
                      {role.description && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{role.description}</p>
                      )}
                    </div>
                    <div className="ml-2 text-xs text-gray-400">
                      {role.permissions?.length || 0} perms
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel - Permissions */}
          <div className="flex-1 flex flex-col">
            {selectedRole ? (
              <>
                <div className="p-4 border-b bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Lock className="h-4 w-4 text-gray-600" />
                        Permissions for {selectedRole.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {rolePermissions.length} of {permissions.length} permissions assigned
                      </p>
                    </div>
                    {hasUnsavedChanges && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-amber-600 font-medium">Unsaved changes</span>
                        <button
                          onClick={handleSavePermissions}
                          disabled={loading}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                          Save Changes
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Search */}
                  <div className="mt-4 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search permissions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {searchQuery ? (
                    // Search Results
                    <div className="space-y-2">
                      {filteredPermissions.map(permission => {
                        const IconComponent = PERMISSION_ICONS[permission.module] || PERMISSION_ICONS.default;
                        const isAssigned = rolePermissions.includes(permission.id);
                        const isCritical = CRITICAL_PERMISSIONS.includes(permission.id);

                        return (
                          <div
                            key={permission.id}
                            className={`p-3 border rounded-lg hover:bg-gray-50 transition-colors ${isAssigned ? 'border-green-300 bg-green-50' : 'border-gray-200'
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isAssigned}
                                onChange={() => handlePermissionToggle(permission.id)}
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <IconComponent className={`h-4 w-4 ${isAssigned ? 'text-green-600' : 'text-gray-400'}`} />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className={`font-medium ${isAssigned ? 'text-green-900' : 'text-gray-900'}`}>
                                    {permission.name}
                                  </span>
                                  {isCritical && (
                                    <span className="px-1.5 py-0.5 text-xs bg-red-100 text-red-700 rounded">
                                      Critical
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600">{permission.description}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    // Grouped by Module
                    <div className="space-y-4">
                      {Object.entries(groupedPermissions).map(([module, modulePermissions]) => {
                        const IconComponent = PERMISSION_ICONS[module] || PERMISSION_ICONS.default;
                        const isExpanded = expandedModules.has(module);
                        const assignedCount = modulePermissions.filter(p => rolePermissions.includes(p.id)).length;

                        return (
                          <div key={module} className="border border-gray-200 rounded-lg overflow-hidden">
                            <button
                              onClick={() => toggleModule(module)}
                              className="w-full p-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <IconComponent className="h-5 w-5 text-gray-600" />
                                <div className="text-left">
                                  <h4 className="font-medium text-gray-900 capitalize">{module}</h4>
                                  <p className="text-sm text-gray-600">
                                    {assignedCount}/{modulePermissions.length} permissions assigned
                                  </p>
                                </div>
                              </div>
                              {isExpanded ? (
                                <ChevronDown className="h-5 w-5 text-gray-400" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                              )}
                            </button>

                            {isExpanded && (
                              <div className="border-t border-gray-200">
                                {modulePermissions.map(permission => {
                                  const isAssigned = rolePermissions.includes(permission.id);
                                  const isCritical = CRITICAL_PERMISSIONS.includes(permission.id);

                                  return (
                                    <div
                                      key={permission.id}
                                      className={`p-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors ${isAssigned ? 'bg-green-25' : ''
                                        }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <input
                                          type="checkbox"
                                          checked={isAssigned}
                                          onChange={() => handlePermissionToggle(permission.id)}
                                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2">
                                            <span className={`font-medium ${isAssigned ? 'text-green-900' : 'text-gray-900'}`}>
                                              {permission.name}
                                            </span>
                                            {isCritical && (
                                              <span className="px-1.5 py-0.5 text-xs bg-red-100 text-red-700 rounded">
                                                Critical
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-sm text-gray-600">{permission.description}</p>
                                        </div>
                                        {isAssigned ? (
                                          <Check className="h-4 w-4 text-green-600" />
                                        ) : (
                                          <div className="h-4 w-4" />
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center">
                <div>
                  <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Role</h3>
                  <p className="text-gray-600 max-w-sm">
                    Choose a role from the left panel to view and manage its permissions.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Create Role Modal */}
        {showCreateRole && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">Create New Role</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    value={newRoleData.title}
                    onChange={(e) => setNewRoleData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter role title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newRoleData.description}
                    onChange={(e) => setNewRoleData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Role description"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newRoleData.is_client_role}
                    onChange={(e) => setNewRoleData(prev => ({ ...prev, is_client_role: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label className="text-sm text-gray-700">Client-side role</label>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowCreateRole(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRole}
                  disabled={loading || !newRoleData.title.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Role
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}