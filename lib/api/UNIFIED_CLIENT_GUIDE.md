# Unified API Client Guide

## Purpose

The Unified API Client provides a **single, consistent way** to interact with all backend services while maintaining **100% backward compatibility** with existing code.

### Key Benefits
- **Centralized configuration** - One place to manage all API endpoints
- **Consistent error handling** - Unified error format across all services
- **Better debugging** - Automatic request/response logging in development
- **Enhanced reliability** - Built-in retry logic and timeout management
- **Type safety** - Full TypeScript support throughout

## How Services Should Use It

### Option 1: Keep Existing Code (Recommended for Now)
```typescript
// Your existing imports continue to work unchanged
import { mediaService } from '@/lib/api/mediaService';

// All existing method calls work exactly the same
const result = await mediaService.uploadFile(file, 'image');
const files = await mediaService.getFiles({ page: 1, limit: 10 });
```

### Option 2: Use Unified Service (For New Features)
```typescript
// Enhanced unified service with better error handling
import { unifiedMediaService } from '@/lib/api/services/media.service';

const result = await unifiedMediaService.uploadFile({
  file,
  category: 'image',
  entityType: 'content',
  entityId: 'content-123'
});
```

### Option 3: Direct Client Access (Advanced Use Cases)
```typescript
// Direct access to Axios client for custom requests
import { unifiedApiClient } from '@/lib/api/client';

const response = await unifiedApiClient.post(
  'mediaService',
  '/media/upload',
  formData
);
```

## Important Constraints

### 🚨 **Do Not Break Existing Code**
- Always maintain backward compatibility
- Test thoroughly before changing any existing imports
- Use Option 1 (existing imports) for all current functionality

### 🔧 **Configuration Requirements**
```bash
# Required environment variables
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_MEDIA_SERVICE_URL=http://68.183.45.149:5000

# Optional service URLs (with defaults)
NEXT_PUBLIC_USER_SERVICE_URL=http://68.183.45.149:5000
NEXT_PUBLIC_AUDIT_SERVICE_URL=http://68.183.45.149:5000
```

### 📝 **Development vs Production**
- **Development**: Detailed request/response logging enabled
- **Production**: Minimal logging for performance
- **Error handling**: Enhanced messages in both environments

## Patterns to Follow

### ✅ **Good Patterns**

#### Gradual Migration
```typescript
// Start with existing imports
import { mediaService } from '@/lib/api/mediaService';

// Later, migrate to unified service for new features
import { unifiedMediaService } from '@/lib/api/services/media.service';
```

#### Error Handling
```typescript
try {
  const result = await mediaService.uploadFile(file, 'image');
  // Handle success
} catch (error) {
  // Enhanced error messages automatically provided
  console.error('Upload failed:', error.message);

  // Check for specific error types
  if (error.status === 413) {
    alert('File too large');
  } else if (error.status === 415) {
    alert('Unsupported file type');
  }
}
```

#### Configuration Access
```typescript
import { API_CONFIG } from '@/lib/api/client/config';

// Check service configuration
console.log('Media service URL:', API_CONFIG.services.mediaService.baseURL);
console.log('Timeout:', API_CONFIG.services.mediaService.timeout);
```

### ❌ **Avoid These Patterns**

#### Don't Change Existing Imports Unnecessarily
```typescript
// ❌ Don't do this unless you have a specific reason
// import { mediaService } from '@/lib/api/mediaService.unified';

// ✅ Keep existing imports working
import { mediaService } from '@/lib/api/mediaService';
```

#### Don't Bypass Error Handling
```typescript
// ❌ Don't catch and ignore errors
try {
  await mediaService.uploadFile(file);
} catch (error) {
  // Don't ignore errors silently
}

// ✅ Handle errors appropriately
try {
  await mediaService.uploadFile(file);
} catch (error) {
  console.error('Upload failed:', error.message);
  // Show user-friendly message
}
```

## Service-Specific Notes

### Media Service
- **Status**: ✅ Fully migrated and tested
- **Backward compatibility**: 100% maintained
- **Enhanced features**: Better error messages, configurable timeouts
- **Usage**: Continue using existing imports, no changes needed

### Other Services
- **Status**: 🚧 Not yet migrated
- **Current approach**: Continue using existing implementations
- **Future**: Will be migrated incrementally with same compatibility guarantees

## Troubleshooting

### Common Issues

#### Environment Variables Not Set
```bash
# Check your .env file has required variables
NEXT_PUBLIC_MEDIA_SERVICE_URL=http://68.183.45.149:5000
```

#### TypeScript Errors
```typescript
// Make sure you're importing from the correct path
import { mediaService } from '@/lib/api/mediaService'; // ✅ Correct
import { mediaService } from '@/lib/api/mediaService.unified'; // ⚠️ Only if needed
```

#### Network Errors
- Check service URLs in configuration
- Verify services are running and accessible
- Check browser console for detailed error logs (development only)

### Debug Mode
In development, the unified client automatically logs:
- Request details (method, URL, headers)
- Response status and timing
- Error details with context

Check your browser console for detailed information.

## Migration Timeline

### Phase 1: Foundation ✅ Complete
- Unified client infrastructure
- Media service migration
- Backward compatibility wrappers

### Phase 2: Validation 🚧 Current
- Deploy media service changes
- Test in target environment
- Verify no regressions

### Phase 3: Expansion 📋 Future
- Migrate additional services one by one
- Maintain same compatibility guarantees
- Gradual adoption of enhanced features

## Questions?

For questions about the unified API client:
1. Check this guide first
2. Review the migration guide (`lib/api/MIGRATION_GUIDE.md`)
3. Check browser console for error details
4. Verify environment configuration

## Key Takeaways

- ✅ **Existing code continues to work unchanged**
- ✅ **Enhanced error handling and logging**
- ✅ **Better configuration management**
- ✅ **Type safety throughout**
- ✅ **Production-ready reliability**
- ✅ **Gradual migration path available**
