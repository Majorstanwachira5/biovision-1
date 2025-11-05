import React from 'react';
import { LucideIcon } from 'lucide-react';

// ================================
// GLOBAL CONTAINER LAYOUTS
// ================================

interface GlobalContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const GlobalContainer: React.FC<GlobalContainerProps> = ({ 
  children, 
  className = "" 
}) => (
  <div className={`min-h-screen bg-gray-50 w-full ${className}`}>
    <div className="max-w-7xl mx-auto px-4 py-6">
      {children}
    </div>
  </div>
);

// ================================
// UNIFORM PAGE HEADER
// ================================

interface UniformPageHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export const UniformPageHeader: React.FC<UniformPageHeaderProps> = ({
  title,
  subtitle,
  className = ""
}) => (
  <div className={`flex items-center justify-between mb-8 ${className}`}>
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">
        {title}
      </h1>
      {subtitle && (
        <p className="text-gray-600 text-sm">
          {subtitle}
        </p>
      )}
    </div>
  </div>
);

// ================================
// UNIFORM STATS CARDS
// ================================

interface UniformStatsCardProps {
  type: 'users' | 'outlets' | 'products' | 'activity';
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  icon: LucideIcon;
  className?: string;
}

export const UniformStatsCard: React.FC<UniformStatsCardProps> = ({
  type,
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  className = ""
}) => {
  const getCardTheme = (cardType: string) => {
    switch (cardType) {
      case 'users':
        return {
          background: 'card-users',
          accentText: 'card-users-accent'
        };
      case 'outlets':
        return {
          background: 'card-outlets',
          accentText: 'card-outlets-accent'
        };
      case 'products':
        return {
          background: 'card-products',
          accentText: 'card-products-accent'
        };
      case 'activity':
        return {
          background: 'card-activity',
          accentText: 'card-activity-accent'
        };
      default:
        return {
          background: 'bg-white',
          accentText: 'text-gray-600'
        };
    }
  };

  const theme = getCardTheme(type);

  return (
    <div className={`${theme.background} rounded-lg p-4 border border-gray-200 ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <Icon className="h-4 w-4 text-gray-400" />
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {(subtitle || trend) && (
            <p className="text-xs text-gray-500 mt-1">{trend || subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
};

// ================================
// UNIFORM DASHBOARD GRID
// ================================

interface UniformDashboardGridProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

export const UniformDashboardGrid: React.FC<UniformDashboardGridProps> = ({
  children,
  columns = 4,
  className = ""
}) => {
  const getGridClasses = () => {
    switch (columns) {
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
    }
  };

  return (
    <div className={`grid ${getGridClasses()} gap-4 mb-6 ${className}`}>
      {children}
    </div>
  );
};

// ================================
// UNIFORM ACTIVITY CARD
// ================================

interface UniformActivityCardProps {
  title?: string;
  activityTitle: string;
  activitySubtitle: string;
  timestamp?: string;
  uploadsCount?: number;
  buttonText?: string;
  onButtonClick?: () => void;
  className?: string;
}

export const UniformActivityCard: React.FC<UniformActivityCardProps> = ({
  title = "Recently Activity",
  activityTitle,
  activitySubtitle,
  timestamp = "10.40 AM, Fri 10 June 2025",
  uploadsCount = 12,
  buttonText = "See All Activity",
  onButtonClick,
  className = ""
}) => (
  <div className={`card-activity rounded-lg p-4 border border-gray-200 ${className}`}>
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-medium text-gray-600">{title}</h3>
      <div className="h-4 w-4 text-gray-400">•••</div>
    </div>
    <div className="space-y-2">
      <div className="flex items-start gap-2">
        <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 mb-1">{timestamp}</p>
          <p className="text-xs text-gray-900 font-medium">{activityTitle}</p>
          <p className="text-xs text-gray-500 truncate">{activitySubtitle}</p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-gray-500">
          There have been {uploadsCount} uploads today
        </p>
        <button
          onClick={onButtonClick}
          className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 transition-colors"
        >
          {buttonText}
        </button>
      </div>
    </div>
  </div>
);

// ================================
// UNIFORM CONTENT SECTIONS
// ================================

interface UniformContentSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const UniformContentSection: React.FC<UniformContentSectionProps> = ({
  title,
  children,
  className = ""
}) => (
  <div className={`bg-white rounded-lg border border-gray-200 mb-6 ${className}`}>
    <div className="p-6 border-b border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    <div className="p-6">
      {children}
    </div>
  </div>
);

// ================================
// UNIFORM TABS
// ================================

interface Tab {
  id: string;
  label: string;
  count?: number;
}

interface UniformTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export const UniformTabs: React.FC<UniformTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  className = ""
}) => (
  <div className={`flex bg-gray-100 rounded-lg p-1 ${className}`}>
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onTabChange(tab.id)}
        className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
          activeTab === tab.id
            ? 'bg-white text-gray-700 shadow-sm'
            : 'text-gray-500 hover:bg-white hover:text-gray-700'
        }`}
      >
        {tab.label}
        {tab.count !== undefined && (
          <span className="ml-1 text-xs text-gray-400">({tab.count})</span>
        )}
      </button>
    ))}
  </div>
);

// ================================
// UNIFORM CHARTS SECTION
// ================================

interface UniformChartCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
}

export const UniformChartCard: React.FC<UniformChartCardProps> = ({
  title,
  value,
  subtitle,
  children,
  className = ""
}) => (
  <div className={`bg-white rounded-lg p-4 border border-gray-200 ${className}`}>
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-gray-900">{title}</h3>
      <div className="h-4 w-4 text-gray-400">•••</div>
    </div>
    <div className="flex items-end justify-between mb-4">
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      {children || (
        <div className="h-16 w-32 bg-gradient-to-r from-green-200 to-green-300 rounded opacity-60"></div>
      )}
    </div>
  </div>
);

// ================================
// UNIFORM TABLE COMPONENTS
// ================================

interface UniformTableProps {
  headers: string[];
  children: React.ReactNode;
  className?: string;
}

export const UniformTable: React.FC<UniformTableProps> = ({
  headers,
  children,
  className = ""
}) => (
  <div className={`overflow-x-auto ${className}`}>
    <table className="w-full">
      <thead>
        <tr className="border-b border-gray-200 bg-gray-50">
          {headers.map((header, index) => (
            <th
              key={index}
              className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase"
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {children}
      </tbody>
    </table>
  </div>
);

interface UniformTableRowProps {
  children: React.ReactNode;
  className?: string;
}

export const UniformTableRow: React.FC<UniformTableRowProps> = ({
  children,
  className = ""
}) => (
  <tr className={`border-b border-gray-100 hover:bg-gray-50 ${className}`}>
    {children}
  </tr>
);

interface UniformTableCellProps {
  children: React.ReactNode;
  className?: string;
}

export const UniformTableCell: React.FC<UniformTableCellProps> = ({
  children,
  className = ""
}) => (
  <td className={`py-4 px-6 text-sm text-gray-900 ${className}`}>
    {children}
  </td>
);

// ================================
// UNIFORM STATUS BADGE
// ================================

interface UniformStatusBadgeProps {
  status: 'Green' | 'Red' | 'Yellow' | 'approved' | 'pending' | 'rejected';
  children: React.ReactNode;
  className?: string;
}

export const UniformStatusBadge: React.FC<UniformStatusBadgeProps> = ({
  status,
  children,
  className = ""
}) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'green':
      case 'approved':
        return 'text-green-700 bg-green-100';
      case 'red':
      case 'rejected':
        return 'text-red-700 bg-red-100';
      case 'yellow':
      case 'pending':
        return 'text-yellow-700 bg-yellow-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  return (
    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(status)} ${className}`}>
      {children}
    </span>
  );
};

// ================================
// UNIFORM ANALYTICS SECTION
// ================================

interface UniformAnalyticsSectionProps {
  children: React.ReactNode;
  title?: string;
  period?: string;
  onPeriodChange?: (period: string) => void;
  className?: string;
}

export const UniformAnalyticsSection: React.FC<UniformAnalyticsSectionProps> = ({
  children,
  title = "Analytics",
  period = "Monthly",
  onPeriodChange,
  className = ""
}) => (
  <div className={`bg-white rounded-lg p-6 border border-gray-200 mb-6 ${className}`}>
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      {onPeriodChange && (
        <select 
          className="text-sm border border-gray-300 rounded px-3 py-1"
          value={period}
          onChange={(e) => onPeriodChange(e.target.value)}
        >
          <option value="Daily">Daily</option>
          <option value="Weekly">Weekly</option>
          <option value="Monthly">Monthly</option>
        </select>
      )}
    </div>
    {children}
  </div>
);

export default {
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
};