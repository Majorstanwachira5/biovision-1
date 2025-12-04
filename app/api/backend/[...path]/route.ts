import { NextRequest, NextResponse } from 'next/server';

// Backend URL - can be changed via environment variable without rebuild
const BACKEND_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://139.59.165.92:5000';

console.log('[PROXY] Initialized with backend URL:', BACKEND_URL);

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, 'GET');
}

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, 'POST');
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, 'PUT');
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, 'DELETE');
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path, 'PATCH');
}

export async function OPTIONS(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  // Handle CORS preflight
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key, Accept',
    },
  });
}

async function proxyRequest(
  request: NextRequest,
  pathParts: string[],
  method: string
) {
  const path = pathParts.join('/');
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${BACKEND_URL}/${path}${searchParams ? `?${searchParams}` : ''}`;

  console.log(`[PROXY] ${method} ${url}`);

  const headers: HeadersInit = {};

  // Forward important headers
  const contentType = request.headers.get('content-type');
  if (contentType) headers['Content-Type'] = contentType;

  const accept = request.headers.get('accept');
  if (accept) headers['Accept'] = accept;

  const authorization = request.headers.get('authorization');
  if (authorization) headers['Authorization'] = authorization;

  const apiKey = request.headers.get('x-api-key');
  if (apiKey) headers['x-api-key'] = apiKey;

  let body: string | undefined;
  if (method !== 'GET' && method !== 'HEAD') {
    try {
      body = await request.text();
      if (body) {
        console.log(`[PROXY] Request body:`, body.substring(0, 200));
      }
    } catch (e) {
      console.error('[PROXY] Failed to read body:', e);
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body,
    });

    console.log(`[PROXY] Response status: ${response.status}`);

    const responseData = await response.text();

    // Try to parse as JSON for logging
    try {
      const jsonData = JSON.parse(responseData);
      console.log(`[PROXY] Response data:`, JSON.stringify(jsonData).substring(0, 200));
    } catch (e) {
      // Not JSON, that's okay
    }

    return new NextResponse(responseData, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') || 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('[PROXY] Request failed:', error);
    return NextResponse.json(
      {
        error: 'Proxy request failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        url: url,
        method: method
      },
      { status: 500 }
    );
  }
}
