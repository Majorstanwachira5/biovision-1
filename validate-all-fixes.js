#!/usr/bin/env node

/**
 * VALIDATE ALL FIXES - FINAL VERIFICATION
 * Verify that all critical fixes have been implemented correctly
 */

const https = require('https');
const http = require('http');

const CONFIG = {
  BACKEND_URL: 'http://35.176.76.88:5000',
  FRONTEND_URL: 'http://localhost:3001',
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

async function validateFixes() {
  console.log('🔧 VALIDATING ALL IMPLEMENTED FIXES');
  console.log('=' .repeat(50));

  let allPassed = true;

  // 1. Test Health Endpoint
  console.log('\n1. Testing /health endpoint...');
  try {
    const healthResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/health`);

    if (healthResponse.statusCode === 200) {
      console.log('✅ Health endpoint working');
      console.log(`   Response: ${JSON.stringify(healthResponse.data, null, 2)}`);
    } else {
      console.log(`❌ Health endpoint failed: ${healthResponse.statusCode}`);
      allPassed = false;
    }
  } catch (error) {
    console.log(`❌ Health endpoint error: ${error.message}`);
    allPassed = false;
  }

  // 2. Test Authentication and /auth/me endpoint
  console.log('\n2. Testing authentication and /auth/me endpoint...');

  // First authenticate
  let token = null;
  try {
    const authResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    if (authResponse.statusCode === 200 || authResponse.statusCode === 201) {
      token = authResponse.data.access_token;
      console.log('✅ Authentication successful');
    } else {
      console.log(`❌ Authentication failed: ${authResponse.statusCode}`);
      allPassed = false;
    }
  } catch (error) {
    console.log(`❌ Authentication error: ${error.message}`);
    allPassed = false;
  }

  // Test /auth/me endpoint
  if (token) {
    try {
      const meResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (meResponse.statusCode === 200) {
        console.log('✅ /auth/me endpoint working');
        console.log(`   User: ${meResponse.data.user?.email || 'Unknown'}`);
      } else {
        console.log(`❌ /auth/me endpoint failed: ${meResponse.statusCode}`);
        allPassed = false;
      }
    } catch (error) {
      console.log(`❌ /auth/me endpoint error: ${error.message}`);
      allPassed = false;
    }
  }

  // 3. Test Content Creation API
  console.log('\n3. Testing content creation API...');

  if (token) {
    try {
      const contentPayload = {
        title: `Test Content ${Date.now()}`,
        content: 'This is a test content created during fix validation',
        type: 'article',
        category: 'test'
      };

      const contentResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/content`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contentPayload)
      });

      if (contentResponse.statusCode === 201) {
        console.log('✅ Content creation working');
        console.log(`   Created: ${contentResponse.data.data?.title || 'Unknown'}`);
      } else {
        console.log(`❌ Content creation failed: ${contentResponse.statusCode}`);
        console.log(`   Error: ${JSON.stringify(contentResponse.data, null, 2)}`);
        allPassed = false;
      }
    } catch (error) {
      console.log(`❌ Content creation error: ${error.message}`);
      allPassed = false;
    }
  }

  // 4. Test Content Retrieval
  console.log('\n4. Testing content retrieval...');

  try {
    const getContentResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/content`);

    if (getContentResponse.statusCode === 200) {
      const contentCount = Array.isArray(getContentResponse.data) ? getContentResponse.data.length : 0;
      console.log(`✅ Content retrieval working (${contentCount} items)`);
    } else {
      console.log(`❌ Content retrieval failed: ${getContentResponse.statusCode}`);
      allPassed = false;
    }
  } catch (error) {
    console.log(`❌ Content retrieval error: ${error.message}`);
    allPassed = false;
  }

  // 5. Test Error Handling
  console.log('\n5. Testing error handling...');

  // Test invalid content creation
  if (token) {
    try {
      const invalidPayload = {
        // Missing required fields
        description: 'This should fail'
      };

      const errorResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/content`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidPayload)
      });

      if (errorResponse.statusCode === 400) {
        console.log('✅ Error handling working (validation errors)');
      } else {
        console.log(`❌ Error handling failed: expected 400, got ${errorResponse.statusCode}`);
        allPassed = false;
      }
    } catch (error) {
      console.log(`❌ Error handling test error: ${error.message}`);
      allPassed = false;
    }
  }

  // 6. Test Unauthorized Access
  console.log('\n6. Testing unauthorized access protection...');

  try {
    const unauthorizedResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/content`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Unauthorized Test',
        content: 'This should fail'
      })
    });

    if (unauthorizedResponse.statusCode === 401) {
      console.log('✅ Unauthorized access protection working');
    } else {
      console.log(`❌ Unauthorized access protection failed: expected 401, got ${unauthorizedResponse.statusCode}`);
      allPassed = false;
    }
  } catch (error) {
    console.log(`❌ Unauthorized access test error: ${error.message}`);
    allPassed = false;
  }

  // Final Assessment
  console.log('\n' + '='.repeat(50));
  console.log('🎯 FINAL FIX VALIDATION RESULTS');
  console.log('='.repeat(50));

  if (allPassed) {
    console.log('✅ ALL FIXES VALIDATED SUCCESSFULLY');
    console.log('   - Health endpoint implemented and working');
    console.log('   - /auth/me endpoint implemented and working');
    console.log('   - Content creation API fixed and working');
    console.log('   - Error handling implemented correctly');
    console.log('   - Security measures working properly');
    console.log('\n🚀 SYSTEM IS NOW PRODUCTION READY');
  } else {
    console.log('❌ SOME FIXES STILL NEED ATTENTION');
    console.log('   Please review the failed tests above');
  }

  console.log('='.repeat(50));
  return allPassed;
}

validateFixes().then(success => {
  process.exit(success ? 0 : 1);
});
