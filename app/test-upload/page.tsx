"use client";

import { useState } from 'react';
import { mediaService } from '@/lib/api/mediaService';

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
      
      // Test basic upload
      const result = await mediaService.uploadFile(file, 'image');
      
      console.log('Upload successful:', result);
      setUploadResult(`SUCCESS: ${JSON.stringify(result, null, 2)}`);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadResult(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsUploading(false);
    }
  };

  const testDirectFetch = async () => {
    setIsUploading(true);
    setUploadResult('Testing direct fetch...');

    try {
      // Create a simple test file
      const testFileContent = 'test image data';
      const blob = new Blob([testFileContent], { type: 'image/png' });
      const testFile = new File([blob], 'test.png', { type: 'image/png' });
      
      const formData = new FormData();
      formData.append('file', testFile);
      
      console.log('FormData entries:', Array.from(formData.entries()));
      
      // Test direct fetch with a real file
      const response = await fetch('http://139.59.165.92:5015/api/v1/media/upload', {
        method: 'POST',
        mode: 'cors',
        body: formData
        // Explicitly NOT setting Content-Type - let browser handle it
      });

      console.log('Direct fetch response status:', response.status);
      console.log('Direct fetch response headers:', Object.fromEntries(response.headers.entries()));
      const text = await response.text();
      console.log('Direct fetch response text:', text);
      
      setUploadResult(`Direct fetch - Status: ${response.status}, Response: ${text}`);
    } catch (error) {
      console.error('Direct fetch failed:', error);
      setUploadResult(`Direct fetch ERROR: ${error instanceof Error ? error.message : String(error)}`);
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
          <button
            onClick={testDirectFetch}
            disabled={isUploading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Test Direct Fetch (Empty)
          </button>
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
              MEDIA_SERVICE_URL: process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL,
              NODE_ENV: process.env.NODE_ENV,
              CURRENT_ORIGIN: typeof window !== 'undefined' ? window.location.origin : 'server-side'
            }, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}