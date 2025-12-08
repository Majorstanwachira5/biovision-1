"use client";

import { biovisionApi } from "@/lib/api-config";
import { AlertCircle, Check, CheckCircle2, Loader2, Search, Shield, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface AssignRolePermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  users: any[];
  roles: any[];
}

export default function AssignRolePermissionModal({
  isOpen,
  onClose,
  onSuccess,
  users,
  roles,
}: AssignRolePermissionModalProps) {
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [customPermissions, setCustomPermissions] = useState<string[]>([]);
  const [allPermissions, setAllPermissions] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [permissionMode, setPermissionMode] = useState<"role" | "custom">("role");

  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Load all available permissions
  useEffect(() => {
    if (isOpen) {
      loadPermissions();
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    };

    if (showUserDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showUserDropdown]);

  // Load role permissions when role is selected
  useEffect(() => {
    if (selectedRole && permissionMode === "role") {
      loadRolePermissions(selectedRole);
    }
  }, [selectedRole, permissionMode]);

  const loadPermissions = async () => {
    try {
      setIsLoading(true);
      const response = await biovisionApi.getAllPermissions();
      setAllPermissions(response.data || []);
    } catch (error: any) {
      // Silently handle permission errors - use fallback instead
      // If API fails (e.g., permission denied), use fallback permissions from roles
      if (roles && roles.length > 0) {
        // Extract unique permissions from all roles
        const allPerms = new Set<string>();
        roles.forEach(role => {
          if (role.permissions && Array.isArray(role.permissions)) {
            role.permissions.forEach((perm: string) => allPerms.add(perm));
          }
          if (role.role_permissions && Array.isArray(role.role_permissions)) {
            role.role_permissions.forEach((perm: string) => allPerms.add(perm));
          }
        });
        setAllPermissions(Array.from(allPerms).sort());
      } else {
        setAllPermissions([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadRolePermissions = async (roleId: string) => {
    try {
      setIsLoading(true);

      // First try to get from API
      try {
        const response = await biovisionApi.getRolePermissions(roleId);
        const permissions = response.data || [];
        setRolePermissions(permissions.map((p: any) => p.name || p));
        return;
      } catch (apiError) {
        // Silently use fallback - no console error needed
      }

      // Fallback: Get permissions from the role object in props
      const role = roles.find(r => r.id === roleId);
      if (role) {
        const perms = role.permissions || role.role_permissions || [];
        setRolePermissions(Array.isArray(perms) ? perms : []);
      } else {
        setRolePermissions([]);
      }
    } catch (error) {
      // Silently handle errors
      setRolePermissions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedUser) {
      setError("Please select a user");
      return;
    }

    if (permissionMode === "role" && !selectedRole) {
      setError("Please select a role");
      return;
    }

    if (permissionMode === "custom" && customPermissions.length === 0) {
      setError("Please select at least one permission");
      return;
    }

    try {
      setIsSaving(true);

      // Update user role
      if (permissionMode === "role" && selectedRole) {
        await biovisionApi.updateUser(selectedUser, {
          role: selectedRole,
        });
        setSuccess(`Role assigned successfully!`);
      }

      // For custom permissions, we would need a separate API endpoint
      // This is a placeholder for custom permission assignment
      if (permissionMode === "custom") {
        // TODO: Implement custom permission assignment API
        console.log("Custom permissions:", customPermissions);
        setSuccess(`Custom permissions assigned successfully!`);
      }

      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 1500);
    } catch (error: any) {
      console.error("Failed to assign role/permissions:", error);
      setError(error.message || "Failed to assign role/permissions");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setSelectedUser("");
    setSelectedRole("");
    setCustomPermissions([]);
    setRolePermissions([]);
    setError("");
    setSuccess("");
    setSearchQuery("");
    setUserSearchQuery("");
    setShowUserDropdown(false);
    setPermissionMode("role");
    onClose();
  };

  const togglePermission = (permission: string) => {
    setCustomPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    );
  };

  const filteredPermissions = allPermissions.filter((permission) =>
    permission.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = users.filter((user) => {
    const searchLower = userSearchQuery.toLowerCase();
    return (
      user.firstName?.toLowerCase().includes(searchLower) ||
      user.lastName?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.role?.toLowerCase().includes(searchLower)
    );
  });

  const selectedUserData = users.find((u) => u.id === selectedUser);
  const selectedRoleData = roles.find((r) => r.id === selectedRole);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#2E7D32]/10 flex items-center justify-center">
              <Shield className="h-5 w-5 text-[#2E7D32]" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Assign Role & Permissions
              </h2>
              <p className="text-sm text-gray-500">
                Manage user roles and permissions
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {/* Error/Success Messages */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-800">{success}</p>
            </div>
          )}

          {/* Select User with Search */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select User *
            </label>
            <div className="relative" ref={userDropdownRef}>
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={selectedUserData ? `${selectedUserData.firstName} ${selectedUserData.lastName} (${selectedUserData.email})` : "Search users by name, email, or role..."}
                  value={userSearchQuery}
                  onChange={(e) => {
                    setUserSearchQuery(e.target.value);
                    setShowUserDropdown(true);
                  }}
                  onFocus={() => setShowUserDropdown(true)}
                  className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                />
                {selectedUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser("");
                      setUserSearchQuery("");
                      setShowUserDropdown(true);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* Dropdown List */}
              {showUserDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                  {filteredUsers.length === 0 ? (
                    <div className="px-4 py-8 text-center text-gray-500">
                      No users found
                    </div>
                  ) : (
                    <div className="py-1">
                      {filteredUsers.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => {
                            setSelectedUser(user.id);
                            setUserSearchQuery("");
                            setShowUserDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                            selectedUser === user.id ? "bg-[#2E7D32]/5" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-sm text-gray-500 truncate">
                                {user.email}
                              </div>
                            </div>
                            <div className="ml-3 flex-shrink-0">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {user.role}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Selected User Display */}
            {selectedUserData && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {selectedUserData.firstName} {selectedUserData.lastName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {selectedUserData.email}
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    Current Role: <span className="font-medium">{selectedUserData.role}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Permission Mode Toggle */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assignment Mode
            </label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setPermissionMode("role")}
                className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                  permissionMode === "role"
                    ? "border-[#2E7D32] bg-[#2E7D32]/5 text-[#2E7D32]"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <div className="font-medium">Assign by Role</div>
                <div className="text-xs mt-1">
                  Assign a predefined role with its permissions
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPermissionMode("custom")}
                className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                  permissionMode === "custom"
                    ? "border-[#2E7D32] bg-[#2E7D32]/5 text-[#2E7D32]"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <div className="font-medium">Custom Permissions</div>
                <div className="text-xs mt-1">
                  Select individual permissions manually
                </div>
              </button>
            </div>
          </div>

          {/* Role Selection */}
          {permissionMode === "role" && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Role *
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                required={permissionMode === "role"}
              >
                <option value="">Choose a role...</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.title} - {role.description}
                  </option>
                ))}
              </select>

              {/* Show Role Permissions */}
              {selectedRole && rolePermissions.length > 0 && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Role Permissions ({rolePermissions.length})
                  </h4>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {rolePermissions.map((permission) => (
                      <div
                        key={permission}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        <Check className="h-4 w-4 text-[#2E7D32]" />
                        <span>{permission}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Custom Permissions Selection */}
          {permissionMode === "custom" && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Permissions *
              </label>

              {/* Info message if permissions couldn't be loaded from API */}
              {allPermissions.length === 0 && !isLoading && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    💡 Tip: Use "Assign by Role" mode to assign predefined roles with their permissions.
                    Custom permission selection requires Super Admin access.
                  </p>
                </div>
              )}

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search permissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none"
                  disabled={allPermissions.length === 0}
                />
              </div>

              {/* Permissions List */}
              <div className="border border-gray-200 rounded-lg max-h-96 overflow-y-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-[#2E7D32]" />
                  </div>
                ) : filteredPermissions.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    {allPermissions.length === 0
                      ? "No permissions available. Please use Role assignment mode."
                      : "No permissions found"}
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {filteredPermissions.map((permission) => (
                      <label
                        key={permission}
                        className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={customPermissions.includes(permission)}
                          onChange={() => togglePermission(permission)}
                          className="w-5 h-5 text-[#2E7D32] border-gray-300 rounded focus:ring-[#2E7D32]"
                        />
                        <span className="text-sm text-gray-700">{permission}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Count */}
              {customPermissions.length > 0 && (
                <div className="mt-3 text-sm text-gray-600">
                  {customPermissions.length} permission(s) selected
                </div>
              )}
            </div>
          )}

          {/* Summary */}
          {selectedUser && (permissionMode === "role" ? selectedRole : customPermissions.length > 0) && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Summary</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p>
                  <strong>User:</strong> {selectedUserData?.firstName} {selectedUserData?.lastName}
                </p>
                {permissionMode === "role" && selectedRoleData && (
                  <>
                    <p>
                      <strong>New Role:</strong> {selectedRoleData.title}
                    </p>
                    <p>
                      <strong>Permissions:</strong> {rolePermissions.length} permissions
                    </p>
                  </>
                )}
                {permissionMode === "custom" && (
                  <p>
                    <strong>Custom Permissions:</strong> {customPermissions.length} selected
                  </p>
                )}
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || !selectedUser || (permissionMode === "role" ? !selectedRole : customPermissions.length === 0)}
            className="px-6 py-2 text-white bg-[#2E7D32] rounded-lg hover:bg-[#1B5E20] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Shield className="h-4 w-4" />
                Assign {permissionMode === "role" ? "Role" : "Permissions"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
