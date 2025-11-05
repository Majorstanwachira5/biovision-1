'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Users, 
  Edit2, 
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  MapPin,
  Calendar,
  Activity,
  MoreHorizontal,
  Package,
  BarChart3,
  Shield,
  Settings,
  Crown,
  Award,
  UserCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';
import UniversalSearch from '@/components/admin/UniversalSearch';
import { advancedSearch, sortItems, paginateItems, searchConfigs } from '@/lib/search-utils';
import { 
  USER_ROLES, 
  PERMISSION_MODULES, 
  getRoleById, 
  getRolePermissions, 
  getPermissionCount, 
  hasPermission,
  type Role,
  type Permission,
  type PermissionModule 
} from '@/lib/roles-permissions';

interface UserItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  location?: string;
  surveysCompleted?: number;
  eventsAttended?: number;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  totalUsers: number;
  totalEvents: number;
  totalSurveys: number;
  totalContent: number;
}

export default function UsersManagement() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [activeSortField, setActiveSortField] = useState('');
  const [activeSortDirection, setActiveSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showRoleManagement, setShowRoleManagement] = useState(false);
  const [showPermissionMatrix, setShowPermissionMatrix] = useState(false);
  const [selectedUserForRole, setSelectedUserForRole] = useState<UserItem | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[USERS] Loading comprehensive data from all APIs...');
      
      // Load data from multiple endpoints in parallel
      const [usersRes, eventsRes, surveysRes, contentRes] = await Promise.allSettled([
        biovisionApi.getUsers(),
        biovisionApi.getEvents(),
        biovisionApi.getSurveys(),
        biovisionApi.getContent(),
      ]);

      // Extract data safely - NO MOCK DATA
      const usersData = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
      const events = eventsRes.status === 'fulfilled' ? eventsRes.value.data : [];
      const surveys = surveysRes.status === 'fulfilled' ? surveysRes.value.data : [];
      const content = contentRes.status === 'fulfilled' ? contentRes.value.data : [];

      console.log('[USERS] Loaded real data - Users:', usersData.length);

      // Transform real users data from User Service API
      const transformedUsers: UserItem[] = usersData.map((item: any) => ({
        id: item.id,
        firstName: item.first_name || item.firstName || 'Unknown',
        lastName: item.last_name || item.lastName || 'User',
        email: item.email,
        role: item.role || 'user',
        status: item.account_status || item.status || 'pending',
        location: item.city || item.location || 'N/A',
        surveysCompleted: item.surveysCompleted || 0,
        eventsAttended: item.eventsAttended || 0,
        createdAt: item.createdAt || item.created_at || new Date().toISOString(),
        updatedAt: item.updatedAt || item.updated_at || new Date().toISOString()
      }));

      // Use real dashboard stats - NO FAKE NUMBERS
      const stats: DashboardStats = {
        totalUsers: usersData.length, // Real user count
        totalEvents: events.length, // Real event count
        totalSurveys: surveys.length, // Real survey count  
        totalContent: content.length // Real content count
      };
      
      setUsers(transformedUsers);
      setDashboardStats(stats);
      
    } catch (err) {
      console.error('[USERS] Error loading data:', err);
      setError('Failed to load users data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // User status management
  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      console.log(`[USERS] Deleting user ${userId}`);
      setUsers(prev => prev.filter(item => item.id !== userId));
    } catch (err) {
      console.error('[USERS] Delete error:', err);
      setError('Failed to delete user');
    }
  };

  const handleStatusChange = async (userId: string, newStatus: 'active' | 'inactive' | 'suspended' | 'pending') => {
    try {
      console.log(`[USERS] Changing status for ${userId} to ${newStatus}`);
      setUsers(prev => prev.map(item => 
        item.id === userId ? { ...item, status: newStatus } : item
      ));
    } catch (err) {
      console.error('[USERS] Status change error:', err);
      setError('Failed to update user status');
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      console.log(`[USERS] Changing role for ${userId} to ${newRole}`);
      setUsers(prev => prev.map(item => 
        item.id === userId ? { ...item, role: newRole } : item
      ));
      setShowRoleModal(false);
      setSelectedUserForRole(null);
    } catch (err) {
      console.error('[USERS] Role change error:', err);
      setError('Failed to update user role');
    }
  };

  // Search and filter handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFilter = (filters: Record<string, any>) => {
    setActiveFilters(filters);
    setCurrentPage(1); // Reset to first page on filter
  };

  const handleSort = (field: string, direction: 'asc' | 'desc') => {
    setActiveSortField(field);
    setActiveSortDirection(direction);
    setCurrentPage(1); // Reset to first page on sort
  };

  // Apply search, filters, and sorting
  let filteredUsers = advancedSearch(
    users,
    searchQuery,
    activeFilters,
    searchConfigs.users
  );

  if (activeSortField) {
    filteredUsers = sortItems(filteredUsers, activeSortField, activeSortDirection);
  }

  // Get paginated results
  const paginationResult = paginateItems(filteredUsers, currentPage, itemsPerPage);
  const {
    paginatedItems: paginatedUsers,
    totalPages,
    startIndex,
    endIndex,
    totalItems
  } = paginationResult;

  // Filter users by status for stats
  const activeUsers = users.filter(item => item.status === 'active');
  const inactiveUsers = users.filter(item => item.status === 'inactive');
  const suspendedUsers = users.filter(item => item.status === 'suspended');
  const pendingUsers = users.filter(item => item.status === 'pending');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">User Management</h1>
          <p className="text-gray-600 text-sm">Manage and monitor all platform users.</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Stats Cards - Clickable */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div 
            className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-green-300 transition-all duration-200"
            onClick={() => {
              // Filter to show all users
              handleFilter({ status: 'all' });
              document.querySelector('.users-table')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Users</h3>
              <Users className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.totalUsers?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-500 mt-1">{String(activeUsers.length)} active</p>
              </div>
            </div>
          </div>

          <div 
            className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all duration-200"
            onClick={() => window.location.href = '/admin/events'}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Events</h3>
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.totalEvents?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-500 mt-1">Total events</p>
              </div>
            </div>
          </div>

          <div 
            className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-purple-300 transition-all duration-200"
            onClick={() => window.location.href = '/admin/surveys'}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Surveys</h3>
              <BarChart3 className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.totalSurveys?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-500 mt-1">Total surveys</p>
              </div>
            </div>
          </div>

          <div 
            className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-orange-300 transition-all duration-200"
            onClick={() => window.location.href = '/admin/activity'}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Recent Activity</h3>
              <Activity className="h-4 w-4 text-gray-400" />
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="h-3 w-3 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-900 font-medium">Recent user activity</p>
                  <p className="text-xs text-gray-500 truncate">{String(users.length)} users in system</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-gray-500">{String(users.length)} total users</p>
                <button className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                  View Users
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 🧩 Role Management Section */}
        <div className="bg-white rounded-lg border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Shield className="h-6 w-6 text-blue-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">🧩 Role Management</h3>
                  <p className="text-sm text-gray-600">9 distinct user roles with 67 permissions across 13 modules</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowRoleManagement(!showRoleManagement)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  {showRoleManagement ? 'Hide' : 'Show'} Roles
                </button>
                <button
                  onClick={() => setShowPermissionMatrix(!showPermissionMatrix)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  Permission Matrix
                </button>
              </div>
            </div>
          </div>

          {/* Role Overview Grid */}
          {showRoleManagement && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {USER_ROLES.map((role) => {
                  const userCount = users.filter(u => u.role === role.name || u.role === role.id).length;
                  const permissionCount = getPermissionCount(role.id);
                  
                  return (
                    <div key={role.id} className={`p-4 rounded-lg border-2 ${
                      role.isAdmin ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-gray-50'
                    } hover:shadow-md transition-all duration-200`}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {role.id === 'super_admin' && <Crown className="h-5 w-5 text-yellow-600" />}
                          {role.isAdmin && role.id !== 'super_admin' && <Shield className="h-5 w-5 text-red-600" />}
                          {!role.isAdmin && <UserCircle className="h-5 w-5 text-blue-600" />}
                          <h4 className="font-semibold text-gray-900">{role.displayName}</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium text-gray-900">#{String(role.priority)}</span>
                          {role.isAdmin && <div className="text-xs text-red-600 font-medium">ADMIN</div>}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">{role.description}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Users:</span>
                          <span className="font-medium text-gray-900">{String(userCount)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Permissions:</span>
                          <span className="font-medium text-blue-600">
                            {permissionCount === 67 ? 'All (67)' : String(permissionCount)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <button 
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                          onClick={() => {
                            // Show users with this role
                            handleFilter({ role: role.name });
                            document.querySelector('.users-table')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                        >
                          View Users ({String(userCount)})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Permission Matrix */}
          {showPermissionMatrix && (
            <div className="p-6 border-t border-gray-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Permission Matrix by Module</h4>
              
              <div className="space-y-6">
                {PERMISSION_MODULES.map((module) => (
                  <div key={module.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">{module.icon}</span>
                      <div>
                        <h5 className="font-semibold text-gray-900">{module.name}</h5>
                        <p className="text-sm text-gray-600">{module.description}</p>
                      </div>
                      <span className="text-sm text-gray-500 ml-auto">
                        {String(module.permissions.length)} permissions
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {module.permissions.map((permission) => (
                        <div key={permission.id} className="bg-white rounded border border-gray-200 p-3">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h6 className="font-medium text-gray-900 text-sm">{permission.name}</h6>
                              <p className="text-xs text-gray-600">{permission.description}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-500">Roles with access:</span>
                            <div className="flex items-center gap-1">
                              {USER_ROLES.filter(role => 
                                hasPermission(role.id, permission.id)
                              ).slice(0, 3).map(role => (
                                <span key={role.id} className={`text-xs px-2 py-1 rounded ${
                                  role.isAdmin ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                }`}>
                                  {role.displayName}
                                </span>
                              ))}
                              {USER_ROLES.filter(role => 
                                hasPermission(role.id, permission.id)
                              ).length > 3 && (
                                <span className="text-xs text-gray-500">
                                  +{String(USER_ROLES.filter(role => hasPermission(role.id, permission.id)).length - 3)} more
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Status Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
          
          {/* Active Users Column - Clickable */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div 
              className="p-4 border-b border-gray-200 cursor-pointer hover:bg-green-50 transition-colors"
              onClick={() => {
                handleFilter({ status: 'active' });
                document.querySelector('.users-table')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Active</h3>
                <span className="text-sm text-gray-500">{String(activeUsers.length)}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {activeUsers.length > 0 ? (
                activeUsers.map((user) => (
                  <div key={user.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{user.firstName} {user.lastName}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{user.email}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{user.role}</span>
                    </div>
                    {user.location && (
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600">{user.location}</span>
                      </div>
                    )}
                    <div className="flex gap-1">
                      <button
                        onClick={() => console.log('Edit', user.id)}
                        className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleStatusChange(user.id, 'suspended')}
                        className="text-xs text-yellow-600 hover:bg-yellow-50 px-2 py-1 rounded"
                      >
                        Suspend
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No active users</p>
                </div>
              )}
            </div>
          </div>

          {/* Inactive Users Column - Clickable */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div 
              className="p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => {
                handleFilter({ status: 'inactive' });
                document.querySelector('.users-table')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Inactive</h3>
                <span className="text-sm text-gray-500">{String(inactiveUsers.length)}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {inactiveUsers.length > 0 ? (
                inactiveUsers.map((user) => (
                  <div key={user.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{user.firstName} {user.lastName}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{user.email}</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleStatusChange(user.id, 'active')}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                      >
                        Activate
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No inactive users</p>
                </div>
              )}
            </div>
          </div>

          {/* Suspended Users Column - Clickable */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div 
              className="p-4 border-b border-gray-200 cursor-pointer hover:bg-red-50 transition-colors"
              onClick={() => {
                handleFilter({ status: 'suspended' });
                document.querySelector('.users-table')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Suspended</h3>
                <span className="text-sm text-gray-500">{String(suspendedUsers.length)}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {suspendedUsers.length > 0 ? (
                suspendedUsers.map((user) => (
                  <div key={user.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{user.firstName} {user.lastName}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{user.email}</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleStatusChange(user.id, 'active')}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No suspended users</p>
                </div>
              )}
            </div>
          </div>

          {/* Pending Users Column - Clickable */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div 
              className="p-4 border-b border-gray-200 cursor-pointer hover:bg-yellow-50 transition-colors"
              onClick={() => {
                handleFilter({ status: 'pending' });
                document.querySelector('.users-table')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Pending</h3>
                <span className="text-sm text-gray-500">{String(pendingUsers.length)}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {pendingUsers.length > 0 ? (
                pendingUsers.map((user) => (
                  <div key={user.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{user.firstName} {user.lastName}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{user.email}</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleStatusChange(user.id, 'active')}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusChange(user.id, 'inactive')}
                        className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No pending users</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Universal Search */}
        <UniversalSearch
          onSearch={handleSearch}
          onFilter={handleFilter}
          onSort={handleSort}
          config={searchConfigs.users}
          placeholder="Search users by name, email, role, or location..."
          searchQuery={searchQuery}
          activeFilters={activeFilters}
          activeSortField={activeSortField}
          activeSortDirection={activeSortDirection}
          className="mb-6"
        />

        {/* All Users Table */}
        <div className="bg-white rounded-lg border border-gray-200 users-table">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">All Users</h3>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">
                  Showing {String(totalItems)} user{totalItems !== 1 ? 's' : ''}
                  {searchQuery && ` matching "${searchQuery}"`}
                </span>
                <button className="p-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Joined</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user, index) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">{String(startIndex + index + 1)}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-green-600 font-medium text-xs">{user.firstName[0]}{user.lastName[0]}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {(() => {
                          const role = getRoleById(user.role) || USER_ROLES.find(r => r.name === user.role);
                          if (!role) {
                            return (
                              <span className="text-sm text-gray-600 capitalize">{user.role}</span>
                            );
                          }
                          
                          return (
                            <>
                              <div className="flex items-center gap-1">
                                {role.id === 'super_admin' && <Crown className="h-4 w-4 text-yellow-600" />}
                                {role.isAdmin && role.id !== 'super_admin' && <Shield className="h-4 w-4 text-red-600" />}
                                {!role.isAdmin && <UserCircle className="h-4 w-4 text-blue-600" />}
                                <span className={`text-sm font-medium ${
                                  role.isAdmin ? 'text-red-700' : 'text-blue-700'
                                }`}>
                                  {role.displayName}
                                </span>
                              </div>
                              <button
                                onClick={() => {
                                  setSelectedUserForRole(user);
                                  setShowRoleModal(true);
                                }}
                                className="text-xs text-gray-500 hover:text-blue-600 ml-2"
                              >
                                Change
                              </button>
                            </>
                          );
                        })()} 
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        user.status === 'active' ? 'text-green-700 bg-green-100' :
                        user.status === 'inactive' ? 'text-gray-700 bg-gray-100' :
                        user.status === 'suspended' ? 'text-red-700 bg-red-100' :
                        'text-yellow-700 bg-yellow-100'
                      }`}>
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{user.location || 'N/A'}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{dataUtils.formatDate(user.createdAt)}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-green-600 hover:bg-green-50 rounded">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="p-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {String(startIndex + 1)} to {String(endIndex)} of {String(totalItems)} users
              {searchQuery && ` (filtered from ${String(users.length)} total)`}
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 text-sm rounded ${currentPage === page ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  {page}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Role Assignment Modal */}
        {showRoleModal && selectedUserForRole && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Settings className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Change User Role</h3>
                    <p className="text-sm text-gray-600">
                      {selectedUserForRole.firstName} {selectedUserForRole.lastName} ({selectedUserForRole.email})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowRoleModal(false);
                    setSelectedUserForRole(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 mb-4">Select New Role:</h4>
                
                {USER_ROLES.map((role) => {
                  const currentRole = getRoleById(selectedUserForRole.role) || USER_ROLES.find(r => r.name === selectedUserForRole.role);
                  const isCurrentRole = role.id === currentRole?.id || role.name === selectedUserForRole.role;
                  const permissionCount = getPermissionCount(role.id);
                  
                  return (
                    <div
                      key={role.id}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        isCurrentRole 
                          ? 'border-blue-300 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => {
                        if (!isCurrentRole) {
                          handleRoleChange(selectedUserForRole.id, role.id);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center gap-2">
                            {role.id === 'super_admin' && <Crown className="h-5 w-5 text-yellow-600" />}
                            {role.isAdmin && role.id !== 'super_admin' && <Shield className="h-5 w-5 text-red-600" />}
                            {!role.isAdmin && <UserCircle className="h-5 w-5 text-blue-600" />}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h5 className="font-semibold text-gray-900">{role.displayName}</h5>
                              <span className="text-sm text-gray-500">#{String(role.priority)}</span>
                              {role.isAdmin && (
                                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-medium">
                                  ADMIN
                                </span>
                              )}
                              {isCurrentRole && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
                                  CURRENT
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{role.description}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>
                                {permissionCount === 67 ? 'All permissions (67)' : `${String(permissionCount)} permissions`}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center">
                          {isCurrentRole ? (
                            <CheckCircle className="w-5 h-5 text-blue-600" />
                          ) : (
                            <div className="w-5 h-5 border border-gray-300 rounded-full" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowRoleModal(false);
                    setSelectedUserForRole(null);
                  }}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
