/**
 * Centralized search utilities for admin sections
 * Provides consistent search functionality across all admin pages
 */

export interface SearchableItem {
  id: string;
  [key: string]: any;
}

export interface SearchConfig {
  searchableFields: string[];
  filterFields?: {
    field: string;
    options: string[];
  }[];
  sortOptions?: {
    field: string;
    label: string;
  }[];
}

/**
 * Generic search function that works with any data type
 */
export function searchItems<T extends SearchableItem>(
  items: T[],
  query: string,
  searchableFields: string[]
): T[] {
  if (!query || query.trim() === '') {
    return items;
  }

  const searchTerm = query.toLowerCase().trim();

  return items.filter(item => {
    return searchableFields.some(field => {
      const fieldValue = getNestedFieldValue(item, field);
      if (fieldValue === null || fieldValue === undefined) return false;
      
      return String(fieldValue).toLowerCase().includes(searchTerm);
    });
  });
}

/**
 * Advanced search with multiple filters
 */
export function advancedSearch<T extends SearchableItem>(
  items: T[],
  query: string,
  filters: Record<string, any>,
  config: SearchConfig
): T[] {
  let filteredItems = items;

  // Apply text search
  if (query && query.trim() !== '') {
    filteredItems = searchItems(filteredItems, query, config.searchableFields);
  }

  // Apply filters
  Object.entries(filters).forEach(([filterKey, filterValue]) => {
    if (filterValue && filterValue !== 'all' && filterValue !== '') {
      filteredItems = filteredItems.filter(item => {
        const itemValue = getNestedFieldValue(item, filterKey);
        
        // Handle special cases for certification_status filtering
        if (filterKey === 'certification_status') {
          switch (filterValue) {
            case 'Certified':
              return itemValue === 'Certified' || itemValue === 'certified';
            case 'Pending':
              return itemValue === 'Pending' || itemValue === 'pending' ||
                     itemValue === 'string' || !itemValue || itemValue === '';
            case 'Rejected':
              return itemValue === 'Rejected' || itemValue === 'rejected';
            case 'Expired':
              return itemValue === 'Expired' || itemValue === 'expired';
            default:
              return itemValue === filterValue;
          }
        }
        
        return itemValue === filterValue;
      });
    }
  });

  return filteredItems;
}

/**
 * Sort items by specified field and direction
 */
export function sortItems<T extends SearchableItem>(
  items: T[],
  sortField: string,
  sortDirection: 'asc' | 'desc' = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    const aValue = getNestedFieldValue(a, sortField);
    const bValue = getNestedFieldValue(b, sortField);

    // Handle null/undefined values
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;

    // Handle dates
    if (isDateField(sortField)) {
      const aDate = new Date(aValue).getTime();
      const bDate = new Date(bValue).getTime();
      return sortDirection === 'asc' ? aDate - bDate : bDate - aDate;
    }

    // Handle numbers
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    // Handle strings
    const aStr = String(aValue).toLowerCase();
    const bStr = String(bValue).toLowerCase();
    
    if (sortDirection === 'asc') {
      return aStr.localeCompare(bStr);
    } else {
      return bStr.localeCompare(aStr);
    }
  });
}

/**
 * Paginate items
 */
export function paginateItems<T>(
  items: T[],
  currentPage: number,
  itemsPerPage: number
): {
  paginatedItems: T[];
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
} {
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, items.length);
  const paginatedItems = items.slice(startIndex, startIndex + itemsPerPage);

  return {
    paginatedItems,
    totalPages,
    startIndex,
    endIndex,
    totalItems: items.length
  };
}

/**
 * Get nested field value using dot notation (e.g., "profile.location")
 */
function getNestedFieldValue(obj: any, fieldPath: string): any {
  return fieldPath.split('.').reduce((current, key) => {
    return current?.[key];
  }, obj);
}

/**
 * Check if field is likely a date field
 */
function isDateField(fieldName: string): boolean {
  const dateFields = ['createdAt', 'updatedAt', 'created_at', 'updated_at', 'date', 'timestamp'];
  return dateFields.some(df => fieldName.toLowerCase().includes(df.toLowerCase()));
}

/**
 * Highlight search terms in text
 */
export function highlightSearchTerm(text: string, searchTerm: string): string {
  if (!searchTerm || !text) return text;
  
  const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>');
}

/**
 * Escape special regex characters
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Get search suggestions based on existing data
 */
export function getSearchSuggestions<T extends SearchableItem>(
  items: T[],
  searchableFields: string[],
  query: string,
  maxSuggestions: number = 5
): string[] {
  if (!query || query.length < 2) return [];

  const suggestions = new Set<string>();
  const queryLower = query.toLowerCase();

  items.forEach(item => {
    searchableFields.forEach(field => {
      const fieldValue = getNestedFieldValue(item, field);
      if (fieldValue && typeof fieldValue === 'string') {
        const words = fieldValue.split(/\s+/);
        words.forEach(word => {
          if (word.toLowerCase().includes(queryLower) && word.length > 2) {
            suggestions.add(word);
          }
        });
      }
    });
  });

  return Array.from(suggestions).slice(0, maxSuggestions);
}

/**
 * Export configurations for different admin sections
 */
export const searchConfigs = {
  users: {
    searchableFields: ['firstName', 'lastName', 'email', 'role', 'location'],
    filterFields: [
      { field: 'status', options: ['all', 'active', 'inactive', 'suspended', 'pending'] },
      { field: 'role', options: ['all', 'admin', 'consumer', 'producer', 'vendor'] }
    ],
    sortOptions: [
      { field: 'firstName', label: 'First Name' },
      { field: 'lastName', label: 'Last Name' },
      { field: 'email', label: 'Email' },
      { field: 'createdAt', label: 'Date Created' },
      { field: 'role', label: 'Role' }
    ]
  },
  
  products: {
    searchableFields: ['name', 'description', 'short_description', 'certification_body', 'certification_id'],
    filterFields: [
      { field: 'certification_status', options: ['all', 'Certified', 'Pending', 'Rejected', 'Expired'] }
    ],
    sortOptions: [
      { field: 'name', label: 'Product Name' },
      { field: 'certification_status', label: 'Status' },
      { field: 'created_at', label: 'Date Created' },
      { field: 'certification_valid_until', label: 'Expiry Date' }
    ]
  },
  
  outlets: {
    searchableFields: ['name', 'address', 'phone', 'email', 'website', 'description', 'type'],
    filterFields: [
      { field: 'status', options: ['all', 'active', 'inactive', 'pending'] },
      { field: 'type', options: ['all', 'restaurant', 'store', 'market', 'farm', 'other'] }
    ],
    sortOptions: [
      { field: 'name', label: 'Name' },
      { field: 'type', label: 'Type' },
      { field: 'status', label: 'Status' },
      { field: 'createdAt', label: 'Date Added' }
    ]
  },
  
  content: {
    searchableFields: ['title', 'content', 'author', 'category', 'tags'],
    filterFields: [
      { field: 'status', options: ['all', 'published', 'draft', 'archived'] },
      { field: 'category', options: ['all', 'news', 'article', 'guide', 'announcement'] }
    ],
    sortOptions: [
      { field: 'title', label: 'Title' },
      { field: 'author', label: 'Author' },
      { field: 'status', label: 'Status' },
      { field: 'createdAt', label: 'Date Created' },
      { field: 'updatedAt', label: 'Last Updated' }
    ]
  },
  
  newsletters: {
    searchableFields: ['subject', 'content', 'author', 'campaign_name'],
    filterFields: [
      { field: 'status', options: ['all', 'draft', 'scheduled', 'sent', 'archived'] }
    ],
    sortOptions: [
      { field: 'subject', label: 'Subject' },
      { field: 'status', label: 'Status' },
      { field: 'createdAt', label: 'Date Created' },
      { field: 'sent_at', label: 'Date Sent' }
    ]
  },
  
  surveys: {
    searchableFields: ['title', 'description', 'category', 'author'],
    filterFields: [
      { field: 'status', options: ['all', 'draft', 'published', 'closed', 'archived'] }
    ],
    sortOptions: [
      { field: 'title', label: 'Title' },
      { field: 'status', label: 'Status' },
      { field: 'createdAt', label: 'Date Created' },
      { field: 'updatedAt', label: 'Last Updated' }
    ]
  },
  
  events: {
    searchableFields: ['title', 'description', 'event_type', 'physical_address', 'virtual_meeting_url'],
    filterFields: [
      { field: 'status', options: ['all', 'published', 'draft', 'cancelled'] },
      { field: 'event_type', options: ['all', 'workshop', 'conference', 'webinar', 'meeting'] }
    ],
    sortOptions: [
      { field: 'title', label: 'Title' },
      { field: 'start_datetime', label: 'Start Date' },
      { field: 'event_type', label: 'Event Type' },
      { field: 'status', label: 'Status' }
    ]
  }
};