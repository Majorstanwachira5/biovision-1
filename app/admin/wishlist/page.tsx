"use client";

import { Eye, Filter, Heart, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { biovisionApi } from "../../../lib/api-config";

interface WishlistItem {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  product: {
    id: string;
    name: string;
    price: number;
    image?: string;
    category: string;
    availability: 'in_stock' | 'out_of_stock' | 'limited';
  };
  added_at: string;
  notes?: string;
}

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<string>("all");

  useEffect(() => {
    loadWishlistData();
  }, []);

  const loadWishlistData = async () => {
    try {
      setLoading(true);
      const response = await biovisionApi.getWishlist();
      if (response.success && response.data) {
        setWishlistItems(Array.isArray(response.data) ? response.data : []);
      } else {
        console.warn("Wishlist API returned no data, using mock data");
        setWishlistItems(generateMockWishlistData());
      }
    } catch (err) {
      console.warn("Error loading wishlist data, using mock data:", err);
      setWishlistItems(generateMockWishlistData());
    } finally {
      setLoading(false);
    }
  };

  const generateMockWishlistData = (): WishlistItem[] => {
    return [
      {
        id: "1",
        user: {
          id: "1",
          name: "John Doe",
          email: "john@example.com"
        },
        product: {
          id: "1",
          name: "Organic Tomatoes",
          price: 25.00,
          category: "Vegetables",
          availability: "in_stock"
        },
        added_at: new Date(Date.now() - 86400000).toISOString(),
        notes: "Waiting for better price"
      },
      {
        id: "2",
        user: {
          id: "2",
          name: "Jane Smith",
          email: "jane@example.com"
        },
        product: {
          id: "2",
          name: "Fresh Lettuce",
          price: 15.00,
          category: "Vegetables",
          availability: "limited"
        },
        added_at: new Date(Date.now() - 172800000).toISOString()
      },
      {
        id: "3",
        user: {
          id: "1",
          name: "John Doe",
          email: "john@example.com"
        },
        product: {
          id: "3",
          name: "Organic Carrots",
          price: 20.00,
          category: "Vegetables",
          availability: "out_of_stock"
        },
        added_at: new Date(Date.now() - 259200000).toISOString(),
        notes: "Notify when available"
      }
    ];
  };

  const removeFromWishlist = async (itemId: string) => {
    if (!confirm("Are you sure you want to remove this item from the wishlist?")) return;

    try {
      // This endpoint needs to be implemented
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/wishlist/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      setWishlistItems(items => items.filter(item => item.id !== itemId));
    } catch (err) {
      console.error("Error removing wishlist item:", err);
      setError("Failed to remove item from wishlist");
    }
  };

  const notifyUserAvailability = async (itemId: string) => {
    try {
      // This endpoint needs to be implemented
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/wishlist/${itemId}/notify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      alert("Notification sent to user successfully!");
    } catch (err) {
      console.error("Error sending notification:", err);
      setError("Failed to send notification");
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'in_stock': return 'bg-green-100 text-green-800';
      case 'limited': return 'bg-yellow-100 text-yellow-800';
      case 'out_of_stock': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvailabilityIcon = (availability: string) => {
    switch (availability) {
      case 'in_stock': return '✅';
      case 'limited': return '⚠️';
      case 'out_of_stock': return '❌';
      default: return '❓';
    }
  };

  // Get unique users for filter
  const uniqueUsers = Array.from(
    new Set(wishlistItems.map(item => JSON.stringify({ id: item.user.id, name: item.user.name })))
  ).map(str => JSON.parse(str));

  const filteredItems = wishlistItems.filter(item => {
    const matchesSearch =
      item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAvailability = availabilityFilter === "all" || item.product.availability === availabilityFilter;
    const matchesUser = selectedUser === "all" || item.user.id === selectedUser;
    return matchesSearch && matchesAvailability && matchesUser;
  });

  // Group by user for better organization
  const groupedItems = filteredItems.reduce((acc, item) => {
    const userId = item.user.id;
    if (!acc[userId]) {
      acc[userId] = {
        user: item.user,
        items: []
      };
    }
    acc[userId].items.push(item);
    return acc;
  }, {} as Record<string, { user: any; items: WishlistItem[] }>);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading wishlist data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Wishlist Management</h1>
          <p className="mt-2 text-gray-600">Monitor and manage user wishlists</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-pink-100 rounded-lg">
                <Heart className="h-6 w-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Items</p>
                <p className="text-2xl font-semibold text-gray-900">{wishlistItems.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Available</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {wishlistItems.filter(item => item.product.availability === 'in_stock').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Eye className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Limited Stock</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {wishlistItems.filter(item => item.product.availability === 'limited').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {wishlistItems.filter(item => item.product.availability === 'out_of_stock').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search products or users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Availability Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock</option>
                <option value="limited">Limited Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            {/* User Filter */}
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Users</option>
              {uniqueUsers.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Wishlist Items - Grouped by User */}
        <div className="space-y-6">
          {Object.values(groupedItems).map(({ user, items }) => (
            <div key={user.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* User Header */}
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{user.name}</h3>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {items.length} item{items.length !== 1 ? 's' : ''} in wishlist
                  </div>
                </div>
              </div>

              {/* User's Wishlist Items */}
              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <div key={item.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            {item.product.image ? (
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                            ) : (
                              <ShoppingCart className="h-6 w-6 text-gray-400" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900">{item.product.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm text-gray-600">₦{item.product.price.toLocaleString()}</span>
                            <span className="text-gray-300">•</span>
                            <span className="text-sm text-gray-600">{item.product.category}</span>
                            <span className="text-gray-300">•</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${getAvailabilityColor(item.product.availability)}`}>
                              {getAvailabilityIcon(item.product.availability)} {item.product.availability.replace('_', ' ')}
                            </span>
                          </div>
                          {item.notes && (
                            <p className="text-sm text-gray-500 mt-1 italic">"{item.notes}"</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            Added {new Date(item.added_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.product.availability === 'out_of_stock' && (
                          <button
                            onClick={() => notifyUserAvailability(item.id)}
                            className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors"
                          >
                            Notify Available
                          </button>
                        )}
                        <button
                          onClick={() => removeFromWishlist(item.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove from wishlist"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {Object.keys(groupedItems).length === 0 && (
          <div className="text-center py-12">
            <Heart className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No wishlist items found</h3>
            <p className="mt-1 text-sm text-gray-500">No items match your current filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
