"use client";

import {
  Activity,
  AlertTriangle,
  CheckCircle,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Loader2,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserCircle,
  UserCog,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

import RoleDisplay, { CurrentUserRole } from "@/components/admin/RoleDisplay";
import RolePermissionManager from "@/components/admin/RolePermissionManager";
import AdminPageGuard from "@/components/auth/AdminPageGuard";
import { API_CONFIG, authService } from "@/lib/api-config";
import { components, layout, typography } from "@/lib/biovision5-design";
import { FEATURE_PERMISSIONS } from "@/lib/real-permissions";
import {
  USER_SERVICE_ROLES,
  getAllPermissions,
  getRoleById,
} from "@/lib/user-service-roles";

interface UserItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: "active" | "inactive" | "suspended" | "pending";
  countryCode?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  suspendedUsers: number;
  pendingUsers: number;
  totalRoles: number;
}

function EnrichedUserManagement() {
  // State management
  const [loading, setLoading] = useState(false); // Never show loading
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    suspendedUsers: 0,
    pendingUsers: 0,
    totalRoles: 0,
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // UI State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal States
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showRolePermissionManager, setShowRolePermissionManager] =
    useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Selected Items
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [selectedRole, setSelectedRole] = useState<any>(null);

  // Form States
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOpeningModal, setIsOpeningModal] = useState(false);

  // Multiple selection state
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [editFormData, setEditFormData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    status: string;
    phone?: string;
    countryCode?: string;
  }>({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    status: "",
    phone: "",
    countryCode: "",
  });

  const [createFormData, setCreateFormData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
    status: string;
    phone?: string;
    countryCode?: string;
  }>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "consumer",
    status: "active",
    phone: "",
    countryCode: "+254",
  });

  // Check authentication on component mount
  useEffect(() => {
    const user = authService.getCurrentUser();
    const token = authService.getToken();

    if (user && token) {
      setIsAuthenticated(true);
      setCurrentUser(user);
      loadAllData();
    } else {
      setIsAuthenticated(false);
      setError("Please sign in to access the user management system.");
    }
  }, []);

  const loadAllData = async () => {
    if (!authService.isAuthenticated()) {
      setError("Authentication required. Please sign in.");
      setLoading(false);
      return;
    }

    setError(null);

    try {
      console.log(
        "[USER-MANAGEMENT] Loading comprehensive data from User Service with JWT auth..."
      );

      // Get current user info
      const currentUser = authService.getCurrentUser();
      console.log("[USER-MANAGEMENT] Current authenticated user:", currentUser);

      // Load Users via admin API route (which we know works)
      const usersResponse = await fetch("/api/admin/users", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      let users = [];
      if (usersResponse.ok) {
        const userData = await usersResponse.json();
        // Admin API returns {success: true, data: {users: [...]}}
        if (userData.success && userData.data && userData.data.users) {
          users = userData.data.users;
        } else {
          users = userData.users || userData.data || userData || [];
        }
        console.log(
          "[USER-MANAGEMENT] Fetched users via admin API route:",
          users.length
        );
      } else {
        const errorData = await usersResponse.json().catch(() => null);
        console.error("[USER-MANAGEMENT] Failed to fetch users:", {
          status: usersResponse.status,
          statusText: usersResponse.statusText,
          error: errorData,
        });
        throw new Error(
          `Failed to fetch users: ${usersResponse.status} - ${
            errorData?.error || "Unknown error"
          }`
        );
      }

      // Also load roles from User Service
      const rolesResponse = await fetch("/api/roles", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authService.getToken()}`,
        },
      });

      let rolesFromService = [];
      if (rolesResponse.ok) {
        const rolesData = await rolesResponse.json();
        rolesFromService = rolesData.roles || rolesData.data || [];
        console.log(
          "[USER-MANAGEMENT] Fetched roles from User Service:",
          rolesFromService.length
        );
      }

      // Transform users data to match our interface
      const transformedUsers: UserItem[] = users.map((user: any) => ({
        id: user.id,
        firstName: user.first_name || "Unknown",
        lastName: user.last_name || "User",
        email: user.email,
        role: user.role_id || "consumer",
        status: user.account_status || "pending",
        countryCode: user.country_code || "+254",
        createdAt: user.created_at || new Date().toISOString(),
        updatedAt: user.updated_at || new Date().toISOString(),
        phone: user.phone_number,
      }));

      // Use real roles from User Service or fallback to local ones
      const availableRoles =
        rolesFromService.length > 0 ? rolesFromService : USER_SERVICE_ROLES;

      // Use local permissions (can be enhanced later to fetch from API)
      const allPermissions = getAllPermissions();

      // Calculate stats
      const stats: DashboardStats = {
        totalUsers: transformedUsers.length,
        activeUsers: transformedUsers.filter((u) => u.status === "active")
          .length,
        inactiveUsers: transformedUsers.filter((u) => u.status === "inactive")
          .length,
        suspendedUsers: transformedUsers.filter((u) => u.status === "suspended")
          .length,
        pendingUsers: transformedUsers.filter((u) => u.status === "pending")
          .length,
        totalRoles: availableRoles.length,
      };

      console.log("[USER-MANAGEMENT] Data loaded successfully:", {
        users: transformedUsers.length,
        roles: availableRoles.length,
        permissions: allPermissions.length,
        stats,
      });

      // Update state
      setUsers(transformedUsers);
      setRoles(availableRoles);
      setPermissions(allPermissions);
      setDashboardStats(stats);
    } catch (err) {
      console.error("[USER-MANAGEMENT] Error loading data:", err);
      setError("Failed to load user management data. Please try again.");
    }
  };

  // User Management Functions
  const handleDeleteUser = async (userId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this user? This action cannot be undone."
      )
    )
      return;

    setIsProcessing(true);
    try {
      const response = await fetch("/api/admin/users/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setSuccessMessage("User deleted successfully!");
        await loadAllData(); // Refresh stats
      } else {
        throw new Error(result.error || "Failed to delete user");
      }
    } catch (err) {
      console.error("[USER-MANAGEMENT] Delete user error:", err);
      setError("Failed to delete user. Please try again.");
    } finally {
      setIsProcessing(false);
      setShowDeleteModal(false);
      setSelectedUser(null);
    }
  };

  const handleUpdateUserStatus = async (userId: string, newStatus: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(
        `${API_CONFIG.BIOVISION.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": API_CONFIG.BIOVISION.API_KEY,
            Authorization: `Bearer ${authService.getToken()}`,
          },
          body: JSON.stringify({ account_status: newStatus }),
          mode: "cors",
        }
      );

      if (response.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, status: newStatus as any } : u
          )
        );
        setSuccessMessage(`User status updated to ${newStatus}!`);
        await loadAllData(); // Refresh stats
      } else {
        throw new Error(`Failed to update user status: ${response.status}`);
      }
    } catch (err) {
      console.error("[USER-MANAGEMENT] Update status error:", err);
      setError("Failed to update user status. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAssignRole = async (userId: string, roleId: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(
        `${API_CONFIG.BIOVISION.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": API_CONFIG.BIOVISION.API_KEY,
            Authorization: `Bearer ${authService.getToken()}`,
          },
          body: JSON.stringify({ role_id: roleId }),
          mode: "cors",
        }
      );

      if (response.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: roleId } : u))
        );
        setSuccessMessage("User role updated successfully!");
      } else {
        throw new Error(`Failed to assign role: ${response.status}`);
      }
    } catch (err) {
      console.error("[USER-MANAGEMENT] Assign role error:", err);
      setError("Failed to assign role. Please try again.");
    } finally {
      setIsProcessing(false);
      setShowRoleModal(false);
      setSelectedUser(null);
    }
  };

  const handleEditUser = async (userId: string, formData: any) => {
    setIsProcessing(true);
    try {
      const response = await fetch("/api/admin/users/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, ...formData }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  firstName: formData.firstName,
                  lastName: formData.lastName,
                  email: formData.email,
                  role: formData.role,
                  status: formData.status as any,
                  phone: formData.phone,
                  countryCode: formData.countryCode,
                  updatedAt: new Date().toISOString(),
                }
              : u
          )
        );
        setSuccessMessage("User updated successfully!");
        setShowEditUserModal(false);
        setSelectedUser(null);
        await loadAllData(); // Refresh stats
      } else {
        throw new Error(result.error || "Failed to update user");
      }
    } catch (err) {
      console.error("[USER-MANAGEMENT] Update user error:", err);
      setError("Failed to update user. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateUser = async (formData: any) => {
    // Validate password confirmation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsProcessing(true);
    try {
      // Use the new API route for user creation
      const response = await fetch("/api/admin/users/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        console.log(
          "[USER-MANAGEMENT] User created successfully:",
          result.data
        );

        setSuccessMessage("User created successfully!");
        setShowCreateUserModal(false);

        // Reset form
        setCreateFormData({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          confirmPassword: "",
          role: "consumer",
          status: "active",
          phone: "",
          countryCode: "+254",
        });

        // Reload data to show new user
        await loadAllData();
      } else {
        throw new Error(result.error || "Failed to create user");
      }
    } catch (err) {
      console.error("[USER-MANAGEMENT] Create user error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create user. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Multiple selection functions
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(new Set(paginatedUsers.map((user) => user.id)));
      setIsSelectAll(true);
    } else {
      setSelectedUsers(new Set());
      setIsSelectAll(false);
    }
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    const newSelected = new Set(selectedUsers);
    if (checked) {
      newSelected.add(userId);
    } else {
      newSelected.delete(userId);
      setIsSelectAll(false);
    }
    setSelectedUsers(newSelected);

    // Update select all state
    if (newSelected.size === paginatedUsers.length) {
      setIsSelectAll(true);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUsers.size === 0) return;

    if (
      !confirm(
        `Are you sure you want to delete ${selectedUsers.size} selected users? This action cannot be undone.`
      )
    ) {
      return;
    }

    setIsProcessing(true);
    try {
      // Delete selected users
      const deletePromises = Array.from(selectedUsers).map((userId) =>
        fetch(
          `${API_CONFIG.BIOVISION.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": API_CONFIG.BIOVISION.API_KEY,
              Authorization: `Bearer ${authService.getToken()}`,
            },
            mode: "cors",
          }
        )
      );

      await Promise.all(deletePromises);

      setUsers((prev) => prev.filter((u) => !selectedUsers.has(u.id)));
      setSelectedUsers(new Set());
      setIsSelectAll(false);
      setSuccessMessage(`${selectedUsers.size} users deleted successfully!`);
      await loadAllData(); // Refresh stats
    } catch (err) {
      console.error("[USER-MANAGEMENT] Bulk delete error:", err);
      setError("Failed to delete selected users. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkStatusChange = async (newStatus: string) => {
    if (selectedUsers.size === 0) return;

    setIsProcessing(true);
    try {
      const updatePromises = Array.from(selectedUsers).map((userId) =>
        fetch(
          `${API_CONFIG.BIOVISION.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": API_CONFIG.BIOVISION.API_KEY,
              Authorization: `Bearer ${authService.getToken()}`,
            },
            body: JSON.stringify({ account_status: newStatus }),
            mode: "cors",
          }
        )
      );

      await Promise.all(updatePromises);

      setUsers((prev) =>
        prev.map((u) =>
          selectedUsers.has(u.id) ? { ...u, status: newStatus as any } : u
        )
      );
      setSelectedUsers(new Set());
      setIsSelectAll(false);
      setSuccessMessage(`${selectedUsers.size} users updated to ${newStatus}!`);
      await loadAllData(); // Refresh stats
    } catch (err) {
      console.error("[USER-MANAGEMENT] Bulk status change error:", err);
      setError("Failed to update selected users. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkRoleAssignment = async (roleId: string) => {
    if (selectedUsers.size === 0) return;

    const roleName =
      roles.find((r) => r.id === roleId)?.title || "Unknown Role";
    const selectedUsersList = Array.from(selectedUsers)
      .map((id) => users.find((u) => u.id === id))
      .filter(Boolean);

    if (
      !confirm(
        `Assign "${roleName}" role to ${selectedUsers.size} selected users? This will change their access permissions.`
      )
    ) {
      return;
    }

    setIsProcessing(true);
    try {
      const updatePromises = Array.from(selectedUsers).map((userId) =>
        fetch(
          `${API_CONFIG.BIOVISION.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}/${userId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": API_CONFIG.BIOVISION.API_KEY,
              Authorization: `Bearer ${authService.getToken()}`,
            },
            body: JSON.stringify({ role_id: roleId }),
            mode: "cors",
          }
        )
      );

      await Promise.all(updatePromises);

      setUsers((prev) =>
        prev.map((u) => (selectedUsers.has(u.id) ? { ...u, role: roleId } : u))
      );
      setSelectedUsers(new Set());
      setIsSelectAll(false);
      setSuccessMessage(
        `${selectedUsers.size} users assigned to "${roleName}" role!`
      );
      await loadAllData(); // Refresh stats
    } catch (err) {
      console.error("[USER-MANAGEMENT] Bulk role assignment error:", err);
      setError("Failed to assign roles to selected users. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle selection mode toggle
  const toggleSelectionMode = () => {
    if (isSelectionMode) {
      // Exiting selection mode - clear selections
      setSelectedUsers(new Set());
      setIsSelectAll(false);
    }
    setIsSelectionMode(!isSelectionMode);
  };

  // Clear messages after delay
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  // Filter and paginate users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      !searchQuery ||
      user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.location &&
        user.location.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || user.status === statusFilter;
    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Helper functions
  const getRoleInfo = (roleId: string) => {
    // First try to get role from our local role definitions
    const localRole = getRoleById(roleId);
    if (localRole) return localRole;

    // Then try to find in the roles array
    const foundRole = roles.find((r) => r.id === roleId);
    if (foundRole) return foundRole;

    // Convert common role IDs to display names
    const roleDisplayNames: Record<
      string,
      {
        id: string;
        title: string;
        description: string;
        is_client_role: boolean;
        permissions: string[];
      }
    > = {
      "550e8400-e29b-41d4-a716-446655440000": {
        id: roleId,
        title: "Super Admin",
        description: "Full system access",
        is_client_role: false,
        permissions: ["*"],
      },
      "A16eae8a-2faf-4d6d-bada-9f7a664cbdcb": {
        id: roleId,
        title: "Administrator",
        description: "Administrative access",
        is_client_role: false,
        permissions: [],
      },
      admin: {
        id: roleId,
        title: "Administrator",
        description: "Administrative access",
        is_client_role: false,
        permissions: [],
      },
      content_manager: {
        id: roleId,
        title: "Content Manager",
        description: "Content and event management",
        is_client_role: true,
        permissions: [],
      },
      data_analyst: {
        id: roleId,
        title: "Data Analyst",
        description: "Analytics and reporting access",
        is_client_role: true,
        permissions: [],
      },
      consumer: {
        id: roleId,
        title: "Consumer",
        description: "Basic user access",
        is_client_role: true,
        permissions: [],
      },
      client: {
        id: roleId,
        title: "Client",
        description: "Client user access",
        is_client_role: true,
        permissions: [],
      },
      manager: {
        id: roleId,
        title: "Manager",
        description: "Management access",
        is_client_role: true,
        permissions: [],
      },
      user: {
        id: roleId,
        title: "User",
        description: "Standard user access",
        is_client_role: true,
        permissions: [],
      },
    };

    return (
      roleDisplayNames[roleId] || {
        id: roleId,
        title: roleId.charAt(0).toUpperCase() + roleId.slice(1), // Capitalize first letter
        description: "Standard user role",
        is_client_role: true,
        permissions: [],
      }
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-700 bg-green-100";
      case "inactive":
        return "text-gray-700 bg-gray-100";
      case "suspended":
        return "text-red-700 bg-red-100";
      case "pending":
        return "text-yellow-700 bg-yellow-100";
      default:
        return "text-gray-700 bg-gray-100";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "inactive":
        return <XCircle className="h-4 w-4 text-gray-600" />;
      case "suspended":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "pending":
        return <Activity className="h-4 w-4 text-yellow-600" />;
      default:
        return <UserCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  // No loading state - page shows immediately

  // Authentication required state
  if (!isAuthenticated) {
    return (
      <div className={layout.container}>
        <div className={layout.section}>
          <div className="text-center py-16">
            <UserX className="h-16 w-16 mx-auto text-gray-300 mb-6" />
            <h2 className={typography.sectionTitle}>Authentication Required</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              You need to sign in with your User Service credentials to access
              the user management system.
            </p>
            <div className="space-y-4">
              <button
                onClick={() => (window.location.href = "/auth/signin")}
                className={`${components.button.primary} flex items-center gap-2 mx-auto`}
              >
                <UserCheck className="h-4 w-4" />
                Sign In
              </button>
              <div className="text-sm text-gray-500">
                <p>Use your User Service credentials</p>
                <p className="text-xs mt-1">Example: rehemafunani@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-start gap-5 px-6 bg-admin-primary font-sans">
      {/* BioVision5 Clean Header */}
      <section className="mb-4 pt-4">
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-[#2c2a29] mb-2">
                User Management
              </h1>
              <p className="text-[#666666]">
                Manage all users in one place. Control access, assign roles, and
                monitor activity across your platform.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {!isSelectionMode ? (
                <>
                  <button
                    onClick={toggleSelectionMode}
                    className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2e7d32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
                  >
                    <CheckSquare className="h-4 w-4" />
                    Select
                  </button>
                  <button
                    onClick={async () => {
                      setIsOpeningModal(true);
                      await new Promise((resolve) => setTimeout(resolve, 300));
                      setShowCreateUserModal(true);
                      setIsOpeningModal(false);
                    }}
                    disabled={isOpeningModal}
                    className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors disabled:opacity-70"
                  >
                    {isOpeningModal ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {isOpeningModal ? "Loading..." : "Add User"}
                  </button>
                </>
              ) : (
                <button
                  onClick={toggleSelectionMode}
                  className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-gray-600 whitespace-nowrap hover:bg-gray-700 transition-colors"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Current User Role Display */}
      {currentUser && (
        <div className="w-full mb-6">
          <CurrentUserRole user={currentUser} showPermissions={true} />
        </div>
      )}

      {/* Success/Error Messages */}
      {(error || successMessage) && (
        <div className="w-full mb-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
          {successMessage && (
            <div className="bg-green-50 border-l-4 border-green-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">{successMessage}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bulk Actions */}
      {isSelectionMode && selectedUsers.size > 0 && (
        <div className="w-full mb-4 p-4 bg-[#b8efbb] border border-green-200 rounded-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-blue-900">
                {selectedUsers.size} user{selectedUsers.size > 1 ? "s" : ""}{" "}
                selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleBulkStatusChange("active")}
                disabled={isProcessing}
                className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              >
                Activate
              </button>
              <button
                onClick={() => handleBulkStatusChange("inactive")}
                disabled={isProcessing}
                className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50"
              >
                Deactivate
              </button>
              <button
                onClick={() => handleBulkStatusChange("suspended")}
                disabled={isProcessing}
                className="px-3 py-1 text-sm bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50"
              >
                Suspend
              </button>

              {/* Role Assignment Dropdown */}
              <div className="relative">
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleBulkRoleAssignment(e.target.value);
                      e.target.value = ""; // Reset selection
                    }
                  }}
                  disabled={isProcessing}
                  className="px-3 py-1 text-sm border border-blue-300 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                >
                  <option value="">Assign Role...</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.title} ({role.permissions?.length || 0} perms)
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleBulkDelete}
                disabled={isProcessing}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Management Section - Super Admin Only */}
      {currentUser &&
        currentUser.role_id === "2c0c9b69-557a-4d1c-ace3-5655d1543fee" && (
          <div className="w-full mb-6">
            <div className="bg-[#b8efbb] rounded-xl border border-green-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[#a5e6a8] rounded-lg">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Role & Permission Management
                    </h3>
                    <p className="text-sm text-gray-600">
                      As Super Admin, you can create roles, assign permissions,
                      and manage access control for all users.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {roles.length} Roles
                    </div>
                    <div className="text-xs text-gray-600">
                      Manage permissions
                    </div>
                  </div>
                  <button
                    onClick={() => setShowRolePermissionManager(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#2e7d32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors font-medium"
                  >
                    <UserCog className="h-4 w-4" />
                    Manage Roles & Permissions
                  </button>
                </div>
              </div>

              {/* Quick Role Overview */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {roles.slice(0, 4).map((role) => {
                  const userCount = users.filter(
                    (u) => u.role === role.id
                  ).length;
                  return (
                    <div key={role.id} className="bg-white rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <RoleDisplay
                          roleId={role.id}
                          roleName={role.title}
                          compact={true}
                        />
                      </div>
                      <div className="text-xs text-gray-600">
                        {userCount} user{userCount !== 1 ? "s" : ""} •{" "}
                        {role.permissions?.length || 0} permissions
                      </div>
                    </div>
                  );
                })}
                {roles.length > 4 && (
                  <div className="bg-white rounded-lg p-3 flex items-center justify-center">
                    <div className="text-center text-gray-600">
                      <div className="text-sm font-medium">
                        +{roles.length - 4}
                      </div>
                      <div className="text-xs">more roles</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      {/* Filters and Search */}
      <div className="w-full mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none transition-all"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none transition-all"
            >
              <option value="all">All Roles</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {String(role.title || role.id || "Unknown")}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none transition-all"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Modern Users Table */}
      <div className="w-full">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            {/* Table Header */}
            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
              <div className="grid grid-cols-12 gap-4 items-center text-xs font-semibold text-gray-700 uppercase tracking-wide">
                <div className="col-span-1">
                  {isSelectionMode ? (
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-[#2E7D32] border-gray-300 rounded focus:ring-[#2E7D32]"
                      checked={isSelectAll}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  ) : (
                    "#"
                  )}
                </div>
                <div className="col-span-3">User</div>
                <div className="col-span-2">Email</div>
                <div className="col-span-2">Role</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-2">Joined</div>
                <div className="col-span-1">Actions</div>
              </div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-100 table-enhanced">
              {paginatedUsers.map((user, index) => {
                const roleInfo = getRoleInfo(user.role);

                return (
                  <div
                    key={user.id}
                    className="grid grid-cols-12 gap-4 items-center px-6 py-4 table-row-hover transition-all duration-200"
                    data-table-row
                  >
                    {/* Selection Checkbox or Row Number */}
                    <div className="col-span-1">
                      {isSelectionMode ? (
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-[#2E7D32] border-gray-300 rounded focus:ring-[#2E7D32]"
                          checked={selectedUsers.has(user.id)}
                          onChange={(e) =>
                            handleSelectUser(user.id, e.target.checked)
                          }
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-500">
                          {startIndex + index + 1}
                        </span>
                      )}
                    </div>

                    {/* User Info */}
                    <div className="col-span-3 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#4CAF50] flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-semibold">
                          {user.firstName?.charAt(0)}
                          {user.lastName?.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          @{user.email.split("@")[0]}
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="col-span-2">
                      <p className="text-sm text-gray-900 truncate underline">
                        {user.email}
                      </p>
                    </div>

                    {/* Role */}
                    <div className="col-span-2">
                      <RoleDisplay roleId={user.role} compact={true} />
                    </div>

                    {/* Status */}
                    <div className="col-span-1">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          user.status === "active"
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : user.status === "inactive"
                            ? "bg-gray-50 text-gray-700 border border-gray-200"
                            : user.status === "suspended"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            user.status === "active"
                              ? "bg-green-500"
                              : user.status === "inactive"
                              ? "bg-gray-400"
                              : user.status === "suspended"
                              ? "bg-red-500"
                              : "bg-yellow-500"
                          }`}
                        ></div>
                        {user.status.charAt(0).toUpperCase() +
                          user.status.slice(1)}
                      </span>
                    </div>

                    {/* Joined Date */}
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">
                        {new Date(user.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-gray-400">9:23 pm</p>
                    </div>

                    {/* Actions */}
                    <div className="col-span-1 flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setEditFormData({
                            firstName: user.firstName,
                            lastName: user.lastName,
                            email: user.email,
                            role: user.role,
                            status: user.status,
                            phone: user.phone || "",
                            countryCode: user.countryCode || "+254",
                          });
                          setShowEditUserModal(true);
                        }}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                        title="Edit User"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowDeleteModal(true);
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {/* Modern Pagination */}
          <div className="border-t border-gray-100 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
              <div className="flex items-center gap-4">
                <p className="text-sm text-gray-700">Rows per page</p>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setCurrentPage(1)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <span className="text-sm text-gray-600">
                {String(startIndex + 1)}-
                {String(
                  Math.min(startIndex + itemsPerPage, filteredUsers.length)
                )}{" "}
                of {String(filteredUsers.length)} rows
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-end">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 transition-colors"
                title="First page"
              >
                <ChevronLeft className="h-4 w-4" />
                <ChevronLeft className="h-4 w-4 -ml-2" />
              </button>

              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 transition-colors"
                title="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 text-sm rounded-lg transition-all ${
                        currentPage === pageNum
                          ? "bg-[#2E7D32] text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 transition-colors"
                title="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 transition-colors"
                title="Last page"
              >
                <ChevronRight className="h-4 w-4" />
                <ChevronRight className="h-4 w-4 -ml-2" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Role Assignment Modal */}
      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 bg-white bg-opacity-20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Change User Role
                </h3>
                <p className="text-sm text-gray-600">
                  {selectedUser.firstName} {selectedUser.lastName} (
                  {selectedUser.email})
                </p>
              </div>
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setSelectedUser(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 mb-4">
                Select New Role:
              </h4>

              {roles.map((role) => {
                const isCurrentRole = role.id === selectedUser.role;

                return (
                  <div
                    key={role.id}
                    className={`relative rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      isCurrentRole
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                    onClick={() => {
                      if (!isCurrentRole && !isProcessing) {
                        if (
                          confirm(
                            `Assign ${role.title} role to ${selectedUser.firstName} ${selectedUser.lastName}? This will change their access permissions.`
                          )
                        ) {
                          handleAssignRole(selectedUser.id, role.id);
                        }
                      }
                    }}
                  >
                    <RoleDisplay
                      roleId={role.id}
                      roleName={role.title}
                      showPermissions={true}
                      className="border-none shadow-none"
                    />

                    {/* Permission count indicator */}
                    <div className="absolute top-3 right-12 bg-gray-100 rounded-full px-2 py-1">
                      <span className="text-xs text-gray-600">
                        {role.permissions?.length || 0} perms
                      </span>
                    </div>

                    {/* Selection indicator */}
                    <div className="absolute top-4 right-4">
                      {isCurrentRole ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
                            CURRENT
                          </span>
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 border border-gray-300 rounded-full hover:border-blue-400" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setSelectedUser(null);
                }}
                className={components.button.secondary}
                disabled={isProcessing}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-white bg-opacity-20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl border border-gray-200">
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Confirm Delete
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{selectedUser.firstName}{" "}
              {selectedUser.lastName}"? This action cannot be undone and will
              permanently remove the user from the system.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedUser(null);
                }}
                className={components.button.secondary}
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteUser(selectedUser.id)}
                disabled={isProcessing}
                className={`${components.button.danger} disabled:opacity-50 flex items-center gap-2`}
              >
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
                {isProcessing ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="absolute inset-0 opacity-20">
            {/* User management page background at 0.2 opacity */}
          </div>
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Create New User
                </h3>
                <p className="text-sm text-gray-600">
                  Add a new user to the system with role and permissions
                </p>
              </div>
              <button
                onClick={() => {
                  setShowCreateUserModal(false);
                  setCreateFormData({
                    firstName: "",
                    lastName: "",
                    email: "",
                    password: "",
                    confirmPassword: "",
                    role: "consumer",
                    status: "active",
                    phone: "",
                    countryCode: "+254",
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCreateUser(createFormData);
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createFormData.firstName}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        firstName: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter first name"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createFormData.lastName}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        lastName: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter last name"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={createFormData.email}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter email address"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={createFormData.phone}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter phone number"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={createFormData.password}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter password (min. 6 characters)"
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={createFormData.confirmPassword}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Confirm password"
                  />
                </div>

                {/* Country Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country Code *
                  </label>
                  <select
                    required
                    value={createFormData.countryCode}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        countryCode: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  >
                    <option value="+254">🇰🇪 Kenya (+254)</option>
                    <option value="+1">🇺🇸 United States (+1)</option>
                    <option value="+44">🇬🇧 United Kingdom (+44)</option>
                    <option value="+91">🇮🇳 India (+91)</option>
                    <option value="+234">🇳🇬 Nigeria (+234)</option>
                    <option value="+27">🇿🇦 South Africa (+27)</option>
                    <option value="+256">🇺🇬 Uganda (+256)</option>
                    <option value="+255">🇹🇿 Tanzania (+255)</option>
                    <option value="+250">🇷🇼 Rwanda (+250)</option>
                    <option value="+33">🇫🇷 France (+33)</option>
                    <option value="+49">🇩🇪 Germany (+49)</option>
                    <option value="+86">🇨🇳 China (+86)</option>
                  </select>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    required
                    value={createFormData.role}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  >
                    <option value="">Select Role</option>
                    {roles.map((role) => {
                      const roleInfo = getRoleInfo(role.id);
                      return (
                        <option key={role.id} value={role.id}>
                          {roleInfo.title}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status *
                  </label>
                  <select
                    required
                    value={createFormData.status}
                    onChange={(e) =>
                      setCreateFormData((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              {/* Password Match Indicator */}
              {createFormData.password && createFormData.confirmPassword && (
                <div className="mb-4">
                  {createFormData.password ===
                  createFormData.confirmPassword ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm">Passwords match</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-600">
                      <XCircle className="h-4 w-4" />
                      <span className="text-sm">Passwords do not match</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateUserModal(false);
                    setCreateFormData({
                      firstName: "",
                      lastName: "",
                      email: "",
                      password: "",
                      confirmPassword: "",
                      role: "consumer",
                      status: "active",
                      phone: "",
                      countryCode: "+254",
                    });
                  }}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isProcessing ||
                    createFormData.password !== createFormData.confirmPassword
                  }
                  className="px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isProcessing ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && selectedUser && (
        <div className="fixed inset-0 bg-white bg-opacity-20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Edit User
                </h3>
                <p className="text-sm text-gray-600">
                  Update user information and permissions
                </p>
              </div>
              <button
                onClick={() => {
                  setShowEditUserModal(false);
                  setSelectedUser(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleEditUser(selectedUser.id, editFormData);
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.firstName}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        firstName: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter first name"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.lastName}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        lastName: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter last name"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter email address"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editFormData.phone}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                    placeholder="Enter phone number"
                  />
                </div>

                {/* Country Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country Code
                  </label>
                  <select
                    value={editFormData.countryCode}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        countryCode: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  >
                    <option value="+254">🇰🇪 Kenya (+254)</option>
                    <option value="+1">🇺🇸 United States (+1)</option>
                    <option value="+44">🇬🇧 United Kingdom (+44)</option>
                    <option value="+91">🇮🇳 India (+91)</option>
                    <option value="+234">🇳🇬 Nigeria (+234)</option>
                    <option value="+27">🇿🇦 South Africa (+27)</option>
                    <option value="+256">🇺🇬 Uganda (+256)</option>
                    <option value="+255">🇹🇿 Tanzania (+255)</option>
                    <option value="+250">🇷🇼 Rwanda (+250)</option>
                    <option value="+33">🇫🇷 France (+33)</option>
                    <option value="+49">🇩🇪 Germany (+49)</option>
                    <option value="+86">🇨🇳 China (+86)</option>
                  </select>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    required
                    value={editFormData.role}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  >
                    <option value="">Select Role</option>
                    {roles.map((role) => {
                      const roleInfo = getRoleInfo(role.id);
                      return (
                        <option key={role.id} value={role.id}>
                          {roleInfo.title}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status *
                  </label>
                  <select
                    required
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  >
                    <option value="">Select Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditUserModal(false);
                    setSelectedUser(null);
                  }}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isProcessing ? "Updating..." : "Update User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Permission Manager Modal */}
      <RolePermissionManager
        isOpen={showRolePermissionManager}
        onClose={() => setShowRolePermissionManager(false)}
        roles={roles}
        onRolesUpdated={loadAllData}
      />
    </div>
  );
}

// Wrap with permission guard
const ProtectedUserManagement = () => {
  return (
    <AdminPageGuard
      requiredPermissions={FEATURE_PERMISSIONS.USER_MANAGEMENT}
      pageName="User Management"
      description="You need user management permissions to view and manage users."
    >
      <EnrichedUserManagement />
    </AdminPageGuard>
  );
};

export default ProtectedUserManagement;
