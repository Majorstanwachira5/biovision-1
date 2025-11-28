/**
 * Search Service
 * Handles all search functionality API calls
 */

import type {
    SearchRequest,
    SearchResponse,
} from '@/types/api';
import { apiRequest } from './api-client';

export const searchService = {
  /**
   * GET /search
   * Search products
   */
  async searchProducts(params: SearchRequest): Promise<SearchResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append('query', params.query);

    if (params.filters?.category) {
      queryParams.append('category', params.filters.category);
    }
    if (params.filters?.price_min !== undefined) {
      queryParams.append('price_min', params.filters.price_min.toString());
    }
    if (params.filters?.price_max !== undefined) {
      queryParams.append('price_max', params.filters.price_max.toString());
    }
    if (params.filters?.location) {
      queryParams.append('location', params.filters.location);
    }
    if (params.page) {
      queryParams.append('page', params.page.toString());
    }
    if (params.limit) {
      queryParams.append('limit', params.limit.toString());
    }

    return apiRequest<SearchResponse>(`/search?${queryParams.toString()}`);
  },

  /**
   * POST /search/init
   * Initialize search index (Admin only)
   */
  async initializeIndex(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      '/search/init',
      {
        method: 'POST',
      }
    );
  },

  /**
   * POST /search/reindex
   * Reindex all products (Admin only)
   */
  async reindexProducts(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      '/search/reindex',
      {
        method: 'POST',
      }
    );
  },
};
