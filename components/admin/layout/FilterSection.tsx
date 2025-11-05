import React from 'react';
import { Search, RefreshCw, LucideIcon } from 'lucide-react';
import { components, spacing, effects, utils } from '@/lib/design-system';

interface FilterOption {
  value: string;
  label: string;
}

interface FilterSectionProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: Array<{
    value: string;
    onChange: (value: string) => void;
    options: FilterOption[];
    icon?: LucideIcon;
    placeholder?: string;
  }>;
  onRefresh?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export default function FilterSection({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  onRefresh,
  children,
  className,
}: FilterSectionProps) {
  return (
    <div className={utils.cn(components.card, spacing.sectionGap, className)}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-6">
        {/* Search Input */}
        {onSearchChange && (
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className={`${components.input} pl-10`}
              />
            </div>
          </div>
        )}
        
        {/* Filter Controls */}
        <div className="flex items-center space-x-4">
          {filters.map((filter, index) => (
            <div key={index} className="relative">
              {filter.icon && (
                <filter.icon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              )}
              <select
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                className={utils.cn(
                  components.select,
                  filter.icon ? 'pl-10 pr-8' : 'px-4',
                  'min-w-[160px]'
                )}
              >
                <option value="">{filter.placeholder || 'All'}</option>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
          
          {/* Refresh Button */}
          {onRefresh && (
            <button
              onClick={onRefresh}
              className={`p-3 text-gray-600 hover:bg-green-50 hover:text-green-600 ${effects.borderRadius} ${effects.transition} border border-gray-300 hover:border-green-300`}
              title="Refresh data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
          
          {/* Custom children */}
          {children}
        </div>
      </div>
    </div>
  );
}