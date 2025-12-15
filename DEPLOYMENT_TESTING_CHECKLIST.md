# Deployment Testing Checklist

## 🎯 Objective

Deploy and validate the unified media service in the target environment to ensure:
- **Zero regressions** in existing functionality
- **Proper error handling** in production conditions
- **Performance** meets or exceeds current implementation
- **Backward compatibility** is maintained

## 📋 Pre-Deployment Checklist

### ✅ **Environment Configuration**
- [ ] Verify `NEXT_PUBLIC_MEDIA_SERVICE_URL` is set correctly
- [ ] Confirm media service is accessible from target environment
- [ ] Check that CORS is properly configured for the domain
- [ ] Validate API endpoints are responding (use `/media` endpoint)

### ✅ **Code Verification**
- [ ] All TypeScript compilation passes without errors
- [ ] No breaking changes in existing imports
- [ ] Backward compatibility wrapper is in place
- [ ] Original `mediaService.ts` file is preserved

### ✅ **Dependencies**
- [ ] Axios dependency is installed (`^1.13.2`)
- [ ] No conflicts with existing HTTP client libraries
- [ ] Bundle size impact is acceptable

## 🧪 Deployment Testing Plan

### **Phase 1: Smoke Tests** (5 minutes)
Test basic functionality immediately after deployment:

```bash
# 1. Check service accessibility
curl http://68.183.45.149:5000/media

# 2. Verify CORS headers
curl -H "Origin: https://your-domain.com" \
     -H "Access-Control-Request-Method: GET" \
     -X OPTIONS http://68.183.45.149:5000/media

# 3. Test health endpoint
curl http://68.183.45.149:5000/
```

### **Phase 2: Component Integration Tests** (15 minutes)
Test with actual UI components that use media service:

#### **Media Upload Components**
- [ ] Test file upload in `MediaUploader` component
- [ ] Verify file validation (size, type) works correctly
- [ ] Check error messages are user-friendly
- [ ] Confirm progress indicators work

#### **Media Gallery Components**
- [ ] Test media listing in `MediaGallery` component
- [ ] Verify pagination works correctly
- [ ] Check image thumbnails load properly
- [ ] Test search and filtering functionality

#### **Admin Media Management**
- [ ] Test media management in admin panel
- [ ] Verify CRUD operations (create, read, update, delete)
- [ ] Check bulk operations work correctly
- [ ] Test media metadata editing

### **Phase 3: Error Handling Tests** (10 minutes)
Verify error scenarios are handled gracefully:

#### **Network Error Scenarios**
- [ ] Disconnect network and test error messages
- [ ] Test with slow network conditions
- [ ] Verify timeout handling (should timeout after 120s for uploads)
- [ ] Check retry logic works for transient failures

#### **File Upload Error Scenarios**
- [ ] Upload oversized file (>50MB) - should show clear error
- [ ] Upload unsupported file type - should show specific error
- [ ] Upload with invalid filename - should handle gracefully
- [ ] Test concurrent uploads - should handle properly

#### **Authentication Error Scenarios**
- [ ] Test with expired token - should clear tokens and redirect
- [ ] Test with invalid token - should handle gracefully
- [ ] Test without token - should work (media service doesn't require auth)

### **Phase 4: Performance Tests** (10 minutes)
Compare performance with previous implementation:

#### **Response Time Benchmarks**
- [ ] Media listing: Should be < 2 seconds
- [ ] File upload (1MB): Should be < 10 seconds
- [ ] File upload (10MB): Should be < 60 seconds
- [ ] Thumbnail generation: Should be < 5 seconds

#### **Memory Usage**
- [ ] Check for memory leaks during file uploads
- [ ] Verify preview URLs are cleaned up properly
- [ ] Monitor browser memory usage during bulk operations

### **Phase 5: Logging and Monitoring** (5 minutes)
Verify logging works correctly in production:

#### **Development Environment**
- [ ] Detailed request/response logs appear in console
- [ ] Error logs include full context and stack traces
- [ ] Performance timing is logged for requests

#### **Production Environment**
- [ ] Minimal logging (no sensitive data in logs)
- [ ] Error logs are concise but informative
- [ ] No console spam or verbose output

## 🔍 Regression Testing

### **Critical User Flows**
Test these exact scenarios that users currently perform:

1. **Content Creation Flow**
   - [ ] Create new content item
   - [ ] Upload featured image
   - [ ] Upload additional images
   - [ ] Save and publish content
   - [ ] Verify images display correctly

2. **Product Management Flow**
   - [ ] Create new product
   - [ ] Upload product images
   - [ ] Set image order and featured image
   - [ ] Save product
   - [ ] Verify product images in storefront

3. **Media Library Management**
   - [ ] Browse media library
   - [ ] Search for specific files
   - [ ] Delete unused files
   - [ ] Bulk operations on multiple files
   - [ ] Download files

### **Edge Cases**
- [ ] Upload files with special characters in names
- [ ] Upload very small files (< 1KB)
- [ ] Upload files with no extension
- [ ] Handle browser refresh during upload
- [ ] Test with multiple browser tabs open

## 📊 Success Criteria

### **Functional Requirements** ✅
- [ ] All existing functionality works unchanged
- [ ] No JavaScript errors in browser console
- [ ] All file uploads complete successfully
- [ ] Media listing and search work correctly
- [ ] Error messages are clear and actionable

### **Performance Requirements** ✅
- [ ] Response times are equal to or better than before
- [ ] File upload speeds are maintained or improved
- [ ] No noticeable UI lag or freezing
- [ ] Memory usage is stable

### **Compatibility Requirements** ✅
- [ ] Works in all supported browsers
- [ ] Mobile responsiveness is maintained
- [ ] No breaking changes for existing components
- [ ] All imports continue to work

## 🚨 Rollback Plan

If any issues are discovered:

### **Immediate Rollback** (< 5 minutes)
1. Revert to previous deployment
2. Restore original `mediaService.ts` imports if changed
3. Verify functionality is restored
4. Document issues found

### **Partial Rollback** (Alternative)
1. Keep unified client infrastructure
2. Switch imports back to original mediaService
3. Investigate and fix issues
4. Re-deploy when ready

## 📋 Post-Deployment Validation

### **24-Hour Monitoring**
- [ ] Monitor error rates in production logs
- [ ] Check user feedback for any issues
- [ ] Verify file upload success rates
- [ ] Monitor API response times

### **1-Week Assessment**
- [ ] Analyze performance metrics
- [ ] Review error patterns and frequency
- [ ] Gather team feedback on developer experience
- [ ] Document any issues and resolutions

## ✅ **Sign-Off Checklist**

Before proceeding to next service migration:

- [ ] **Zero regressions** confirmed in production
- [ ] **Performance** meets or exceeds baseline
- [ ] **Error handling** works correctly in all scenarios
- [ ] **Team feedback** is positive
- [ ] **Monitoring** shows stable operation
- [ ] **Documentation** is complete and accurate

## 📞 **Support Contacts**

If issues arise during deployment:
- Check browser console for detailed error logs
- Review `UNIFIED_CLIENT_GUIDE.md` for troubleshooting
- Verify environment configuration
- Test with original mediaService import as fallback

---

**🎯 Success Indicator**: When all checklist items are complete and no regressions are found, the unified media service is ready for production use and we can proceed with the next service migration.
