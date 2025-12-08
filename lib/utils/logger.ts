/**
 * Secure Logging Utility
 * Prevents sensitive data from being logged in production
 */

const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';

// Sensitive keywords to redact
const SENSITIVE_KEYS = [
  'token',
  'password',
  'secret',
  'key',
  'authorization',
  'auth',
  'credential',
  'apikey',
  'api_key',
  'access_token',
  'refresh_token',
];

function sanitizeData(data: any): any {
  if (!data) return data;

  if (typeof data === 'string') {
    // Check if string contains sensitive data
    const lowerData = data.toLowerCase();
    if (SENSITIVE_KEYS.some(key => lowerData.includes(key))) {
      return '[REDACTED]';
    }
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }

  if (typeof data === 'object') {
    const sanitized: any = {};
    Object.keys(data).forEach(key => {
      const lowerKey = key.toLowerCase();
      if (SENSITIVE_KEYS.some(sensitive => lowerKey.includes(sensitive))) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = sanitizeData(data[key]);
      }
    });
    return sanitized;
  }

  return data;
}

export const logger = {
  /**
   * Info level logging - only in development
   */
  info(message: string, data?: any) {
    if (isDevelopment) {
      console.log(`[INFO] ${message}`, data ? sanitizeData(data) : '');
    }
  },

  /**
   * Error level logging - always log but sanitize in production
   */
  error(message: string, error?: any) {
    if (isDevelopment) {
      console.error(`[ERROR] ${message}`, error);
    } else {
      // In production, log sanitized error
      console.error(`[ERROR] ${message}`);
      // TODO: Send to error tracking service (Sentry, etc.)
    }
  },

  /**
   * Warning level logging - only in development
   */
  warn(message: string, data?: any) {
    if (isDevelopment) {
      console.warn(`[WARN] ${message}`, data ? sanitizeData(data) : '');
    }
  },

  /**
   * Debug level logging - only in development, always sanitized
   */
  debug(message: string, data?: any) {
    if (isDevelopment) {
      const sanitized = sanitizeData(data);
      console.log(`[DEBUG] ${message}`, sanitized);
    }
  },

  /**
   * Security event logging - always log, send to SIEM
   */
  security(event: string, details?: any) {
    const sanitized = sanitizeData(details);
    console.warn(`[SECURITY] ${event}`, sanitized);
    // TODO: Send to security monitoring service
  },
};

export default logger;
