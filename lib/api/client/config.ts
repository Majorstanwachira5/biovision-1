/**
 * Unified API Client Configuration
 * Centralized configuration for all API services
 */

import { UnifiedApiConfig } from './types';

// Environment-based configuration
const isDevelopment = process.env.NODE_ENV === 'development';

export const API_CONFIG: UnifiedApiConfig = {
  services: {
    backend: {
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
      timeout: 30000,
      requiresAuth: true,
      retries: 3,
      retryDelay: 1000,
    },
    userService: {
      baseURL: process.env.NEXT_PUBLIC_USER_SERVICE_URL || 'http://68.183.45.149:5000',
      timeout: 30000,
      apiKey: process.env.NEXT_PUBLIC_USER_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
      requiresAuth: true,
      retries: 3,
      retryDelay: 1000,
    },
    mediaService: {
      baseURL: process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://68.183.45.149:5000',
      timeout: 120000, // Longer timeout for file uploads
      requiresAuth: false, // Media service doesn't require API key
      retries: 2, // Fewer retries for uploads
      retryDelay: 2000,
    },
    auditService: {
      baseURL: process.env.NEXT_PUBLIC_AUDIT_SERVICE_URL || 'http://68.183.45.149:5000',
      timeout: 30000,
      apiKey: process.env.NEXT_PUBLIC_AUDIT_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
      requiresAuth: true,
      retries: 3,
      retryDelay: 1000,
    },
    notificationService: {
      baseURL: process.env.NEXT_PUBLIC_NOTIFICATION_SERVICE_URL || 'http://68.183.45.149:5000',
      timeout: 30000,
      apiKey: process.env.NEXT_PUBLIC_NOTIFICATION_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
      requiresAuth: true,
      retries: 3,
      retryDelay: 1000,
    },
    supportService: {
      baseURL: process.env.NEXT_PUBLIC_SUPPORT_SERVICE_URL || 'http://68.183.45.149:5000',
      timeout: 30000,
      apiKey: process.env.NEXT_PUBLIC_SUPPORT_SERVICE_API_KEY || 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
      requiresAuth: true,
      retries: 3,
      retryDelay: 1000,
    },
  },
  global: {
    enableLogging: isDevelopment,
    logLevel: isDevelopment ? 'detailed' : 'minimal',
    defaultTimeout: 30000,
    defaultRetries: 3,
    defaultRetryDelay: 1000,
  },
};

// Validation function
export function validateConfig(): void {
  const requiredEnvVars = [
    'NEXT_PUBLIC_API_URL',
    'NEXT_PUBLIC_MEDIA_SERVICE_URL',
  ];

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);

  if (missing.length > 0) {
    console.warn(`⚠️  [API-CONFIG] Missing environment variables: ${missing.join(', ')}`);
  }

  // Validate service URLs
  Object.entries(API_CONFIG.services).forEach(([serviceName, config]) => {
    if (!config.baseURL) {
      console.warn(`⚠️  [API-CONFIG] ${serviceName} baseURL is not configured`);
    }

    try {
      new URL(config.baseURL);
    } catch (error) {
      console.error(`❌ [API-CONFIG] Invalid URL for ${serviceName}: ${config.baseURL}`);
    }
  });
}

// Initialize validation
if (typeof window === 'undefined') {
  // Server-side validation only
  validateConfig();
}

export default API_CONFIG;
