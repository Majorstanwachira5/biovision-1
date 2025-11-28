/**
 * Outlet Service
 * Handles all outlet-related API calls
 */

import type {
    CreateOutletRequest,
    NearbyOutletsRequest,
    Outlet,
    PaginatedResponse,
    PaginationParams,
    UpdateOutletRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const outletService = {
  /**
   * GET /outlets
   * Get all outlets
   */
  async getOutlets(params?: PaginationParams): Promise<PaginatedResponse<Outlet>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const endpoint = `/outlets${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Outlet>>(endpoint);
  },

  /**
   * GET /outlets/nearby
   * Find nearby outlets based on location
   */
  async getNearbyOutlets(data: NearbyOutletsRequest): Promise<Outlet[]> {
    const queryParams = new URLSearchParams();
    queryParams.append('latitude', data.latitude.toString());
    queryParams.append('longitude', data.longitude.toString());
    if (data.radius) queryParams.append('radius', data.radius.toString());

    return apiRequest<Outlet[]>(`/outlets/nearby?${queryParams.toString()}`);
  },

  /**
   * GET /outlets/{id}
   * Get a single outlet by ID
   */
  async getOutlet(id: string): Promise<Outlet> {
    return apiRequest<Outlet>(`/outlets/${id}`);
  },

  /**
   * POST /outlets
   * Create a new outlet (Farmer/Admin)
   */
  async createOutlet(data: CreateOutletRequest): Promise<Outlet> {
    return apiRequest<Outlet>(
      '/outlets',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /outlets/{id}
   * Update an outlet (Farmer/Admin)
   */
  async updateOutlet(id: string, data: UpdateOutletRequest): Promise<Outlet> {
    return apiRequest<Outlet>(
      `/outlets/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /outlets/{id}
   * Delete an outlet (Farmer/Admin)
   */
  async deleteOutlet(id: string): Promise<void> {
    return apiRequest<void>(
      `/outlets/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
