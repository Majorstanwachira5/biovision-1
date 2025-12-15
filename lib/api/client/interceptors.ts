/**
 * Unified API Client Interceptors
 * Request and response interceptors for authentication, logging, and error handling
 */

import { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG } from './config';
import { ApiError, ServiceConfig } from './types';

// Token management utilities
const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

const clearAuthTokens = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user_info');
  localStorage.removeItem('token_info');
};

// Logging utilities
const logRequest = (config: InternalAxiosRequestConfig, serviceName: string): void => {
  if (!API_CONFIG.global.enableLogging) return;

  const { method = 'GET', url, data, headers } = config;

  if (API_CONFIG.global.logLevel === 'detailed') {
    console.log(`🚀 [${serviceName.toUpperCase()}] ${method.toUpperCase()} ${url}`, {
      headers: {
        'Authorization': headers?.Authorization ? 'Bearer ***' : 'none',
        'x-api-key': headers?.['x-api-key'] ? '***' : 'none',
        'Content-Type': headers?.['Content-Type'] || 'none',
      },
      dataType: data instanceof FormData ? 'FormData' : typeof data,
      timestamp: new Date().toISOString(),
    });
  } else {
    console.log(`🚀 [${serviceName.toUpperCase()}] ${method.toUpperCase()} ${url}`);
  }
};

const logResponse = (response: AxiosResponse, serviceName: string): void => {
  if (!API_CONFIG.global.enableLogging) return;

  const { status, config } = response;
  const duration = Date.now() - (config as any).requestStartTime;

  if (API_CONFIG.global.logLevel === 'detailed') {
    console.log(`✅ [${serviceName.toUpperCase()}] ${status} ${config.url} (${duration}ms)`, {
      status,
      statusText: response.statusText,
      dataSize: JSON.stringify(response.data).length,
      timestamp: new Date().toISOString(),
    });
  } else {
    console.log(`✅ [${serviceName.toUpperCase()}] ${status} ${config.url} (${duration}ms)`);
  }
};

const logError = (error: AxiosError, serviceName: string): void => {
  if (!API_CONFIG.global.enableLogging) return;

  const { response, config, message } = error;
  const duration = config ? Date.now() - (config as any).requestStartTime : 0;

  if (response) {
    console.error(`❌ [${serviceName.toUpperCase()}] ${response.status} ${config?.url} (${duration}ms)`, {
      status: response.status,
      statusText: response.statusText,
      message: (response.data as any)?.message || message,
      timestamp: new Date().toISOString(),
    });
  } else {
    console.error(`❌ [${serviceName.toUpperCase()}] Network Error ${config?.url}`, {
      message,
      timestamp: new Date().toISOString(),
    });
  }
};

// Create API Error from Axios Error
const createApiError = (error: AxiosError, serviceName: string): ApiError => {
  const apiError = new Error() as ApiError;

  if (error.response) {
    // Server responded with error status
    const responseData = error.response.data as any;
    apiError.message = responseData?.message || responseData?.error || `HTTP ${error.response.status}: ${error.response.statusText}`;
    apiError.status = error.response.status;
    apiError.details = error.response.data;
  } else if (error.request) {
    // Network error
    apiError.message = `Network error: Unable to connect to ${serviceName}. Check if the service is running and accessible.`;
    apiError.status = 0;
  } else {
    // Request setup error
    apiError.message = error.message || 'Request configuration error';
  }

  apiError.service = serviceName;
  apiError.code = error.code;
  apiError.name = 'ApiError';

  return apiError;
};

// Setup interceptors for a service
export function setupInterceptors(
  axiosInstance: AxiosInstance,
  serviceName: string,
  serviceConfig: ServiceConfig
): void {

  // Request interceptor
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Add timestamp for duration calculation
      (config as any).requestStartTime = Date.now();

      // Initialize headers if not present
      if (!config.headers) {
        config.headers = {} as any;
      }

      // Add authentication headers
      if (serviceConfig.requiresAuth && !(config.headers as any)?.skipAuth) {
        const token = getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      // Add API key if configured
      if (serviceConfig.apiKey) {
        config.headers['x-api-key'] = serviceConfig.apiKey;
      }

      // Set default headers for non-FormData requests
      if (!(config.data instanceof FormData)) {
        config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
        config.headers['Accept'] = config.headers['Accept'] || 'application/json';
      }

      // Log request
      if (!(config.headers as any)?.skipLogging) {
        logRequest(config, serviceName);
      }

      return config;
    },
    (error) => {
      logError(error, serviceName);
      return Promise.reject(createApiError(error, serviceName));
    }
  );

  // Response interceptor
  axiosInstance.interceptors.response.use(
    (response) => {
      // Log successful response
      if (!(response.config.headers as any)?.skipLogging) {
        logResponse(response, serviceName);
      }

      return response;
    },
    async (error: AxiosError) => {
      const { config, response } = error;

      // Log error
      if (!(config?.headers as any)?.skipLogging) {
        logError(error, serviceName);
      }

      // Handle 401 Unauthorized - clear tokens and redirect to login
      if (response?.status === 401 && serviceConfig.requiresAuth) {
        console.warn(`🔐 [${serviceName.toUpperCase()}] Authentication failed - clearing tokens`);
        clearAuthTokens();

        // Redirect to login if in browser
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }

      // Create and throw API error
      const apiError = createApiError(error, serviceName);
      return Promise.reject(apiError);
    }
  );
}

// Retry configuration for axios-retry (if we decide to add it later)
export const getRetryConfig = (serviceConfig: ServiceConfig) => ({
  retries: serviceConfig.retries,
  retryDelay: (retryCount: number) => {
    return Math.min(serviceConfig.retryDelay * Math.pow(2, retryCount - 1), 10000);
  },
  retryCondition: (error: AxiosError) => {
    // Retry on network errors and 5xx responses
    return !error.response || (error.response.status >= 500 && error.response.status < 600);
  },
});
