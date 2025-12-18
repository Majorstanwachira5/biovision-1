/**
 * Form Builder API Service
 * Complete form template management for administrators
 */

import { unifiedApiClient } from '../api/client/axios-client';
import type {
  FormTemplate,
  CreateFormTemplateDto,
  UpdateFormTemplateDto,
  QueryFormTemplateDto,
  FormSubmission,
  SubmissionQueryDto,
  FormAnalytics,
  ExportFormat,
} from '../../types/forms';

export const formBuilderService = {
  /**
   * Create a new form template
   */
  create: async (data: CreateFormTemplateDto): Promise<FormTemplate> => {
    const response = await unifiedApiClient.backend.post('/forms/templates', data);
    return response.data;
  },

  /**
   * Get all form templates with filtering
   */
  getAll: async (params?: QueryFormTemplateDto): Promise<{ data: FormTemplate[]; total: number; page: number; limit: number }> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/forms/templates?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Get a specific form template by ID
   */
  getById: async (id: string): Promise<FormTemplate> => {
    const response = await unifiedApiClient.backend.get(`/forms/templates/${id}`);
    return response.data;
  },

  /**
   * Update a form template
   */
  update: async (id: string, data: UpdateFormTemplateDto): Promise<FormTemplate> => {
    const response = await unifiedApiClient.backend.patch(`/forms/templates/${id}`, data);
    return response.data;
  },

  /**
   * Delete a form template (soft delete)
   */
  delete: async (id: string): Promise<{ message: string }> => {
    const response = await unifiedApiClient.backend.delete(`/forms/templates/${id}`);
    return response.data;
  },

  /**
   * Duplicate a form template
   */
  duplicate: async (id: string, newName?: string): Promise<FormTemplate> => {
    const params = newName ? `?newName=${encodeURIComponent(newName)}` : '';
    const response = await unifiedApiClient.backend.post(
      `/forms/templates/${id}/duplicate${params}`,
      {}
    );
    return response.data;
  },

  /**
   * Create a new version of a template
   */
  createVersion: async (id: string): Promise<FormTemplate> => {
    const response = await unifiedApiClient.backend.post(
      `/forms/templates/${id}/version`,
      {}
    );
    return response.data;
  },

  /**
   * Get all versions of a template
   */
  getVersions: async (name: string, category: string): Promise<FormTemplate[]> => {
    const response = await unifiedApiClient.backend.get(
      `/forms/templates/versions/${encodeURIComponent(name)}/${category}`
    );
    return response.data;
  },

  /**
   * Get template statistics by category
   */
  getStatsByCategory: async (): Promise<{ category: string; count: number; activeCount: number }[]> => {
    const response = await unifiedApiClient.backend.get('/forms/templates/stats/by-category');
    return response.data;
  },

  /**
   * Get submissions for a specific form template
   */
  getSubmissions: async (id: string, params?: SubmissionQueryDto): Promise<{ data: FormSubmission[]; total: number; page: number; limit: number }> => {
    const searchParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
    }

    const response = await unifiedApiClient.backend.get(
      `/forms/${id}/submissions?${searchParams.toString()}`
    );
    return response.data;
  },

  /**
   * Export form submissions
   */
  exportSubmissions: async (id: string, format: ExportFormat): Promise<Blob> => {
    const searchParams = new URLSearchParams();
    searchParams.append('format', format.format);
    if (format.includeMetadata !== undefined) {
      searchParams.append('includeMetadata', String(format.includeMetadata));
    }

    const response = await unifiedApiClient.backend.get(
      `/forms/${id}/export?${searchParams.toString()}`,
      { responseType: 'blob' as any }
    );
    return response.data;
  },

  /**
   * Get form analytics
   */
  getAnalytics: async (id: string): Promise<FormAnalytics> => {
    const response = await unifiedApiClient.backend.get(`/forms/${id}/statistics`);
    return response.data;
  },

  /**
   * Get overall form statistics (all templates)
   */
  getAllStatistics: async (): Promise<any> => {
    const response = await unifiedApiClient.backend.get('/forms/statistics/all');
    return response.data;
  },

  /**
   * Validate form data before submission
   */
  validateFormData: async (templateId: string, formData: Record<string, any>): Promise<any> => {
    const response = await unifiedApiClient.backend.post('/forms/templates/validate', {
      templateId,
      formData,
    });
    return response.data;
  },
};

export default formBuilderService;
