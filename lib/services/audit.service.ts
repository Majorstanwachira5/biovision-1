/**
 * Audit Service
 * Handles all audit logging API calls
 */

import type {
    AuditLog,
    AuditLogFilters,
    PaginatedResponse,
} from '@/types/api';
import { apiRequest } from './api-client';

export const auditService = {
  /**
   * GET /admin/audit-logs
   * Get audit logs (Admin only)
   */
  async getAuditLogs(filters?: AuditLogFilters): Promise<PaginatedResponse<AuditLog>> {
    const queryParams = new URLSearchParams();

    if (filters?.user_id) queryParams.append('user_id', filters.user_id);
    if (filters?.action) queryParams.append('action', filters.action);
    if (filters?.resource) queryParams.append('resource', filters.resource);
    if (filters?.date_from) queryParams.append('date_from', filters.date_from);
    if (filters?.date_to) queryParams.append('date_to', filters.date_to);
    if (filters?.page) queryParams.append('page', filters.page.toString());
    if (filters?.limit) queryParams.append('limit', filters.limit.toString());

    const endpoint = `/admin/audit-logs${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<AuditLog>>(endpoint);
  },
};
