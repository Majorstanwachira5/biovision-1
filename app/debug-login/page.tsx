'use client';

import { API_CONFIG } from '@/lib/api-config';
import { useEffect, useState } from 'react';

export default function DebugLoginPage() {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [testResults, setTestResults] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Gather debug information
    const info = {
      // Environment
      nodeEnv: process.env.NODE_ENV,
      apiUrl: process.env.NEXT_PUBLIC_API_URL,
      configuredApiUrl: API_CONFIG.API_SERVICE.BASE_URL,

      // Browser info
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'SSR',
      currentUrl: typeof window !== 'undefined' ? window.location.href : 'SSR',

      // Storage
      hasLocalStorage: typeof window !== 'undefined' && !!window.localStorage,
      storedToken: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
      storedUser: typeof window !== 'undefined' ? localStorage.getItem('user_info') : null,
    };

    setDebugInfo(info);
  }, []);

  const testApiConnection = async () => {
    setIsLoading(true);
    const results: any = {};

    // Test 1: Health check
    try {
      const healthUrl = `${API_CONFIG.API_SERVICE.BASE_URL}/`;
      console.log('Testing health check:', healthUrl);

      const healthResponse = await fetch(healthUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
      });

      results.healthCheck = {
        success: healthResponse.ok,
        status: healthResponse.status,
        statusText: healthResponse.statusText,
        url: healthUrl,
      };

      if (healthResponse.ok) {
        try {
          const data = await healthResponse.json();
          results.healthCheck.data = data;
        } catch (e) {
          results.healthCheck.data = await healthResponse.text();
        }
      }
    } catch (error: any) {
      results.healthCheck = {
        success: false,
        error: error.message,
        type: error.name,
      };
    }

    // Test 2: Login endpoint
    try {
      const loginUrl = `${API_CONFIG.API_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH_LOGIN}`;
      console.log('Testing login endpoint:', loginUrl);

      const loginResponse = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: process.env.NEXT_PUBLIC_TEST_USER_EMAIL || 'test@example.com',
          password: process.env.NEXT_PUBLIC_TEST_USER_PASSWORD || 'testpassword',
        }),
        mode: 'cors',
        credentials: 'omit',
      });

      results.loginTest = {
        success: loginResponse.ok,
        status: loginResponse.status,
        statusText: loginResponse.statusText,
        url: loginUrl,
      };

      if (loginResponse.ok) {
        const data = await loginResponse.json();
        results.loginTest.hasToken = !!data.tokens?.access_token;
        results.loginTest.hasUser = !!data.user;
      } else {
        try {
          const errorData = await loginResponse.json();
          results.loginTest.errorData = errorData;
        } catch (e) {
          results.loginTest.errorText = await loginResponse.text();
        }
      }
    } catch (error: any) {
      results.loginTest = {
        success: false,
        error: error.message,
        type: error.name,
        stack: error.stack,
      };
    }

    // Test 3: CORS preflight
    try {
      const corsUrl = `${API_CONFIG.API_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH_LOGIN}`;
      const corsResponse = await fetch(corsUrl, {
        method: 'OPTIONS',
        mode: 'cors',
      });

      results.corsTest = {
        success: corsResponse.ok,
        status: corsResponse.status,
        headers: {
          'access-control-allow-origin': corsResponse.headers.get('access-control-allow-origin'),
          'access-control-allow-methods': corsResponse.headers.get('access-control-allow-methods'),
          'access-control-allow-headers': corsResponse.headers.get('access-control-allow-headers'),
        },
      };
    } catch (error: any) {
      results.corsTest = {
        success: false,
        error: error.message,
      };
    }

    setTestResults(results);
    setIsLoading(false);
  };

  const clearStorage = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      alert('Local storage cleared! Refresh the page.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Login Debug Page</h1>

        {/* Debug Info */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Environment Information</h2>
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>

        {/* Test Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">API Tests</h2>
          <div className="flex gap-4">
            <button
              onClick={testApiConnection}
              disabled={isLoading}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Testing...' : 'Run API Tests'}
            </button>
            <button
              onClick={clearStorage}
              className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
            >
              Clear Storage
            </button>
          </div>
        </div>

        {/* Test Results */}
        {Object.keys(testResults).length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Test Results</h2>

            {/* Health Check */}
            <div className="mb-4">
              <h3 className="font-semibold mb-2">
                1. Health Check: {' '}
                <span className={testResults.healthCheck?.success ? 'text-green-600' : 'text-red-600'}>
                  {testResults.healthCheck?.success ? '✓ PASS' : '✗ FAIL'}
                </span>
              </h3>
              <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
                {JSON.stringify(testResults.healthCheck, null, 2)}
              </pre>
            </div>

            {/* Login Test */}
            <div className="mb-4">
              <h3 className="font-semibold mb-2">
                2. Login Test: {' '}
                <span className={testResults.loginTest?.success ? 'text-green-600' : 'text-red-600'}>
                  {testResults.loginTest?.success ? '✓ PASS' : '✗ FAIL'}
                </span>
              </h3>
              <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
                {JSON.stringify(testResults.loginTest, null, 2)}
              </pre>
            </div>

            {/* CORS Test */}
            <div className="mb-4">
              <h3 className="font-semibold mb-2">
                3. CORS Test: {' '}
                <span className={testResults.corsTest?.success ? 'text-green-600' : 'text-red-600'}>
                  {testResults.corsTest?.success ? '✓ PASS' : '✗ FAIL'}
                </span>
              </h3>
              <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
                {JSON.stringify(testResults.corsTest, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Common Issues */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Common Production Issues</h2>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li><strong>CORS Error:</strong> Backend API not configured to allow requests from your production domain</li>
            <li><strong>Network Error:</strong> Backend API is not accessible from production (firewall, wrong URL)</li>
            <li><strong>Environment Variables:</strong> NEXT_PUBLIC_API_URL not set in production environment</li>
            <li><strong>SSL/HTTPS:</strong> Mixed content error (HTTPS frontend calling HTTP backend)</li>
            <li><strong>Timeout:</strong> Backend API is too slow or not responding</li>
          </ul>
        </div>

        {/* Solutions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Solutions</h2>
          <ol className="list-decimal list-inside space-y-3 text-sm">
            <li>
              <strong>Check Environment Variables:</strong>
              <pre className="bg-white p-2 rounded mt-1 text-xs">
                NEXT_PUBLIC_API_URL=http://139.59.165.92:5000
              </pre>
            </li>
            <li>
              <strong>Backend CORS Configuration:</strong> Ensure backend allows your production domain
              <pre className="bg-white p-2 rounded mt-1 text-xs">
{`Access-Control-Allow-Origin: https://your-domain.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, x-api-key`}
              </pre>
            </li>
            <li>
              <strong>Check Docker Environment:</strong> Verify .env file is loaded in docker-compose
            </li>
            <li>
              <strong>Network Access:</strong> Ensure production server can reach backend API (test with curl)
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
