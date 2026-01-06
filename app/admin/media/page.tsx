'use client';

import MediaGallery from '@/components/admin/shared/MediaGallery';
import MediaUploader from '@/components/admin/shared/MediaUploader';
import { File, Folder, Image, Upload } from 'lucide-react';
import React, { useState } from 'react';

export default function MediaManagementPage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'gallery'>('gallery');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const handleUploadComplete = () => {
    // Refresh gallery when new files are uploaded
    setRefreshKey(prev => prev + 1);
    // Switch to gallery tab to see the uploaded files
    setActiveTab('gallery');
  };

  const handleMediaDeleted = () => {
    // Refresh gallery when files are deleted
    setRefreshKey(prev => prev + 1);
  };

  const categories = [
    { value: 'all', label: 'All Categories', icon: Folder },
    { value: 'product', label: 'Products', icon: Image },
    { value: 'content', label: 'Content', icon: File },
    { value: 'user', label: 'Users', icon: Image },
    { value: 'outlet', label: 'Outlets', icon: Image },
    { value: 'general', label: 'General', icon: Folder },
  ];

  const TabButton = ({
    id,
    label,
    icon: Icon,
    isActive
  }: {
    id: 'upload' | 'gallery';
    label: string;
    icon: React.ComponentType<any>;
    isActive: boolean;
  }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
        isActive
          ? 'bg-green-600 text-white shadow-sm'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );

  return (
    <div className="flex w-full min-h-screen flex-col items-start gap-5 px-6 bg-admin-primary font-sans">
        {/* Page Header */}
        <section className="relative w-full flex items-center justify-between pt-6">
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold text-gray-900">Media Management</h1>
            <p className="text-gray-600 mt-2">
              Upload, organize, and manage all media files across your BioVision platform
            </p>
          </div>
        </section>

        {/* Tab Navigation */}
        <div className="w-full flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <TabButton
              id="gallery"
              label="Browse Media"
              icon={Folder}
              isActive={activeTab === 'gallery'}
            />
            <TabButton
              id="upload"
              label="Upload Files"
              icon={Upload}
              isActive={activeTab === 'upload'}
            />
          </div>

          {/* Category Filter - Only show in gallery tab */}
          {activeTab === 'gallery' && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Category:</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Content Area */}
        {activeTab === 'upload' ? (
          <div className="w-full bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Media Files</h2>
                <p className="text-gray-600 mb-6">
                  Upload images, videos, and other files to your media library. Files will be organized by category and made available across your platform.
                </p>

                <MediaUploader
                  category={selectedCategory !== 'all' ? selectedCategory : 'general'}
                  onMediaUploaded={handleUploadComplete}
                  allowMultiple={true}
                  className="border-2 border-dashed border-gray-300 rounded-lg"
                />

                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">Upload Guidelines</h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Maximum file size: 10MB per file</li>
                    <li>• Supported formats: JPG, PNG, GIF, MP4, MOV, PDF, DOC</li>
                    <li>• Files will be automatically optimized for web use</li>
                    <li>• Choose appropriate categories for better organization</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <MediaGallery
                key={refreshKey}
                category={selectedCategory !== 'all' ? selectedCategory : undefined}
                onMediaDeleted={handleMediaDeleted}
                allowMultipleSelection={true}
                className="min-h-[600px]"
              />
            </div>
          </div>
        )}

        {/* Usage Examples */}
        {activeTab === 'gallery' && (
          <div className="w-full mt-4 mb-4 bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Media Usage by Category</h3>

            {/* Debug Info */}
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Debug Information</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p><strong>Media Service URL:</strong> {process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'Not configured'}</p>
                <p><strong>CDN Base URL:</strong> {process.env.NEXT_PUBLIC_CDN_BASE_URL || 'Not configured'}</p>
                <p><strong>Media Base URL:</strong> {process.env.NEXT_PUBLIC_MEDIA_BASE_URL || 'Not configured'}</p>
                <p><strong>Expected Image URL Format:</strong> {process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://35.176.76.88:5000'}/api/v1/media/file/[filename]</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categories.slice(1).map((category) => {
                const IconComponent = category.icon;
                return (
                  <div key={category.value} className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-3 mb-2">
                      <IconComponent className="w-5 h-5 text-gray-600" />
                      <h4 className="font-medium text-gray-900">{category.label}</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      {category.value === 'product' && 'Product images, thumbnails, and gallery photos'}
                      {category.value === 'content' && 'Blog images, article photos, and content assets'}
                      {category.value === 'user' && 'User avatars, profile pictures, and user-generated content'}
                      {category.value === 'outlet' && 'Store photos, outlet branding, and location images'}
                      {category.value === 'general' && 'Miscellaneous files and general-purpose media'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
    </div>
  );
}
