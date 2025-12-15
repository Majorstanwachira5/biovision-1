# Unified API Client Migration Guide

## Overview

This guide explains how to migrate from the existing fetch-based API services to the new unified Axios-based API client. The migration is designed to be **incremental and backward compatible**.

## Current Status

### ✅ Completed
- **Core Infrastructure**: Unified Axios client with interceptors
- **Media Service**: Fully migrated with backward compatibility
- **Configuration**: Centralized API configuration
- **Error Handling**: Unified error handling and logging
- **Types**: Complete TypeScript support

### 🚧 In Progress
- **Media Service**: Proof of concept complete, ready for testing

### 📋 Planned
- User Service migration
- Admin API Service migration
- External API Service migration
- BioVision API Config migration

## Migration Strategy

### Phase 1: Foundation (✅ Complete)
1. Install Axios dependency
2. Create unified client infrastructure
3. Implement interceptors and error handling
4. Create backward compatibility wrappers

### Phase 2: Service Migration (🚧 Current)
1. **Media Service** (Current proof of concept)
2. User Service
3. Admin API Service
4. External API Service
5. BioVision API Config

### Phase 3: Optimization (📋 Future)
1. Remove duplicate code
2. Optimize bundle size
3. Add advanced features (caching, etc.)

## Media Service Migration

### Before (Original)
```typescript
import { mediaService } from '@/lib/api/mediaService';

// Upload file
const result = await mediaService.uploadFile(file, 'image');

// Get files
const files = await mediaService.getFiles({ page: 1, limit: 10 });
```

### After (Unified - Option 1: Direct)
```typescript
import { unifiedMediaService } from '@/lib/api/services/media.service';

// Upload file
const result = await unifiedMediaService.uploadFile({ file, category: 'image' });

// Get files
const files = await unifiedMediaService.getFiles({ page: 1, limit: 10 });
```

### After (Unified - Option 2: Backward Compatible)
```typescript
import { mediaService } from '@/lib/api/mediaService.unified';

// Same API as before - no changes needed!
const result = await mediaService.uploadFile(file, 'image');
const files = await mediaService.getFiles({ page: 1, limit: 10 });
```

## Key Benefits

### 🔧 Unified Configuration
- Single source of truth for all API endpoints
- Environment-based configuration
- Service-specific overrides

### 🔐 Enhanced Authentication
- Automatic token injection
- Token refresh logic
- Service-specific API key management

### 🛡️ Better Error Handling
- Unified error response format
- Automatic retry with exponential backoff
- Network error detection

### 📊 Improved Observability
- Request/response logging (development only)
- Performance metrics
- Error tracking with context

### 🚀 Performance
- Request deduplication
- Response caching (future)
- Bundle size optimization

## Configuration

### Environment Variables
```bash
# Required
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_MEDIA_SERVICE_URL=http://68.183.45.149:5000

# Optional (with defaults)
NEXT_PUBLIC_USER_SERVICE_URL=http://68.183.45.149:5000
NEXT_PUBLIC_AUDIT_SERVICE_URL=http://68.183.45.149:5000
NEXT_PUBLIC_NOTIFICATION_SERVICE_URL=http://68.183.45.149:5000
NEXT_PUBLIC_SUPPORT_SERVICE_URL=http://68.183.45.149:5000

# API Keys (optional)
NEXT_PUBLIC_USER_SERVICE_API_KEY=your_key_here
NEXT_PUBLIC_AUDIT_SERVICE_API_KEY=your_key_here
# ... etc
```

### Service Configuration
```typescript
import { API_CONFIG } from '@/lib/api/client/config';

// Access service configurations
console.log(API_CONFIG.services.mediaService.baseURL);
console.log(API_CONFIG.global.enableLogging);
```

## Usage Examples

### Direct Client Usage
```typescript
import { unifiedApiClient } from '@/lib/api/client';

// GET request
const response = await unifiedApiClient.get('mediaService', '/api/v1/media');

// POST request with file upload
const formData = new FormData();
formData.append('file', file);
const uploadResponse = await unifiedApiClient.post('mediaService', '/api/v1/media/upload', formData);

// Custom configuration
const customResponse = await unifiedApiClient.get('mediaService', '/api/v1/media', {
  timeout: 60000,
  skipLogging: true,
});
```

### Service-Specific Usage
```typescript
import { unifiedMediaService } from '@/lib/api/services/media.service';

// Type-safe methods
const uploadResult = await unifiedMediaService.uploadFile({
  file: selectedFile,
  category: 'image',
  entityType: 'content',
  entityId: 'content-123',
});

// Helper functions
import { mediaHelpers } from '@/lib/api/services/media.service';

if (mediaHelpers.isFileTypeSupported(file)) {
  const category = mediaHelpers.getFileCategory(file);
  const sizeValidation = mediaHelpers.validateFileSize(file, 10); // 10MB max

  if (sizeValidation.valid) {
    await unifiedMediaService.uploadFile({ file, category });
  }
}
```

## Error Handling

### Unified Error Format
```typescript
try {
  const result = await unifiedMediaService.uploadFile({ file });
} catch (error: ApiError) {
  console.error('Upload failed:', {
    message: error.message,
    status: error.status,
    service: error.service,
    details: error.details,
  });

  // Handle specific errors
  if (error.status === 413) {
    alert('File too large');
  } else if (error.status === 415) {
    alert('Unsupported file type');
  } else {
    alert('Upload failed: ' + error.message);
  }
}
```

## Testing

### Unit Tests
```bash
# Run media service tests
npm test lib/api/__tests__/media-service.test.ts
```

### Integration Tests
```typescript
// Test with actual service (when available)
import { unifiedMediaService } from '@/lib/api/services/media.service';

const testFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
const result = await unifiedMediaService.uploadFile({ file: testFile });
expect(result.success).toBe(true);
```

## Troubleshooting

### Common Issues

#### 1. CORS Errors
- Ensure media service allows requests from your domain
- Check that credentials are set to 'omit' in configuration

#### 2. File Upload Failures
- Verify file size limits (default 50MB)
- Check supported file types
- Ensure FormData is properly constructed

#### 3. Authentication Issues
- Verify token is stored in localStorage
- Check token expiration
- Ensure service requires authentication is configured correctly

#### 4. Network Timeouts
- Increase timeout for large file uploads
- Check service availability
- Verify network connectivity

### Debug Mode
```typescript
// Enable detailed logging in development
import { API_CONFIG } from '@/lib/api/client/config';

// Logging is automatically enabled in development
// Check browser console for detailed request/response logs
```

## Next Steps

1. **Test Media Service**: Verify the migrated media service works correctly
2. **Gradual Adoption**: Start using the unified client in new code
3. **Service Migration**: Migrate other services one by one
4. **Performance Monitoring**: Monitor request success rates and performance
5. **Optimization**: Remove duplicate code and optimize bundle size

## Support

For questions or issues with the migration:
1. Check this guide first
2. Review the test files for usage examples
3. Check browser console for detailed error logs
4. Verify environment configuration
