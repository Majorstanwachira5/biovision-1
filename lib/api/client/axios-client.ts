/**
 * Unified Axios API Client
 * Core client that provides service-specific Axios instances with unified configuration
 */

import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_CONFIG } from './config';
import { setupInterceptors } from './interceptors';
import { ApiResponse, RequestConfig, ServiceConfig } from './types';

class UnifiedApiClient {
  // Service-specific Axios instances
  public readonly backend: AxiosInstance;
  public readonly userService: AxiosInstance;
  public readonly mediaService: AxiosInstance;
  public readonly auditService: AxiosInstance;
  public readonly notificationService: AxiosInstance;
  public readonly supportService: AxiosInstance;

  constructor() {
    // Initialize service-specific clients
    this.backend = this.createServiceClient('backend', API_CONFIG.services.backend);
    this.userService = this.createServiceClient('userService', API_CONFIG.services.userService);
    this.mediaService = this.createServiceClient('mediaService', API_CONFIG.services.mediaService);
    this.auditService = this.createServiceClient('auditService', API_CONFIG.services.auditService);
    this.notificationService = this.createServiceClient('notificationService', API_CONFIG.services.notificationService);
    this.supportService = this.createServiceClient('supportService', API_CONFIG.services.supportService);
  }

  /**
   * Create a service-specific Axios instance with interceptors
   */
  private createServiceClient(serviceName: string, config: ServiceConfig): AxiosInstance {
    const instance = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout,
      // Default headers that work for most requests
      headers: {
        'Accept': 'application/json',
      },
    });

    // Setup interceptors for this service
    setupInterceptors(instance, serviceName, config);

    return instance;
  }

  /**
   * Unified GET method that works across all services
   */
  public async get<T>(
    service: keyof typeof this,
    url: string,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const client = this[service] as AxiosInstance;
    const axiosConfig = this.buildAxiosConfig(config);

    try {
      const response = await client.get(url, axiosConfig);
      return this.normalizeResponse<T>(response.data);
    } catch (error) {
      throw error; // Let interceptors handle error formatting
    }
  }

  /**
   * Unified POST method that works across all services
   */
  public async post<T>(
    service: keyof typeof this,
    url: string,
    data?: any,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const client = this[service] as AxiosInstance;
    const axiosConfig = this.buildAxiosConfig(config);

    try {
      const response = await client.post(url, data, axiosConfig);
      return this.normalizeResponse<T>(response.data);
    } catch (error) {
      throw error; // Let interceptors handle error formatting
    }
  }

  /**
   * Unified PUT method that works across all services
   */
  public async put<T>(
    service: keyof typeof this,
    url: string,
    data?: any,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const client = this[service] as AxiosInstance;
    const axiosConfig = this.buildAxiosConfig(config);

    try {
      const response = await client.put(url, data, axiosConfig);
      return this.normalizeResponse<T>(response.data);
    } catch (error) {
      throw error; // Let interceptors handle error formatting
    }
  }

  /**
   * Unified PATCH method that works across all services
   */
  public async patch<T>(
    service: keyof typeof this,
    url: string,
    data?: any,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const client = this[service] as AxiosInstance;
    const axiosConfig = this.buildAxiosConfig(config);

    try {
      const response = await client.patch(url, data, axiosConfig);
      return this.normalizeResponse<T>(response.data);
    } catch (error) {
      throw error; // Let interceptors handle error formatting
    }
  }

  /**
   * Unified DELETE method that works across all services
   */
  public async delete<T>(
    service: keyof typeof this,
    url: string,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const client = this[service] as AxiosInstance;
    const axiosConfig = this.buildAxiosConfig(config);

    try {
      const response = await client.delete(url, axiosConfig);
      return this.normalizeResponse<T>(response.data);
    } catch (error) {
      throw error; // Let interceptors handle error formatting
    }
  }

  /**
   * Direct access to service clients for advanced usage
   */
  public getServiceClient(service: keyof typeof this): AxiosInstance {
    return this[service] as AxiosInstance;
  }

  /**
   * Build Axios config from our RequestConfig
   */
  private buildAxiosConfig(config?: RequestConfig): AxiosRequestConfig {
    if (!config) return {};

    const axiosConfig: AxiosRequestConfig = {};

    if (config.timeout) axiosConfig.timeout = config.timeout;
    if (config.signal) axiosConfig.signal = config.signal;

    // Add custom headers for special configurations
    if (config.skipAuth || config.skipLogging) {
      axiosConfig.headers = {} as any;
      if (config.skipAuth) (axiosConfig.headers as any).skipAuth = true;
      if (config.skipLogging) (axiosConfig.headers as any).skipLogging = true;
    }

    return axiosConfig;
  }

  /**
   * Normalize different response formats to our unified format
   */
  private normalizeResponse<T>(data: any): ApiResponse<T> {
    // If already in our format
    if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
      return {
        data: data.data,
        success: data.success,
        message: data.message,
        meta: {
          timestamp: new Date().toISOString(),
          ...data.meta,
        },
      };
    }

    // If data is wrapped in a 'data' property
    if (data && typeof data === 'object' && 'data' in data && !('success' in data)) {
      return {
        data: data.data,
        success: true,
        meta: {
          timestamp: new Date().toISOString(),
        },
      };
    }

    // Direct data response
    return {
      data: data as T,
      success: true,
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }
}

// Create and export singleton instance
export const unifiedApiClient = new UnifiedApiClient();

// Export the class for testing or custom instances
export { UnifiedApiClient };

export default unifiedApiClient;
