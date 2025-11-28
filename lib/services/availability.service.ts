/**
 * Outlet Product Availability Service
 * Handles product availability at outlets
 */

import type {
    CreateAvailabilityRequest,
    OutletProductAvailability,
    PaginatedResponse,
    PaginationParams,
    UpdateAvailabilityRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const availabilityService = {
  /**
   * GET /outlet-product-availability
   * Get product availability at outlets
   */
  async getAvailability(params?: PaginationParams & { outlet_id?: string; product_id?: string }): Promise<PaginatedResponse<OutletProductAvailability>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.outlet_id) queryParams.append('outlet_id', params.outlet_id);
    if (params?.product_id) queryParams.append('product_id', params.product_id);

    const endpoint = `/outlet-product-availability${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<OutletProductAvailability>>(endpoint);
  },

  /**
   * GET /outlet-product-availability/{id}
   * Get availability by ID
   */
  async getAvailabilityById(id: string): Promise<OutletProductAvailability> {
    return apiRequest<OutletProductAvailability>(`/outlet-product-availability/${id}`);
  },

  /**
   * POST /outlet-product-availability
   * Create product availability (Farmer/Admin)
   */
  async createAvailability(data: CreateAvailabilityRequest): Promise<OutletProductAvailability> {
    return apiRequest<OutletProductAvailability>(
      '/outlet-product-availability',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PUT /outlet-product-availability/{id}
   * Update product availability (Farmer/Admin)
   */
  async updateAvailability(id: string, data: UpdateAvailabilityRequest): Promise<OutletProductAvailability> {
    return apiRequest<OutletProductAvailability>(
      `/outlet-product-availability/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /outlet-product-availability/{id}
   * Delete product availability (Farmer/Admin)
   */
  async deleteAvailability(id: string): Promise<void> {
    return apiRequest<void>(
      `/outlet-product-availability/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
