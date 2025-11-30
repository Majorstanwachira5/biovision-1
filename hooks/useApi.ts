/**
 * React Hooks for API Integration
 * Provides easy-to-use hooks for all API endpoints
 */

'use client';

import { api } from '@/lib/services';
import type { PaginationParams } from '@/types/api';
import { useCallback, useEffect, useState } from 'react';

// Generic hook for data fetching
export function useApiData<T>(
  fetchFn: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    refetch();
  }, dependencies);

  return { data, loading, error, refetch };
}

// Products hooks
export function useProducts(params?: PaginationParams & { status?: string }) {
  return useApiData(() => api.products.getProducts(params), [JSON.stringify(params)]);
}

export function useProduct(id: string) {
  return useApiData(() => api.products.getProduct(id), [id]);
}

// Outlets hooks
export function useOutlets(params?: PaginationParams) {
  return useApiData(() => api.outlets.getOutlets(params), [JSON.stringify(params)]);
}

export function useOutlet(id: string) {
  return useApiData(() => api.outlets.getOutlet(id), [id]);
}

// Content hooks
export function useContent(params?: PaginationParams & { status?: string; type?: string }) {
  return useApiData(() => api.content.getContent(params), [JSON.stringify(params)]);
}

export function useContentById(id: string) {
  return useApiData(() => api.content.getContentById(id), [id]);
}

// Events hooks
export function useEvents(params?: PaginationParams & { status?: string }) {
  return useApiData(() => api.events.getEvents(params), [JSON.stringify(params)]);
}

export function useEvent(id: string) {
  return useApiData(() => api.events.getEvent(id), [id]);
}

// Newsletters hooks
export function useNewsletters(params?: PaginationParams) {
  return useApiData(() => api.newsletters.getNewsletters(params), [JSON.stringify(params)]);
}

export function useNewsletter(id: string) {
  return useApiData(() => api.newsletters.getNewsletter(id), [id]);
}

// Surveys hooks
export function useSurveys(params?: PaginationParams & { status?: string }) {
  return useApiData(() => api.surveys.getSurveys(params), [JSON.stringify(params)]);
}

export function useSurvey(id: string) {
  return useApiData(() => api.surveys.getSurvey(id), [id]);
}

export function useSurveyResults(id: string) {
  return useApiData(() => api.surveys.getResults(id), [id]);
}

// Comments hooks
export function useComments(contentId: string) {
  return useApiData(() => api.comments.getComments(contentId), [contentId]);
}

// Media hooks
export function useMedia(params?: PaginationParams & { category?: string; type?: string }) {
  return useApiData(() => api.media.getMedia(params), [JSON.stringify(params)]);
}

// Audit logs hooks
export function useAuditLogs(filters?: any) {
  return useApiData(() => api.audit.getAuditLogs(filters), [JSON.stringify(filters)]);
}

// Availability hooks
export function useAvailability(params?: PaginationParams & { outlet_id?: string; product_id?: string }) {
  return useApiData(() => api.availability.getAvailability(params), [JSON.stringify(params)]);
}

// Settings hooks
export function useSettings() {
  return useApiData(() => api.settings.getSettings(), []);
}

export function useBlockedUsers() {
  return useApiData(() => api.settings.getBlockedUsers(), []);
}

// Contact hooks
export function useContacts(params?: PaginationParams & { status?: string }) {
  return useApiData(() => api.contact.getContacts(params), [JSON.stringify(params)]);
}

export function useContact(id: string) {
  return useApiData(() => api.contact.getContact(id), [id]);
}

// Stats hooks
export function useStats() {
  return useApiData(() => api.stats.getStats(), []);
}

// Roles hooks
export function useRoles() {
  return useApiData(() => api.roles.getRoles(), []);
}

export function useRole(id: string) {
  return useApiData(() => api.roles.getRole(id), [id]);
}

export function useRolePermissions(id: string) {
  return useApiData(() => api.roles.getRolePermissions(id), [id]);
}

// Submissions hooks
export function useSubmissions(params?: PaginationParams & { status?: string }) {
  return useApiData(() => api.submissions.getSubmissions(params), [JSON.stringify(params)]);
}

export function useMySubmissions() {
  return useApiData(() => api.submissions.getMySubmissions(), []);
}

export function useSubmission(id: string) {
  return useApiData(() => api.submissions.getSubmission(id), [id]);
}

// Site content hooks
export function useSiteContent(key?: string) {
  return useApiData(
    async () => {
      if (key) {
        const item = await api.siteContent.getSiteContent(key);
        return [item];
      }
      return api.siteContent.getAllSiteContent();
    },
    [key]
  );
}

// Mutation hook for create/update/delete operations
export function useApiMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TData | null>(null);

  const mutate = useCallback(
    async (variables: TVariables) => {
      try {
        setLoading(true);
        setError(null);
        const result = await mutationFn(variables);
        setData(result);
        return result;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [mutationFn]
  );

  return { mutate, loading, error, data };
}
