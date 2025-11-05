'use client';

import React, { useState, useEffect } from 'react';
import biovisionService from '@/lib/api/biovisionService';
import type { Product, ProductCategory, Outlet, Event } from '@/types/biovisionApi';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export default function BioVisionApiExample() {
  const [products, setProducts] = useState<ApiState<Product[]>>({ data: null, loading: false, error: null });
  const [categories, setCategories] = useState<ApiState<ProductCategory[]>>({ data: null, loading: false, error: null });
  const [outlets, setOutlets] = useState<ApiState<Outlet[]>>({ data: null, loading: false, error: null });
  const [events, setEvents] = useState<ApiState<Event[]>>({ data: null, loading: false, error: null });
  const [health, setHealth] = useState<ApiState<any>>({ data: null, loading: false, error: null });

  // Health check function
  const checkHealth = async () => {
    setHealth({ data: null, loading: true, error: null });
    try {
      const response = await biovisionService.health.checkHealth();
      if (response.success) {
        setHealth({ data: response.data, loading: false, error: null });
      } else {
        setHealth({ data: null, loading: false, error: response.error || 'Health check failed' });
      }
    } catch (error) {
      setHealth({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  // Load product categories
  const loadCategories = async () => {
    setCategories({ data: null, loading: true, error: null });
    try {
      const response = await biovisionService.productCategories.getCategories();
      if (response.success) {
        setCategories({ data: response.data || [], loading: false, error: null });
      } else {
        setCategories({ data: null, loading: false, error: response.error || 'Failed to load categories' });
      }
    } catch (error) {
      setCategories({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  // Load products
  const loadProducts = async () => {
    setProducts({ data: null, loading: true, error: null });
    try {
      const response = await biovisionService.products.getProducts({ pageSize: 10 });
      if (response.success) {
        setProducts({ data: response.data || [], loading: false, error: null });
      } else {
        setProducts({ data: null, loading: false, error: response.error || 'Failed to load products' });
      }
    } catch (error) {
      setProducts({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  // Load outlets
  const loadOutlets = async () => {
    setOutlets({ data: null, loading: true, error: null });
    try {
      const response = await biovisionService.outlets.getOutlets();
      if (response.success) {
        setOutlets({ data: response.data || [], loading: false, error: null });
      } else {
        setOutlets({ data: null, loading: false, error: response.error || 'Failed to load outlets' });
      }
    } catch (error) {
      setOutlets({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  // Load events
  const loadEvents = async () => {
    setEvents({ data: null, loading: true, error: null });
    try {
      const response = await biovisionService.events.getEvents();
      if (response.success) {
        setEvents({ data: response.data || [], loading: false, error: null });
      } else {
        setEvents({ data: null, loading: false, error: response.error || 'Failed to load events' });
      }
    } catch (error) {
      setEvents({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  // Load health check on component mount
  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">BioVision API Integration Example</h1>
      
      {/* Health Check Section */}
      <div className="mb-8 p-4 border rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">API Health Check</h2>
          <button
            onClick={checkHealth}
            disabled={health.loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {health.loading ? 'Checking...' : 'Check Health'}
          </button>
        </div>
        
        {health.loading && <p className="text-gray-600">Checking API health...</p>}
        {health.error && <p className="text-red-600">Error: {health.error}</p>}
        {health.data && (
          <div className="bg-green-50 p-3 rounded">
            <p className="text-green-800">✅ API Status: {health.data.status}</p>
            <p className="text-green-800">Database: {health.data.db}</p>
            <p className="text-green-800">Redis: {health.data.redis}</p>
          </div>
        )}
      </div>

      {/* API Test Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <button
          onClick={loadCategories}
          disabled={categories.loading}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {categories.loading ? 'Loading...' : 'Load Categories'}
        </button>
        
        <button
          onClick={loadProducts}
          disabled={products.loading}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          {products.loading ? 'Loading...' : 'Load Products'}
        </button>
        
        <button
          onClick={loadOutlets}
          disabled={outlets.loading}
          className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
        >
          {outlets.loading ? 'Loading...' : 'Load Outlets'}
        </button>
        
        <button
          onClick={loadEvents}
          disabled={events.loading}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
        >
          {events.loading ? 'Loading...' : 'Load Events'}
        </button>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Product Categories */}
        <div className="p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Product Categories</h3>
          {categories.loading && <p className="text-gray-600">Loading categories...</p>}
          {categories.error && <p className="text-red-600">Error: {categories.error}</p>}
          {categories.data && (
            <div>
              <p className="text-sm text-gray-600 mb-2">Found {categories.data.length} categories</p>
              <div className="max-h-40 overflow-y-auto">
                {categories.data.map((category: ProductCategory) => (
                  <div key={category.id} className="mb-2 p-2 bg-gray-50 rounded">
                    <p className="font-medium">{category.name}</p>
                    {category.description && <p className="text-sm text-gray-600">{category.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Products */}
        <div className="p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Products</h3>
          {products.loading && <p className="text-gray-600">Loading products...</p>}
          {products.error && <p className="text-red-600">Error: {products.error}</p>}
          {products.data && (
            <div>
              <p className="text-sm text-gray-600 mb-2">Found {products.data.length} products</p>
              <div className="max-h-40 overflow-y-auto">
                {products.data.map((product: Product) => (
                  <div key={product.id} className="mb-2 p-2 bg-gray-50 rounded">
                    <p className="font-medium">{product.name}</p>
                    {product.description && <p className="text-sm text-gray-600 truncate">{product.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Outlets */}
        <div className="p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Outlets</h3>
          {outlets.loading && <p className="text-gray-600">Loading outlets...</p>}
          {outlets.error && <p className="text-red-600">Error: {outlets.error}</p>}
          {outlets.data && (
            <div>
              <p className="text-sm text-gray-600 mb-2">Found {outlets.data.length} outlets</p>
              <div className="max-h-40 overflow-y-auto">
                {outlets.data.map((outlet: Outlet) => (
                  <div key={outlet.id} className="mb-2 p-2 bg-gray-50 rounded">
                    <p className="font-medium">{outlet.name}</p>
                    {outlet.address && <p className="text-sm text-gray-600">{outlet.address}</p>}
                    <p className="text-xs text-gray-500">
                      Lat: {outlet.latitude}, Lng: {outlet.longitude}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Events */}
        <div className="p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Events</h3>
          {events.loading && <p className="text-gray-600">Loading events...</p>}
          {events.error && <p className="text-red-600">Error: {events.error}</p>}
          {events.data && (
            <div>
              <p className="text-sm text-gray-600 mb-2">Found {events.data.length} events</p>
              {events.data.length === 0 ? (
                <p className="text-gray-500 italic">No events found</p>
              ) : (
                <div className="max-h-40 overflow-y-auto">
                  {events.data.map((event: Event) => (
                    <div key={event.id} className="mb-2 p-2 bg-gray-50 rounded">
                      <p className="font-medium">{event.title}</p>
                      {event.description && <p className="text-sm text-gray-600 truncate">{event.description}</p>}
                      {event.startDate && (
                        <p className="text-xs text-gray-500">
                          {new Date(event.startDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* API Configuration */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">API Configuration</h3>
        <div className="text-sm text-gray-700">
          <p><strong>Base URL:</strong> {biovisionService.config.baseUrl}</p>
          <p><strong>API Key:</strong> {biovisionService.config.apiKey ? '✓ Configured' : '✗ Not configured'}</p>
          <p><strong>Timeout:</strong> {biovisionService.config.timeout}ms</p>
        </div>
      </div>
    </div>
  );
}