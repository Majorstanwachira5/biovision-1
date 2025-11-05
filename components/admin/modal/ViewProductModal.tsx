'use client';

import React from 'react';
import { X, Package, Shield, Calendar, User, DollarSign, Tag, Image } from 'lucide-react';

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
  image_url?: string;
}

interface ViewProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem;
}

const ViewProductModal: React.FC<ViewProductModalProps> = ({
  isOpen,
  onClose,
  product
}) => {
  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Certified':
        return 'text-green-800 bg-green-100 border-green-200';
      case 'Pending':
      case 'string':
      case '':
        return 'text-yellow-800 bg-yellow-100 border-yellow-200';
      case 'Rejected':
      case 'Expired':
        return 'text-red-800 bg-red-100 border-red-200';
      default:
        return 'text-gray-800 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Certified':
        return '✅';
      case 'Pending':
      case 'string':
      case '':
        return '⏳';
      case 'Rejected':
        return '❌';
      case 'Expired':
        return '⚠️';
      default:
        return '📋';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const displayStatus = product.certification_status === 'string' || !product.certification_status 
    ? 'Pending' 
    : product.certification_status;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Background overlay */}
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>

      {/* Modal container */}
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Modal content */}
        <div className="relative w-full max-w-4xl transform rounded-[25px] bg-white p-6 sm:p-8 transition-all duration-300 ease-in-out max-h-[95vh] overflow-y-auto shadow-2xl">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full">
                <Package className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Product Details</h2>
                <p className="text-sm text-gray-500">View product information</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          {/* Product Header Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(displayStatus)}`}>
                {getStatusIcon(displayStatus)} {displayStatus}
              </span>
              <span className="text-sm text-gray-600">
                ID: {product.id.slice(-8)}
              </span>
              {product.categoryId && (
                <span className="text-sm text-gray-600">
                  Category: {product.categoryId}
                </span>
              )}
              {product.price && (
                <span className="text-sm text-green-600 font-semibold">
                  ${product.price.toLocaleString()}
                </span>
              )}
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            {product.short_description && (
              <p className="text-lg text-gray-600 mb-2">{product.short_description}</p>
            )}
          </div>

          {/* Product Image */}
          {product.image_url && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Image className="h-5 w-5" />
                Product Image
              </h3>
              <div className="p-4 bg-gray-50 rounded-lg">
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="max-w-full h-auto rounded-lg shadow-sm"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Tag className="h-5 w-5" />
              Description
            </h3>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {product.description || 'No description available.'}
              </p>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            
            {/* Certification Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Certification
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(displayStatus)}`}>
                    {getStatusIcon(displayStatus)} {displayStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Body:</span>
                  <span className="font-medium text-gray-900">{product.certification_body || 'Not specified'}</span>
                </div>
                {product.certification_id && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID:</span>
                    <span className="font-medium text-gray-900">{product.certification_id}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Valid Until:</span>
                  <span className="font-medium text-gray-900">
                    {product.certification_valid_until 
                      ? formatDate(product.certification_valid_until)
                      : 'Not set'
                    }
                  </span>
                </div>
              </div>
            </div>

            {/* Product Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Product Details
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="font-medium text-gray-900">{formatDate(product.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Updated:</span>
                  <span className="font-medium text-gray-900">{formatDate(product.updated_at)}</span>
                </div>
                {product.price && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price:</span>
                    <span className="font-bold text-green-600 text-lg">${product.price.toLocaleString()}</span>
                  </div>
                )}
                {product.categoryId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category ID:</span>
                    <span className="font-medium text-gray-900">{product.categoryId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Product Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl mb-1">{getStatusIcon(displayStatus)}</div>
                <div className="font-medium text-gray-900">{displayStatus}</div>
                <div className="text-xs text-gray-500">Current Status</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl mb-1">📋</div>
                <div className="font-medium text-gray-900">{product.certification_body || 'N/A'}</div>
                <div className="text-xs text-gray-500">Certification Body</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl mb-1">🏷️</div>
                <div className="font-medium text-gray-900">{product.price ? `$${product.price.toLocaleString()}` : 'N/A'}</div>
                <div className="text-xs text-gray-500">Price</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProductModal;