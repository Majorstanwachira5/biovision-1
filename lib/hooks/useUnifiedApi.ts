/**
 * React Hooks for Unified API
 * Custom hooks for all backend API operations with loading states and error handling
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { unifiedApi } from '../services/unifiedApiService';
import type * as Types from '../services/unifiedApiService';

// ============================================================================
// GENERIC HOOK TYPES
// ============================================================================

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

interface UseApiMutation<T, P> {
  mutate: (params: P) => Promise<T>;
  loading: boolean;
  error: Error | null;
  data: T | null;
}

// ============================================================================
// USER HOOKS
// ============================================================================

export function useUsers(params?: Types.PaginationParams & { role?: string }) {
  const [state, setState] = useState<UseApiState<Types.User[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.users.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useUser(id: string) {
  const [state, setState] = useState<UseApiState<Types.User>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    if (!id) return;
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.users.getById(id);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useCreateUser(): UseApiMutation<Types.User, Partial<Types.User>> {
  const [state, setState] = useState({
    data: null as Types.User | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (userData: Partial<Types.User>) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.users.create(userData);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

export function useUpdateUser(): UseApiMutation<Types.User, { id: string; data: Partial<Types.User> }> {
  const [state, setState] = useState({
    data: null as Types.User | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async ({ id, data }: { id: string; data: Partial<Types.User> }) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.users.update(id, data);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

export function useDeleteUser(): UseApiMutation<{ message: string }, string> {
  const [state, setState] = useState({
    data: null as { message: string } | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (id: string) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.users.delete(id);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

// ============================================================================
// ROLE HOOKS
// ============================================================================

export function useRoles() {
  const [state, setState] = useState<UseApiState<Types.Role[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.roles.getAll();
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// ============================================================================
// PRODUCT HOOKS
// ============================================================================

export function useProducts(params?: Types.PaginationParams & { status?: string }) {
  const [state, setState] = useState<UseApiState<Types.Product[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.products.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useProduct(id: string) {
  const [state, setState] = useState<UseApiState<Types.Product>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    if (!id) return;
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.products.getById(id);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useCreateProduct() {
  const [state, setState] = useState({
    data: null as Types.Product | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (productData: any) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.products.create(productData);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

export function useUpdateProduct() {
  const [state, setState] = useState({
    data: null as Types.Product | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async ({ id, data }: { id: string; data: Partial<Types.Product> }) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.products.update(id, data);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

export function useDeleteProduct() {
  const [state, setState] = useState({
    data: null as { message: string } | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (id: string) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.products.delete(id);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

// ============================================================================
// OUTLET HOOKS
// ============================================================================

export function useOutlets() {
  const [state, setState] = useState<UseApiState<Types.Outlet[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.outlets.getAll();
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useNearbyOutlets(latitude: number, longitude: number, radius?: number) {
  const [state, setState] = useState<UseApiState<Types.Outlet[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.outlets.getNearby(latitude, longitude, radius);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [latitude, longitude, radius]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// ============================================================================
// CONTENT HOOKS
// ============================================================================

export function useContent(params?: Types.PaginationParams & { status?: string; type?: string }) {
  const [state, setState] = useState<UseApiState<Types.Content[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.content.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useCreateContent() {
  const [state, setState] = useState({
    data: null as Types.Content | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (contentData: any) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.content.create(contentData);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

// ============================================================================
// EVENT HOOKS
// ============================================================================

export function useEvents(params?: Types.PaginationParams) {
  const [state, setState] = useState<UseApiState<Types.Event[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.events.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useCreateEvent() {
  const [state, setState] = useState({
    data: null as Types.Event | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (eventData: any) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.events.create(eventData);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

// ============================================================================
// SURVEY HOOKS
// ============================================================================

export function useSurveys(params?: Types.PaginationParams & { status?: string }) {
  const [state, setState] = useState<UseApiState<Types.Survey[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.surveys.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useCreateSurvey() {
  const [state, setState] = useState({
    data: null as Types.Survey | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (surveyData: any) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.surveys.create(surveyData);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

// ============================================================================
// MEDIA HOOKS
// ============================================================================

export function useMedia(params?: Types.PaginationParams & { userId?: string; type?: string }) {
  const [state, setState] = useState<UseApiState<Types.Media[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.media.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

export function useUploadMedia() {
  const [state, setState] = useState({
    data: null as Types.Media | null,
    loading: false,
    error: null as Error | null,
  });

  const mutate = async (file: File, category?: string, metadata?: Record<string, any>) => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await unifiedApi.media.upload(file, category, metadata);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error) {
      setState({ data: null, loading: false, error: error as Error });
      throw error;
    }
  };

  return { ...state, mutate };
}

// ============================================================================
// AUDIT HOOKS
// ============================================================================

export function useAuditLogs(params?: Types.PaginationParams & {
  userId?: string;
  action?: string;
  resource?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  const [state, setState] = useState<UseApiState<Types.AuditLog[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.audit.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// ============================================================================
// STATS HOOKS
// ============================================================================

export function useStats() {
  const [state, setState] = useState<UseApiState<Types.Stats>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.stats.getStats();
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// ============================================================================
// NEWSLETTER HOOKS
// ============================================================================

export function useNewsletters(params?: Types.PaginationParams) {
  const [state, setState] = useState<UseApiState<Types.Newsletter[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.newsletters.getAll(params);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// ============================================================================
// SUBMISSION HOOKS
// ============================================================================

export function useSubmissions(mySubmissions: boolean = false) {
  const [state, setState] = useState<UseApiState<Types.Submission[]>>({
    data: null,
    loading: true,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = mySubmissions 
        ? await unifiedApi.submissions.getMy()
        : await unifiedApi.submissions.getAll();
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [mySubmissions]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

// ============================================================================
// SEARCH HOOKS
// ============================================================================

export function useSearch(query: string, enabled: boolean = true) {
  const [state, setState] = useState<UseApiState<any[]>>({
    data: null,
    loading: false,
    error: null,
    refetch: async () => {},
  });

  const fetchData = useCallback(async () => {
    if (!query || !enabled) return;
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await unifiedApi.search.search(query);
      setState(prev => ({ ...prev, data: response.data, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  }, [query, enabled]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}
