import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/lib/api-config';

// Server-side authentication function to get admin token
async function getAdminToken(): Promise<string | null> {
  try {
    console.log('[ADMIN/USERS] Getting server-side admin token...');
    const response = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
      },
      body: JSON.stringify({
        login_type: 'email',
        email: 'bekamdo@gmail.com',
        password: 'password'
      })
    });

    if (!response.ok) {
      throw new Error(`Login failed: ${response.status}`);
    }

    const data = await response.json();
    return data.tokens?.access_token || null;
  } catch (error) {
    console.error('[ADMIN/USERS] Failed to get admin token:', error);
    return null;
  }
}

// GET /api/admin/users - Get users with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || undefined;
    const role = searchParams.get('role') || undefined;
    const status = searchParams.get('status') || undefined;
    
    // Get admin token server-side
    const adminToken = await getAdminToken();
    if (!adminToken) {
      return NextResponse.json({
        success: false,
        error: 'Failed to authenticate with User Service'
      }, { status: 500 });
    }

    console.log('[ADMIN/USERS] Fetching users from User Service...');
    
    // Make direct request to User Service with admin authentication
    const response = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`User Service request failed: ${response.status} ${response.statusText}`);
    }
    
    const result = await response.json();
    
    // The User Service returns {users: [...], stats: {...}, meta: {...}}
    const users = result.users || [];
    
    console.log('[ADMIN/USERS] Retrieved users count:', users.length);

    return NextResponse.json({
      success: true,
      data: {
        users: users,
        total: users.length,
        page: page,
        limit: limit
      }
    });

  } catch (error: any) {
    console.error('[ADMIN/USERS] Users API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch users'
    }, { status: 500 });
  }
}

// POST /api/admin/users - Create new user
export async function POST(request: NextRequest) {
  try {
    const userData = await request.json();
    
    // Get admin token server-side
    const adminToken = await getAdminToken();
    if (!adminToken) {
      return NextResponse.json({
        success: false,
        error: 'Failed to authenticate with User Service'
      }, { status: 500 });
    }

    console.log('[ADMIN/USERS] Creating new user via User Service...');
    
    // Make direct request to User Service to create user
    const response = await fetch(`${API_CONFIG.USER_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': API_CONFIG.USER_SERVICE.API_KEY,
        'Authorization': `Bearer ${adminToken}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`User Service request failed: ${response.status} ${response.statusText} - ${errorData?.message || ''}`);
    }
    
    const result = await response.json();

    return NextResponse.json({
      success: true,
      data: result.data || result
    });

  } catch (error: any) {
    console.error('[ADMIN/USERS] Create user API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to create user'
    }, { status: 500 });
  }
}
