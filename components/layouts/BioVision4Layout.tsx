"use client";

import React, { useState, useRef } from 'react';
import { Users, MapPin, Package, Activity, Plus, Search, Grid3X3, List, Upload, Download, Eye, Edit, Trash2, Filter, Settings } from 'lucide-react';

// ================================
// BIOVISION 4 MAIN LAYOUT
// ================================

interface BioVision4LayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  showStats?: boolean;
  showMediaUpload?: boolean;
  className?: string;
}

export const BioVision4Layout: React.FC<BioVision4LayoutProps> = ({
  children,
  title,
  subtitle,
  showStats = true,
  showMediaUpload = true,
  className = ""
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  const handleFileUpload = (files: File[]) => {
    const newFiles = files.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file),
      uploadedAt: new Date()
    }));
    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <BioVision4Header title={title} subtitle={subtitle} />
        
        {/* Stats Dashboard */}
        {showStats && <BioVision4StatsGrid />}
        
        {/* Media Upload Section */}
        {showMediaUpload && (
          <BioVision4MediaUpload 
            onFileUpload={handleFileUpload}
            uploadedFiles={uploadedFiles}
            onFileDelete={(index) => setUploadedFiles(prev => prev.filter((_, i) => i !== index))}
          />
        )}
        
        {/* Main Content */}
        <div className="mt-8">
          {children}
        </div>
      </div>
    </div>
  );
};

// ================================
// BIOVISION 4 HEADER
// ================================

interface BioVision4HeaderProps {
  title: string;
  subtitle?: string;
}

const BioVision4Header: React.FC<BioVision4HeaderProps> = ({ title, subtitle }) => (
  <div className="flex items-center justify-between mb-8">
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
      {subtitle && <p className="text-lg text-gray-600">{subtitle}</p>}
    </div>
    <div className="flex items-center gap-4">
      <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
        <Settings className="h-4 w-4" />
        Settings
      </button>
      <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
        <Plus className="h-4 w-4" />
        Add New
      </button>
    </div>
  </div>
);

// ================================
// BIOVISION 4 STATS GRID
// ================================

interface StatItem {
  count: number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
}

interface ActivityItem {
  title: string;
  subtitle: string;
  uploads: number;
}

interface Stats {
  users: StatItem;
  outlets: StatItem;
  products: StatItem;
  activity: ActivityItem;
}

const BioVision4StatsGrid: React.FC = () => {
  const [stats] = useState<Stats>({
    users: { count: 49937, change: "+1,292 past week", trend: "up" },
    outlets: { count: 3590, change: "+118 new this week", trend: "up" },
    products: { count: 78093, change: "+247 this week", trend: "up" },
    activity: { title: "BioVision uploaded a new product", subtitle: "Check the requirements and make sure everything is right.", uploads: 12 }
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Users Card */}
      <BioVision4StatsCard
        type="users"
        title="Users"
        value={stats.users.count.toLocaleString()}
        subtitle={stats.users.change}
        trend={stats.users.trend}
        icon={Users}
        onClick={() => window.location.href = '/admin/users'}
      />
      
      {/* Outlets Card */}
      <BioVision4StatsCard
        type="outlets"
        title="Outlets"
        value={stats.outlets.count.toLocaleString()}
        subtitle={stats.outlets.change}
        trend={stats.outlets.trend}
        icon={MapPin}
        onClick={() => window.location.href = '/admin/outlets'}
      />
      
      {/* Products Card */}
      <BioVision4StatsCard
        type="products"
        title="Products"
        value={stats.products.count.toLocaleString()}
        subtitle={stats.products.change}
        trend={stats.products.trend}
        icon={Package}
        onClick={() => window.location.href = '/admin/products'}
      />
      
      {/* Activity Card */}
      <BioVision4ActivityCard
        title="Recently Activity"
        activityTitle={stats.activity.title}
        activitySubtitle={stats.activity.subtitle}
        uploadsCount={stats.activity.uploads}
        onButtonClick={() => window.location.href = '/admin/activity'}
      />
    </div>
  );
};

// ================================
// BIOVISION 4 STATS CARD
// ================================

interface BioVision4StatsCardProps {
  type: 'users' | 'outlets' | 'products';
  title: string;
  value: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ComponentType<any>;
  onClick?: () => void;
}

const BioVision4StatsCard: React.FC<BioVision4StatsCardProps> = ({
  type,
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  onClick
}) => {
  const getCardTheme = () => {
    switch (type) {
      case 'users':
        return 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:from-blue-100 hover:to-blue-200';
      case 'outlets':
        return 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200';
      case 'products':
        return 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:from-purple-100 hover:to-purple-200';
      default:
        return 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200';
    }
  };

  return (
    <div 
      className={`${getCardTheme()} rounded-xl p-6 border cursor-pointer transition-all duration-200 hover:shadow-lg`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
        <Icon className="h-5 w-5 text-gray-500" />
      </div>
      <div className="space-y-2">
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {subtitle && (
          <p className={`text-sm flex items-center gap-1 ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
            {trend === 'up' && <span>↗</span>}
            {trend === 'down' && <span>↘</span>}
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

// ================================
// BIOVISION 4 ACTIVITY CARD
// ================================

interface BioVision4ActivityCardProps {
  title: string;
  activityTitle: string;
  activitySubtitle: string;
  uploadsCount: number;
  onButtonClick?: () => void;
}

const BioVision4ActivityCard: React.FC<BioVision4ActivityCardProps> = ({
  title,
  activityTitle,
  activitySubtitle,
  uploadsCount,
  onButtonClick
}) => (
  <div className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 rounded-xl p-6 border cursor-pointer transition-all duration-200 hover:shadow-lg hover:from-green-100 hover:to-green-200">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
      <Activity className="h-5 w-5 text-gray-500" />
    </div>
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
        <div>
          <p className="text-sm font-medium text-gray-900">{activityTitle}</p>
          <p className="text-xs text-gray-600 mt-1">{activitySubtitle}</p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3">
        <p className="text-xs text-gray-500">
          {uploadsCount} uploads today
        </p>
        <button
          onClick={onButtonClick}
          className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition-colors font-medium"
        >
          See All Activity
        </button>
      </div>
    </div>
  </div>
);

// ================================
// BIOVISION 4 MEDIA UPLOAD
// ================================

interface BioVision4MediaUploadProps {
  onFileUpload: (files: File[]) => void;
  uploadedFiles: any[];
  onFileDelete: (index: number) => void;
}

const BioVision4MediaUpload: React.FC<BioVision4MediaUploadProps> = ({
  onFileUpload,
  uploadedFiles,
  onFileDelete
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFileUpload(Array.from(e.target.files));
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Media Upload</h2>
          <p className="text-sm text-gray-600">Upload and manage your media files</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Upload className="h-4 w-4" />
            Upload Files
          </button>
        </div>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive
            ? 'border-green-400 bg-green-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Drop files here or click to upload
        </h3>
        <p className="text-sm text-gray-600">
          JPEG, PNG, PDF, MP4 up to 50MB each
        </p>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 px-6 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Browse Files
        </button>
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Uploaded Files ({uploadedFiles.length})
          </h3>
          
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {uploadedFiles.map((file, index) => (
                <BioVision4MediaCard
                  key={index}
                  file={file}
                  onDelete={() => onFileDelete(index)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {uploadedFiles.map((file, index) => (
                <BioVision4MediaListItem
                  key={index}
                  file={file}
                  onDelete={() => onFileDelete(index)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleChange}
        accept="image/*,video/*,.pdf"
        className="hidden"
      />
    </div>
  );
};

// ================================
// BIOVISION 4 MEDIA CARD
// ================================

interface BioVision4MediaCardProps {
  file: any;
  onDelete: () => void;
}

const BioVision4MediaCard: React.FC<BioVision4MediaCardProps> = ({ file, onDelete }) => (
  <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors group">
    <div className="aspect-square bg-white rounded-lg mb-3 flex items-center justify-center overflow-hidden">
      {file.type?.startsWith('image/') ? (
        <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
      ) : (
        <Package className="h-12 w-12 text-gray-400" />
      )}
    </div>
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
      <p className="text-xs text-gray-500">
        {(file.size / 1024 / 1024).toFixed(2)} MB
      </p>
    </div>
    <div className="flex items-center justify-between mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
      <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
        <Eye className="h-4 w-4" />
      </button>
      <button className="p-1 text-gray-400 hover:text-green-600 transition-colors">
        <Download className="h-4 w-4" />
      </button>
      <button
        onClick={onDelete}
        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  </div>
);

// ================================
// BIOVISION 4 MEDIA LIST ITEM
// ================================

interface BioVision4MediaListItemProps {
  file: any;
  onDelete: () => void;
}

const BioVision4MediaListItem: React.FC<BioVision4MediaListItemProps> = ({ file, onDelete }) => (
  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group">
    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
      {file.type?.startsWith('image/') ? (
        <img src={file.url} alt={file.name} className="w-full h-full object-cover rounded-lg" />
      ) : (
        <Package className="h-6 w-6 text-gray-400" />
      )}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
      <p className="text-xs text-gray-500">
        {(file.size / 1024 / 1024).toFixed(2)} MB • Uploaded {file.uploadedAt?.toLocaleDateString()}
      </p>
    </div>
    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
        <Eye className="h-4 w-4" />
      </button>
      <button className="p-2 text-gray-400 hover:text-green-600 transition-colors">
        <Download className="h-4 w-4" />
      </button>
      <button
        onClick={onDelete}
        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  </div>
);

// ================================
// BIOVISION 4 CONTENT SECTION
// ================================

interface BioVision4ContentSectionProps {
  title: string;
  children: React.ReactNode;
  onSearch?: (query: string) => void;
  onAdd?: () => void;
  showAddButton?: boolean;
  showSearch?: boolean;
  className?: string;
}

export const BioVision4ContentSection: React.FC<BioVision4ContentSectionProps> = ({
  title,
  children,
  onSearch,
  onAdd,
  showAddButton = true,
  showSearch = true,
  className = ""
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch?.(value);
  };

  return (
    <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${className}`}>
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <div className="flex items-center gap-3">
            {showSearch && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            )}
            <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <Filter className="h-4 w-4" />
            </button>
            {showAddButton && (
              <button
                onClick={onAdd}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add New
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

// ================================
// BIOVISION 4 DATA TABLE
// ================================

interface BioVision4DataTableProps {
  headers: string[];
  data: any[];
  renderRow: (item: any, index: number) => React.ReactNode;
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void;
  className?: string;
}

export const BioVision4DataTable: React.FC<BioVision4DataTableProps> = ({
  headers,
  data,
  renderRow,
  onEdit,
  onDelete,
  className = ""
}) => (
  <div className={`overflow-x-auto ${className}`}>
    <table className="w-full">
      <thead>
        <tr className="border-b border-gray-200">
          {headers.map((header, index) => (
            <th key={index} className="text-left py-4 px-6 text-sm font-semibold text-gray-900">
              {header}
            </th>
          ))}
          {(onEdit || onDelete) && (
            <th className="text-right py-4 px-6 text-sm font-semibold text-gray-900">
              Actions
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {data.map((item, index) => (
          <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            {renderRow(item, index)}
            {(onEdit || onDelete) && (
              <td className="py-4 px-6">
                <div className="flex items-center justify-end gap-2">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(item)}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(item)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default BioVision4Layout;