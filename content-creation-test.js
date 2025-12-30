#!/usr/bin/env node

/**
 * CONTENT CREATION INVESTIGATION
 * Investigate the 500 error when creating content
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

async function testContentCreation() {
  console.log('📝 CONTENT CREATION INVESTIGATION');
  console.log('=' .repeat(50));

  // Step 1: Authenticate
  console.log('\n1. Authenticating...');
  const authResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(CONFIG.TEST_USER)
  });

  if (authResponse.statusCode !== 200 && authResponse.statusCode !== 201) {
    console.log('❌ Authentication failed');
    return;
  }

  const token = authResponse.data.access_token;
  console.log('✅ Authentication successful');

  // Step 2: Test different content creation payloads
  console.log('\n2. Testing content creation with different payloads...');

  const testPayloads = [
    {
      name: 'Minimal payload',
      data: {
        title: `Test Content ${Date.now()}`,
        content: 'This is test content'
      }
    },
    {
      name: 'With category',
      data: {
        title: `Test Content ${Date.now()}`,
        content: 'This is test content',
        category: 'learning'
      }
    },
    {
      name: 'With status',
      data: {
        title: `Test Content ${Date.now()}`,
        content: 'This is test content',
        status: 'draft'
      }
    },
    {
      name: 'Full payload',
      data: {
        title: `Test Content ${Date.now()}`,
        content: 'This is test content for QA validation',
        category: 'learning',
        status: 'draft',
        type: 'article'
      }
    },
    {
      name: 'With slug',
      data: {
        title: `Test Content ${Date.now()}`,
        slug: `test-content-${Date.now()}`,
        content: 'This is test content',
        category: 'learning'
      }
    }
  ];

  for (const payload of testPayloads) {
    console.log(`\nTesting: ${payload.name}`);
    console.log(`Payload: ${JSON.stringify(payload.data, null, 2)}`);

    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}/content`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload.data)
      });

      console.log(`Status: ${response.statusCode}`);

      if (response.statusCode === 500) {
        console.log('❌ Server Error (500)');
        if (response.data) {
          console.log(`Error details: ${JSON.stringify(response.data, null, 2)}`);
        } else {
          console.log(`Raw response: ${response.rawData.substring(0, 200)}...`);
        }
      } else if (response.statusCode === 200 || response.statusCode === 201) {
        console.log('✅ Success');
        console.log(`Created: ${JSON.stringify(response.data, null, 2)}`);
      } else {
        console.log(`⚠️  Status: ${response.statusCode}`);
        if (response.data) {
          console.log(`Response: ${JSON.stringify(response.data, null, 2)}`);
        }
      }
    } catch (error) {
      console.log(`❌ Network error: ${error.message}`);
    }
  }

  // Step 3: Test without authentication
  console.log('\n3. Testing content creation without authentication...');
  try {
    const response = await makeRequest(`${CONFIG.BACKEND_URL}/content`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: `Test Content ${Date.now()}`,
        content: 'This is test content'
      })
    });

    console.log(`Status without auth: ${response.statusCode}`);
    if (response.data) {
      console.log(`Response: ${JSON.stringify(response.data, null, 2)}`);
    }
  } catch (error) {
    console.log(`❌ Network error: ${error.message}`);
  }
}

testContentCreation();
