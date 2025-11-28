// Unified API Proxy Route Handler
// Handles all requests to the unified API service
// Provides CORS handling, authentication, and request forwarding

import { NextRequest, NextResponse } from 'next/server';

const UNIFIED_API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://139.59.165.92:5000/api',
  apiKey: process.env.NEXT_PUBLIC_API_KEY || 'your_api_key_here',
  timeout: 30000,
};

// Helper function to get forwarded headers
function getForwardedHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'CRM-Frontend-Proxy/1.0',
  };

  // Add API key
  if (UNIFIED_API_CONFIG.apiKey) {
    headers['X-API-Key'] = UNIFIED_API_CONFIG.apiKey;
    headers['api-key'] = UNIFIED_API_CONFIG.apiKey;
    // Note: Authorization header is typically handled by the client
    // If the unified API also requires an API key in the Authorization header, uncomment/adjust below
    // headers['Authorization'] = `Bearer ${UNIFIED_API_CONFIG.apiKey}`;
  }

  // Forward authorization header if present
  const authHeader = request.headers.get('authorization');
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }

  // Forward other relevant headers
  const relevantHeaders = [
    'x-forwarded-for',
    'x-real-ip',
    'x-user-id',
    'x-session-id',
  ];

  relevantHeaders.forEach(headerName => {
    const value = request.headers.get(headerName);
    if (value) {
      headers[headerName] = value;
    }
  });

  return headers;
}

// Helper function to build target URL
function buildTargetUrl(request: NextRequest): string {
  const url = new URL(request.url);
  
  // The path after /api/biovision should directly map to the unified API endpoint
  let apiPath = url.pathname.replace('/api/biovision', '');

  // Ensure apiPath starts with a slash
  if (!apiPath.startsWith('/')) {
    apiPath = '/' + apiPath;
  }
  
  const targetUrl = `${UNIFIED_API_CONFIG.baseUrl}${apiPath}`;
  
  // Add query parameters back
  if (url.searchParams.toString()) {
    return `${targetUrl}?${url.searchParams.toString()}`;
  }
  
  return targetUrl;
}

// Helper function to make the proxied request
async function makeProxyRequest(
  targetUrl: string,
  method: string,
  headers: Record<string, string>,
  body?: string
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UNIFIED_API_CONFIG.timeout);

  try {
    console.log(`[Unified API Proxy] ${method} ${targetUrl}`);
    
    const fetchOptions: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };

    if (method !== 'GET' && method !== 'HEAD' && body) {
      fetchOptions.body = body;
    }

    const response = await fetch(targetUrl, fetchOptions);

    clearTimeout(timeoutId);
    
    console.log(`[Unified API Proxy] Response: ${response.status} ${response.statusText}`);
    
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error(`[Unified API Proxy] Error:`, error);
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'Request timeout',
            timestamp: new Date().toISOString(),
          }),
          { 
            status: 408,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      }
      
      if (error.message.includes('Failed to fetch')) {
        return new Response(
          JSON.stringify({
            success: false,
            error: `Network error: Unable to connect to Unified API at ${targetUrl}`,
            timestamp: new Date().toISOString(),
          }),
          { 
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      }
    }
    
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Helper function to create CORS response headers
function getCorsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, api-key, X-User-ID, X-Session-ID',
    'Access-Control-Max-Age': '86400',
  };
}

// Handle OPTIONS requests for CORS preflight
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: getCorsHeaders(),
  });
}

// Handle GET requests
export async function GET(request: NextRequest) {
  try {
    const targetUrl = buildTargetUrl(request);
    const headers = getForwardedHeaders(request);
    
    const response = await makeProxyRequest(targetUrl, 'GET', headers);
    
    // Get response body
    const responseBody = await response.text();
    
    // Create response with CORS headers
    return new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...getCorsHeaders(),
        'Content-Type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    console.error('[Unified API Proxy] GET error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      },
      { 
        status: 500,
        headers: getCorsHeaders(),
      }
    );
  }
}

// Handle POST requests
export async function POST(request: NextRequest) {
  try {
    const targetUrl = buildTargetUrl(request);
    const headers = getForwardedHeaders(request);
    
    // Get request body
    const body = await request.text();
    
    const response = await makeProxyRequest(targetUrl, 'POST', headers, body);
    
    // Get response body
    const responseBody = await response.text();
    
    // Create response with CORS headers
    return new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...getCorsHeaders(),
        'Content-Type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    console.error('[Unified API Proxy] POST error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      },
      { 
        status: 500,
        headers: getCorsHeaders(),
      }
    );
  }
}

// Handle PUT requests
export async function PUT(request: NextRequest) {
  try {
    const targetUrl = buildTargetUrl(request);
    const headers = getForwardedHeaders(request);
    
    // Get request body
    const body = await request.text();
    
    const response = await makeProxyRequest(targetUrl, 'PUT', headers, body);
    
    // Get response body
    const responseBody = await response.text();
    
    // Create response with CORS headers
    return new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...getCorsHeaders(),
        'Content-Type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    console.error('[Unified API Proxy] PUT error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      },
      { 
        status: 500,
        headers: getCorsHeaders(),
      }
    );
  }
}

// Handle DELETE requests
export async function DELETE(request: NextRequest) {
  try {
    const targetUrl = buildTargetUrl(request);
    const headers = getForwardedHeaders(request);
    
    const response = await makeProxyRequest(targetUrl, 'DELETE', headers);
    
    // Get response body
    const responseBody = await response.text();
    
    // Create response with CORS headers
    return new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...getCorsHeaders(),
        'Content-Type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    console.error('[Unified API Proxy] DELETE error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      },
      { 
        status: 500,
        headers: getCorsHeaders(),
      }
    );
  }
}

// Handle PATCH requests
export async function PATCH(request: NextRequest) {
  try {
    const targetUrl = buildTargetUrl(request);
    const headers = getForwardedHeaders(request);
    
    // Get request body
    const body = await request.text();
    
    const response = await makeProxyRequest(targetUrl, 'PATCH', headers, body);
    
    // Get response body
    const responseBody = await response.text();
    
    // Create response with CORS headers
    return new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...getCorsHeaders(),
        'Content-Type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    console.error('[Unified API Proxy] PATCH error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        timestamp: new Date().toISOString(),
      },
      { 
        status: 500,
        headers: getCorsHeaders(),
      }
    );
  }
}