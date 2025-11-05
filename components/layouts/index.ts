// ================================
// BIOVISION UNIFORM LAYOUT SYSTEM
// ================================
// Centralized export for all uniform layout components
// Import any component like: import { GlobalContainer, UsersStatsCard } from '@/components/layouts';

// Global Layout Components
export {
  GlobalContainer,
  UniformPageHeader,
  UniformStatsCard,
  UniformDashboardGrid,
  UniformActivityCard,
  UniformContentSection,
  UniformTabs,
  UniformChartCard,
  UniformTable,
  UniformTableRow,
  UniformTableCell,
  UniformStatusBadge,
  UniformAnalyticsSection,
} from './GlobalLayout';

// Specialized Stats Cards with Color Themes
export {
  UsersStatsCard,
  OutletsStatsCard,
  ProductsStatsCard,
  ActivityStatsPanel,
  UniformDashboardLayout,
  UniformStatsGrid,
  CombinedStatsRow,
} from './UniformStatsCards';

// Content Management Sections
export {
  UniformStatusTabs,
  UniformContentCard,
  UniformContentGrid,
  UniformDataTable,
  UniformContentSection,
  UniformEmptyState,
} from './UniformContentSections';

// ================================
// COMPLETE LAYOUT PRESETS
// ================================

// Re-export everything as default for easy importing
import GlobalLayoutComponents from './GlobalLayout';
import UniformStatsComponents from './UniformStatsCards';
import ContentSectionComponents from './UniformContentSections';

export const BiovisionLayouts = {
  ...GlobalLayoutComponents,
  ...UniformStatsComponents,
  ...ContentSectionComponents,
};

// ================================
// COMMON PATTERNS
// ================================

// Common interface types for easy reuse
export interface StatsCardData {
  users: number;
  outlets: number;
  products: number;
  usersTrend?: { value: string; isPositive?: boolean };
  outletsTrend?: { value: string; isPositive?: boolean };
  productsTrend?: { value: string; isPositive?: boolean };
}

export interface ActivityData {
  title: string;
  subtitle: string;
  timestamp?: string;
  uploadsCount?: number;
}

export interface ContentItem {
  id: string;
  title: string;
  author: string;
  date: string;
  status: 'approved' | 'pending' | 'rejected' | 'draft' | 'published';
  type?: string;
}

export interface StatusTab {
  id: string;
  label: string;
  count?: number;
  color?: 'green' | 'yellow' | 'red' | 'blue';
}

// Default layout configurations
export const DEFAULT_LAYOUTS = {
  // Default tabs for content management
  contentTabs: [
    { id: 'approved', label: 'Approved', color: 'green' as const, count: 4 },
    { id: 'pending', label: 'Pending Approval', color: 'yellow' as const, count: 8 },
    { id: 'rejected', label: 'Rejected', color: 'red' as const, count: 4 },
  ],
  
  // Default table columns for resources
  resourceColumns: [
    { key: 'type', label: 'Resource Type' },
    { key: 'name', label: 'Name' },
    { key: 'contributor', label: 'Contributor' },
    { key: 'amount', label: 'Target Amount' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' },
  ],
  
  // Default colors for stats cards (matches CSS variables)
  cardColors: {
    users: 'card-users',
    outlets: 'card-outlets', 
    products: 'card-products',
    activity: 'card-activity',
  },
};

export default BiovisionLayouts;