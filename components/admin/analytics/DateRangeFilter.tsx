'use client';

import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

const dateRanges = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'Last 6 months', value: '6m' },
  { label: 'Last year', value: '1y' },
  { label: 'Custom', value: 'custom' }
];

interface DateRangeFilterProps {
  onDateRangeChange: (range: string, startDate?: string, endDate?: string) => void;
  defaultRange?: string;
}

export function DateRangeFilter({ onDateRangeChange, defaultRange = '30d' }: DateRangeFilterProps) {
  const [selectedRange, setSelectedRange] = useState(defaultRange);
  const [isOpen, setIsOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const handleRangeSelect = (value: string) => {
    setSelectedRange(value);
    setIsOpen(false);
    
    // Call the callback to update analytics data
    onDateRangeChange(value);
    console.log('Selected date range:', value);
  };

  const selectedLabel = dateRanges.find(range => range.value === selectedRange)?.label || 'Select range';

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Calendar className="w-4 h-4" />
        <span className="text-sm">{selectedLabel}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Dropdown */}
          <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
            <div className="py-2">
              {dateRanges.map((range) => (
                <button
                  key={range.value}
                  onClick={() => handleRangeSelect(range.value)}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                    selectedRange === range.value ? 'bg-[#2E7D32]/10 text-[#2E7D32] font-medium' : 'text-gray-700'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>

            {/* Custom Date Range */}
            {selectedRange === 'custom' && (
              <div className="border-t border-gray-200 p-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E7D32]/20 focus:border-[#2E7D32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E7D32]/20 focus:border-[#2E7D32]"
                    />
                  </div>
                  <button
                    onClick={() => {
                      console.log('Custom range:', customStartDate, 'to', customEndDate);
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-2 bg-[#2E7D32] text-white text-sm rounded-md hover:bg-[#1B5E20] transition-colors"
                  >
                    Apply Custom Range
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}