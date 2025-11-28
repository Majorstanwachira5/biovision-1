/**
 * Survey Service
 * Handles all survey management API calls
 */

import type {
    AddQuestionRequest,
    CreateSurveyRequest,
    PaginatedResponse,
    PaginationParams,
    SubmitResponseRequest,
    Survey,
    SurveyResults,
    UpdateSurveyRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const surveyService = {
  /**
   * GET /surveys
   * Get all surveys
   */
  async getSurveys(params?: PaginationParams & { status?: string }): Promise<PaginatedResponse<Survey>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const endpoint = `/surveys${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Survey>>(endpoint);
  },

  /**
   * GET /surveys/{id}
   * Get a survey by ID
   */
  async getSurvey(id: string): Promise<Survey> {
    return apiRequest<Survey>(`/surveys/${id}`);
  },

  /**
   * POST /surveys
   * Create a new survey (Admin only)
   */
  async createSurvey(data: CreateSurveyRequest): Promise<Survey> {
    return apiRequest<Survey>(
      '/surveys',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /surveys/{id}
   * Update a survey (Admin only)
   */
  async updateSurvey(id: string, data: UpdateSurveyRequest): Promise<Survey> {
    return apiRequest<Survey>(
      `/surveys/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /surveys/{id}
   * Delete a survey (Admin only)
   */
  async deleteSurvey(id: string): Promise<void> {
    return apiRequest<void>(
      `/surveys/${id}`,
      {
        method: 'DELETE',
      }
    );
  },

  /**
   * POST /surveys/{id}/questions
   * Add a question to a survey (Admin only)
   */
  async addQuestion(surveyId: string, data: AddQuestionRequest): Promise<Survey> {
    return apiRequest<Survey>(
      `/surveys/${surveyId}/questions`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * POST /surveys/{id}/responses
   * Submit a survey response
   */
  async submitResponse(surveyId: string, data: SubmitResponseRequest): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/surveys/${surveyId}/responses`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * GET /surveys/{id}/results
   * Get survey results (Admin only)
   */
  async getResults(surveyId: string): Promise<SurveyResults> {
    return apiRequest<SurveyResults>(`/surveys/${surveyId}/results`);
  },
};
