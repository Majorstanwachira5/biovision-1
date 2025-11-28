/**
 * Notification Service
 * Handles all notification API calls
 */

import type { SendEmailRequest } from '@/types/api';
import { apiRequest } from './api-client';

export const notificationService = {
  /**
   * POST /notifications/send-email
   * Send an email notification (Admin only)
   */
  async sendEmail(data: SendEmailRequest): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      '/notifications/send-email',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },
};
