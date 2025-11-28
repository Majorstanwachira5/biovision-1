'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import biovisionApi from '@/lib/api/biovisionService'; // Assuming biovisionService now imports from api-config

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
    testBiovisionService(); // Only test via the unified service
  }, []);

  const testBiovisionService = async () => {
    log('Testing BioVision Service (Unified API)...');
    
    try {
      log('Testing products...');
      const productsResult = await biovisionApi.getProducts();
      if(productsResult.success) {
        log(`Products API Success: Found ${productsResult.data?.length || 0} products`);
        setProducts({ data: productsResult.data || [] });
      } else {
        throw new Error(productsResult.message || "Failed to fetch products");
      }

      log('Testing categories...');
      // Assuming a getProductCategories method exists or is handled
      // For now, let's assume getCategories is available on productCategories or directly on biovisionApi
      const categoriesResult = await biovisionApi.getProductCategories(); // Assuming this method now exists
      if(categoriesResult.success) {
        log(`Categories API Success: Found ${categoriesResult.data?.length || 0} categories`);
        setCategories({ data: categoriesResult.data || [] });
      } else {
        throw new Error(categoriesResult.message || "Failed to fetch categories");
      }

      log('All BioVision service tests completed successfully!');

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
            onClick={testBiovisionService}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Run Unified API Test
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