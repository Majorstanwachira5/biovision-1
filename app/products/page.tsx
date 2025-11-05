'use client';

import React, { useState, useEffect } from 'react';
import { Search, Grid, List, Loader2, AlertCircle, ShoppingCart, Tag, Package, CheckCircle, Clock, XCircle } from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';

interface ProductItem {
  id: string;
  name: string;
  description: string;
  short_description: string;
  certification_status: 'Certified' | 'Pending' | 'Rejected' | 'Expired';
  certification_body: string;
  certification_id: string;
  certification_valid_until: string;
  created_at: string;
  updated_at: string;
  categoryId?: string;
  price?: number;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const displayLimit = 10;

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('[PRODUCTS] Fetching products from database...');
      const response = await biovisionApi.getProducts();
      const data = response.data;
      console.log('[PRODUCTS] Received products:', data);
      
      if (data && Array.isArray(data)) {
        // Limit to 10 products for the shop page
        const limitedProducts = data.slice(0, displayLimit);
        setProducts(limitedProducts);
        console.log(`[PRODUCTS] Displaying ${limitedProducts.length} products`);
      } else {
        console.warn('[PRODUCTS] No valid products data received');
        setProducts([]);
      }
    } catch (err) {
      console.error('[PRODUCTS] Error loading products:', err);
      setError(err instanceof Error ? err.message : 'Failed to load products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatus(status);
  };

  // Filter products based on search and status
  const filteredProducts = products.filter(product => {
    const matchesSearch = searchQuery === '' || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.short_description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = selectedStatus === 'all' || product.certification_status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Status counts
  const statusCounts = {
    all: products.length,
    Certified: products.filter(p => p.certification_status === 'Certified').length,
    Pending: products.filter(p => p.certification_status === 'Pending').length,
    Rejected: products.filter(p => p.certification_status === 'Rejected').length,
    Expired: products.filter(p => p.certification_status === 'Expired').length
  };

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      <span className="ml-2 text-gray-600">Loading products...</span>
    </div>
  );

  const ErrorMessage = ({ message }: { message: string }) => (
    <div className="flex items-center justify-center p-8 text-red-600 bg-red-50 rounded-lg">
      <AlertCircle className="h-5 w-5 mr-2" />
      <span>{message}</span>
    </div>
  );

  const ProductCard = ({ product }: { product: ProductItem }) => {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'Certified': return 'text-green-600 bg-green-50';
        case 'Pending': return 'text-yellow-600 bg-yellow-50';
        case 'Rejected': return 'text-red-600 bg-red-50';
        case 'Expired': return 'text-gray-600 bg-gray-50';
        default: return 'text-gray-600 bg-gray-50';
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case 'Certified': return <CheckCircle className="h-3 w-3 mr-1" />;
        case 'Pending': return <Clock className="h-3 w-3 mr-1" />;
        case 'Rejected': return <XCircle className="h-3 w-3 mr-1" />;
        case 'Expired': return <AlertCircle className="h-3 w-3 mr-1" />;
        default: return <Package className="h-3 w-3 mr-1" />;
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-sm border hover:shadow-lg transition-all duration-200 overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">{product.name}</h3>
              {product.short_description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.short_description}</p>
              )}
            </div>
            <ShoppingCart className="h-5 w-5 text-green-600 ml-4 flex-shrink-0" />
          </div>
          
          {product.description && (
            <p className="text-sm text-gray-500 line-clamp-3 mb-4">{product.description}</p>
          )}
          
          <div className="space-y-2">
            {product.certification_status && (
              <div className={`flex items-center text-xs px-2 py-1 rounded-full w-fit ${getStatusColor(product.certification_status)}`}>
                {getStatusIcon(product.certification_status)}
                <span>{product.certification_status}</span>
              </div>
            )}
            
            {product.certification_body && (
              <p className="text-xs text-gray-500">
                <strong>Certified by:</strong> {product.certification_body}
              </p>
            )}
            
            {product.certification_valid_until && (
              <p className="text-xs text-gray-500">
                <strong>Valid until:</strong> {dataUtils.formatDate(product.certification_valid_until)}
              </p>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Added: {dataUtils.formatDate(product.created_at)}</span>
            <span className="font-mono bg-gray-100 px-2 py-1 rounded">{product.id.slice(-6)}</span>
          </div>
        </div>
      </div>
    );
  };

  const ProductListItem = ({ product }: { product: ProductItem }) => {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'Certified': return 'text-green-600 bg-green-50';
        case 'Pending': return 'text-yellow-600 bg-yellow-50';
        case 'Rejected': return 'text-red-600 bg-red-50';
        case 'Expired': return 'text-gray-600 bg-gray-50';
        default: return 'text-gray-600 bg-gray-50';
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case 'Certified': return <CheckCircle className="h-3 w-3 mr-1" />;
        case 'Pending': return <Clock className="h-3 w-3 mr-1" />;
        case 'Rejected': return <XCircle className="h-3 w-3 mr-1" />;
        case 'Expired': return <AlertCircle className="h-3 w-3 mr-1" />;
        default: return <Package className="h-3 w-3 mr-1" />;
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-lg transition-all duration-200">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">{product.name}</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                {product.short_description && (
                  <p className="text-sm text-gray-600 mb-3">{product.short_description}</p>
                )}
                {product.description && (
                  <p className="text-sm text-gray-500 mb-3">{product.description}</p>
                )}
              </div>
              <div className="space-y-2">
                {product.certification_status && (
                  <div className={`flex items-center text-xs px-3 py-1 rounded-full w-fit ${getStatusColor(product.certification_status)}`}>
                    {getStatusIcon(product.certification_status)}
                    <span>{product.certification_status}</span>
                  </div>
                )}
                {product.certification_body && (
                  <p className="text-xs text-gray-500">
                    <strong>Certified by:</strong> {product.certification_body}
                  </p>
                )}
                {product.certification_valid_until && (
                  <p className="text-xs text-gray-500">
                    <strong>Valid until:</strong> {dataUtils.formatDate(product.certification_valid_until)}
                  </p>
                )}
              </div>
            </div>
          </div>
          <ShoppingCart className="h-6 w-6 text-green-600 ml-6 flex-shrink-0" />
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Added: {dataUtils.formatDate(product.created_at)}</span>
          <span className="font-mono bg-gray-100 px-2 py-1 rounded">{product.id.slice(-6)}</span>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Products...</h2>
          <p className="text-gray-600">Fetching real products from database</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md w-full mx-4">
          <div className="flex items-center mb-4">
            <AlertCircle className="w-6 h-6 text-red-600 mr-2" />
            <h3 className="text-lg font-semibold text-red-800">Error Loading Products</h3>
          </div>
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={loadProducts}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Product Shop</h1>
              <p className="text-gray-600 mt-2">Discover our certified agricultural products from real database</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500 bg-green-50 px-3 py-1 rounded-full">
                <Package className="h-4 w-4 inline mr-1" />
                {filteredProducts.length} of {products.length} products
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <Package className="h-5 w-5 text-blue-600 mr-2" />
              <div>
                <p className="text-xs text-gray-500">Total Products</p>
                <p className="text-lg font-bold text-gray-900">{products.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <div>
                <p className="text-xs text-gray-500">Certified</p>
                <p className="text-lg font-bold text-green-600">{statusCounts.Certified}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-yellow-600 mr-2" />
              <div>
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-lg font-bold text-yellow-600">{statusCounts.Pending}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <XCircle className="h-5 w-5 text-red-600 mr-2" />
              <div>
                <p className="text-xs text-gray-500">Rejected</p>
                <p className="text-lg font-bold text-red-600">{statusCounts.Rejected}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products by name or description..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-4">
              <select
                value={selectedStatus}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Status ({statusCounts.all})</option>
                <option value="Certified">Certified ({statusCounts.Certified})</option>
                <option value="Pending">Pending ({statusCounts.Pending})</option>
                <option value="Rejected">Rejected ({statusCounts.Rejected})</option>
                <option value="Expired">Expired ({statusCounts.Expired})</option>
              </select>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-green-600' : 'hover:bg-gray-200 text-gray-600'}`}
                  title="Grid View"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-green-600' : 'hover:bg-gray-200 text-gray-600'}`}
                  title="List View"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Products Display */}
        <div className="mb-8">
          {filteredProducts.length > 0 ? (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  {searchQuery || selectedStatus !== 'all' 
                    ? `Showing ${filteredProducts.length} filtered results` 
                    : `Showing all ${filteredProducts.length} products`}
                </p>
                <div className="text-xs text-gray-500">
                  Limited to first {displayLimit} products from database
                </div>
              </div>
              
              <div className={
                viewMode === 'grid' 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                  : "space-y-4"
              }>
                {filteredProducts.map((product) => 
                  viewMode === 'grid' ? (
                    <ProductCard key={product.id} product={product} />
                  ) : (
                    <ProductListItem key={product.id} product={product} />
                  )
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery || selectedStatus !== 'all'
                  ? `No products match your current filters.` 
                  : 'No products available from the database.'}
              </p>
              {(searchQuery || selectedStatus !== 'all') && (
                <div className="space-x-2">
                  {searchQuery && (
                    <button
                      onClick={() => handleSearch('')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Clear search
                    </button>
                  )}
                  {selectedStatus !== 'all' && (
                    <button
                      onClick={() => handleStatusFilter('all')}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Show all status
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Real Database Connection Status */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
            <div>
              <p className="text-sm font-medium text-green-800">Connected to Real Database</p>
              <p className="text-xs text-green-600">
                Displaying {products.length} products directly from your BioVision database • Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}