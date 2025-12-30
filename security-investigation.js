#!/usr/bin/env node

/**
 * SECURITY INVESTIGATION SCRIPT
 * Investigate the critical security issue with token validation
 */

const https = require('https');
const http = require('http');

const CONFIG = {
  BACKEND_URL: 'http://35.176.76.88:5000'
};

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https');
    const client = isHttps ? https : http;

    const req = client.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = data ? JSON.parse(data) : {};
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData,
            rawData: data
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: null,
            rawData: data
          });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

async function investigateSecurity() {
  console.log('🔒 SECURITY INVESTIGATION');
  console.log('=' .repeat(50));

  // Test different endpoints with invalid tokens
  const endpoints = [
    '/roles',
    '/users',
    '/products',
    '/content',
    '/outlets',
    '/media'
  ];

  console.log('\n1. Testing endpoints with invalid token...');
  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint}`, {
        headers: {
          'Authorization': 'Bearer invalid-token-12345',
          'Content-Type': 'application/json'
        }
      });

      console.log(`${endpoint}: ${response.statusCode} ${response.statusCode === 401 ? '✅' : '❌'}`);

      if (response.statusCode !== 401 && response.statusCode !== 403) {
        console.log(`  ⚠️  SECURITY ISSUE: Should reject invalid token`);
        if (response.data) {
          console.log(`  Response: ${JSON.stringify(response.data).substring(0, 100)}...`);
        }
      }
    } catch (error) {
      console.log(`${endpoint}: ERROR - ${error.message}`);
    }
  }

  console.log('\n2. Testing endpoints without any authorization...');
  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log(`${endpoint}: ${response.statusCode} ${response.statusCode === 401 ? '✅' : (response.statusCode === 200 ? '⚠️' : '❓')}`);

      if (response.statusCode === 200) {
        console.log(`  ℹ️  Public endpoint - accessible without auth`);
      }
    } catch (error) {
      console.log(`${endpoint}: ERROR - ${error.message}`);
    }
  }

  console.log('\n3. Testing with malformed authorization headers...');
  const malformedHeaders = [
    'Bearer',
    'Bearer ',
    'InvalidScheme token123',
    'Bearer null',
    'Bearer undefined'
  ];

  for (const authHeader of malformedHeaders) {
    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}/roles`, {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        }
      });

      console.log(`"${authHeader}": ${response.statusCode} ${response.statusCode === 401 ? '✅' : '❌'}`);
    } catch (error) {
      console.log(`"${authHeader}": ERROR - ${error.message}`);
    }
  }
}

investigateSecurity();
