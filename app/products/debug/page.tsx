'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProductsDebugPage() {
  const [status, setStatus] = useState('Initializing...');
  const [products, setProducts] = useState<{ data: any[] } | null>(null);
  const [categories, setCategories] = useState<{ data: any[] } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const log = (message: string, data?: any) => {
    console.log(`[DEBUG] ${message}`, data);
    setStatus(prev => `${prev}\n${message}`);
  };

  const addError = (error: string) => {
    console.error(`[ERROR] ${error}`);
    setErrors(prev => [...prev, error]);
  };

  useEffect(() => {
    testAPIDirectly();
  }, []);

  const testAPIDirectly = async () => {
    log('Starting direct API test...');
    
    const API_BASE_URL = 'http://139.59.165.92:5017';
    const API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

    try {
      // Test Health API
      log('Testing Health API...');
      const healthResponse = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'X-API-Key': API_KEY,
          'Content-Type': 'application/json'
        },
        mode: 'cors'
      });

      if (!healthResponse.ok) {
        throw new Error(`Health API failed: ${healthResponse.status}`);
      }

      const healthData = await healthResponse.json();
      log('Health API Success:', healthData);

      // Test Products API
      log('Testing Products API...');
      const productsResponse = await fetch(`${API_BASE_URL}/api/v1/products`, {
        method: 'GET',
        headers: {
          'X-API-Key': API_KEY,
          'Content-Type': 'application/json'
        },
        mode: 'cors'
      });

      if (!productsResponse.ok) {
        throw new Error(`Products API failed: ${productsResponse.status}`);
      }

      const productsData = await productsResponse.json();
      log(`Products API Success: Found ${productsData.data?.length || 0} products`);
      setProducts(productsData);

      // Test Product Categories API
      log('Testing Product Categories API...');
      const categoriesResponse = await fetch(`${API_BASE_URL}/api/v1/product-categories`, {
        method: 'GET',
        headers: {
          'X-API-Key': API_KEY,
          'Content-Type': 'application/json'
        },
        mode: 'cors'
      });

      if (!categoriesResponse.ok) {
        throw new Error(`Categories API failed: ${categoriesResponse.status}`);
      }

      const categoriesData = await categoriesResponse.json();
      log(`Categories API Success: Found ${categoriesData.data?.length || 0} categories`);
      setCategories(categoriesData);

      log('All API tests completed successfully!');

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      addError(errorMsg);
      log(`Error: ${errorMsg}`);
    }
  };

  const testBiovisionService = async () => {
    log('Testing BioVision Service...');
    
    try {
      // Import the service dynamically to avoid SSR issues
      const biovisionService = (await import('@/lib/api/biovisionService')).default;
      
      log('BioVision service loaded, testing health...');
      const healthResult = await biovisionService.health.checkHealth();
      log('Health result:', healthResult);

      log('Testing products...');
      const productsResult = await biovisionService.products.getProducts();
      log('Products result:', productsResult);

      log('Testing categories...');
      const categoriesResult = await biovisionService.productCategories.getCategories();
      log('Categories result:', categoriesResult);

      log('BioVision service test completed!');

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      addError(errorMsg);
      log(`BioVision Service Error: ${errorMsg}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">BioVision API Debug Page</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <button 
            onClick={testAPIDirectly}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Test API Directly
          </button>
          <button 
            onClick={testBiovisionService}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Test BioVision Service
          </button>
        </div>

        {/* Status Log */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Status Log</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm whitespace-pre-wrap overflow-auto max-h-96">
            {status}
          </pre>
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-red-800 mb-2">Errors:</h3>
            <ul className="list-disc pl-5 space-y-1">
              {errors.map((error, index) => (
                <li key={index} className="text-red-700">{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Products Data */}
        {products && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              Products Data ({products.data?.length || 0} items)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.data?.slice(0, 6).map((product: any, index: number) => (
                <div key={index} className="border rounded p-3 bg-gray-50">
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-sm text-gray-600">{product.short_description}</p>
                  <p className="text-xs text-gray-500 mt-2">ID: {product.id}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categories Data */}
        {categories && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">
              Categories Data ({categories.data?.length || 0} items)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.data?.map((category: any, index: number) => (
                <div key={index} className="border rounded p-3 bg-gray-50">
                  <h3 className="font-semibold">{category.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">ID: {category.id}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}