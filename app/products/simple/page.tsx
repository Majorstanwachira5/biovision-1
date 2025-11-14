'use client';

import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Tag, Loader2 } from 'lucide-react';

const API_BASE_URL = 'http://139.59.165.92:5017';
const API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

export default function SimpleProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    console.log('Loading data from BioVision API...');
    setLoading(true);
    setError(null);

    try {
      // Load products
      console.log('Fetching products...');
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
      console.log('Products API Response:', productsData);
      
      if (productsData.data) {
        setProducts(productsData.data);
        console.log(`Loaded ${productsData.data.length} products`);
      }

      // Load categories
      console.log('Fetching categories...');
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
      console.log('Categories API Response:', categoriesData);
      
      if (categoriesData.data) {
        setCategories(categoriesData.data);
        console.log(`Loaded ${categoriesData.data.length} categories`);
      }

      setLoading(false);
      console.log('Data loading completed successfully!');

    } catch (err) {
      console.error('Error loading data:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred');
      }
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = !selectedCategory || product.categoryId === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Products...</h2>
          <p className="text-gray-600">Fetching real data from BioVision API</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <h2 className="text-xl font-semibold mb-2">Error Loading Products</h2>
            <p>{error}</p>
            <button 
              onClick={loadData}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Real Products from BioVision API</h1>
              <p className="text-gray-600 mt-1">Live data from the database</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                {products.length} total products
              </span>
              <span className="text-sm text-gray-500">
                {filteredProducts.length} filtered
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Categories Overview */}
        {categories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Categories ({categories.length})</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  selectedCategory === '' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                All Products ({products.length})
              </button>
              {categories.map((category) => {
                const count = products.filter(p => p.categoryId === category.id).length;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-4 py-2 rounded-full text-sm transition-colors ${
                      selectedCategory === category.id 
                        ? 'bg-green-600 text-white' 
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {category.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="mb-8">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
                        {product.short_description && (
                          <p className="text-sm text-gray-600 mb-3">{product.short_description}</p>
                        )}
                        {product.description && (
                          <p className="text-sm text-gray-500 line-clamp-3">{product.description}</p>
                        )}
                      </div>
                      <ShoppingCart className="h-5 w-5 text-gray-400 ml-4" />
                    </div>
                    
                    <div className="space-y-2">
                      {product.certification_status && (
                        <div className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                          <Tag className="h-3 w-3 mr-1" />
                          <span>{product.certification_status}</span>
                        </div>
                      )}
                      
                      {product.certification_body && (
                        <p className="text-xs text-gray-500">
                          Certified by: {product.certification_body}
                        </p>
                      )}

                      {product.certification_valid_until && (
                        <p className="text-xs text-gray-500">
                          Valid until: {new Date(product.certification_valid_until).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                      <span>Category: {product.categoryId}</span>
                      <span>Created: {new Date(product.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500">
                {searchQuery ? `No products match "${searchQuery}"` : 'No products available'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>

        {/* Debug Info */}
        <div className="bg-gray-100 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Debug Info:</h3>
          <div className="text-xs text-gray-600 space-y-1">
            <p>API Base URL: {API_BASE_URL}</p>
            <p>Total Products: {products.length}</p>
            <p>Total Categories: {categories.length}</p>
            <p>Filtered Products: {filteredProducts.length}</p>
            <p>Search Query: "{searchQuery}"</p>
            <p>Selected Category: {selectedCategory || 'None'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}