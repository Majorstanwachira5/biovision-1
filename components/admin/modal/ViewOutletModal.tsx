'use client';

import React from 'react';
import { X, Store, MapPin, Phone, Mail, Globe, Calendar, User, Clock } from 'lucide-react';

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

interface ViewOutletModalProps {
  isOpen: boolean;
  onClose: () => void;
  outlet: Outlet;
}

const ViewOutletModal: React.FC<ViewOutletModalProps> = ({
  isOpen,
  onClose,
  outlet
}) => {
  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-800 bg-green-100 border-green-200';
      case 'pending':
        return 'text-yellow-800 bg-yellow-100 border-yellow-200';
      case 'inactive':
        return 'text-red-800 bg-red-100 border-red-200';
      default:
        return 'text-green-800 bg-green-100 border-green-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return '🟢';
      case 'pending':
        return '🟡';
      case 'inactive':
        return '🔴';
      default:
        return '🟢';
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

  const displayStatus = outlet.status || 'active';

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
                <Store className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Outlet Details</h2>
                <p className="text-sm text-gray-500">View outlet information</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          {/* Outlet Header Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(displayStatus)}`}>
                {getStatusIcon(displayStatus)} {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
              </span>
              <span className="text-sm text-gray-600">
                ID: {outlet.id.slice(-8)}
              </span>
              {outlet.type && (
                <span className="text-sm text-gray-600 capitalize">
                  Type: {outlet.type}
                </span>
              )}
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{outlet.name}</h1>
            {outlet.description && (
              <p className="text-lg text-gray-600 mb-2">{outlet.description}</p>
            )}
          </div>

          {/* Contact Information */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Phone & Email */}
              <div className="space-y-3">
                {outlet.phone && (
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <Phone className="h-4 w-4 text-blue-600" />
                    <div>
                      <span className="text-sm text-gray-600">Phone:</span>
                      <div className="font-medium text-gray-900">{outlet.phone}</div>
                    </div>
                  </div>
                )}
                
                {outlet.email && (
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <Mail className="h-4 w-4 text-green-600" />
                    <div>
                      <span className="text-sm text-gray-600">Email:</span>
                      <div className="font-medium text-gray-900">{outlet.email}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Website & Status */}
              <div className="space-y-3">
                {outlet.website && (
                  <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                    <Globe className="h-4 w-4 text-purple-600" />
                    <div>
                      <span className="text-sm text-gray-600">Website:</span>
                      <div className="font-medium">
                        <a 
                          href={outlet.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-purple-600 hover:text-purple-800 hover:underline"
                        >
                          {outlet.website}
                        </a>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Store className="h-4 w-4 text-gray-600" />
                  <div>
                    <span className="text-sm text-gray-600">Status:</span>
                    <div className="font-medium">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(displayStatus)}`}>
                        {getStatusIcon(displayStatus)} {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Location
            </h3>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              {outlet.address ? (
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div>
                      <span className="text-sm text-gray-600">Address:</span>
                      <div className="font-medium text-gray-900">{outlet.address}</div>
                    </div>
                  </div>
                  
                  {(outlet.latitude && outlet.longitude) && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>Coordinates:</span>
                      <span className="font-mono bg-white px-2 py-1 rounded">
                        {outlet.latitude.toFixed(6)}, {outlet.longitude.toFixed(6)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 italic">No address specified</p>
              )}
            </div>
          </div>

          {/* Operating Hours */}
          {outlet.operating_hours && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Operating Hours
              </h3>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-gray-700">
                  {typeof outlet.operating_hours === 'object' 
                    ? JSON.stringify(outlet.operating_hours, null, 2)
                    : outlet.operating_hours
                  }
                </div>
              </div>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            
            {/* Creation & Update Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Timeline
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="font-medium text-gray-900">{formatDate(outlet.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Updated:</span>
                  <span className="font-medium text-gray-900">{formatDate(outlet.updatedAt)}</span>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Store className="h-5 w-5" />
                Summary
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name:</span>
                  <span className="font-medium text-gray-900">{outlet.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium text-gray-900 capitalize">{outlet.type || 'Not specified'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(displayStatus)}`}>
                    {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info Summary */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Outlet Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl mb-1">{getStatusIcon(displayStatus)}</div>
                <div className="font-medium text-gray-900">{displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}</div>
                <div className="text-xs text-gray-500">Current Status</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl mb-1">📞</div>
                <div className="font-medium text-gray-900">{outlet.phone ? 'Available' : 'N/A'}</div>
                <div className="text-xs text-gray-500">Phone Contact</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-2xl mb-1">🌐</div>
                <div className="font-medium text-gray-900">{outlet.website ? 'Available' : 'N/A'}</div>
                <div className="text-xs text-gray-500">Website</div>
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

export default ViewOutletModal;