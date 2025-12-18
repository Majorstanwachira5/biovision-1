/**
 * Geofence Management API Service
 * Project boundary management and GPS validation
 */

import { unifiedApiClient } from '../api/client/axios-client';
import type {
  Geofence,
  CreateGeofenceDto,
  UpdateGeofenceDto,
  GeofenceValidationRequest,
  GeofenceValidationResponse,
  GpsDistanceRequest,
  GpsDistanceResponse,
  GpsBearingRequest,
  GpsBearingResponse,
  ProjectGeofenceStats,
  GeofenceViolation,
} from '../../types/geofence';

export const geofenceService = {
  /**
   * Create a new geofence
   */
  create: async (data: CreateGeofenceDto): Promise<Geofence> => {
    const response = await unifiedApiClient.backend.post('/geofences', data);
    return response.data;
  },

  /**
   * Get all geofences with optional project filter
   */
  getAll: async (projectId?: string): Promise<Geofence[]> => {
    const params = projectId ? `?projectId=${projectId}` : '';
    const response = await unifiedApiClient.backend.get(`/geofences${params}`);
    return response.data;
  },

  /**
   * Get a specific geofence by ID
   */
  getById: async (id: string): Promise<Geofence> => {
    const response = await unifiedApiClient.backend.get(`/geofences/${id}`);
    return response.data;
  },

  /**
   * Update a geofence
   */
  update: async (id: string, data: UpdateGeofenceDto): Promise<Geofence> => {
    const response = await unifiedApiClient.backend.patch(`/geofences/${id}`, data);
    return response.data;
  },

  /**
   * Delete a geofence
   */
  delete: async (id: string): Promise<{ message: string }> => {
    const response = await unifiedApiClient.backend.delete(`/geofences/${id}`);
    return response.data;
  },

  /**
   * Validate GPS coordinates against geofences
   */
  validateLocation: async (data: GeofenceValidationRequest): Promise<GeofenceValidationResponse> => {
    const response = await unifiedApiClient.backend.post('/geofences/gps/validate', data);
    return response.data;
  },

  /**
   * Calculate distance between two GPS points
   */
  calculateDistance: async (data: GpsDistanceRequest): Promise<GpsDistanceResponse> => {
    const response = await unifiedApiClient.backend.post('/geofences/gps/distance', data);
    return response.data;
  },

  /**
   * Calculate bearing between two GPS points
   */
  calculateBearing: async (data: GpsBearingRequest): Promise<GpsBearingResponse> => {
    const response = await unifiedApiClient.backend.post('/geofences/gps/bearing', data);
    return response.data;
  },

  /**
   * Get geofence statistics for a project
   */
  getProjectStats: async (projectId: string): Promise<ProjectGeofenceStats> => {
    const response = await unifiedApiClient.backend.get(`/geofences/project/${projectId}/stats`);
    return response.data;
  },

  /**
   * Get geofence violations
   */
  getViolations: async (
    projectId?: string,
    resolved?: boolean
  ): Promise<GeofenceViolation[]> => {
    const searchParams = new URLSearchParams();
    if (projectId) searchParams.append('projectId', projectId);
    if (resolved !== undefined) searchParams.append('resolved', String(resolved));

    const response = await unifiedApiClient.backend.get(
      `/geofences/violations?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Mark a violation as resolved
   */
  resolveViolation: async (violationId: string): Promise<GeofenceViolation> => {
    const response = await unifiedApiClient.backend.patch(
      `/geofences/violations/${violationId}/resolve`,
      {}
    );
    return response.data;
  },

  /**
   * Test if a point is within a specific geofence
   */
  testPoint: async (
    geofenceId: string,
    latitude: number,
    longitude: number
  ): Promise<{ isInside: boolean; distance?: number }> => {
    const response = await unifiedApiClient.backend.post(
      `/geofences/${geofenceId}/test-point`,
      { latitude, longitude }
    );
    return response.data;
  },
};

export default geofenceService;
