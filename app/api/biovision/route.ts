// BioVision API Proxy Route Handler
// Handles all requests to the BioVision API service at http://139.59.165.92:5017
// Provides CORS handling, authentication, and request forwarding

import { NextRequest, NextResponse } from 'next/server';

const BIOVISION_API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_BIOVISION_API_URL || 'http://139.59.165.92:5017',
  apiKey: process.env.NEXT_PUBLIC_BIOVISION_API_KEY || 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==',
  timeout: 30000,
};

// Helper function to get forwarded headers
function getForwardedHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'BioVision-Frontend-Proxy/1.0',
  };

  // Add API key
  if (BIOVISION_API_CONFIG.apiKey) {
    headers['X-API-Key'] = BIOVISION_API_CONFIG.apiKey;
    headers['api-key'] = BIOVISION_API_CONFIG.apiKey;
    headers['Authorization'] = `Bearer ${BIOVISION_API_CONFIG.apiKey}`;
  }

  // Forward authorization header if present
  const authHeader = request.headers.get('authorization');
  if (authHeader && !headers['Authorization']) {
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
  const operation = url.searchParams.get('operation');
  const entity = url.searchParams.get('entity');
  const id = url.searchParams.get('id');
  
  // Remove proxy-specific parameters
  const cleanParams = new URLSearchParams(url.searchParams);
  cleanParams.delete('operation');
  cleanParams.delete('entity');
  
  let endpoint = '';
  
  // Handle different operation types
  if (operation && entity) {
    switch (operation) {
      case 'list':
        endpoint = `/api/${entity}`;
        break;
      case 'get':
        endpoint = id ? `/api/${entity}/${id}` : `/api/${entity}`;
        break;
      case 'create':
        endpoint = `/api/${entity}`;
        break;
      case 'update':
        endpoint = id ? `/api/${entity}/${id}` : `/api/${entity}`;
        break;
      case 'delete':
        endpoint = id ? `/api/${entity}/${id}` : `/api/${entity}`;
        break;
      case 'health':
        endpoint = '/api/health';
        break;
      case 'version':
        endpoint = '/api/version';
        break;
      case 'statistics':
        endpoint = id ? `/api/statistics/${id}` : '/api/statistics/dashboard';
        break;
      default:
        endpoint = `/api/${entity}`;
    }
  } else {
    // Fallback: use the pathname directly
    const pathname = url.pathname.replace('/api/biovision', '');
    endpoint = pathname.startsWith('/') ? pathname : `/${pathname}`;
    if (!endpoint.startsWith('/api/')) {
      endpoint = `/api${endpoint}`;
    }
  }
  
  const targetUrl = `${BIOVISION_API_CONFIG.baseUrl}${endpoint}`;
  
  // Add query parameters back
  if (cleanParams.toString()) {
    return `${targetUrl}?${cleanParams.toString()}`;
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
  const timeoutId = setTimeout(() => controller.abort(), BIOVISION_API_CONFIG.timeout);

  try {
    console.log(`[BioVision Proxy] ${method} ${targetUrl}`);
    
    const response = await fetch(targetUrl, {
      method,
      headers,
      body: method !== 'GET' && method !== 'HEAD' ? body : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    
    console.log(`[BioVision Proxy] Response: ${response.status} ${response.statusText}`);
    
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error(`[BioVision Proxy] Error:`, error);
    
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
            error: `Unable to connect to BioVision API at ${targetUrl}`,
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
    console.error('[BioVision Proxy] GET error:', error);
    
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
    console.error('[BioVision Proxy] POST error:', error);
    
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
    console.error('[BioVision Proxy] PUT error:', error);
    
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
    console.error('[BioVision Proxy] DELETE error:', error);
    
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
    console.error('[BioVision Proxy] PATCH error:', error);
    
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