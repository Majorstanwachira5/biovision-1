'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Package, 
  Edit, 
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  XCircle,
  Image,
  Upload,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ShieldX
} from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';
import { layout, typography, components, getStatusBadgeClass, loading, errorStates, pagination } from '@/lib/biovision5-design';
import AddProductModal from '@/components/admin/modal/AddProductModal ';
import UniversalSearch from '@/components/admin/UniversalSearch';
import MediaUploader from '@/components/admin/shared/MediaUploader';
import MediaGallery from '@/components/admin/shared/MediaGallery';
import { advancedSearch, sortItems, paginateItems, searchConfigs } from '@/lib/search-utils';

interface ProductItem {
  id: string;
  name: string;
  description: string;
  short_description: string;
  certification_status: 'Certified' | 'Pending' | 'Rejected' | 'Expired' | 'string';
  certification_body: string;
  certification_id: string;
  certification_valid_until: string;
  created_at: string;
  updated_at: string;
  categoryId?: string;
  price?: number;
  image_url?: string; // Add image support
}

interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalEvents: number;
  totalSurveys: number;
}

const ProductsManagement = () => {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [productImages, setProductImages] = useState<Record<string, string>>({});
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({ certification_status: 'all' });
  const [activeSortField, setActiveSortField] = useState('');
  const [activeSortDirection, setActiveSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [titleModal, setTitleModal] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showMediaSection, setShowMediaSection] = useState(false);
  const [mediaRefreshKey, setMediaRefreshKey] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // First fetch products, then calculate stats using the fetched products
      const products = await fetchProducts();
      await fetchStats(products);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      console.log('[PRODUCTS] Fetching products from database...');
      const response = await biovisionApi.getProducts();
      const productData = response.data || [];
      console.log('[PRODUCTS] Retrieved products:', productData.length);
      
      // Fetch product images from media service
      console.log('[PRODUCTS] Fetching product images...');
      try {
        const mediaResponse = await biovisionApi.getMediaList(1, 50, 'product', 'image');
        const productMedias = mediaResponse.data || [];
        console.log('[PRODUCTS] Retrieved product images:', productMedias.length);
        
        // Create image mapping (we'll use the newest image for now since products don't have direct image references)
        const imageMap: Record<string, string> = {};
        productMedias.forEach((media: any, index: number) => {
          if (index < productData.length && media.path) {
            // Assign images to products by order for now
            const product = productData[index];
            if (product) {
              imageMap[product.id] = media.path;
            }
          }
        });
        setProductImages(imageMap);
      } catch (mediaError) {
        console.warn('[PRODUCTS] Could not fetch product images:', mediaError);
        setProductImages({});
      }
      
      setProducts(productData);
      return productData;
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      return [];
    }
  };

  const fetchStats = async (currentProducts: ProductItem[]) => {
    try {
      console.log('[PRODUCTS] Fetching stats for', currentProducts.length, 'products');
      // Load real data from multiple APIs for comprehensive stats
      const [usersRes, eventsRes, surveysRes] = await Promise.allSettled([
        biovisionApi.getUsers(),
        biovisionApi.getEvents(), 
        biovisionApi.getSurveys()
      ]);

      // Extract real data
      const users = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
      const events = eventsRes.status === 'fulfilled' ? eventsRes.value.data : [];
      const surveys = surveysRes.status === 'fulfilled' ? surveysRes.value.data : [];

      console.log('[PRODUCTS] Stats loaded:', {
        products: currentProducts.length,
        users: users.length,
        events: events.length,
        surveys: surveys.length
      });

      setStats({
        totalProducts: currentProducts.length, // Use passed products count
        totalUsers: users.length, // Real user count
        totalEvents: events.length, // Real event count 
        totalSurveys: surveys.length // Real survey count
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Search and filter handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFilter = (filters: Record<string, any>) => {
    setActiveFilters(filters);
    setCurrentPage(1); // Reset to first page on filter
  };

  const handleSort = (field: string, direction: 'asc' | 'desc') => {
    setActiveSortField(field);
    setActiveSortDirection(direction);
    setCurrentPage(1); // Reset to first page on sort
  };

  // Apply search, filters, and sorting
  console.log('[PRODUCTS-DEBUG] Raw products:', products.length, products.map(p => ({ id: p.id, name: p.name, status: p.certification_status })));
  console.log('[PRODUCTS-DEBUG] Search query:', searchQuery);
  console.log('[PRODUCTS-DEBUG] Active filters:', activeFilters);
  
  let filteredProducts = advancedSearch(
    products,
    searchQuery,
    activeFilters,
    searchConfigs.products
  );
  
  console.log('[PRODUCTS-DEBUG] Filtered products:', filteredProducts.length, filteredProducts.map(p => ({ id: p.id, name: p.name, status: p.certification_status })));

  if (activeSortField) {
    filteredProducts = sortItems(filteredProducts, activeSortField, activeSortDirection);
  }

  // Get paginated results
  const paginationResult = paginateItems(filteredProducts, currentPage, itemsPerPage);
  const {
    paginatedItems: paginatedProducts,
    totalPages,
    startIndex,
    endIndex,
    totalItems
  } = paginationResult;

  // Status counts - Handle various status formats from API
  const statusCounts = {
    all: products.length,
    Certified: products.filter(p => 
      p.certification_status === 'Certified' || 
      p.certification_status === 'certified'
    ).length,
    Pending: products.filter(p => 
      p.certification_status === 'Pending' || 
      p.certification_status === 'pending' ||
      p.certification_status === 'string' || // API returns 'string' as placeholder
      !p.certification_status || 
      p.certification_status === ''
    ).length,
    Rejected: products.filter(p => 
      p.certification_status === 'Rejected' || 
      p.certification_status === 'rejected'
    ).length,
    Expired: products.filter(p => 
      p.certification_status === 'Expired' || 
      p.certification_status === 'expired'
    ).length
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    
    setIsDeleting(true);
    try {
      await biovisionApi.deleteProduct(selectedProduct.id);
      await loadData(); // Refresh both products and stats
      setShowDeleteModal(false);
      setSelectedProduct(null);
    } catch (error) {
      console.error('Error deleting product:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleProductCreated = (productId: string) => {
    console.log('Product created with ID:', productId);
    loadData(); // Refresh the products list and stats
    setShowAddModal(false);
    setTitleModal('');
    setDescription('');
    setSelectedTags([]);
  };

  const handleMediaUploadComplete = () => {
    // Refresh media gallery when new files are uploaded
    setMediaRefreshKey(prev => prev + 1);
  };

  const handleMediaDeleted = () => {
    // Refresh media gallery when files are deleted
    setMediaRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className={loading.page}>
        <div className="text-center">
          <Loader2 className={loading.spinner} />
          <h2 className={loading.text}>Loading Product Management...</h2>
          <p className="text-gray-600">Fetching product data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={layout.container}>
      {/* BioVision5 Elegant Header */}
      <section className={layout.pageHeader}>
        <h1 className={typography.pageTitle}>Product Management</h1>
        <p className={typography.pageSubtitle}>Manage product certifications and catalog across your platform.</p>
      </section>

      {/* Header Actions */}
      <div className={layout.section}>
        <div className="flex justify-between items-center">
          <div className={typography.sectionTitle}>Product Catalog</div>
          <button 
            onClick={() => setShowAddModal(true)}
            className={components.button.primary}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </button>
        </div>
      </div>

      {/* Stats Cards - BioVision 5 Design */}
      <div className={layout.section}>
        <div className={layout.grid.four}>
          <div 
            className={`${components.stats.card} cursor-pointer hover:shadow-md transition-shadow`}
            onClick={() => {
              handleFilter({ certification_status: 'all' });
              document.querySelector('.products-table')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className={components.stats.number}>{products.length.toLocaleString()}</div>
                <div className={components.stats.label}>Total Products</div>
              </div>
              <Package className="h-8 w-8 text-[#2E7D32]" />
            </div>
          </div>
          <div 
            className={`${components.stats.card} cursor-pointer hover:shadow-md transition-shadow`}
            onClick={() => {
              handleFilter({ certification_status: 'Certified' });
              document.querySelector('.products-table')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className={components.stats.number}>{statusCounts.Certified.toLocaleString()}</div>
                <div className={components.stats.label}>Certified</div>
              </div>
              <ShieldCheck className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div 
            className={`${components.stats.card} cursor-pointer hover:shadow-md transition-shadow`}
            onClick={() => {
              handleFilter({ certification_status: 'Pending' });
              document.querySelector('.products-table')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className={components.stats.number}>{statusCounts.Pending.toLocaleString()}</div>
                <div className={components.stats.label}>Pending Review</div>
              </div>
              <ShieldAlert className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <div 
            className={`${components.stats.card} cursor-pointer hover:shadow-md transition-shadow`}
            onClick={() => {
              handleFilter({ certification_status: 'Rejected' });
              document.querySelector('.products-table')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className={components.stats.number}>{statusCounts.Rejected.toLocaleString()}</div>
                <div className={components.stats.label}>Rejected</div>
              </div>
              <ShieldX className="h-8 w-8 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Universal Search */}
      <div className={layout.section}>
        <UniversalSearch
          onSearch={handleSearch}
          onFilter={handleFilter}
          onSort={handleSort}
          config={searchConfigs.products}
          placeholder="Search products by name, description, certification body, or ID..."
          searchQuery={searchQuery}
          activeFilters={activeFilters}
          activeSortField={activeSortField}
          activeSortDirection={activeSortDirection}
        />
      </div>

      {/* Status Columns */}
      <div className={layout.section}>
        <div className={layout.grid.four}>
        {['Certified', 'Pending', 'Rejected', 'Expired'].map(status => {
          // Map status to handle API variations
          const statusProducts = products.filter(p => {
            switch (status) {
              case 'Certified':
                return p.certification_status === 'Certified' || p.certification_status === 'certified';
              case 'Pending':
                return p.certification_status === 'Pending' || p.certification_status === 'pending' ||
                       p.certification_status === 'string' || !p.certification_status || p.certification_status === '';
              case 'Rejected':
                return p.certification_status === 'Rejected' || p.certification_status === 'rejected';
              case 'Expired':
                return p.certification_status === 'Expired' || p.certification_status === 'expired';
              default:
                return false;
            }
          });
          const getStatusColor = (status: string) => {
            switch (status) {
              case 'Certified': return 'bg-green-50 border-green-200';
              case 'Pending': return 'bg-yellow-50 border-yellow-200';
              case 'Rejected': return 'bg-red-50 border-red-200';
              case 'Expired': return 'bg-gray-50 border-gray-200';
              default: return 'bg-gray-50 border-gray-200';
            }
          };
          
          const getStatusIcon = (status: string) => {
            switch (status) {
              case 'Certified': return <CheckCircle className="w-5 h-5 text-green-600" />;
              case 'Pending': return <Clock className="w-5 h-5 text-yellow-600" />;
              case 'Rejected': return <XCircle className="w-5 h-5 text-red-600" />;
              case 'Expired': return <AlertCircle className="w-5 h-5 text-gray-600" />;
              default: return <AlertCircle className="w-5 h-5 text-gray-600" />;
            }
          };

          return (
            <div 
              key={status} 
              className={`p-4 rounded-lg border-2 cursor-pointer hover:shadow-md transition-all duration-200 ${getStatusColor(status)}`}
              onClick={() => {
                handleFilter({ certification_status: status });
                document.querySelector('.products-table')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getStatusIcon(status)}
                  <h3 className="font-semibold text-gray-900">{status}</h3>
                </div>
                <span className="bg-white px-2 py-1 rounded text-sm font-medium text-gray-700">
                  {statusProducts.length}
                </span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {statusProducts.slice(0, 5).map(product => (
                  <div key={product.id} className="bg-white p-3 rounded border border-gray-200 hover:shadow-sm transition-shadow">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 h-10 w-10">
                        {productImages[product.id] ? (
                          <img
                            src={productImages[product.id]}
                            alt={product.name}
                            className="h-10 w-10 rounded object-cover border border-gray-200"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center border border-gray-200">
                            <Package className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">{product.name}</p>
                        <p className="text-xs text-gray-600 mt-1 truncate">{product.short_description}</p>
                        {product.certification_body && product.certification_body !== 'string' && (
                          <p className="text-xs text-gray-500 mt-1">By: {product.certification_body}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {statusProducts.length > 5 && (
                  <p className="text-xs text-gray-500 text-center py-2">
                    +{statusProducts.length - 5} more products
                  </p>
                )}
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Products Table */}
      <div className={layout.section}>
        <div className={components.table.container}>
          <table className="w-full">
            <thead className={components.table.header}>
              <tr>
                <th className={components.table.headerCell}>Product</th>
                <th className={components.table.headerCell}>Status</th>
                <th className={components.table.headerCell}>Certification Body</th>
                <th className={components.table.headerCell}>Valid Until</th>
                <th className={components.table.headerCell}>Created</th>
                <th className={components.table.headerCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map(product => {
                const getStatusBadge = (status: string) => {
                  // Use BioVision 5 badge styles
                  if (status === 'Certified' || status === 'certified') {
                    return components.badge.success;
                  } else if (status === 'Rejected' || status === 'rejected') {
                    return components.badge.error;
                  } else if (status === 'Expired' || status === 'expired') {
                    return components.badge.neutral;
                  } else {
                    // Default to pending for 'string', empty, or unknown values
                    return components.badge.warning;
                  }
                };
                
                const getDisplayStatus = (status: string) => {
                  if (status === 'Certified' || status === 'certified') {
                    return 'Certified';
                  } else if (status === 'Rejected' || status === 'rejected') {
                    return 'Rejected';
                  } else if (status === 'Expired' || status === 'expired') {
                    return 'Expired';
                  } else {
                    // Default to pending for 'string', empty, or unknown values
                    return 'Pending';
                  }
                };

                const getCertificationIcon = (status: string) => {
                  if (status === 'Certified' || status === 'certified') {
                    return <ShieldCheck className="h-4 w-4 text-green-600" />;
                  } else if (status === 'Rejected' || status === 'rejected') {
                    return <ShieldX className="h-4 w-4 text-red-600" />;
                  } else if (status === 'Expired' || status === 'expired') {
                    return <ShieldX className="h-4 w-4 text-gray-600" />;
                  } else {
                    return <ShieldAlert className="h-4 w-4 text-yellow-600" />;
                  }
                };

                return (
                  <tr key={product.id} className={components.table.row}>
                    <td className={components.table.cellPrimary}>
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0 h-16 w-16">
                          {productImages[product.id] ? (
                            <img
                              src={productImages[product.id]}
                              alt={product.name}
                              className="h-16 w-16 rounded-lg object-cover border border-gray-200"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="h-16 w-16 rounded-lg bg-gray-100 flex items-center justify-center border border-gray-200">
                              <Package className="w-8 h-8 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">{product.short_description}</div>
                        </div>
                      </div>
                    </td>
                    <td className={components.table.cell}>
                      <div className="flex items-center gap-2">
                        {getCertificationIcon(product.certification_status)}
                        <span className={getStatusBadge(product.certification_status)}>
                          {getDisplayStatus(product.certification_status)}
                        </span>
                      </div>
                    </td>
                    <td className={components.table.cellSecondary}>
                      {product.certification_body || 'Not specified'}
                    </td>
                    <td className={components.table.cellSecondary}>
                      {product.certification_valid_until ? dataUtils.formatDate(product.certification_valid_until) : 'Not set'}
                    </td>
                    <td className={components.table.cellSecondary}>
                      {dataUtils.formatDate(product.created_at)}
                    </td>
                    <td className={components.table.cell}>
                      <div className="flex items-center gap-2">
                        <button 
                          className={`${components.button.icon} text-green-600 hover:bg-green-50`}
                          title="View Product"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          className={`${components.button.icon} text-blue-600 hover:bg-blue-50`}
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedProduct(product);
                            setShowDeleteModal(true);
                          }}
                          className={`${components.button.icon} text-red-600 hover:bg-red-50`}
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

          {paginatedProducts.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No products found</p>
              {(searchQuery || Object.values(activeFilters).some(v => v !== 'all' && v !== '')) && (
                <p className="text-sm mt-2">
                  Try adjusting your search or filter criteria
                </p>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={pagination.container}>
              <div className={pagination.info}>
                Showing {startIndex + 1} to {endIndex} of {totalItems} products
                {(searchQuery || Object.values(activeFilters).some(v => v !== 'all' && v !== '')) && 
                  ` (filtered from ${products.length} total)`}
              </div>
              <div className={pagination.controls}>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={pagination.button}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={currentPage === pageNum ? pagination.activePageButton : pagination.inactivePageButton}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={pagination.button}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Confirm Delete</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{selectedProduct.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedProduct(null);
                }}
                className={components.button.secondary}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className={`${components.button.danger} disabled:opacity-50 flex items-center gap-2`}
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        titleModal={titleModal}
        setTitleModal={setTitleModal}
        description={description}
        setDescription={setDescription}
        selectedTags={selectedTags}
        toggleTag={toggleTag}
        onProductCreated={handleProductCreated}
      />
    </div>
  );
};

export default ProductsManagement;
