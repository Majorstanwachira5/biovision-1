#!/usr/bin/env node

/**
 * PERMISSION INVESTIGATION SCRIPT
 * Investigate the 403 permission errors in our QA testing
 */

const https = require('https');
const http = require('http');

const CONFIG = {
  BACKEND_URL: 'http://35.176.76.88:5000',
  TEST_USER: {
    email: 'farmer@biovision.com',
    password: 'password123'
  }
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

async function investigate() {
  console.log('🔍 INVESTIGATING PERMISSION ISSUES');
  console.log('=' .repeat(50));

  // Step 1: Authenticate
  console.log('\n1. Testing Authentication...');
  try {
    const authResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    console.log(`Auth Status: ${authResponse.statusCode}`);

    if (authResponse.statusCode === 200 || authResponse.statusCode === 201) {
      const token = authResponse.data.access_token;
      console.log(`✅ Authentication successful`);
      console.log(`Token: ${token ? token.substring(0, 20) + '...' : 'No token'}`);

      // Step 2: Test user info endpoint
      console.log('\n2. Testing User Info...');
      const userInfoResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`User Info Status: ${userInfoResponse.statusCode}`);
      if (userInfoResponse.data) {
        console.log('User Data:', JSON.stringify(userInfoResponse.data, null, 2));
      }

      // Step 3: Test users endpoint with different approaches
      console.log('\n3. Testing Users Endpoint...');

      // Try with Bearer token
      const usersResponse1 = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log(`Users (Bearer): ${usersResponse1.statusCode}`);

      // Try with API key
      const usersResponse2 = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
        headers: {
          'x-api-key': 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
          'Content-Type': 'application/json'
        }
      });
      console.log(`Users (API Key): ${usersResponse2.statusCode}`);

      // Try with both
      const usersResponse3 = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-api-key': 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
          'Content-Type': 'application/json'
        }
      });
      console.log(`Users (Both): ${usersResponse3.statusCode}`);

      // Step 4: Test roles endpoint
      console.log('\n4. Testing Roles Endpoint...');
      const rolesResponse = await makeRequest(`${CONFIG.BACKEND_URL}/roles`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-api-key': 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
          'Content-Type': 'application/json'
        }
      });
      console.log(`Roles Status: ${rolesResponse.statusCode}`);
      if (rolesResponse.data) {
        console.log('Roles Data:', JSON.stringify(rolesResponse.data, null, 2));
      }

      // Step 5: Test different endpoints to see pattern
      console.log('\n5. Testing Various Endpoints...');
      const endpoints = [
        '/products',
        '/outlets',
        '/content',
        '/newsletters',
        '/surveys',
        '/events',
        '/media'
      ];

      for (const endpoint of endpoints) {
        const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'x-api-key': 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ==',
            'Content-Type': 'application/json'
          }
        });
        console.log(`${endpoint}: ${response.statusCode}`);
      }

    } else {
      console.log(`❌ Authentication failed: ${authResponse.statusCode}`);
      console.log('Response:', authResponse.rawData);
    }

  } catch (error) {
    console.error('❌ Investigation failed:', error.message);
  }
}

investigate();
