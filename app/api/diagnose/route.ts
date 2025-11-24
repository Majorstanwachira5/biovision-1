import { NextRequest, NextResponse } from 'next/server';

// WasaaChat User Service Configuration
const USER_SERVICE_BASE_URL: string = process.env.USER_SERVICE_BASE_URL || '';
const USER_SERVICE_API_KEY: string = process.env.USER_SERVICE_API_KEY || '';

const getServiceUrls = (): string[] => {
  const urls: string[] = [];

  // If we're in production and using the external IP, try localhost first
  if (process.env.NODE_ENV === 'production' && USER_SERVICE_BASE_URL.includes('139.59.165.92')) {
    urls.push('http://localhost:3010');
  }

  // Always include the configured URL if it's not an empty string
  if (USER_SERVICE_BASE_URL) {
    urls.push(USER_SERVICE_BASE_URL);
  }

  // Remove duplicates and filter out any empty strings
  return [...new Set(urls)].filter(url => url !== '');
};
async function testConnection(baseUrl: string): Promise<any> {
  try {
    const healthUrl = `${baseUrl}/api/userservice/v1/health/check`;
    console.log(`Testing connection to: ${healthUrl}`);
    
    const response = await fetch(healthUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': USER_SERVICE_API_KEY,
        'API-Key': USER_SERVICE_API_KEY,
        'Authorization': `Bearer ${USER_SERVICE_API_KEY}`,
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    const responseText = await response.text();
    
    return {
      url: healthUrl,
      status: response.status,
      statusText: response.statusText,
      success: response.ok,
      response: responseText,
      headers: Object.fromEntries(response.headers.entries()),
    };
  } catch (error) {
    return {
      url: `${baseUrl}/api/userservice/v1/health/check`,
      success: false,
      error: error instanceof Error ? error.message : String(error),
      errorType: error instanceof Error ? error.constructor.name : 'Unknown',
    };
  }
}

export async function GET(request: NextRequest) {
  try {
    const urlsToTry = getServiceUrls();
    const diagnosticResults = [];

    console.log('Starting diagnostic tests...');
    console.log('URLs to test:', urlsToTry);
    console.log('Environment:', process.env.NODE_ENV);
    console.log('Base URL config:', USER_SERVICE_BASE_URL);

    // Test each URL
    for (const baseUrl of urlsToTry) {
      const result = await testConnection(baseUrl);
      diagnosticResults.push(result);
    }

    // Additional system info
    const systemInfo = {
      nodeEnv: process.env.NODE_ENV,
      userServiceUrl: process.env.USER_SERVICE_URL,
      baseUrlUsed: USER_SERVICE_BASE_URL,
      urlsGenerated: urlsToTry,
      apiKeyPresent: !!USER_SERVICE_API_KEY,
      apiKeyLength: USER_SERVICE_API_KEY?.length,
      timestamp: new Date().toISOString(),
      platform: process.platform,
      nodeVersion: process.version,
    };

    return NextResponse.json({
      success: diagnosticResults.some(r => r.success),
      systemInfo,
      testResults: diagnosticResults,
      recommendations: diagnosticResults.every(r => !r.success) ? [
        'None of the user service URLs are reachable',
        'Check if the user service is running on the production server',
        'Verify the user service is running on port 3010',
        'Check firewall settings and network connectivity',
        'Consider running: curl http://localhost:3010/api/userservice/v1/health/check on the server'
      ] : []
    }, { 
      status: diagnosticResults.some(r => r.success) ? 200 : 503 
    });

  } catch (error) {
    console.error('Diagnostic error:', error);
    return NextResponse.json({
      error: 'Diagnostic test failed',
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

// POST handler for specific connectivity tests
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { testUrl, operation } = body;

    if (!testUrl) {
      return NextResponse.json({ error: 'testUrl is required' }, { status: 400 });
    }

    console.log(`Testing specific URL: ${testUrl} with operation: ${operation || 'health'}`);

    const endpoint = operation === 'signin' 
      ? '/api/userservice/v1/auth/signin'
      : '/api/userservice/v1/health/check';
    
    const testData = operation === 'signin' 
      ? { email: 'test@example.com', password: 'test123', login_type: 'email' }
      : undefined;

    const result = await fetch(`${testUrl}${endpoint}`, {
      method: operation === 'signin' ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': USER_SERVICE_API_KEY,
        'API-Key': USER_SERVICE_API_KEY,
        'Authorization': `Bearer ${USER_SERVICE_API_KEY}`,
      },
      body: testData ? JSON.stringify(testData) : undefined,
      signal: AbortSignal.timeout(10000),
    });

    const responseText = await result.text();

    return NextResponse.json({
      success: result.ok,
      status: result.status,
      statusText: result.statusText,
      response: responseText,
      headers: Object.fromEntries(result.headers.entries()),
      testUrl,
      endpoint,
      operation: operation || 'health'
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Test failed',
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}