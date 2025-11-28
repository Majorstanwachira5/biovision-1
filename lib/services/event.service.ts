/**
 * Event Service
 * Handles all event management API calls
 */

import type {
    CreateEventRequest,
    Event,
    PaginatedResponse,
    PaginationParams,
    UpdateEventRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const eventService = {
  /**
   * GET /events
   * Get all events
   */
  async getEvents(params?: PaginationParams & { status?: string }): Promise<PaginatedResponse<Event>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const endpoint = `/events${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Event>>(endpoint);
  },

  /**
   * GET /events/{id}
   * Get an event by ID
   */
  async getEvent(id: string): Promise<Event> {
    return apiRequest<Event>(`/events/${id}`);
  },

  /**
   * POST /events
   * Create a new event (Admin only)
   */
  async createEvent(data: CreateEventRequest): Promise<Event> {
    return apiRequest<Event>(
      '/events',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /events/{id}
   * Update an event (Admin only)
   */
  async updateEvent(id: string, data: UpdateEventRequest): Promise<Event> {
    return apiRequest<Event>(
      `/events/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /events/{id}
   * Delete an event (Admin only)
   */
  async deleteEvent(id: string): Promise<void> {
    return apiRequest<void>(
      `/events/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
