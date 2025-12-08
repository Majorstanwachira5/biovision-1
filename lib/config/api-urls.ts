/**
 * Centralized API URL Configuration
 * All API URLs must come from environment variables
 * NO HARDCODED URLs ALLOWED
 */

export const API_URLS = {
  BACKEND: process.env.NEXT_PUBLIC_API_URL || '',
  USER_SERVICE: process.env.NEXT_PUBLIC_USER_SERVICE_URL || '',
  MEDIA_SERVICE: process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || '',
  AUDIT_SERVICE: process.env.NEXT_PUBLIC_AUDIT_SERVICE_URL || '',
  NOTIFICATION_SERVICE: process.env.NEXT_PUBLIC_NOTIFICATION_SERVICE_URL || '',
  SUPPORT_SERVICE: process.env.NEXT_PUBLIC_SUPPORT_SERVICE_URL || '',
  ELASTICSEARCH: process.env.NEXT_PUBLIC_ELASTICSEARCH_URL || '',
} as const;

// Validation - warn if URLs not configured
if (typeof window === 'undefined') {
  // Server-side validation only
  Object.entries(API_URLS).forEach(([key, value]) => {
    if (!value) {
      console.warn(`⚠️  [CONFIG] ${key} URL not configured`);
    }
  });
}

// Helper to get backend URL with fallback
export function getBackendURL(): string {
  const url = API_URLS.BACKEND;
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is not set');
  }
  return url;
}

export default API_URLS;
