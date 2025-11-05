#!/usr/bin/env node

// Simple test script to verify content API is working
const API_BASE = 'http://139.59.165.92:5017';
const API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

async function testContentAPI() {
  console.log('🧪 Testing BioVision Content API...\n');
  
  try {
    // Test 1: Health check
    console.log('1. Testing API health...');
    const healthResponse = await fetch(`${API_BASE}/health`, {
      headers: {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json'
      }
    });
    
    if (healthResponse.ok) {
      console.log('✅ API is healthy');
    } else {
      console.log('❌ API health check failed:', healthResponse.status);
    }
    
    // Test 2: Get content
    console.log('\n2. Testing content endpoint...');
    const contentResponse = await fetch(`${API_BASE}/api/v1/content`, {
      headers: {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json'
      }
    });
    
    if (contentResponse.ok) {
      const contentData = await contentResponse.json();
      console.log('✅ Content API working');
      console.log(`📊 Found ${contentData.length || 0} content items`);
      
      if (contentData.length > 0) {
        console.log('\n📝 Sample content:');
        contentData.slice(0, 3).forEach((item, index) => {
          console.log(`   ${index + 1}. ${item.title || 'Untitled'} (ID: ${item.id})`);
        });
      } else {
        console.log('📝 No content found - database might be empty');
      }
    } else {
      console.log('❌ Content API failed:', contentResponse.status);
      const errorText = await contentResponse.text();
      console.log('Error details:', errorText);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testContentAPI();