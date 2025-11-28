/**
 * Role Service
 * Handles role and permission management API calls
 */

import type {
    CreateRoleRequest,
    Role,
    SetPermissionsRequest,
    UpdateRoleRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const roleService = {
  /**
   * GET /roles
   * Get all roles
   */
  async getRoles(): Promise<Role[]> {
    return apiRequest<Role[]>('/roles');
  },

  /**
   * GET /roles/{id}
   * Get a role by ID (Super Admin only)
   */
  async getRole(id: string): Promise<Role> {
    return apiRequest<Role>(`/roles/${id}`);
  },

  /**
   * POST /roles
   * Create a new role (Super Admin only)
   */
  async createRole(data: CreateRoleRequest): Promise<Role> {
    return apiRequest<Role>(
      '/roles',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /roles/{id}
   * Update a role (Super Admin only)
   */
  async updateRole(id: string, data: UpdateRoleRequest): Promise<Role> {
    return apiRequest<Role>(
      `/roles/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /roles/{id}
   * Delete a role (Super Admin only)
   */
  async deleteRole(id: string): Promise<void> {
    return apiRequest<void>(
      `/roles/${id}`,
      {
        method: 'DELETE',
      }
    );
  },

  /**
   * GET /roles/{id}/permissions
   * Get permissions for a role (Super Admin only)
   */
  async getRolePermissions(id: string): Promise<string[]> {
    return apiRequest<string[]>(`/roles/${id}/permissions`);
  },

  /**
   * POST /roles/{id}/permissions
   * Set permissions for a role (Super Admin only)
   */
  async setRolePermissions(id: string, data: SetPermissionsRequest): Promise<Role> {
    return apiRequest<Role>(
      `/roles/${id}/permissions`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },
};
