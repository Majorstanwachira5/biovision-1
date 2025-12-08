#!/usr/bin/env node

/**
 * Configuration Verification Script
 * Verifies that all environment variables are properly configured
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Configuration...\n');

// Check if .env file exists
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ .env file not found!');
  console.log('   Please copy .env.example to .env and configure it.');
  process.exit(1);
}

console.log('✅ .env file exists');

// Read .env file
const envContent = fs.readFileSync(envPath, 'utf8');

// Required variables
const requiredVars = [
  'NEXT_PUBLIC_API_URL',
  'NODE_ENV',
  'PORT'
];

// Check each required variable
let allPresent = true;
requiredVars.forEach(varName => {
  const regex = new RegExp(`^${varName}=(.+)$`, 'm');
  const match = envContent.match(regex);

  if (match && match[1].trim()) {
    console.log(`✅ ${varName}=${match[1].trim()}`);
  } else {
    console.error(`❌ ${varName} is not set or empty`);
    allPresent = false;
  }
});

// Check for localhost in API URL
const apiUrlMatch = envContent.match(/^NEXT_PUBLIC_API_URL=(.+)$/m);
if (apiUrlMatch && apiUrlMatch[1].includes('localhost')) {
  console.warn('\n⚠️  WARNING: API URL is set to localhost');
  console.warn('   For production, use: http://68.183.45.149:5000');
}

// Check for production backend
if (apiUrlMatch && apiUrlMatch[1].includes('68.183.45.149:5000')) {
  console.log('\n✅ Production backend configured correctly!');
}

console.log('\n📋 Configuration Summary:');
console.log('   Backend: ' + (apiUrlMatch ? apiUrlMatch[1].trim() : 'NOT SET'));
console.log('   Environment: ' + (envContent.match(/^NODE_ENV=(.+)$/m)?.[1] || 'NOT SET'));
console.log('   Port: ' + (envContent.match(/^PORT=(.+)$/m)?.[1] || 'NOT SET'));

if (allPresent) {
  console.log('\n✅ All required variables are configured!');
  console.log('   You can now run: npm run dev');
  process.exit(0);
} else {
  console.log('\n❌ Some required variables are missing!');
  console.log('   Please check your .env file.');
  process.exit(1);
}
