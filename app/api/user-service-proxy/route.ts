import { NextRequest, NextResponse } from 'next/server';

// WasaaChat User Service Configuration
const USER_SERVICE_BASE_URL = 'http://139.59.165.92:3010';
const USER_SERVICE_API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

// Helper function to make requests to WasaaChat User Service
async function userServiceRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  authToken?: string
): Promise<{ data: T | null; status: number; statusText: string }> {
  try {
    const url = `${USER_SERVICE_BASE_URL}${endpoint}`;
    console.log(`[USER-SERVICE-PROXY] ${options.method || 'GET'} ${url}`);

    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    headers.set('Accept', 'application/json');
    headers.set('x-api-key', USER_SERVICE_API_KEY);

    // Add authorization token if provided
    if (authToken) {
      headers.set('Authorization', `Bearer ${authToken}`);
    }

    const response = await fetch(url, {
      ...options,
      headers,
      signal: AbortSignal.timeout(15000),
    });

    let data = null;
    try {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }
    } catch (e) {
      console.error('Failed to parse response:', e);
    }

    console.log(`[USER-SERVICE-PROXY] Response: ${response.status} ${response.statusText}`);
    
    return {
      data,
      status: response.status,
      statusText: response.statusText
    };
  } catch (error) {
    console.error('[USER-SERVICE-PROXY] Request failed:', error);
    return {
      data: null,
      status: 500,
      statusText: 'Internal Server Error'
    };
  }
}

// POST handler
export async function POST(request: NextRequest) {
  return handleProxyRequest(request, 'POST');
}

// PUT handler
export async function PUT(request: NextRequest) {
  return handleProxyRequest(request, 'PUT');
}

// PATCH handler
export async function PATCH(request: NextRequest) {
  return handleProxyRequest(request, 'PATCH');
}

// DELETE handler
export async function DELETE(request: NextRequest) {
  return handleProxyRequest(request, 'DELETE');
}

// OPTIONS handler for CORS preflight
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
      'Access-Control-Max-Age': '86400',
    },
  });
}

// Generic proxy handler for all requests
async function handleProxyRequest(request: NextRequest, method: string) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname.replace('/api/user-service-proxy', '');
    const queryString = url.search;
    const endpoint = `/api/userservice/v1${pathname}${queryString}`;
    
    // Extract auth token from request headers
    const authToken = request.headers.get('authorization')?.replace('Bearer ', '');
    
    // Get request body for non-GET requests
    let body;
    if (method !== 'GET' && method !== 'HEAD') {
      try {
        body = await request.text();
      } catch (e) {
        body = undefined;
      }
    }
    
    const response = await userServiceRequest(
      endpoint,
      {
        method,
        body,
      },
      authToken
    );
    
    return NextResponse.json(response.data, {
      status: response.status,
      statusText: response.statusText,
    });
    
  } catch (error) {
    console.error('[USER-SERVICE-PROXY] Handler error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET handler
export async function GET(request: NextRequest) {
  return handleProxyRequest(request, 'GET');
}
