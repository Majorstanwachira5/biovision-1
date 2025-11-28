"use client";

import { useState } from 'react';
import { biovisionApi } from '@/lib/api-config'; // Import biovisionApi directly

export default function TestUploadPage() {
  const [uploadResult, setUploadResult] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadResult('Uploading...');

    try {
      console.log('Starting upload test for file:', file.name, 'size:', file.size, 'type:', file.type);
      
      const result = await biovisionApi.uploadMedia(file, 'general');
      
      console.log('Upload successful:', result);
      setUploadResult(`SUCCESS: ${JSON.stringify(result, null, 2)}`);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadResult(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Media Upload Test</h1>
      
      <div className="space-y-6">
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">File Upload Test</h2>
          <input 
            type="file" 
            onChange={handleFileUpload}
            accept="image/*"
            className="mb-4 block"
            disabled={isUploading}
          />
        </div>

        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Result</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
            {uploadResult || 'No upload attempted yet...'}
          </pre>
        </div>

        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Environment Info</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm">
            {JSON.stringify({
              API_BASE_URL: API_CONFIG.API_SERVICE.BASE_URL,
              NODE_ENV: process.env.NODE_ENV,
              CURRENT_ORIGIN: typeof window !== 'undefined' ? window.location.origin : 'server-side'
            }, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}