'use client';

import {
    AlertTriangle,
    Check,
    ChevronDown,
    ChevronRight,
    Crown,
    Edit,
    Key,
    Loader2,
    Plus,
    Search,
    Settings,
    Shield,
    Trash2,
    X
} from 'lucide-react';
import { useEffect, useState } from 'react';

import AdminPageGuard from '@/components/auth/AdminPageGuard';
import { biovisionApi } from '@/lib/api-config';
import { USER_SERVICE_ROLES } from '@/lib/user-service-roles';

interface Role {
  id: string;
  title: string;
  description?: string;
  is_client_role: boolean;
  permissions: Permission[];
  user_count?: number;
  created_at?: string;
  updated_at?: string;
}

interface Permission {
  id: string;
  title: string;
  description?: string;
  module?: string;
  action?: string;
}

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id: string;
  role?: Role;
}

function RoleManagement() {
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<'roles' | 'permissions'>('roles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());

  // Modal states
  const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
  const [showEditRoleModal, setShowEditRoleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // Form data
  const [roleFormData, setRoleFormData] = useState({
    title: '',
    description: '',
    is_client_role: true,
    permissions: [] as string[]
  });

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load roles via unified API
      const rolesResponse = await biovisionApi.getRoles();
      let rolesData = [];
      if (rolesResponse.success) {
        const rawRoles = rolesResponse.data || [];
        rolesData = rawRoles.map((r: any) => {
          if (typeof r === 'string') {
            const knownRole = USER_SERVICE_ROLES.find(ur => ur.id.toLowerCase() === r.toLowerCase());
            if (knownRole) {
              return {
                ...knownRole,
                role_permissions: knownRole.permissions.map(p => ({ permissions: p }))
              };
            }
            return {
              id: r,
              title: r.replace(/_/g, ' '),
              description: 'System Role',
              is_client_role: false,
              permissions: [],
              role_permissions: []
            };
          }
          return r;
        });
      }

      // Load permissions via unified API
      const permissionsResponse = await biovisionApi.getAllPermissions();
      let permissionsData = [];
      if (permissionsResponse.success) {
        permissionsData = permissionsResponse.data || [];
      }

      // Load users to get role usage counts via unified API
      const usersResponse = await biovisionApi.getUsers();
      let usersData = [];
      if (usersResponse.success) {
        usersData = usersResponse.data || [];
      }

      // Calculate role usage
      const roleUsage: Record<string, number> = {};
      usersData.forEach((user: any) => {
        if (user.role_id) {
          roleUsage[user.role_id] = (roleUsage[user.role_id] || 0) + 1;
        }
      });

      // Add usage count to roles
      const enrichedRoles = rolesData.map((role: any) => ({
        ...role,
        user_count: roleUsage[role.id] || 0,
        permissions: role.role_permissions?.map((rp: any) => rp.permissions) || []
      }));

      setRoles(enrichedRoles);
      setPermissions(permissionsData);
      setUsers(usersData);

      console.log('[ROLE-MANAGEMENT] Loaded:', {
        roles: enrichedRoles.length,
        permissions: permissionsData.length,
        users: usersData.length
      });

    } catch (err) {
      console.error('[ROLE-MANAGEMENT] Load error:', err);
      setError('Failed to load role management data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = async () => {
    try {
      setIsProcessing(true);

      const response = await biovisionApi.createRole(roleFormData);

      if (response.success) {
        setSuccessMessage('Role created successfully!');
        setShowCreateRoleModal(false);
        resetForm();
        loadData();
      } else {
        setError(response.message || 'Failed to create role');
      }
    } catch (err) {
      setError('Failed to create role');
      console.error('Create role error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedRole) return;

    try {
      setIsProcessing(true);

      const response = await biovisionApi.updateRole(selectedRole.id, {
        title: roleFormData.title,
        description: roleFormData.description,
        is_client_role: roleFormData.is_client_role,
      });

      if (response.success) {
        setSuccessMessage('Role updated successfully!');
        setShowEditRoleModal(false);
        setSelectedRole(null);
        resetForm();
        loadData();
      } else {
        setError(response.message || 'Failed to update role');
      }
    } catch (err) {
      setError('Failed to update role');
      console.error('Update role error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManagePermissions = async (roleId: string) => {
    try {
      setIsProcessing(true);
      const response = await biovisionApi.getRolePermissions(roleId);

      if (response.success) {
        const role = roles.find(r => r.id === roleId);
        if (role) {
          setSelectedRole(role);
          setRoleFormData({
            ...roleFormData,
            permissions: response.data.map((p: any) => p.id || p)
          });
          setShowPermissionModal(true);
        }
      }
    } catch (err) {
      console.error('Failed to load permissions:', err);
      // If endpoint fails, use existing permissions
      const role = roles.find(r => r.id === roleId);
      if (role) {
        setSelectedRole(role);
        setRoleFormData({
          ...roleFormData,
          permissions: role.permissions.map(p => p.id)
        });
        setShowPermissionModal(true);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;

    try {
      setIsProcessing(true);

      const response = await biovisionApi.setRolePermissions(
        selectedRole.id,
        roleFormData.permissions
      );

      if (response.success) {
        setSuccessMessage('Permissions updated successfully!');
        setShowPermissionModal(false);
        setSelectedRole(null);
        resetForm();
        loadData();
      } else {
        setError(response.message || 'Failed to update permissions');
      }
    } catch (err) {
      setError('Failed to update permissions');
      console.error('Update permissions error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const togglePermission = (permissionId: string) => {
    const currentPermissions = roleFormData.permissions;
    if (currentPermissions.includes(permissionId)) {
      setRoleFormData({
        ...roleFormData,
        permissions: currentPermissions.filter(p => p !== permissionId)
      });
    } else {
      setRoleFormData({
        ...roleFormData,
        permissions: [...currentPermissions, permissionId]
      });
    }
  };

  const toggleAllPermissionsInModule = (modulePermissions: Permission[]) => {
    const modulePermissionIds = modulePermissions.map(p => p.id);
    const allSelected = modulePermissionIds.every(id =>
      roleFormData.permissions.includes(id)
    );

    if (allSelected) {
      // Deselect all in module
      setRoleFormData({
        ...roleFormData,
        permissions: roleFormData.permissions.filter(
          p => !modulePermissionIds.includes(p)
        )
      });
    } else {
      // Select all in module
      const newPermissions = [...roleFormData.permissions];
      modulePermissionIds.forEach(id => {
        if (!newPermissions.includes(id)) {
          newPermissions.push(id);
        }
      });
      setRoleFormData({
        ...roleFormData,
        permissions: newPermissions
      });
    }
  };

  const handleDeleteRole = async () => {
    if (!selectedRole) return;

    try {
      setIsProcessing(true);

      const response = await biovisionApi.deleteRole(selectedRole.id);

      if (response.success) {
        setSuccessMessage('Role deleted successfully!');
        setShowDeleteModal(false);
        setSelectedRole(null);
        loadData();
      } else {
        setError(response.message || 'Failed to delete role');
      }
    } catch (err) {
      setError('Failed to delete role');
      console.error('Delete role error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setRoleFormData({
      title: '',
      description: '',
      is_client_role: true,
      permissions: []
    });
  };

  const toggleRoleExpanded = (roleId: string) => {
    const newExpanded = new Set(expandedRoles);
    if (newExpanded.has(roleId)) {
      newExpanded.delete(roleId);
    } else {
      newExpanded.add(roleId);
    }
    setExpandedRoles(newExpanded);
  };

  const groupPermissionsByModule = (permissions: Permission[]) => {
    const grouped: Record<string, Permission[]> = {};
    permissions.forEach(permission => {
      const module = permission.module || permission.title?.split(':')[0] || 'General';
      if (!grouped[module]) {
        grouped[module] = [];
      }
      grouped[module].push(permission);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading role management...</p>
        </div>
      </div>
    );
  }

  const filteredRoles = roles.filter(role =>
    role.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Crown className="w-8 h-8 text-yellow-600" />
              Role & Permission Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage system roles and permissions (Super Admin only)
            </p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-800">Super Admin Access</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-800">Error</h3>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <Check className="w-5 h-5 text-green-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-green-800">Success</h3>
            <p className="text-green-700 text-sm">{successMessage}</p>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-green-400 hover:text-green-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'roles'
              ? 'border-green-500 text-green-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Roles ({roles.length})
            </div>
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'permissions'
              ? 'border-green-500 text-green-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4" />
              Permissions ({permissions.length})
            </div>
          </button>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'roles' && (
        <div>
          {/* Actions Bar */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search roles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              onClick={() => setShowCreateRoleModal(true)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Role
            </button>
          </div>

          {/* Roles List */}
          <div className="space-y-4">
            {filteredRoles.map(role => (
              <div key={role.id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <button
                        onClick={() => toggleRoleExpanded(role.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        {expandedRoles.has(role.id) ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                      <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                        {role.title === 'Super Admin' && <Crown className="w-5 h-5 text-yellow-500" />}
                        {role.title}
                      </h3>
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                        {role.user_count} users
                      </span>
                    </div>
                    {role.description && (
                      <p className="text-gray-600 mb-3">{role.description}</p>
                    )}
                    <div className="text-sm text-gray-500">
                      {role.permissions.length} permissions assigned
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleManagePermissions(role.id)}
                      className="px-3 py-1.5 text-sm bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg flex items-center gap-1.5 transition"
                      title="Manage Permissions"
                    >
                      <Key className="w-3.5 h-3.5" />
                      Permissions
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRole(role);
                        setRoleFormData({
                          title: role.title,
                          description: role.description || '',
                          is_client_role: role.is_client_role,
                          permissions: role.permissions.map(p => p.id)
                        });
                        setShowEditRoleModal(true);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Edit Role"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {role.title !== 'Super Admin' && (
                      <button
                        onClick={() => {
                          setSelectedRole(role);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete Role"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded permissions view */}
                {expandedRoles.has(role.id) && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <Key className="w-4 h-4" />
                      Permissions
                    </h4>
                    {role.permissions.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {role.permissions.map(permission => (
                          <div
                            key={permission.id}
                            className="flex items-center gap-2 text-sm bg-gray-50 rounded-lg px-3 py-2"
                          >
                            <Check className="w-3 h-3 text-green-500" />
                            <span>{permission.title}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">No permissions assigned</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'permissions' && (
        <div>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">System Permissions</h2>
            <p className="text-gray-600">
              All available permissions in the system organized by module.
            </p>
          </div>

          {/* Permissions grouped by module */}
          <div className="space-y-6">
            {Object.entries(groupPermissionsByModule(permissions)).map(([module, modulePermissions]) => (
              <div key={module} className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-500" />
                  {module} ({modulePermissions.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {modulePermissions.map(permission => (
                    <div
                      key={permission.id}
                      className="flex items-center gap-2 text-sm bg-gray-50 rounded-lg px-3 py-2"
                    >
                      <Key className="w-3 h-3 text-gray-400" />
                      <span className="font-medium">{permission.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Role Modal */}
      {showCreateRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Create New Role</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  value={roleFormData.title}
                  onChange={(e) => setRoleFormData({ ...roleFormData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Content Editor"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={roleFormData.description}
                  onChange={(e) => setRoleFormData({ ...roleFormData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Describe the role's purpose..."
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_client_role"
                  checked={roleFormData.is_client_role}
                  onChange={(e) => setRoleFormData({ ...roleFormData, is_client_role: e.target.checked })}
                  className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                />
                <label htmlFor="is_client_role" className="text-sm text-gray-700">
                  Client Role (for end users)
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateRoleModal(false);
                  resetForm();
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRole}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                disabled={isProcessing}
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                {isProcessing ? 'Creating...' : 'Create Role'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {showEditRoleModal && selectedRole && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Edit Role</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  value={roleFormData.title}
                  onChange={(e) => setRoleFormData({ ...roleFormData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Content Editor"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={roleFormData.description}
                  onChange={(e) => setRoleFormData({ ...roleFormData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Describe the role's purpose..."
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit_is_client_role"
                  checked={roleFormData.is_client_role}
                  onChange={(e) => setRoleFormData({ ...roleFormData, is_client_role: e.target.checked })}
                  className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                />
                <label htmlFor="edit_is_client_role" className="text-sm text-gray-700">
                  Client Role (for end users)
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditRoleModal(false);
                  setSelectedRole(null);
                  resetForm();
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRole}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                disabled={isProcessing}
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                {isProcessing ? 'Updating...' : 'Update Role'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permission Management Modal */}
      {showPermissionModal && selectedRole && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full p-6 my-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">Manage Permissions</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Role: <span className="font-semibold">{selectedRole.title}</span>
                </p>
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-semibold text-green-600">
                  {roleFormData.permissions.length}
                </span> / {permissions.length} selected
              </div>
            </div>

            {/* Search Permissions */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search permissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Permissions by Module */}
            <div className="max-h-[60vh] overflow-y-auto space-y-4 mb-6">
              {Object.entries(groupPermissionsByModule(permissions)).map(([module, modulePermissions]) => {
                const filteredModulePerms = searchQuery
                  ? modulePermissions.filter(p =>
                      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      p.description?.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                  : modulePermissions;

                if (filteredModulePerms.length === 0) return null;

                const allSelected = filteredModulePerms.every(p =>
                  roleFormData.permissions.includes(p.id)
                );
                const someSelected = filteredModulePerms.some(p =>
                  roleFormData.permissions.includes(p.id)
                );

                return (
                  <div key={module} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Settings className="w-4 h-4 text-blue-500" />
                        <h3 className="font-semibold text-gray-900">{module}</h3>
                        <span className="text-xs text-gray-500">
                          ({filteredModulePerms.filter(p => roleFormData.permissions.includes(p.id)).length}/{filteredModulePerms.length})
                        </span>
                      </div>
                      <button
                        onClick={() => toggleAllPermissionsInModule(filteredModulePerms)}
                        className={`text-xs px-3 py-1 rounded-lg transition ${
                          allSelected
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                      >
                        {allSelected ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {filteredModulePerms.map(permission => (
                        <label
                          key={permission.id}
                          className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${
                            roleFormData.permissions.includes(permission.id)
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={roleFormData.permissions.includes(permission.id)}
                            onChange={() => togglePermission(permission.id)}
                            className="mt-0.5 h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-gray-900">
                              {permission.title}
                            </div>
                            {permission.description && (
                              <div className="text-xs text-gray-500 mt-0.5">
                                {permission.description}
                              </div>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <button
                onClick={() => setRoleFormData({ ...roleFormData, permissions: [] })}
                className="text-sm text-red-600 hover:text-red-700"
              >
                Clear All
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPermissionModal(false);
                    setSelectedRole(null);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePermissions}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                  disabled={isProcessing}
                >
                  {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isProcessing ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedRole && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Delete Role</h2>
                <p className="text-gray-600 mb-4">
                  Are you sure you want to delete the role "{selectedRole.title}"?
                  This action cannot be undone.
                </p>
                {(selectedRole.user_count ?? 0) > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                    <p className="text-yellow-800 text-sm">
                      <strong>Warning:</strong> This role is assigned to {selectedRole.user_count ?? 0} user(s).
                      Deleting it may affect their access.
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedRole(null);
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteRole}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                disabled={isProcessing}
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                {isProcessing ? 'Deleting...' : 'Delete Role'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Wrap with super admin guard
const ProtectedRoleManagement = () => {
  return (
    <AdminPageGuard
      requiredPermissions={['roles:create', 'roles:update', 'roles:delete', 'permissions:create', 'permissions:update', 'permissions:delete']}
      requiredAllPermissions={['system:manage']}
      pageName="Role & Permission Management"
      description="You need super admin permissions to manage roles and permissions."
    >
      <RoleManagement />
    </AdminPageGuard>
  );
};

export default ProtectedRoleManagement;
