"use client";

import { biovisionApi } from "@/lib/api-config";
import { AlertTriangle, Edit, Package, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

// Updated Interface based on Swagger Schema
interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  unit: string;
  lowStock: number;
  status: string; // "high", "low", "out_of_stock", etc.
  price: number;
  category: string;
  expiryDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Form Data with default values
  const [formData, setFormData] = useState({
    name: "",
    stock: 0,
    unit: "kg",
    lowStock: 10,
    status: "high",
    price: 0,
    category: "General",
    expiryDate: ""
  });

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[INVENTORY] Loading real data...');
      const response = await biovisionApi.getInventory();

      if (response.success && response.data) {
        // Ensure data is array
        const data = Array.isArray(response.data) ? response.data : [];
        console.log('[INVENTORY] Loaded items:', data.length);
        setInventory(data);
      } else {
        console.warn("[INVENTORY] API returned no data or success=false", response);
        if (response.message) setError(response.message);
        setInventory([]);
      }
    } catch (err) {
      console.error("[INVENTORY] Error loading:", err);
      setError("Failed to load inventory. Please check connection.");
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        // Update
        console.log('[INVENTORY] Updating item:', editingItem.id, formData);
        await biovisionApi.updateInventory(editingItem.id, formData);
      } else {
        // Create
        console.log('[INVENTORY] Creating item:', formData);
        await biovisionApi.createInventory(formData);
      }

      await loadInventory();
      setShowAddModal(false);
      resetForm();
    } catch (err) {
      console.error("[INVENTORY] Error saving item:", err);
      setError("Failed to save inventory item");
    }
  };

  const deleteInventoryItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      await biovisionApi.deleteInventory(id);
      // Optimistic update
      setInventory(inventory.filter(item => item.id !== id));
      loadInventory(); // Refresh to be safe
    } catch (err) {
      console.error("[INVENTORY] Error deleting item:", err);
      setError("Failed to delete inventory item");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      stock: 0,
      unit: "kg",
      lowStock: 10,
      status: "high",
      price: 0,
      category: "General",
      expiryDate: ""
    });
    setEditingItem(null);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      stock: item.stock,
      unit: item.unit,
      lowStock: item.lowStock,
      status: item.status,
      price: item.price,
      category: item.category,
      expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : ""
    });
    setShowAddModal(true);
  };

  const getStatusColor = (status: string) => {
      // Normalize status string
      const s = status?.toLowerCase() || "";
      if (s.includes('high') || s.includes('good') || s.includes('in stock')) return 'bg-green-100 text-green-800';
      if (s.includes('low')) return 'bg-yellow-100 text-yellow-800';
      if (s.includes('out')) return 'bg-red-100 text-red-800';
      if (s.includes('expired')) return 'bg-gray-100 text-gray-800';
      return 'bg-blue-100 text-blue-800';
  };

  // Get unique categories
  const uniqueCategories = Array.from(new Set(inventory.map(i => i.category))).filter(Boolean);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || (item.status && item.status.toLowerCase() === statusFilter.toLowerCase());
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Calculate Stats
  const totalItems = inventory.length;
  // Use 'low' logic if status tells us, OR check stock vs lowStock
  const lowStockCount = inventory.filter(i =>
    (i.status?.toLowerCase().includes('low')) || (i.stock <= i.lowStock && i.stock > 0)
  ).length;
  const outOfStockCount = inventory.filter(i =>
    (i.status?.toLowerCase().includes('out')) || (i.stock === 0)
  ).length;
  const inStockCount = inventory.length - (lowStockCount + outOfStockCount); // Simplification

  if (loading) {
    return (
      <div className="min-h-screen bg-admin-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-start px-6 bg-admin-primary font-sans">
        {/* Header matching Newsletter/Surveys style */}
        <section className="relative w-full flex items-center justify-between pt-6 mb-6">
            <div className="flex flex-col">
            <h1 className="text-3xl font-bold text-[#2c2a29] mb-2">Inventory Management</h1>
            <p className="text-[#666666]">
                Track and manage product inventory efficiently.
            </p>
            </div>
        </section>

        {/* Error Message */}
        {error && (
            <div className="w-full mb-6">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
                </div>
            </div>
        )}

      {/* Stats Cards - aligned with new BioVision style */}
      <div className="flex flex-col justify-center items-start w-full mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[20px] w-full min-w-0">

          <div className="flex w-full h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7]">
             <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-blue-600" />
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">Total Items</div>
             </div>
             <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{totalItems}</div>
          </div>

          <div className="flex w-full h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF]">
             <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600" />
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">In Stock</div>
             </div>
             <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{inStockCount}</div>
          </div>

          <div className="flex w-full h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFBEB]">
             <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">Low Stock</div>
             </div>
             <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{lowStockCount}</div>
          </div>

           <div className="flex w-full h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FEF2F2]">
             <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">Out of Stock</div>
             </div>
             <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{outOfStockCount}</div>
          </div>

        </div>
      </div>

      {/* Controls */}
      <div className="w-full mb-6 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="relative">
             <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-4 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
            >
              <option value="all">All Status</option>
              <option value="high">High Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

           <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
             onClick={() => {
                 resetForm();
                 setShowAddModal(true);
             }}
             className="flex items-center gap-2 bg-[#2E7D32] text-white px-4 py-2 rounded-lg hover:bg-[#1B5E20] transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Low Level</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInventory.length > 0 ? (
                  filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{item.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 font-medium">
                        {(item.stock ?? 0).toLocaleString()} <span className="text-gray-500 font-normal">{item.unit || '-'}</span>
                    </div>
                  </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {(item.lowStock ?? 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₦{(item.price ?? 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                      {(item.status || 'Unknown').toUpperCase()}
                    </span>
                  </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteInventoryItem(item.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
                <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                        <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p>No inventory items found</p>
                    </td>
                </tr>
            )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-[#2c2a29]">
              {editingItem ? 'Edit Inventory Item' : 'Add New Item'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* Name */}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    placeholder="e.g. Organic Tomatoes"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                   <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    placeholder="e.g. Vegetables"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₦)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  />
                </div>

                 {/* Stock */}
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  />
                </div>

                 {/* Unit */}
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    value={formData.unit}
                    onChange={(e) => setFormData({...formData, unit: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    placeholder="kg, pcs, box"
                  />
                </div>

                 {/* Low Stock Threshold */}
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Low Stock Threshold</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.lowStock}
                    onChange={(e) => setFormData({...formData, lowStock: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  />
                </div>

                {/* Status */}
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                   <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent bg-white"
                  >
                    <option value="high">High</option>
                    <option value="low">Low</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>

                {/* Expiry Date */}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                   <input
                    type="date"
                    required
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  />
                </div>

              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors"
                >
                  {editingItem ? 'Update Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
