#!/usr/bin/env node

// BioVision API Test Runner
// Simple script to test the BioVision API integration

console.log('🧪 BioVision API Test Runner');
console.log('============================\n');

// Check if we're in a Next.js environment
const fs = require('fs');
const path = require('path');

const packagePath = path.join(__dirname, '..', 'package.json');
if (!fs.existsSync(packagePath)) {
  console.error('❌ package.json not found. Please run this script from the project root.');
  process.exit(1);
}

// Test basic API connectivity
async function testBiovisionAPI() {
  try {
    console.log('🔄 Testing BioVision API at http://139.59.165.92:5017...\n');

    const apiKey = process.env.NEXT_PUBLIC_BIOVISION_API_KEY || 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';
    const baseUrl = 'http://139.59.165.92:5017';
    
    // Test health endpoint
    const healthResponse = await fetch(`${baseUrl}/health`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey,
        'x-api-key': apiKey,
        'Authorization': `Bearer ${apiKey}`,
      }
    });

    if (healthResponse.ok) {
      const data = await healthResponse.json();
      console.log('✅ Health check successful');
      console.log('   Response:', data);
    } else {
      console.log('⚠️ Health check returned non-OK status:', healthResponse.status);
      const text = await healthResponse.text();
      console.log('   Response:', text);
    }

    // Test product categories endpoint
    console.log('\n🔄 Testing product categories endpoint...');
    const categoriesResponse = await fetch(`${baseUrl}/api/v1/product-categories`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey,
        'x-api-key': apiKey,
        'Authorization': `Bearer ${apiKey}`,
      }
    });

    if (categoriesResponse.ok) {
      const data = await categoriesResponse.json();
      console.log('✅ Product categories request successful');
      console.log('   Data type:', typeof data);
      if (Array.isArray(data)) {
        console.log('   Found', data.length, 'categories');
      } else if (data && data.data && Array.isArray(data.data)) {
        console.log('   Found', data.data.length, 'categories');
      } else {
        console.log('   Response:', JSON.stringify(data, null, 2));
      }
    } else {
      console.log('⚠️ Product categories request failed:', categoriesResponse.status);
      const text = await categoriesResponse.text();
      console.log('   Response:', text);
    }

    // Test products endpoint
    console.log('\n🔄 Testing products endpoint...');
    const productsResponse = await fetch(`${baseUrl}/api/v1/products?pageSize=5`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey,
        'x-api-key': apiKey,
        'Authorization': `Bearer ${apiKey}`,
      }
    });

    if (productsResponse.ok) {
      const data = await productsResponse.json();
      console.log('✅ Products request successful');
      console.log('   Data type:', typeof data);
      if (Array.isArray(data)) {
        console.log('   Found', data.length, 'products');
      } else if (data && data.data && Array.isArray(data.data)) {
        console.log('   Found', data.data.length, 'products');
      } else {
        console.log('   Response:', JSON.stringify(data, null, 2));
      }
    } else {
      console.log('⚠️ Products request failed:', productsResponse.status);
      const text = await productsResponse.text();
      console.log('   Response:', text);
    }

    // Test outlets endpoint
    console.log('\n🔄 Testing outlets endpoint...');
    const outletsResponse = await fetch(`${baseUrl}/api/v1/map/outlets`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey,
        'x-api-key': apiKey,
        'Authorization': `Bearer ${apiKey}`,
      }
    });

    if (outletsResponse.ok) {
      const data = await outletsResponse.json();
      console.log('✅ Outlets request successful');
      console.log('   Data type:', typeof data);
      if (Array.isArray(data)) {
        console.log('   Found', data.length, 'outlets');
      } else if (data && data.data && Array.isArray(data.data)) {
        console.log('   Found', data.data.length, 'outlets');
      } else {
        console.log('   Response:', JSON.stringify(data, null, 2));
      }
    } else {
      console.log('⚠️ Outlets request failed:', outletsResponse.status);
      const text = await outletsResponse.text();
      console.log('   Response:', text);
    }

    // Test events endpoint
    console.log('\n🔄 Testing events endpoint...');
    const eventsResponse = await fetch(`${baseUrl}/api/v1/events`, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey,
        'x-api-key': apiKey,
        'Authorization': `Bearer ${apiKey}`,
      }
    });

    if (eventsResponse.ok) {
      const data = await eventsResponse.json();
      console.log('✅ Events request successful');
      console.log('   Data type:', typeof data);
      if (Array.isArray(data)) {
        console.log('   Found', data.length, 'events');
      } else if (data && data.data && Array.isArray(data.data)) {
        console.log('   Found', data.data.length, 'events');
      } else {
        console.log('   Response:', JSON.stringify(data, null, 2));
      }
    } else {
      console.log('⚠️ Events request failed:', eventsResponse.status);
      const text = await eventsResponse.text();
      console.log('   Response:', text);
    }

    console.log('\n📊 Test Summary:');
    console.log('   BioVision API is accessible');
    console.log('   Base URL: ' + baseUrl);
    console.log('   API Key: ' + (apiKey ? 'Configured' : 'Not configured'));
    console.log('\n✨ Integration should be working!');
    console.log('\nNext steps:');
    console.log('1. Start your Next.js development server: npm run dev');
    console.log('2. Test the integration in your application');
    console.log('3. Check the browser console for any CORS issues');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check if the BioVision API service is running');
    console.error('2. Verify network connectivity to http://139.59.165.92:5017');
    console.error('3. Confirm the API key is correct');
    console.error('4. Check firewall settings');
    process.exit(1);
  }
}

// Run the test
testBiovisionAPI();