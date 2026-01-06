import { auditHelpers } from '@/lib/audit/logger';
import API_URLS from '@/lib/config/api-urls';
import { rateLimiters } from '@/lib/security/rate-limit';
import logger from '@/lib/utils/logger';
import { safeValidateInput, settingsSchema } from '@/lib/validation/schemas';
import { NextRequest, NextResponse } from 'next/server';

// Backend API URL
const BACKEND_URL = API_URLS.BACKEND;

// Helper to get auth token from request
function getAuthToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  return null;
}

// Helper to make backend request
async function backendRequest(
  endpoint: string,
  method: string,
  token: string | null,
  body?: any
) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options: RequestInit = {
    method,
    headers,
  };

  if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BACKEND_URL}${endpoint}`, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Backend error: ${response.status} ${errorText}`);
  }

  return response.json();
}

export async function GET(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResult = await rateLimiters.api(request);
    if (rateLimitResult) return rateLimitResult;

    const token = getAuthToken(request);

    if (!token) {
      logger.warn('Unauthorized settings access attempt');
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Fetch preferences and blocked users from backend
    const [preferences, blockedUsers] = await Promise.all([
      backendRequest('/users/me/preferences', 'GET', token),
      backendRequest('/users/me/blocked', 'GET', token)
    ]);

    logger.debug('Settings fetched successfully');
    return NextResponse.json({
      success: true,
      data: {
        ...(preferences.data || preferences),
        blockedUsers: blockedUsers.data || blockedUsers
      }
    });
  } catch (error) {
    logger.error('Settings GET error', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResult = await rateLimiters.api(request);
    if (rateLimitResult) return rateLimitResult;

    const token = getAuthToken(request);

    if (!token) {
      logger.warn('Unauthorized settings update attempt');
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Validate input
    const validation = safeValidateInput(settingsSchema, body);
    if (!validation.success) {
      logger.warn('Invalid settings data', { error: validation.error });
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    // Update settings in backend
    const { blockedUsers, ...preferences } = validation.data as any;
    const data = await backendRequest('/users/me/preferences', 'PATCH', token, preferences);

    // Audit log
    await auditHelpers.logDataOperation('update', 'settings', undefined, undefined, undefined, request as any);

    logger.info('Settings updated successfully');
    return NextResponse.json({
      success: true,
      data: data.data || data,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    logger.error('Settings PATCH error', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to update settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = getAuthToken(request);

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Create settings in backend (fallback to preferences)
    const data = await backendRequest('/users/me/preferences', 'PATCH', token, body);

    return NextResponse.json({
      success: true,
      data: data.data || data,
      message: 'Settings created successfully'
    });
  } catch (error) {
    console.error('[SETTINGS] POST error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to create settings' },
      { status: 500 }
    );
  }
}
