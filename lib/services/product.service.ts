/**
 * Product Service
 * Handles all product-related API calls
 */

import type {
    CreateProductRequest,
    PaginatedResponse,
    PaginationParams,
    Product,
    UpdateProductRequest,
} from '@/types/api';
import { apiRequest } from './api-client';

export const productService = {
  /**
   * GET /products
   * Get all products with optional pagination and filters
   */
  async getProducts(params?: PaginationParams & { status?: string }): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const endpoint = `/products${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest<PaginatedResponse<Product>>(endpoint);
  },

  /**
   * GET /products/{id}
   * Get a single product by ID
   */
  async getProduct(id: string): Promise<Product> {
    return apiRequest<Product>(`/products/${id}`);
  },

  /**
   * POST /products
   * Create a new product (Farmer/Admin)
   */
  async createProduct(data: CreateProductRequest): Promise<Product> {
    return apiRequest<Product>(
      '/products',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * PATCH /products/{id}
   * Update a product
   */
  async updateProduct(id: string, data: UpdateProductRequest): Promise<Product> {
    return apiRequest<Product>(
      `/products/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  },

  /**
   * DELETE /products/{id}
   * Delete a product
   */
  async deleteProduct(id: string): Promise<void> {
    return apiRequest<void>(
      `/products/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
};
