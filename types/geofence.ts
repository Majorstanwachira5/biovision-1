/**
 * Geofence & GPS Management Types
 * For project boundary management and GPS validation
 */

export enum GeofenceType {
  CIRCLE = 'CIRCLE',
  POLYGON = 'POLYGON',
}

export enum GeofenceStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export interface CircleGeofence {
  type: 'CIRCLE';
  centerLatitude: number;
  centerLongitude: number;
  radiusKm: number;
}

export interface PolygonGeofence {
  type: 'POLYGON';
  coordinates: {
    latitude: number;
    longitude: number;
  }[];
}

export interface CreateGeofenceDto {
  name: string;
  description?: string;
  projectId?: string;
  type: GeofenceType;
  // For CIRCLE type
  centerLatitude?: number;
  centerLongitude?: number;
  radiusKm?: number;
  // For POLYGON type
  coordinates?: {
    latitude: number;
    longitude: number;
  }[];
  isActive?: boolean;
}

export interface UpdateGeofenceDto {
  name?: string;
  description?: string;
  isActive?: boolean;
  // Update geometry
  centerLatitude?: number;
  centerLongitude?: number;
  radiusKm?: number;
  coordinates?: {
    latitude: number;
    longitude: number;
  }[];
}

export interface Geofence {
  id: string;
  name: string;
  description?: string;
  projectId?: string;
  type: GeofenceType;
  geometry: CircleGeofence | PolygonGeofence;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    name: string;
  };
}

export interface GeofenceValidationRequest {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface GeofenceValidationResponse {
  isValid: boolean;
  withinGeofence: boolean;
  geofenceId?: string;
  geofenceName?: string;
  distance?: number; // Distance to nearest geofence in km
  accuracyAcceptable: boolean;
  message: string;
}

export interface GpsDistanceRequest {
  point1: {
    latitude: number;
    longitude: number;
  };
  point2: {
    latitude: number;
    longitude: number;
  };
}

export interface GpsDistanceResponse {
  distanceKm: number;
  distanceMeters: number;
}

export interface GpsBearingRequest {
  from: {
    latitude: number;
    longitude: number;
  };
  to: {
    latitude: number;
    longitude: number;
  };
}

export interface GpsBearingResponse {
  bearing: number; // 0-360 degrees
  direction: string; // N, NE, E, SE, S, SW, W, NW
}

export interface ProjectGeofenceStats {
  projectId: string;
  projectName: string;
  geofenceCount: number;
  activeGeofences: number;
  totalAreaCoveredKm2: number;
  submissionsInBounds: number;
  submissionsOutOfBounds: number;
  complianceRate: number; // percentage
}

export interface GeofenceViolation {
  id: string;
  submissionId: string;
  userId: string;
  geofenceId: string;
  location: {
    latitude: number;
    longitude: number;
  };
  distanceFromBoundaryKm: number;
  detectedAt: string;
  resolved: boolean;
}
