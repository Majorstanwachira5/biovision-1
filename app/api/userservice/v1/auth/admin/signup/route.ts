import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/lib/api-config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields for admin signup
    const requiredFields = ['first_name', 'last_name', 'email', 'role_id', 'phone_number', 'country_code', 'password'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Missing required fields: ${missingFields.join(', ')}`,
          status: 400
        }
      }, { status: 400 });
    }

    // Forward request to User Service admin signup endpoint
    const response = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}/auth/admin/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'USER_CREATION_FAILED',
          message: data.message || `Failed to create admin user: ${response.status}`,
          status: response.status
        },
        timestamp: new Date().toISOString()
      }, { status: response.status });
    }

    return NextResponse.json({
      success: true,
      data: data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[API] Admin signup error:', error);
    return NextResponse.json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error during admin user creation',
        status: 500
      },
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}