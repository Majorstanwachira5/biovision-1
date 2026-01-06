/**
 * Input Validation Schemas using Zod
 * Prevents injection attacks and ensures data integrity
 */

import { z } from 'zod';

// Common validation patterns
const emailSchema = z.string().email('Invalid email address').max(255);

// Settings schemas
export const settingsSchema = z.object({
  email: emailSchema.optional(),
  optOutRecommendations: z.boolean().optional(),
  disableFollowing: z.boolean().optional(),
  whoCanMessageYou: z.enum(['anyone', 'people-you-follow', 'no-one']).optional(),
  whoCanTagYou: z.enum(['anyone', 'people-you-follow', 'no-one']).optional(),
  receiveEmailSummary: z.boolean().optional(),
  upcomingEvents: z.boolean().optional(),
  newsletterAnnouncements: z.boolean().optional(),
  emailOnResourceInvite: z.boolean().optional(),
  emailOnNewsItems: z.boolean().optional(),
  emailOnDirectMessage: z.boolean().optional(),
  emailOnMention: z.boolean().optional(),
  browserNotifications: z.boolean().optional(),
  blockedUsers: z.array(z.any()).optional(),
});

/**
 * Validate and sanitize input data
 */
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((err: any) => `${err.path.join('.')}: ${err.message}`);
      throw new Error(`Validation failed: ${messages.join(', ')}`);
    }
    throw error;
  }
}

/**
 * Safe validation that returns result with success flag
 */
export function safeValidateInput<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  error?: string;
} {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((err: any) => `${err.path.join('.')}: ${err.message}`);
      return { success: false, error: messages.join(', ') };
    }
    return { success: false, error: 'Validation failed' };
  }
}
