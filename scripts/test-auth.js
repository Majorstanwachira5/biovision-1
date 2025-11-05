#!/usr/bin/env node

// Test the authentication API endpoint with real users
async function testAuth() {
  const testUsers = [
    { email: 'bekamdo@gmail.com', password: 'password' },
    { email: 'rehemafunani@gmail.com', password: 'password' }
  ];

  for (const user of testUsers) {
    console.log(`\n🔐 Testing authentication for: ${user.email}`);
    
    try {
      // Test your local auth API
      const response = await fetch('http://localhost:3000/api/auth?operation=signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: user.email,
          password: user.password
        })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        console.log('✅ Authentication successful!');
        console.log(`   User: ${result.user.firstName} ${result.user.lastName}`);
        console.log(`   Email: ${result.user.email}`);
        console.log(`   Status: ${result.user.status}`);
        console.log(`   Token: ${result.token ? 'Present ✅' : 'Missing ❌'}`);
      } else {
        console.log('❌ Authentication failed:');
        console.log(`   Status: ${response.status}`);
        console.log(`   Error: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.log('❌ Request failed:', error.message);
    }
  }
}

console.log('🚀 Testing BioVision Authentication API\n');
console.log('Make sure your Next.js dev server is running on http://localhost:3000\n');

testAuth().catch(console.error);