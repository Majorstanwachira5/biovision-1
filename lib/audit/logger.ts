/**
 * Audit Logging System
 * Tracks all security-relevant actions for compliance and forensics
 */

import API_URLS from '@/lib/config/api-urls';
import logger from '@/lib/utils/logger';

interface AuditLog {
  userId?: string;
  sessionId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'auth' | 'data' | 'admin' | 'security' | 'system';
}

/**
 * Log an audit event
 */
export async function logAudit(log: Omit<AuditLog, 'timestamp'>) {
  const auditLog: AuditLog = {
    ...log,
    timestamp: new Date().toISOString(),
  };

  // Log locally for development
  if (process.env.NODE_ENV === 'development') {
    logger.info('Audit Log', auditLog);
  }

  // Send to audit service in production
  if (API_URLS.AUDIT_SERVICE) {
    try {
      await fetch(`${API_URLS.AUDIT_SERVICE}/audit-logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.AUDIT_SERVICE_API_KEY}`,
        },
        body: JSON.stringify(auditLog),
      });
    } catch (error) {
      logger.error('Failed to send audit log to service', error);
    }
  }
}

/**
 * Helper functions for common audit scenarios
 */
export const auditHelpers = {
  /**
   * Log data operations
   */
  async logDataOperation(
    action: string,
    resource: string,
    resourceId?: string,
    userId?: string,
    details?: Record<string, any>,
    request?: Request
  ) {
    await logAudit({
      userId,
      action,
      resource,
      resourceId,
      details,
      ipAddress: getIPFromRequest(request),
      userAgent: request?.headers.get('user-agent') || undefined,
      severity: action === 'delete' ? 'high' : 'medium',
      category: 'data',
    });
  },
};

/**
 * Extract IP address from request
 */
function getIPFromRequest(request?: Request): string | undefined {
  if (!request) return undefined;

  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');

  if (cfConnectingIP) return cfConnectingIP;
  if (realIP) return realIP;
  if (forwarded) return forwarded.split(',')[0].trim();

  return undefined;
}
