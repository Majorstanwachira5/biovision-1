"use client";

import { authService } from '@/lib/api-config';
import { useState } from 'react';

export default function TestContentAPIPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testDirectAPI = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const token = authService.getToken();

      if (!token) {
        throw new Error('No token found. Please log in.');
      }

      console.log('=== DIRECT API TEST ===');
      console.log('Token (first 50 chars):', token.substring(0, 50) + '...');
      console.log('API URL:', 'http://139.59.165.92:5000/content');

      const payload = {
        title: "Test Article from Direct API",
        slug: "test-article-from-direct-api",
        type: "article",
        body: "This is a test article created directly via fetch to verify the API works.",
        excerpt: "Test excerpt",
        status: "draft"
      };

      console.log('Payload:', payload);

      const response = await fetch('http://139.59.165.92:5000/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      const responseText = await response.text();
      console.log('Response text:', responseText);

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw: responseText };
      }

      if (!response.ok) {
        setError(`HTTP ${response.status}: ${JSON.stringify(responseData, null, 2)}`);
      } else {
        setResult(responseData);
      }

    } catch (err: any) {
      console.error('Test error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const testViaApiConfig = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { biovisionApi } = await import('@/lib/api-config');

      const payload = {
        title: "Test Article via API Config",
        slug: "test-article-via-api-config",
        type: "article",
        body: "This is a test article created via biovisionApi.createContent().",
        excerpt: "Test excerpt",
        status: "draft"
      };

      console.log('=== API CONFIG TEST ===');
      console.log('Payload:', payload);

      const response = await biovisionApi.createContent(payload);

      console.log('Response:', response);
      setResult(response);

    } catch (err: any) {
      console.error('Test error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const testWithImages = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const token = authService.getToken();

      if (!token) {
        throw new Error('No token found. Please log in.');
      }

      const payload = {
        title: "Test Article with S3 Images",
        slug: "test-article-with-s3-images",
        type: "article",
        body: "This is a test article with S3 image URLs.",
        excerpt: "Test with images",
        status: "draft",
        featuredImage: "https://biovision-bucket.s3.amazonaws.com/test-image.jpg",
        images: [
          "https://biovision-bucket.s3.amazonaws.com/test-image-1.jpg",
          "https://biovision-bucket.s3.amazonaws.com/test-image-2.jpg"
        ]
      };

      console.log('=== TEST WITH IMAGES ===');
      console.log('Payload:', payload);

      const response = await fetch('http://139.59.165.92:5000/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', response.status);

      const responseText = await response.text();
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw: responseText };
      }

      if (!response.ok) {
        setError(`HTTP ${response.status}: ${JSON.stringify(responseData, null, 2)}`);
      } else {
        setResult(responseData);
      }

    } catch (err: any) {
      console.error('Test error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Content API Test Page</h1>

      <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 mb-6">
        <h2 className="font-semibold mb-2">⚠️ Purpose</h2>
        <p className="text-sm">
          This page tests the content creation API directly to diagnose the 401 error.
          It will show you exactly what's being sent and what response is received.
        </p>
      </div>

      <div className="space-y-4 mb-6">
        <button
          onClick={testDirectAPI}
          disabled={loading}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
        >
          {loading ? 'Testing...' : 'Test 1: Direct Fetch WITHOUT Images'}
        </button>

        <button
          onClick={testViaApiConfig}
          disabled={loading}
          className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
        >
          {loading ? 'Testing...' : 'Test 2: Via biovisionApi (No Images)'}
        </button>

        <button
          onClick={testWithImages}
          disabled={loading}
          className="w-full bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold"
        >
          {loading ? 'Testing...' : 'Test 3: WITH S3 Image URLs'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-red-900 mb-2">❌ Error</h3>
          <pre className="text-sm text-red-800 whitespace-pre-wrap overflow-auto">
            {error}
          </pre>
        </div>
      )}

      {result && (
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
          <h3 className="font-semibold text-green-900 mb-2">✅ Success</h3>
          <pre className="text-sm text-green-800 whitespace-pre-wrap overflow-auto max-h-96">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <div className="mt-8 bg-gray-50 border border-gray-300 rounded-lg p-4">
        <h3 className="font-semibold mb-2">📝 Instructions</h3>
        <ol className="list-decimal list-inside space-y-2 text-sm">
          <li>Open browser DevTools (F12)</li>
          <li>Go to Console tab</li>
          <li>Click "Test 1" to test direct API call (like Swagger does)</li>
          <li>Check console for detailed logs</li>
          <li>If Test 1 works but Test 2 fails, there's an issue in api-config.ts</li>
          <li>If both fail with 401, the token might be invalid or expired</li>
        </ol>
      </div>

      <div className="mt-4 bg-blue-50 border border-blue-300 rounded-lg p-4">
        <h3 className="font-semibold mb-2">🔍 Current Token Info</h3>
        <div className="text-sm space-y-1">
          <p><strong>Has Token:</strong> {authService.getToken() ? 'Yes ✓' : 'No ✗'}</p>
          <p><strong>Token (first 30 chars):</strong> <code className="bg-white px-2 py-1 rounded">{authService.getToken()?.substring(0, 30)}...</code></p>
          <p><strong>User:</strong> {authService.getCurrentUser()?.email || 'Not logged in'}</p>
          <p><strong>Has content:create:</strong> {authService.hasPermission('content:create') ? 'Yes ✓' : 'No ✗'}</p>
        </div>
      </div>
    </div>
  );
}
