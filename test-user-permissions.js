#!/usr/bin/env node

/**
 * Test script to check current user permissions and role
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

async function testUserPermissions() {
  console.log('🔍 TESTING USER PERMISSIONS AND ROLE');
  console.log('=' .repeat(50));

  // Step 1: Login
  console.log('\n1. Logging in...');
  try {
    const loginResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    if (loginResponse.statusCode !== 200 && loginResponse.statusCode !== 201) {
      console.log('❌ Login failed:', loginResponse.statusCode, loginResponse.data);
      return;
    }

    const token = loginResponse.data.access_token;
    console.log('✅ Login successful');
    console.log('📋 User Info:', JSON.stringify(loginResponse.data.user, null, 2));

    // Step 2: Get current user details
    console.log('\n2. Getting current user details...');
    try {
      const userResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📋 Current User Response:', userResponse.statusCode);
      if (userResponse.data) {
        console.log('📋 Current User Data:', JSON.stringify(userResponse.data, null, 2));
      }
    } catch (error) {
      console.log('⚠️ Could not get current user details:', error.message);
    }

    // Step 3: Test newsletter endpoints with different methods
    console.log('\n3. Testing newsletter endpoints...');

    const endpoints = [
      { path: '/newsletters', method: 'GET', name: 'Get Newsletters' },
      { path: '/newsletters/subscribers', method: 'GET', name: 'Get Subscribers' }
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint.path}`, {
          method: endpoint.method,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        console.log(`📋 ${endpoint.name}: ${response.statusCode}`);
        if (response.statusCode === 403) {
          console.log('   ❌ Access forbidden - permission issue');
          console.log('   📋 Error details:', response.data);
        } else if (response.statusCode === 200) {
          console.log('   ✅ Success');
          console.log('   📋 Data length:', Array.isArray(response.data) ? response.data.length : 'Not array');
        } else {
          console.log('   ⚠️ Unexpected status:', response.data);
        }
      } catch (error) {
        console.log(`   ❌ ${endpoint.name} failed:`, error.message);
      }
    }

    // Step 4: Test with different role if possible
    console.log('\n4. Checking available roles...');
    try {
      const rolesResponse = await makeRequest(`${CONFIG.BACKEND_URL}/roles`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📋 Roles endpoint:', rolesResponse.statusCode);
      if (rolesResponse.statusCode === 200 && rolesResponse.data) {
        console.log('📋 Available roles:', JSON.stringify(rolesResponse.data, null, 2));
      }
    } catch (error) {
      console.log('⚠️ Could not get roles:', error.message);
    }

  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

testUserPermissions().catch(console.error);
