#!/usr/bin/env node

/**
 * Environment Variables Validation Script
 * Validates that all required environment variables are set
 */

const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// Required environment variables
const REQUIRED_VARS = [
  'NEXT_PUBLIC_API_URL',
  'USER_SERVICE_BASE_URL',
  'USER_SERVICE_API_KEY',
];

// Optional but recommended variables
const RECOMMENDED_VARS = [
  'NEXT_PUBLIC_GOOGLE_MAPS_API_KEY',
  'NEXT_PUBLIC_MEDIA_SERVICE_URL',
  'NEXT_PUBLIC_NOTIFICATION_SERVICE_URL',
  'NEXT_PUBLIC_AUDIT_SERVICE_URL',
  'NEXT_PUBLIC_SUPPORT_SERVICE_URL',
];

// Security-related variables
const SECURITY_VARS = [
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'SESSION_SECRET',
];

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkEnvFile() {
  const envPath = path.join(process.cwd(), '.env');

  if (!fs.existsSync(envPath)) {
    log('\n❌ .env file not found!', 'red');
    log('\n📝 To create one:', 'yellow');
    log('   cp .env.example .env', 'cyan');
    log('   Then edit .env with your actual values\n', 'cyan');
    return false;
  }

  log('✅ .env file found', 'green');
  return true;
}

function loadEnvFile() {
  const envPath = path.join(process.cwd(), '.env');
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const envVars = {};

  envContent.split('\n').forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const [key, ...valueParts] = line.split('=');
      if (key) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  return envVars;
}

function validateRequired(envVars) {
  log('\n🔍 Checking required variables...', 'blue');

  let allPresent = true;

  REQUIRED_VARS.forEach(varName => {
    const value = envVars[varName];

    if (!value || value === 'your_value_here' || value === '') {
      log(`  ❌ ${varName} - Missing or not configured`, 'red');
      allPresent = false;
    } else {
      log(`  ✅ ${varName} - Configured`, 'green');
    }
  });

  return allPresent;
}

function validateRecommended(envVars) {
  log('\n💡 Checking recommended variables...', 'blue');

  let warnings = 0;

  RECOMMENDED_VARS.forEach(varName => {
    const value = envVars[varName];

    if (!value || value === 'your_value_here' || value === '') {
      log(`  ⚠️  ${varName} - Not configured (optional but recommended)`, 'yellow');
      warnings++;
    } else {
      log(`  ✅ ${varName} - Configured`, 'green');
    }
  });

  return warnings;
}

function validateSecurity(envVars) {
  log('\n🔒 Checking security variables...', 'blue');

  let issues = 0;

  SECURITY_VARS.forEach(varName => {
    const value = envVars[varName];

    if (!value || value === 'your_value_here' || value === '') {
      log(`  ⚠️  ${varName} - Not configured`, 'yellow');
      issues++;
    } else if (value.length < 32) {
      log(`  ⚠️  ${varName} - Too short (should be at least 32 characters)`, 'yellow');
      issues++;
    } else {
      log(`  ✅ ${varName} - Configured`, 'green');
    }
  });

  if (issues > 0) {
    log('\n💡 Generate secure secrets with:', 'cyan');
    log('   openssl rand -base64 32', 'cyan');
  }

  return issues;
}

function validateUrls(envVars) {
  log('\n🌐 Validating URLs...', 'blue');

  const urlVars = Object.keys(envVars).filter(key =>
    key.includes('URL') || key.includes('BASE_URL')
  );

  let invalidUrls = 0;

  urlVars.forEach(varName => {
    const value = envVars[varName];

    if (value && value !== 'your_value_here') {
      try {
        new URL(value);
        log(`  ✅ ${varName} - Valid URL`, 'green');
      } catch (e) {
        log(`  ❌ ${varName} - Invalid URL format: ${value}`, 'red');
        invalidUrls++;
      }
    }
  });

  return invalidUrls;
}

function printSummary(requiredOk, warnings, securityIssues, urlIssues) {
  log('\n' + '='.repeat(60), 'cyan');
  log('📊 VALIDATION SUMMARY', 'cyan');
  log('='.repeat(60), 'cyan');

  if (requiredOk && warnings === 0 && securityIssues === 0 && urlIssues === 0) {
    log('\n🎉 All checks passed! Your environment is properly configured.', 'green');
  } else {
    log('\n⚠️  Issues found:', 'yellow');

    if (!requiredOk) {
      log('  • Missing required variables', 'red');
    }
    if (warnings > 0) {
      log(`  • ${warnings} recommended variable(s) not configured`, 'yellow');
    }
    if (securityIssues > 0) {
      log(`  • ${securityIssues} security variable(s) need attention`, 'yellow');
    }
    if (urlIssues > 0) {
      log(`  • ${urlIssues} invalid URL(s) found`, 'red');
    }

    log('\n📖 See ENV_DOCUMENTATION.md for detailed setup instructions', 'cyan');
  }

  log('\n' + '='.repeat(60) + '\n', 'cyan');
}

function main() {
  log('\n' + '='.repeat(60), 'cyan');
  log('🔧 BioVision CRM - Environment Validation', 'cyan');
  log('='.repeat(60) + '\n', 'cyan');

  // Check if .env file exists
  if (!checkEnvFile()) {
    process.exit(1);
  }

  // Load environment variables
  const envVars = loadEnvFile();

  // Run validations
  const requiredOk = validateRequired(envVars);
  const warnings = validateRecommended(envVars);
  const securityIssues = validateSecurity(envVars);
  const urlIssues = validateUrls(envVars);

  // Print summary
  printSummary(requiredOk, warnings, securityIssues, urlIssues);

  // Exit with appropriate code
  if (!requiredOk || urlIssues > 0) {
    process.exit(1);
  }

  process.exit(0);
}

// Run the script
main();
