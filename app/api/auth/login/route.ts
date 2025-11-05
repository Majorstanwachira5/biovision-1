import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/api-config';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const result = await authService.login(email, password);
    
    if (result.success) {
      // The authService.login already returns complete user data with role permissions
      console.log('[LOGIN-API] Login successful, user data:', {
        email: result.user?.email,
        roleId: result.user?.role_id,
        hasRole: !!result.user?.role,
        hasRolePermissions: !!result.user?.role?.role_permissions,
        permissionCount: result.user?.role?.role_permissions?.length || 0
      });
      
      // Set secure HTTP-only cookie with the token
      const response = NextResponse.json({
        success: true,
        user: result.user, // This should already include role data with permissions
        token: result.tokens?.access_token,
        message: 'Login successful'
      });
      
      // Set cookie for server-side auth (optional)
      response.cookies.set('auth-token', result.tokens?.access_token || '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60, // 24 hours
        path: '/'
      });
      
      return response;
    } else {
      return NextResponse.json(
        { success: false, error: result.error || 'Login failed' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('[API] Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}