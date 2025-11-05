// Upload optimization utilities
export const uploadUtils = {
  // Compress image before upload
  compressImage: (file: File, maxWidth: number = 1920, quality: number = 0.8): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              resolve(file); // Fallback to original
            }
          },
          file.type,
          quality
        );
      };
      
      img.src = URL.createObjectURL(file);
    });
  },

  // Check if file needs compression
  shouldCompress: (file: File): boolean => {
    const isImage = file.type.startsWith('image/');
    const isLarge = file.size > 2 * 1024 * 1024; // 2MB
    return isImage && isLarge;
  },

  // Validate file before upload
  validateFile: (file: File, allowedTypes: string[], maxSize: number): { valid: boolean; error?: string } => {
    // Check file type
    if (!allowedTypes.some(type => file.type.match(type.replace('*', '.*')))) {
      return { valid: false, error: `File type ${file.type} is not allowed` };
    }

    // Check file size
    if (file.size > maxSize) {
      return { 
        valid: false, 
        error: `File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds maximum ${(maxSize / 1024 / 1024).toFixed(2)}MB` 
      };
    }

    return { valid: true };
  },

  // Format file size for display
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Create optimized FormData
  createOptimizedFormData: async (file: File, category: string, metadata?: Record<string, any>): Promise<FormData> => {
    let processedFile = file;
    
    // Compress image if needed
    if (uploadUtils.shouldCompress(file)) {
      console.log('Compressing image:', file.name, 'original size:', uploadUtils.formatFileSize(file.size));
      processedFile = await uploadUtils.compressImage(file);
      console.log('Compressed to:', uploadUtils.formatFileSize(processedFile.size));
    }
    
    const formData = new FormData();
    formData.append('file', processedFile);
    formData.append('category', category);
    
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    
    return formData;
  }
};