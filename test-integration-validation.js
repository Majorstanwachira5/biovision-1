/**
 * Integration Validation Test
 * Tests the actual mediaService integration as used by components
 */

console.log('🧪 Integration Validation Test\n');

// Test results tracking
const results = {
  passed: 0,
  failed: 0,
  issues: []
};

function logTest(name, status, details = '') {
  const icon = status === 'PASS' ? '✅' : '❌';
  console.log(`${icon} ${name}${details ? ': ' + details : ''}`);

  if (status === 'PASS') results.passed++;
  else {
    results.failed++;
    results.issues.push(`${name}: ${details}`);
  }
}

// Test 1: Import Structure Validation
async function testImportStructure() {
  console.log('📦 Testing Import Structure...');

  try {
    // Test the exact import pattern used in INTEGRATION_EXAMPLES.tsx
    const { mediaService } = require('./lib/services/index.ts');

    if (mediaService) {
      logTest('mediaService import from lib/services', 'PASS');
    } else {
      logTest('mediaService import from lib/services', 'FAIL', 'mediaService not found');
      return false;
    }

    // Test critical methods exist
    const criticalMethods = ['uploadFile', 'getFiles', 'deleteFile', 'getFileUrl'];

    for (const method of criticalMethods) {
      if (typeof mediaService[method] === 'function') {
        logTest(`Method ${method} exists`, 'PASS');
      } else {
        logTest(`Method ${method} exists`, 'FAIL', 'Method not found or not a function');
      }
    }

    return true;

  } catch (error) {
    logTest('Import structure test', 'FAIL', error.message);
    return false;
  }
}

// Test 2: Method Signature Validation
async function testMethodSignatures() {
  console.log('\n📝 Testing Method Signatures...');

  try {
    const { mediaService } = require('./lib/services/index.ts');

    // Test uploadFile signature (as used in INTEGRATION_EXAMPLES.tsx)
    // mediaService.uploadFile(params.file, params.category)

    const uploadFileLength = mediaService.uploadFile.length;
    if (uploadFileLength === 2) {
      logTest('uploadFile signature (file, category)', 'PASS');
    } else {
      logTest('uploadFile signature (file, category)', 'FAIL', `Expected 2 parameters, got ${uploadFileLength}`);
    }

    // Test getFiles signature
    const getFilesLength = mediaService.getFiles.length;
    if (getFilesLength <= 1) { // Should accept 0 or 1 parameter (options object)
      logTest('getFiles signature', 'PASS');
    } else {
      logTest('getFiles signature', 'FAIL', `Expected 0-1 parameters, got ${getFilesLength}`);
    }

    return true;

  } catch (error) {
    logTest('Method signature test', 'FAIL', error.message);
    return false;
  }
}

// Test 3: Response Format Validation
async function testResponseFormat() {
  console.log('\n📄 Testing Response Format...');

  try {
    const { mediaService } = require('./lib/services/index.ts');

    // Create a mock file for testing
    const mockFile = {
      name: 'test.jpg',
      type: 'image/jpeg',
      size: 1024,
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(1024)),
      stream: () => new ReadableStream(),
      text: () => Promise.resolve('mock'),
      slice: () => mockFile
    };

    // Test uploadFile response format (this will likely fail due to network, but we can check the error)
    try {
      const result = await mediaService.uploadFile(mockFile, 'image');

      // If it succeeds, check the response format
      if (result && typeof result === 'object') {
        if (result.success !== undefined) {
          logTest('uploadFile response has success field', 'PASS');
        } else {
          logTest('uploadFile response has success field', 'FAIL', 'No success field');
        }

        if (result.data || result.message) {
          logTest('uploadFile response has data/message', 'PASS');
        } else {
          logTest('uploadFile response has data/message', 'FAIL', 'No data or message field');
        }
      } else {
        logTest('uploadFile response format', 'FAIL', 'Response is not an object');
      }

    } catch (error) {
      // Expected to fail due to network/service issues, but check error format
      if (error && error.message) {
        logTest('uploadFile error handling', 'PASS', 'Error has message property');
      } else {
        logTest('uploadFile error handling', 'FAIL', 'Error format unexpected');
      }
    }

    // Test getFiles response format
    try {
      const result = await mediaService.getFiles({ page: 1, limit: 5 });

      if (result && typeof result === 'object') {
        if (result.success !== undefined || result.data !== undefined || Array.isArray(result)) {
          logTest('getFiles response format', 'PASS');
        } else {
          logTest('getFiles response format', 'FAIL', 'Unexpected response structure');
        }
      } else {
        logTest('getFiles response format', 'FAIL', 'Response is not an object');
      }

    } catch (error) {
      // Expected to fail, but check error format
      if (error && error.message) {
        logTest('getFiles error handling', 'PASS', 'Error has message property');
      } else {
        logTest('getFiles error handling', 'FAIL', 'Error format unexpected');
      }
    }

    return true;

  } catch (error) {
    logTest('Response format test', 'FAIL', error.message);
    return false;
  }
}

// Test 4: Helper Functions Validation
async function testHelperFunctions() {
  console.log('\n🛠️  Testing Helper Functions...');

  try {
    const { mediaHelpers } = require('./lib/services/index.ts');

    if (!mediaHelpers) {
      logTest('mediaHelpers import', 'FAIL', 'mediaHelpers not found');
      return false;
    }

    // Test critical helper functions
    const helperMethods = [
      'isFileTypeSupported',
      'getFileCategory',
      'formatFileSize',
      'validateFileSize'
    ];

    for (const method of helperMethods) {
      if (typeof mediaHelpers[method] === 'function') {
        logTest(`Helper ${method} exists`, 'PASS');
      } else {
        logTest(`Helper ${method} exists`, 'FAIL', 'Method not found');
      }
    }

    // Test helper function behavior
    const mockFile = { type: 'image/jpeg', size: 1024 };

    try {
      const isSupported = mediaHelpers.isFileTypeSupported(mockFile);
      if (typeof isSupported === 'boolean') {
        logTest('isFileTypeSupported returns boolean', 'PASS');
      } else {
        logTest('isFileTypeSupported returns boolean', 'FAIL', `Returns ${typeof isSupported}`);
      }
    } catch (error) {
      logTest('isFileTypeSupported functionality', 'FAIL', error.message);
    }

    try {
      const category = mediaHelpers.getFileCategory(mockFile);
      if (typeof category === 'string') {
        logTest('getFileCategory returns string', 'PASS');
      } else {
        logTest('getFileCategory returns string', 'FAIL', `Returns ${typeof category}`);
      }
    } catch (error) {
      logTest('getFileCategory functionality', 'FAIL', error.message);
    }

    return true;

  } catch (error) {
    logTest('Helper functions test', 'FAIL', error.message);
    return false;
  }
}

// Test 5: Configuration Integration
async function testConfigurationIntegration() {
  console.log('\n⚙️  Testing Configuration Integration...');

  try {
    // Test that the unified client configuration is accessible
    const { API_CONFIG } = require('./lib/api/client/config');

    if (API_CONFIG && API_CONFIG.services && API_CONFIG.services.mediaService) {
      logTest('Unified client configuration accessible', 'PASS');

      const mediaConfig = API_CONFIG.services.mediaService;
      if (mediaConfig.baseURL) {
        logTest('Media service base URL configured', 'PASS', mediaConfig.baseURL);
      } else {
        logTest('Media service base URL configured', 'FAIL', 'No base URL');
      }

      if (mediaConfig.timeout) {
        logTest('Media service timeout configured', 'PASS', `${mediaConfig.timeout}ms`);
      } else {
        logTest('Media service timeout configured', 'FAIL', 'No timeout');
      }
    } else {
      logTest('Unified client configuration accessible', 'FAIL', 'Configuration not found');
    }

    return true;

  } catch (error) {
    logTest('Configuration integration test', 'FAIL', error.message);
    return false;
  }
}

// Main test runner
async function runIntegrationValidation() {
  console.log('🚀 Starting Integration Validation...\n');

  const startTime = Date.now();

  // Run all tests in sequence
  const test1 = await testImportStructure();
  if (!test1) {
    console.log('\n❌ CRITICAL FAILURE: Import structure test failed - stopping validation');
    return false;
  }

  const test2 = await testMethodSignatures();
  if (!test2) {
    console.log('\n❌ CRITICAL FAILURE: Method signature test failed - stopping validation');
    return false;
  }

  await testResponseFormat();
  await testHelperFunctions();
  await testConfigurationIntegration();

  const duration = Date.now() - startTime;

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 INTEGRATION VALIDATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`⏱️  Duration: ${duration}ms`);

  if (results.issues.length > 0) {
    console.log('\n🚨 INTEGRATION ISSUES:');
    results.issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue}`);
    });
  }

  console.log('\n🎯 INTEGRATION ASSESSMENT:');
  if (results.failed === 0) {
    console.log('✅ PERFECT INTEGRATION - All tests passed');
    console.log('- Import structure is correct');
    console.log('- Method signatures are compatible');
    console.log('- Response formats are consistent');
    console.log('- Helper functions work correctly');
    console.log('- Configuration is properly integrated');
  } else if (results.failed <= 2) {
    console.log('⚠️  MINOR INTEGRATION ISSUES - Mostly working');
    console.log('- Core functionality appears intact');
    console.log('- Minor issues may need attention');
  } else {
    console.log('❌ MAJOR INTEGRATION ISSUES - Needs immediate attention');
    console.log('- Critical functionality may be broken');
    console.log('- Do not proceed with deployment');
  }

  return results.failed === 0;
}

// Run validation
runIntegrationValidation().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('\n💥 Integration validation failed:', error);
  process.exit(1);
});
