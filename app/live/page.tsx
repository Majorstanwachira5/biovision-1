'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, ShoppingCart, FileText, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import biovisionService from '@/lib/api/biovisionService';
import type { Product, ProductCategory, Outlet, Event, Content } from '@/types/biovisionApi';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export default function LiveBioVisionPage() {
  const [healthStatus, setHealthStatus] = useState<ApiState<any>>({ data: null, loading: true, error: null });
  const [categories, setCategories] = useState<ApiState<ProductCategory[]>>({ data: null, loading: true, error: null });
  const [products, setProducts] = useState<ApiState<Product[]>>({ data: null, loading: true, error: null });
  const [outlets, setOutlets] = useState<ApiState<Outlet[]>>({ data: null, loading: true, error: null });
  const [events, setEvents] = useState<ApiState<Event[]>>({ data: null, loading: true, error: null });

  // Load all data on component mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    // Load health status
    try {
      const healthResponse = await biovisionService.health.checkHealth();
      setHealthStatus({
        data: healthResponse.success ? healthResponse.data : null,
        loading: false,
        error: healthResponse.success ? null : healthResponse.error || 'Health check failed'
      });
    } catch (error) {
      setHealthStatus({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Load categories
    try {
      const categoriesResponse = await biovisionService.productCategories.getCategories();
      setCategories({
        data: categoriesResponse.success ? (categoriesResponse.data || []) : [],
        loading: false,
        error: categoriesResponse.success ? null : categoriesResponse.error || 'Failed to load categories'
      });
    } catch (error) {
      setCategories({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Load products
    try {
      const productsResponse = await biovisionService.products.getProducts({ pageSize: 6 });
      setProducts({
        data: productsResponse.success ? (productsResponse.data || []) : [],
        loading: false,
        error: productsResponse.success ? null : productsResponse.error || 'Failed to load products'
      });
    } catch (error) {
      setProducts({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Load outlets
    try {
      const outletsResponse = await biovisionService.outlets.getOutlets();
      setOutlets({
        data: outletsResponse.success ? (outletsResponse.data || []) : [],
        loading: false,
        error: outletsResponse.success ? null : outletsResponse.error || 'Failed to load outlets'
      });
    } catch (error) {
      setOutlets({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Load events
    try {
      const eventsResponse = await biovisionService.events.getEvents();
      setEvents({
        data: eventsResponse.success ? (eventsResponse.data || []) : [],
        loading: false,
        error: eventsResponse.success ? null : eventsResponse.error || 'Failed to load events'
      });
    } catch (error) {
      setEvents({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-green-600" />
    </div>
  );

  const ErrorMessage = ({ message }: { message: string }) => (
    <div className="flex items-center justify-center p-4 text-red-600 bg-red-50 rounded-lg">
      <AlertCircle className="h-5 w-5 mr-2" />
      <span className="text-sm">{message}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">B</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">BioVision</h1>
                  <p className="text-sm text-gray-600">Live Data Dashboard</p>
                </div>
              </div>
            </div>
            
            {/* API Status Indicator */}
            <div className="flex items-center space-x-2">
              {healthStatus.loading ? (
                <div className="flex items-center space-x-2 text-gray-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Checking API...</span>
                </div>
              ) : healthStatus.error ? (
                <div className="flex items-center space-x-2 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">API Error</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-green-600">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <span className="text-sm">API Connected</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to BioVision Live Dashboard
          </h2>
          <p className="text-gray-600">
            Displaying real-time data from the BioVision API service
          </p>
        </div>

        {/* API Health Status */}
        <div className="mb-8 p-6 bg-white rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            API Health Status
          </h3>
          {healthStatus.loading && <LoadingSpinner />}
          {healthStatus.error && <ErrorMessage message={healthStatus.error} />}
          {healthStatus.data && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-lg font-semibold text-green-800">API Status</div>
                <div className="text-green-600">{healthStatus.data.status}</div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-lg font-semibold text-blue-800">Database</div>
                <div className="text-blue-600">{healthStatus.data.db}</div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="text-lg font-semibold text-purple-800">Redis</div>
                <div className="text-purple-600">{healthStatus.data.redis}</div>
              </div>
            </div>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="p-6 bg-white rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Product Categories</p>
                <p className="text-3xl font-bold text-gray-900">
                  {categories.loading ? '...' : categories.error ? '0' : (categories.data?.length || 0)}
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Products</p>
                <p className="text-3xl font-bold text-gray-900">
                  {products.loading ? '...' : products.error ? '0' : (products.data?.length || 0)}
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Outlets</p>
                <p className="text-3xl font-bold text-gray-900">
                  {outlets.loading ? '...' : outlets.error ? '0' : (outlets.data?.length || 0)}
                </p>
              </div>
              <MapPin className="h-8 w-8 text-orange-600" />
            </div>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Events</p>
                <p className="text-3xl font-bold text-gray-900">
                  {events.loading ? '...' : events.error ? '0' : (events.data?.length || 0)}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Product Categories */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Product Categories</h3>
            <span className="text-sm text-gray-500">Real-time data from API</span>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            {categories.loading && <LoadingSpinner />}
            {categories.error && <ErrorMessage message={categories.error} />}
            {categories.data && categories.data.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.data.map((category) => (
                  <div key={category.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <h4 className="font-medium text-gray-900">{category.name}</h4>
                    {category.description && (
                      <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                    )}
                    <div className="mt-2 flex items-center text-xs text-gray-500">
                      <span>ID: {category.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {categories.data && categories.data.length === 0 && (
              <p className="text-gray-500 text-center py-4">No categories found</p>
            )}
          </div>
        </div>

        {/* Products */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Products</h3>
            <span className="text-sm text-gray-500">Showing latest products</span>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            {products.loading && <LoadingSpinner />}
            {products.error && <ErrorMessage message={products.error} />}
            {products.data && products.data.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.data.map((product) => (
                  <div key={product.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h4 className="font-semibold text-gray-900 mb-2">{product.name}</h4>
                    {product.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                    )}
                    {product.short_description && (
                      <p className="text-xs text-gray-500 mb-2">{product.short_description}</p>
                    )}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Category: {product.categoryId}</span>
                        <span>ID: {product.id}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {products.data && products.data.length === 0 && (
              <p className="text-gray-500 text-center py-4">No products found</p>
            )}
          </div>
        </div>

        {/* Outlets */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Store Outlets</h3>
            <span className="text-sm text-gray-500">Live outlet locations</span>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            {outlets.loading && <LoadingSpinner />}
            {outlets.error && <ErrorMessage message={outlets.error} />}
            {outlets.data && outlets.data.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {outlets.data.map((outlet) => (
                  <div key={outlet.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{outlet.name}</h4>
                        {outlet.description && (
                          <p className="text-sm text-gray-600 mt-1">{outlet.description}</p>
                        )}
                      </div>
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    
                    {outlet.address && (
                      <p className="text-sm text-gray-600 mb-2">📍 {outlet.address}</p>
                    )}
                    
                    {outlet.region && (
                      <p className="text-sm text-gray-600 mb-2">🌍 {outlet.region}</p>
                    )}
                    
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Lat: {outlet.latitude}, Lng: {outlet.longitude}</span>
                        <span>ID: {outlet.id}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {outlets.data && outlets.data.length === 0 && (
              <p className="text-gray-500 text-center py-4">No outlets found</p>
            )}
          </div>
        </div>

        {/* Events */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Events</h3>
            <span className="text-sm text-gray-500">Upcoming events</span>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            {events.loading && <LoadingSpinner />}
            {events.error && <ErrorMessage message={events.error} />}
            {events.data && events.data.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.data.map((event) => (
                  <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-gray-900">{event.title}</h4>
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    
                    {event.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{event.description}</p>
                    )}
                    
                    {event.location && (
                      <p className="text-sm text-gray-600 mb-2">📍 {event.location}</p>
                    )}
                    
                    {event.startDate && (
                      <p className="text-sm text-gray-600 mb-2">
                        📅 {new Date(event.startDate).toLocaleDateString()}
                      </p>
                    )}
                    
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Category: {event.categoryId}</span>
                        <span>ID: {event.id}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {events.data && events.data.length === 0 && (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No events scheduled at the moment</p>
                <p className="text-sm text-gray-400 mt-1">Check back later for updates</p>
              </div>
            )}
          </div>
        </div>

        {/* API Information */}
        <div className="mt-8 p-6 bg-gray-100 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">API Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600"><strong>Base URL:</strong> {biovisionService.config.baseUrl}</p>
              <p className="text-gray-600"><strong>API Key:</strong> {biovisionService.config.apiKey ? 'Configured ✓' : 'Not configured ✗'}</p>
            </div>
            <div>
              <p className="text-gray-600"><strong>Timeout:</strong> {biovisionService.config.timeout}ms</p>
              <p className="text-gray-600"><strong>Last Updated:</strong> {new Date().toLocaleTimeString()}</p>
            </div>
          </div>
          
          <div className="mt-4 flex items-center space-x-4">
            <button 
              onClick={loadAllData}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
            >
              Refresh Data
            </button>
            <a 
              href="/api/biovision/health" 
              target="_blank"
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm inline-flex items-center"
            >
              Test API
              <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              © 2024 BioVision. Live data powered by real API.
            </p>
            <p className="text-sm text-gray-500">
              Last sync: {new Date().toLocaleString()}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}