import { NextRequest, NextResponse } from 'next/server';

/**
 * Get Current User Profile Endpoint
 * Returns the current authenticated user's profile information
 */
export async function GET(request: NextRequest) {
  try {
    // Extract JWT token from Authorization header
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          error: 'Unauthorized',
          message: 'Missing or invalid authorization header'
        },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Basic token validation (in production, this would properly verify JWT)
    if (!token || token.length < 10) {
      return NextResponse.json(
        {
          error: 'Unauthorized',
          message: 'Invalid or expired token'
        },
        { status: 401 }
      );
    }

    // Mock user data (in production, this would decode JWT and query database)
    const userData = {
      id: 'user-123',
      email: 'farmer@biovision.com',
      firstName: 'Test',
      lastName: 'Farmer',
      role: 'FARMER',
      permissions: ['read:products', 'read:content', 'read:outlets'],
      lastLogin: new Date().toISOString(),
      isActive: true,
      profile: {
        avatar: null,
        bio: 'Organic farming enthusiast',
        location: 'Farm Location',
        joinedAt: '2024-01-01T00:00:00.000Z'
      }
    };

    return NextResponse.json({
      success: true,
      user: userData
    }, { status: 200 });

  } catch (error) {
    console.error('Error in /auth/me endpoint:', error);

    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to retrieve user profile'
      },
      { status: 500 }
    );
  }
}
