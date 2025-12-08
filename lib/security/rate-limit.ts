/**
 * Rate Limiting Implementation
 * Protects against brute force and DDoS attacks
 */

import logger from '@/lib/utils/logger';
import { NextRequest, NextResponse } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetTime: number;
  blocked: boolean;
}

interface RateLimitStore {
  [key: string]: RateLimitEntry;
}

// In-memory store (use Redis in production)
const store: RateLimitStore = {};

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach(key => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}, 5 * 60 * 1000);

export interface RateLimitOptions {
  windowMs: number;  // Time window in milliseconds
  max: number;       // Maximum requests per window
  blockDuration?: number; // How long to block after limit exceeded
}

export function rateLimit(options: RateLimitOptions) {
  const {
    windowMs,
    max,
    blockDuration = windowMs,
  } = options;

  return async (request: NextRequest): Promise<NextResponse | null> => {
    const ip = getClientIP(request);
    const key = `${ip}:${request.nextUrl.pathname}`;
    const now = Date.now();

    // Check if IP is currently blocked
    if (store[key]?.blocked && store[key].resetTime > now) {
      logger.security('Rate limit exceeded - blocked IP', { ip, path: request.nextUrl.pathname });

      return NextResponse.json(
        { error: 'Too many requests - temporarily blocked' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((store[key].resetTime - now) / 1000)),
            'X-RateLimit-Limit': String(max),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(store[key].resetTime),
          },
        }
      );
    }

    // Initialize or reset if window expired
    if (!store[key] || store[key].resetTime < now) {
      store[key] = {
        count: 0,
        resetTime: now + windowMs,
        blocked: false,
      };
    }

    // Increment counter
    store[key].count++;

    // Check if limit exceeded
    if (store[key].count > max) {
      // Block the IP
      store[key].blocked = true;
      store[key].resetTime = now + blockDuration;

      logger.security('Rate limit exceeded - IP blocked', {
        ip,
        path: request.nextUrl.pathname,
        count: store[key].count,
        limit: max
      });

      return NextResponse.json(
        { error: 'Too many requests' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil(blockDuration / 1000)),
            'X-RateLimit-Limit': String(max),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(store[key].resetTime),
          },
        }
      );
    }

    return null; // Allow request to continue
  };
}

/**
 * Get client IP address from request
 */
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');

  if (cfConnectingIP) return cfConnectingIP;
  if (realIP) return realIP;
  if (forwarded) return forwarded.split(',')[0].trim();

  return 'unknown';
}

/**
 * Predefined rate limiters for common use cases
 */
export const rateLimiters = {
  // Strict rate limiting for authentication endpoints
  auth: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    blockDuration: 60 * 60 * 1000, // Block for 1 hour after limit exceeded
  }),

  // General API rate limiting
  api: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
    blockDuration: 5 * 60 * 1000, // Block for 5 minutes
  }),

  // Strict rate limiting for sensitive operations
  sensitive: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 requests per hour
    blockDuration: 24 * 60 * 60 * 1000, // Block for 24 hours
  }),

  // File upload rate limiting
  upload: rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // 20 uploads per hour
    blockDuration: 2 * 60 * 60 * 1000, // Block for 2 hours
  }),
};
