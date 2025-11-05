import React, { useState } from 'react';
import { MoreHorizontal, Eye, Edit3, Trash2, ChevronLeft, ChevronRight, Filter, Search, Plus } from 'lucide-react';

// ================================
// UNIFORM STATUS TABS
// ================================

interface StatusTab {
  id: string;
  label: string;
  count?: number;
  color?: 'green' | 'yellow' | 'red' | 'blue';
}

interface UniformStatusTabsProps {
  tabs: StatusTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export const UniformStatusTabs: React.FC<UniformStatusTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  className = ""
}) => {
  const getTabColor = (color?: string, isActive: boolean = false) => {
    if (!isActive) return '';
    
    switch (color) {
      case 'green':
        return 'border-b-2 border-green-500 text-green-700 bg-green-50';
      case 'yellow':
        return 'border-b-2 border-yellow-500 text-yellow-700 bg-yellow-50';
      case 'red':
        return 'border-b-2 border-red-500 text-red-700 bg-red-50';
      case 'blue':
        return 'border-b-2 border-blue-500 text-blue-700 bg-blue-50';
      default:
        return 'border-b-2 border-gray-500 text-gray-700 bg-gray-50';
    }
  };

  return (
    <div className={`flex border-b border-gray-200 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-3 text-sm font-medium transition-all duration-200 relative ${
            activeTab === tab.id
              ? `${getTabColor(tab.color, true)} -mb-px`
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center gap-2">
            {/* Color dot indicator */}
            {tab.color && (
              <div className={`w-2 h-2 rounded-full ${
                tab.color === 'green' ? 'bg-green-500' :
                tab.color === 'yellow' ? 'bg-yellow-500' :
                tab.color === 'red' ? 'bg-red-500' :
                tab.color === 'blue' ? 'bg-blue-500' :
                'bg-gray-500'
              }`} />
            )}
            
            <span>{tab.label}</span>
            
            {tab.count !== undefined && (
              <span className="text-xs text-gray-400 ml-1">
                {tab.count}
              </span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
};

// ================================
// UNIFORM CONTENT CARDS GRID
// ================================

interface ContentCard {
  id: string;
  title: string;
  author: string;
  date: string;
  status: 'approved' | 'pending' | 'rejected' | 'draft' | 'published';
  type?: string;
}

interface UniformContentCardProps {
  card: ContentCard;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
  className?: string;
}

export const UniformContentCard: React.FC<UniformContentCardProps> = ({
  card,
  onEdit,
  onDelete,
  onView,
  className = ""
}) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'published':
        return 'text-green-700 bg-green-100';
      case 'pending':
      case 'draft':
        return 'text-yellow-700 bg-yellow-100';
      case 'rejected':
        return 'text-red-700 bg-red-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  return (
    <div className={`bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200 ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
            {card.title}
          </h3>
          <p className="text-xs text-gray-500">
            Written by {card.author}
          </p>
        </div>
        <div className="flex items-center gap-1 ml-2">
          {onEdit && (
            <button
              onClick={() => onEdit(card.id)}
              className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
              title="Edit"
            >
              <Edit3 className="h-3 w-3" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(card.id)}
              className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
              title="Delete"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(card.status)}`}>
          {card.status.charAt(0).toUpperCase() + card.status.slice(1)}
        </span>
        <p className="text-xs text-gray-500">{card.date}</p>
      </div>
    </div>
  );
};

interface UniformContentGridProps {
  cards: ContentCard[];
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
  columns?: 2 | 3 | 4;
  className?: string;
}

export const UniformContentGrid: React.FC<UniformContentGridProps> = ({
  cards,
  onEdit,
  onDelete,
  onView,
  columns = 3,
  className = ""
}) => {
  const getGridClasses = () => {
    switch (columns) {
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
    }
  };

  return (
    <div className={`grid ${getGridClasses()} gap-4 ${className}`}>
      {cards.map((card) => (
        <UniformContentCard
          key={card.id}
          card={card}
          onEdit={onEdit}
          onDelete={onDelete}
          onView={onView}
        />
      ))}
    </div>
  );
};

// ================================
// UNIFORM TABLE SECTION
// ================================

interface TableColumn {
  key: string;
  label: string;
  className?: string;
}

interface UniformDataTableProps {
  title: string;
  columns: TableColumn[];
  data: any[];
  renderRow: (item: any, index: number) => React.ReactNode;
  pagination?: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    itemsPerPage: number;
    totalItems: number;
  };
  actions?: React.ReactNode;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

export const UniformDataTable: React.FC<UniformDataTableProps> = ({
  title,
  columns,
  data,
  renderRow,
  pagination,
  actions,
  searchPlaceholder = "Search...",
  onSearch,
  className = ""
}) => {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Table Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <div className="flex items-center gap-4">
            {/* Search Input */}
            {onSearch && (
              <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                <Search className="h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  className="bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 min-w-0 w-40"
                  onChange={(e) => onSearch(e.target.value)}
                />
              </div>
            )}
            
            {/* Custom Actions */}
            {actions}
            
            {/* More Options */}
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase ${column.className || ''}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => renderRow(item, index))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {pagination && (
        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of {pagination.totalItems} results
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => pagination.onPageChange(Math.max(1, pagination.currentPage - 1))}
              disabled={pagination.currentPage === 1}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(page => 
                page === 1 || 
                page === pagination.totalPages || 
                Math.abs(page - pagination.currentPage) <= 1
              )
              .map((page, index, array) => (
                <React.Fragment key={page}>
                  {index > 0 && array[index - 1] !== page - 1 && (
                    <span className="text-gray-400 px-1">...</span>
                  )}
                  <button
                    onClick={() => pagination.onPageChange(page)}
                    className={`w-8 h-8 text-sm rounded ${
                      pagination.currentPage === page
                        ? 'bg-green-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                </React.Fragment>
              ))
            }
            
            <button
              onClick={() => pagination.onPageChange(Math.min(pagination.totalPages, pagination.currentPage + 1))}
              disabled={pagination.currentPage === pagination.totalPages}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ================================
// UNIFORM CONTENT MANAGEMENT SECTION
// ================================

interface UniformContentSectionProps {
  title: string;
  tabs: StatusTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  viewMode?: 'grid' | 'table';
  onViewModeChange?: (mode: 'grid' | 'table') => void;
  searchQuery?: string;
  onSearch?: (query: string) => void;
  onAdd?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const UniformContentSection: React.FC<UniformContentSectionProps> = ({
  title,
  tabs,
  activeTab,
  onTabChange,
  viewMode = 'grid',
  onViewModeChange,
  searchQuery,
  onSearch,
  onAdd,
  children,
  className = ""
}) => {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Section Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          
          <div className="flex items-center gap-3">
            {/* Search */}
            {onSearch && (
              <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                <Search className="h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search content..."
                  value={searchQuery || ''}
                  className="bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 min-w-0 w-48"
                  onChange={(e) => onSearch(e.target.value)}
                />
              </div>
            )}
            
            {/* View Mode Toggle */}
            {onViewModeChange && (
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => onViewModeChange('grid')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-gray-700 shadow-sm'
                      : 'text-gray-500 hover:bg-white hover:text-gray-700'
                  }`}
                >
                  Grid
                </button>
                <button
                  onClick={() => onViewModeChange('table')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    viewMode === 'table'
                      ? 'bg-white text-gray-700 shadow-sm'
                      : 'text-gray-500 hover:bg-white hover:text-gray-700'
                  }`}
                >
                  Table
                </button>
              </div>
            )}
            
            {/* Add Button */}
            {onAdd && (
              <button
                onClick={onAdd}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add New
              </button>
            )}
          </div>
        </div>
        
        {/* Status Tabs */}
        <UniformStatusTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      </div>
      
      {/* Content */}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

// ================================
// EMPTY STATE COMPONENT
// ================================

interface UniformEmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export const UniformEmptyState: React.FC<UniformEmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
  className = ""
}) => (
  <div className={`flex flex-col items-center justify-center py-12 px-6 text-center ${className}`}>
    {icon && (
      <div className="w-16 h-16 text-gray-300 mb-4">
        {icon}
      </div>
    )}
    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm text-gray-600 max-w-sm mb-6">{description}</p>
    {actionText && onAction && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
      >
        <Plus className="h-4 w-4" />
        {actionText}
      </button>
    )}
  </div>
);

export default {
  UniformStatusTabs,
  UniformContentCard,
  UniformContentGrid,
  UniformDataTable,
  UniformContentSection,
  UniformEmptyState,
};