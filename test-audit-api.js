#!/usr/bin/env node

/**
 * Test script to verify audit logs API endpoint
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://68.183.45.149:5000';

async function testAuditLogsAPI() {
  console.log('Testing Audit Logs API...');
  console.log('API Base URL:', API_BASE);

  // Test without authentication first
  try {
    console.log('\n1. Testing without authentication...');
    const response = await fetch(`${API_BASE}/admin/audit-logs?page=1&limit=5`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    console.log('Status:', response.status);
    const data = await response.text();
    console.log('Response:', data.substring(0, 200));

    if (response.status === 401) {
      console.log('✓ API correctly requires authentication');
    }
  } catch (error) {
    console.error('Error testing API:', error.message);
  }

  // Test with mock authentication
  try {
    console.log('\n2. Testing with mock Bearer token...');
    const response = await fetch(`${API_BASE}/admin/audit-logs?page=1&limit=5`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': 'Bearer mock-token'
      }
    });

    console.log('Status:', response.status);
    const data = await response.text();
    console.log('Response:', data.substring(0, 200));
  } catch (error) {
    console.error('Error testing with auth:', error.message);
  }

  // Test the health endpoint
  try {
    console.log('\n3. Testing health endpoint...');
    const response = await fetch(`${API_BASE}/`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    console.log('Status:', response.status);
    const data = await response.text();
    console.log('Response:', data.substring(0, 200));
  } catch (error) {
    console.error('Error testing health:', error.message);
  }
}

testAuditLogsAPI().catch(console.error);
