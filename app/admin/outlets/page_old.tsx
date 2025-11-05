'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  MapPin,
  Store,
  X,
  MoreHorizontal,
  Users,
  Package,
  Activity,
  ChevronDown,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  Globe,
  Phone,
  Mail
} from 'lucide-react';

import { biovisionApi } from '@/lib/api-config';

interface Outlet {
  id: string;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  email?: string;
  website?: string;
  description?: string;
  operating_hours?: any;
  createdAt: string;
  updatedAt: string;
  status?: 'active' | 'pending' | 'inactive';
  type?: string;
}

interface DashboardStats {
  totalUsers: number;
  totalOutlets: number;
  totalProducts: number;
  usersGrowth: string;
  outletsGrowth: string;
  productsGrowth: string;
  surveyParticipation: number;
  newsletterGrowth: number;
}

export default function OutletManagementPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All Outlets');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const itemsPerPage = 10;

  // Form state for add outlet
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    description: '',
    latitude: '',
    longitude: '',
    type: 'restaurant',
    status: 'active' as 'active' | 'pending' | 'inactive'
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[OUTLETS] Loading comprehensive data from all APIs...');
      
      // Load data from multiple endpoints in parallel
      const [productsRes, outletsRes, newslettersRes, surveysRes] = await Promise.allSettled([
        biovisionApi.getProducts(),
        biovisionApi.getOutlets(),
        biovisionApi.getNewsletters(),
        biovisionApi.getSurveys(),
      ]);

      // Extract data safely
      const products = productsRes.status === 'fulfilled' ? productsRes.value.data : [];
      const outletData = outletsRes.status === 'fulfilled' ? outletsRes.value.data : [];
      const newsletters = newslettersRes.status === 'fulfilled' ? 
        (newslettersRes.value.data?.data || newslettersRes.value.data || []) : [];
      const surveys = surveysRes.status === 'fulfilled' ? surveysRes.value.data : [];

      console.log('[OUTLETS] Loaded data:', {
        products: products.length,
        outlets: outletData.length,
        newsletters: newsletters.length,
        surveys: surveys.length
      });

      // Use real outlet data - NO MOCK DATA
      setOutlets(outletData);
      
      // Use real dashboard stats - NO FAKE NUMBERS
      const stats: DashboardStats = {
        totalUsers: 0, // No real user data available
        totalOutlets: outletData.length, // Real outlet count
        totalProducts: products.length, // Real product count
        usersGrowth: 'N/A',
        outletsGrowth: 'N/A', 
        productsGrowth: 'N/A',
        surveyParticipation: surveys.length, // Real survey count
        newsletterGrowth: newsletters.length // Real newsletter count
      };
      
      setDashboardStats(stats);
      
    } catch (err) {
      console.error('[OUTLETS] Error loading data:', err);
      setError('Failed to load outlet data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddOutlet = async () => {
    if (!formData.name.trim()) {
      setError('Outlet name is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[OUTLETS] Creating outlet:', formData);
      
      const payload = {
        name: formData.name.trim(),
        address: formData.address.trim() || null,
        phone: formData.phone.trim() || null,
        email: formData.email.trim() || null,
        website: formData.website.trim() || null,
        description: formData.description.trim() || null,
        type: formData.type.trim() || null,
        status: formData.status,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null
      };

      const result = await biovisionApi.createOutlet(payload);
      console.log('[OUTLETS] Outlet created:', result);

      // Refresh data after creation
      await loadAllData();
      
      setShowAddModal(false);
      resetForm();
      
    } catch (err) {
      console.error('[OUTLETS] Error creating outlet:', err);
      setError('Failed to create outlet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOutlet = async (outletId: string) => {
    if (!confirm('Are you sure you want to delete this outlet?')) return;
    
    try {
      console.log(`[OUTLETS] Deleting outlet ${outletId}`);
      await biovisionApi.deleteOutlet(outletId);
      await loadAllData();
    } catch (err) {
      console.error('[OUTLETS] Delete error:', err);
      setError('Failed to delete outlet');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      description: '',
      latitude: '',
      longitude: '',
      type: 'restaurant',
      status: 'active'
    });
  };

  // Filter outlets by status
  const activeOutlets = outlets.filter(outlet => outlet.status === 'active' || !outlet.status);
  const pendingOutlets = outlets.filter(outlet => outlet.status === 'pending');
  const inactiveOutlets = outlets.filter(outlet => outlet.status === 'inactive');

  // Pagination for bottom table
  const filteredOutlets = outlets.filter(outlet => 
    !searchQuery || outlet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (outlet.address && outlet.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  const totalPages = Math.ceil(filteredOutlets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOutlets = filteredOutlets.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading outlet management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Outlet Management</h1>
            <p className="text-gray-600 mt-1">Manage vendor listings shown on the interactive map.</p>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="mx-6 mt-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          {successMessage}
          <button onClick={() => setSuccessMessage('')} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mx-6 mt-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error}
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Statistics Cards - Only show if we have data */}
        {outlets.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            {/* Total Outlets */}
            <div className="card-outlets p-6 rounded-lg">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">Outlets</h3>
                <div className="flex items-baseline">
                  <p className="text-3xl font-bold card-outlets-text">{totalOutlets}</p>
                </div>
              </div>
            </div>

            {/* Pending Verification */}
            <div className="bg-white p-6 rounded-lg border">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">Pending Verification</h3>
                <div className="flex items-baseline">
                  <p className="text-3xl font-bold text-gray-900">{pendingVerification}</p>
                </div>
              </div>
            </div>

            {/* Active Outlets */}
            <div className="bg-white p-6 rounded-lg border">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">Outlets</h3>
                <div className="flex items-baseline">
                  <p className="text-3xl font-bold text-gray-900">{activeOutlets}</p>
                </div>
              </div>
            </div>

            {/* Upcoming Outlet Visit */}
            <div className="bg-gray-100 p-6 rounded-lg">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900 mb-2">There is an upcoming outlet visit</h3>
                <p className="text-sm text-gray-600 mb-4">Why not check it out?</p>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors">
                  See All Events
                </button>
              </div>
            </div>
          </div>
        )}

        {/* All Outlets Section */}
        <div className="bg-white rounded-lg border">
          {/* Section Header with Add Button */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">All Outlets</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg transition-colors"
              title="Add New Outlet"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          {/* View Toggle and Content */}
          <div className="p-6">
            {/* View Toggle */}
            <div className="flex items-center mb-6">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setCurrentView('list')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === 'list'
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <List className="h-4 w-4 mr-2" />
                  List View
                </button>
                <button
                  onClick={() => setCurrentView('map')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === 'map'
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Map className="h-4 w-4 mr-2" />
                  Map View
                </button>
              </div>
            </div>

            {/* Map Display (when map view is selected) */}
            {currentView === 'map' && outlets.length > 0 && (
              <div className="mb-6">
                <div className="w-full h-96 bg-green-50 rounded-lg border-2 border-dashed border-green-200 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Map className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Interactive Kenya Map</h3>
                    <p className="text-sm">Map component would show {outlets.filter(o => o.latitude && o.longitude).length} mapped outlets</p>
                  </div>
                </div>
              </div>
            )}

            {/* Results Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Filters & Search Column */}
              <div className="lg:col-span-1">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">All Results</h3>
                  </div>

                  {/* Location Filter */}
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <select 
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      className="border-none bg-transparent focus:ring-0 text-gray-600"
                    >
                      <option value="Nairobi, Kenya">Nairobi, Kenya</option>
                      <option value="Mombasa, Kenya">Mombasa, Kenya</option>
                      <option value="Kisumu, Kenya">Kisumu, Kenya</option>
                    </select>
                  </div>

                  {/* Sort Options */}
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {filteredOutlets.length} results
                    </div>
                    <div className="relative">
                      <select 
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="appearance-none bg-white border border-gray-300 rounded px-3 py-1 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="name">Sort By Name</option>
                        <option value="date">Sort By Date</option>
                        <option value="location">Sort By Location</option>
                      </select>
                      <ChevronDown className="h-4 w-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                  
                  {/* Filter Button */}
                  <button className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-800">
                    <Filter className="h-4 w-4" />
                    <span>More Filters</span>
                  </button>
                </div>
              </div>

              {/* Outlets List Column */}
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  {filteredOutlets.length > 0 ? (
                    filteredOutlets.map((outlet) => (
                      <div key={outlet.id} className="bg-white border rounded-lg p-4 hover:shadow-sm transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex space-x-4">
                            <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                              <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                                <Store className="h-8 w-8 text-white" />
                              </div>
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{outlet.name}</h4>
                              <p className="text-sm text-gray-600 mt-1">{outlet.address || 'Address not specified'}</p>
                              <div className="flex items-center space-x-2 mt-2">
                                {outlet.type && (
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                    {outlet.type}
                                  </span>
                                )}
                                {outlet.phone && (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                    Phone
                                  </span>
                                )}
                                {outlet.website && (
                                  <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                                    Website
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                          <button
                            onClick={() => openEditModal(outlet)}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm transition-colors"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <Store className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No outlets found</h3>
                      <p className="text-gray-500 mb-4">
                        {searchQuery ? `No outlets match "${searchQuery}"` : 'No outlets in the database yet'}
                      </p>
                      <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Add First Outlet
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

          </div>
        </div>
      </div>

      {/* Add/Edit Outlet Modal */}
      {(showAddModal || editingOutlet) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center">
                  {editingOutlet ? '✏️ Edit Outlet' : '➕ Add New Outlet'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingOutlet(null);
                    resetForm();
                    setError(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                editingOutlet ? handleEditOutlet() : handleAddOutlet();
              }}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    🏪 Outlet Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter outlet name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    📍 Address
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Full outlet address"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      📞 Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ✉️ Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Email address"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    🌐 Website
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="https://example.com"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      🌍 Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => setFormData(prev => ({ ...prev, latitude: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g. -1.286389"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      🗺️ Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => setFormData(prev => ({ ...prev, longitude: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g. 36.817223"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      🏢 Outlet Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">Select type</option>
                      <option value="restaurant">Restaurant</option>
                      <option value="cafe">Cafe</option>
                      <option value="fast-food">Fast Food</option>
                      <option value="bakery">Bakery</option>
                      <option value="grocery">Grocery Store</option>
                      <option value="supermarket">Supermarket</option>
                      <option value="pharmacy">Pharmacy</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ✅ Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'pending' | 'inactive' }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="active">Active</option>
                      <option value="pending">Pending Verification</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    📝 Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Outlet description or additional details"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setEditingOutlet(null);
                      resetForm();
                      setError(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading || !formData.name.trim()}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                  >
                    {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {editingOutlet ? '💾 Update Outlet' : '✨ Create Outlet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingOutlet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-red-100 rounded-full mr-3">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">🗑️ Delete Outlet</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete "<strong>{deletingOutlet.name}</strong>"? 
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeletingOutlet(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteOutlet}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center"
                >
                  {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  🗑️ Delete Outlet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
