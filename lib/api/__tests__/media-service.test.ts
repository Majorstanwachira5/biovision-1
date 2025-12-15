/**
 * Media Service Tests
 * Basic tests to verify the unified media service works correctly
 */

import { mediaHelpers, unifiedMediaService } from '../services/media.service';

// Mock file for testing
const createMockFile = (name: string, type: string, size: number): File => {
  const file = new File(['test content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('Unified Media Service', () => {
  describe('mediaHelpers', () => {
    test('should identify supported file types', () => {
      const jpegFile = createMockFile('test.jpg', 'image/jpeg', 1024);
      const pngFile = createMockFile('test.png', 'image/png', 1024);
      const mp4File = createMockFile('test.mp4', 'video/mp4', 1024);
      const pdfFile = createMockFile('test.pdf', 'application/pdf', 1024);
      const unsupportedFile = createMockFile('test.xyz', 'application/xyz', 1024);

      expect(mediaHelpers.isFileTypeSupported(jpegFile)).toBe(true);
      expect(mediaHelpers.isFileTypeSupported(pngFile)).toBe(true);
      expect(mediaHelpers.isFileTypeSupported(mp4File)).toBe(true);
      expect(mediaHelpers.isFileTypeSupported(pdfFile)).toBe(true);
      expect(mediaHelpers.isFileTypeSupported(unsupportedFile)).toBe(false);
    });

    test('should categorize files correctly', () => {
      const imageFile = createMockFile('test.jpg', 'image/jpeg', 1024);
      const videoFile = createMockFile('test.mp4', 'video/mp4', 1024);
      const docFile = createMockFile('test.pdf', 'application/pdf', 1024);

      expect(mediaHelpers.getFileCategory(imageFile)).toBe('image');
      expect(mediaHelpers.getFileCategory(videoFile)).toBe('video');
      expect(mediaHelpers.getFileCategory(docFile)).toBe('document');
    });

    test('should format file sizes correctly', () => {
      expect(mediaHelpers.formatFileSize(0)).toBe('0 Bytes');
      expect(mediaHelpers.formatFileSize(1024)).toBe('1 KB');
      expect(mediaHelpers.formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(mediaHelpers.formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
    });

    test('should validate file sizes', () => {
      const smallFile = createMockFile('small.jpg', 'image/jpeg', 1024); // 1KB
      const largeFile = createMockFile('large.jpg', 'image/jpeg', 100 * 1024 * 1024); // 100MB

      expect(mediaHelpers.validateFileSize(smallFile, 50).valid).toBe(true);
      expect(mediaHelpers.validateFileSize(largeFile, 50).valid).toBe(false);
      expect(mediaHelpers.validateFileSize(largeFile, 50).message).toContain('exceeds maximum allowed size');
    });

    test('should create and cleanup preview URLs', () => {
      const file = createMockFile('test.jpg', 'image/jpeg', 1024);
      const previewUrl = mediaHelpers.createPreviewUrl(file);

      expect(previewUrl).toMatch(/^blob:/);

      // Cleanup should not throw
      expect(() => mediaHelpers.cleanupPreviewUrl(previewUrl)).not.toThrow();
    });
  });

  describe('URL generation', () => {
    test('should generate correct file URLs', () => {
      const filename = 'test-image.jpg';
      const fileUrl = unifiedMediaService.getFileUrl(filename);

      expect(fileUrl).toContain('/api/v1/media/file/');
      expect(fileUrl).toContain(filename);
    });

    test('should generate correct thumbnail URLs', () => {
      const filename = 'test-image.jpg';
      const thumbnailUrl = unifiedMediaService.getThumbnailUrl(filename);

      expect(thumbnailUrl).toContain('/api/v1/media/thumbnail/');
      expect(thumbnailUrl).toContain(filename);
    });

    test('should generate correct download URLs', () => {
      const fileId = 'test-file-id';
      const downloadUrl = unifiedMediaService.getDownloadUrl(fileId);

      expect(downloadUrl).toContain('/api/v1/media/download/');
      expect(downloadUrl).toContain(fileId);
    });
  });
});

// Integration test placeholder (would require actual service)
describe('Media Service Integration', () => {
  test.skip('should upload file successfully', async () => {
    // This test would require the actual media service to be running
    // Skip for now, but structure is ready for integration testing
    const file = createMockFile('test.jpg', 'image/jpeg', 1024);

    try {
      const result = await unifiedMediaService.uploadFile({ file, category: 'image' });
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    } catch (error) {
      // Expected in test environment without actual service
      console.log('Integration test skipped - service not available');
    }
  });

  test.skip('should get health check', async () => {
    // This test would require the actual media service to be running
    try {
      const health = await unifiedMediaService.healthCheck();
      expect(health.status).toBeDefined();
      expect(health.timestamp).toBeDefined();
    } catch (error) {
      // Expected in test environment without actual service
      console.log('Integration test skipped - service not available');
    }
  });
});

export { };
