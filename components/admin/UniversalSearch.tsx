'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Filter, X, SortAsc, SortDesc, ChevronDown } from 'lucide-react';
import { SearchConfig } from '@/lib/search-utils';

interface UniversalSearchProps {
  onSearch: (query: string) => void;
  onFilter: (filters: Record<string, any>) => void;
  onSort: (field: string, direction: 'asc' | 'desc') => void;
  config: SearchConfig;
  placeholder?: string;
  showFilters?: boolean;
  showSort?: boolean;
  className?: string;
  searchQuery?: string;
  activeFilters?: Record<string, any>;
  activeSortField?: string;
  activeSortDirection?: 'asc' | 'desc';
}

export default function UniversalSearch({
  onSearch,
  onFilter,
  onSort,
  config,
  placeholder = "Search...",
  showFilters = true,
  showSort = true,
  className = "",
  searchQuery = "",
  activeFilters = {},
  activeSortField = "",
  activeSortDirection = 'asc'
}: UniversalSearchProps) {
  const [query, setQuery] = useState(searchQuery);
  const [filters, setFilters] = useState<Record<string, any>>(activeFilters);
  const [sortField, setSortField] = useState(activeSortField);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(activeSortDirection);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Use useRef to avoid re-render issues with timeout
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedSearch = useCallback((searchQuery: string) => {
    // Clear the previous timeout if it exists
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout
    searchTimeoutRef.current = setTimeout(() => {
      onSearch(searchQuery);
    }, 300); // 300ms debounce
  }, [onSearch]);

  useEffect(() => {
    debouncedSearch(query);
    
    // Cleanup function
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [query, debouncedSearch]);

  const handleFilterChange = (filterKey: string, value: any) => {
    const newFilters = { ...filters, [filterKey]: value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const handleSortChange = (field: string) => {
    let newDirection: 'asc' | 'desc' = 'asc';
    
    if (field === sortField) {
      // Toggle direction if same field
      newDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    }
    
    setSortField(field);
    setSortDirection(newDirection);
    onSort(field, newDirection);
  };

  const clearFilters = () => {
    const clearedFilters: Record<string, any> = {};
    config.filterFields?.forEach(field => {
      clearedFilters[field.field] = 'all';
    });
    setFilters(clearedFilters);
    onFilter(clearedFilters);
  };

  const clearSearch = () => {
    setQuery('');
    onSearch('');
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== 'all' && value !== '' && value !== null && value !== undefined
  );

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 space-y-4 ${className}`}>
      {/* Main Search Bar */}
      <div className="flex gap-4 items-center">
        {/* Search Input */}
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
          />
          {query && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>

        {/* Filter Toggle */}
        {showFilters && config.filterFields && config.filterFields.length > 0 && (
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-2 px-3 py-2 border rounded-lg transition-colors ${
              hasActiveFilters || showAdvancedFilters
                ? 'border-green-500 text-green-700 bg-green-50'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-green-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {Object.values(filters).filter(v => v !== 'all' && v !== '' && v !== null && v !== undefined).length}
              </span>
            )}
            <ChevronDown className={`h-4 w-4 transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`} />
          </button>
        )}

        {/* Sort Dropdown */}
        {showSort && config.sortOptions && config.sortOptions.length > 0 && (
          <div className="relative">
            <select
              value={sortField}
              onChange={(e) => handleSortChange(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-3 py-2 pr-8 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Sort by...</option>
              {config.sortOptions.map((option) => (
                <option key={option.field} value={option.field}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
              {sortField && (
                sortDirection === 'asc' ? 
                <SortAsc className="h-4 w-4 text-gray-400" /> : 
                <SortDesc className="h-4 w-4 text-gray-400" />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Advanced Filters */}
      {showAdvancedFilters && showFilters && config.filterFields && (
        <div className="border-t border-gray-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-900">Filters</h4>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {config.filterFields.map((filterField) => (
              <div key={filterField.field}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {filterField.field.charAt(0).toUpperCase() + filterField.field.slice(1).replace('_', ' ')}
                </label>
                <select
                  value={filters[filterField.field] || 'all'}
                  onChange={(e) => handleFilterChange(filterField.field, e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  {filterField.options.map((option) => (
                    <option key={option} value={option}>
                      {option === 'all' ? 'All' : option.charAt(0).toUpperCase() + option.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="border-t border-gray-200 pt-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-600">Active filters:</span>
            {Object.entries(filters)
              .filter(([_, value]) => value !== 'all' && value !== '' && value !== null && value !== undefined)
              .map(([key, value]) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                >
                  {key}: {String(value)}
                  <button
                    onClick={() => handleFilterChange(key, 'all')}
                    className="hover:bg-green-200 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
            }
          </div>
        </div>
      )}
    </div>
  );
}