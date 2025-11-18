import React from 'react';
import { LucideIcon, Users, MapPin, Package, Activity, TrendingUp, Mail, FileText, Eye } from 'lucide-react';

// ================================
// SPECIALIZED UNIFORM STATS CARDS
// ================================

interface BaseStatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  icon?: LucideIcon;
  className?: string;
  onClick?: () => void;
}

// Users Card - Light Blue Theme
export const UsersStatsCard: React.FC<BaseStatsCardProps> = ({
  title = "Users",
  value,
  subtitle,
  trend,
  icon: Icon = Users,
  className = "",
  onClick
}) => (
  <div 
    className={`card-users rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md transition-all duration-200 ${className}`}
    onClick={onClick}
  >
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
          <div className="flex items-center gap-1 mt-1">
            {trend && (
              <span className={`text-xs font-medium flex items-center ${
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className={`h-3 w-3 mr-1 ${trend.isPositive ? '' : 'rotate-180'}`} />
                {trend.value}
              </span>
            )}
            {subtitle && !trend && (
              <p className="text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
);

// Outlets Card - Light Orange Theme  
export const OutletsStatsCard: React.FC<BaseStatsCardProps> = ({
  title = "Outlets",
  value,
  subtitle,
  trend,
  icon: Icon = MapPin,
  className = "",
  onClick
}) => (
  <div 
    className={`card-outlets rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md transition-all duration-200 ${className}`}
    onClick={onClick}
  >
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
          <div className="flex items-center gap-1 mt-1">
            {trend && (
              <span className={`text-xs font-medium flex items-center ${
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className={`h-3 w-3 mr-1 ${trend.isPositive ? '' : 'rotate-180'}`} />
                {trend.value}
              </span>
            )}
            {subtitle && !trend && (
              <p className="text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
);

// Products Card - Light Purple Theme
export const ProductsStatsCard: React.FC<BaseStatsCardProps> = ({
  title = "Products", 
  value,
  subtitle,
  trend,
  icon: Icon = Package,
  className = "",
  onClick
}) => (
  <div 
    className={`card-products rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md transition-all duration-200 ${className}`}
    onClick={onClick}
  >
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
          <div className="flex items-center gap-1 mt-1">
            {trend && (
              <span className={`text-xs font-medium flex items-center ${
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className={`h-3 w-3 mr-1 ${trend.isPositive ? '' : 'rotate-180'}`} />
                {trend.value}
              </span>
            )}
            {subtitle && !trend && (
              <p className="text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
);

// Activity Card - Separate from main stats, this is the special right-side panel
export const ActivityStatsPanel: React.FC<{
  title?: string;
  activityTitle: string;
  activitySubtitle: string;
  timestamp?: string;
  uploadsCount?: number;
  buttonText?: string;
  onButtonClick?: () => void;
  className?: string;
}> = ({
  title = "Recently Activity",
  activityTitle,
  activitySubtitle, 
  timestamp = "10.40 AM, Fri 10 June 2025",
  uploadsCount = 12,
  buttonText = "See All Activity",
  onButtonClick,
  className = ""
}) => (
  <div className={`card-activity rounded-lg p-6 border border-gray-200 min-h-[280px] flex flex-col justify-between ${className}`}>
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <Activity className="h-4 w-4 text-gray-400" />
      </div>
      
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <Activity className="h-4 w-4 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 mb-1">{timestamp}</p>
            <p className="text-sm text-gray-900 font-medium">{activityTitle}</p>
            <p className="text-xs text-gray-600 mt-1 line-clamp-2">{activitySubtitle}</p>
          </div>
        </div>
      </div>
    </div>
    
    <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-4">
      <p className="text-xs text-gray-500">
        There have been {uploadsCount} uploads today
      </p>
      <button
        onClick={onButtonClick}
        className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-md hover:bg-green-700 transition-colors font-medium"
      >
        {buttonText}
      </button>
    </div>
  </div>
);

// ================================
// DASHBOARD LAYOUT WITH ACTIVITY PANEL
// ================================

interface UniformDashboardLayoutProps {
  children: React.ReactNode;
  activityPanel?: React.ReactNode;
  statsCards?: React.ReactNode;
  className?: string;
}

export const UniformDashboardLayout: React.FC<UniformDashboardLayoutProps> = ({
  children,
  activityPanel,
  statsCards,
  className = ""
}) => (
  <div className={`flex flex-col gap-6 ${className}`}>
    {/* Stats Row with Activity Panel */}
    {(statsCards || activityPanel) && (
      <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-6">
        {/* Stats Cards Section */}
        {statsCards && (
          <div className="flex-1 w-full lg:max-w-4xl">
            {statsCards}
          </div>
        )}
        
        {/* Activity Panel */}
        {activityPanel && (
          <div className="flex-shrink-0 w-full lg:w-80">
            {activityPanel}
          </div>
        )}
      </div>
    )}
    
    {/* Main Content */}
    {children}
  </div>
);

// ================================
// UNIFORM STATS GRID
// ================================

interface UniformStatsGridProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

export const UniformStatsGrid: React.FC<UniformStatsGridProps> = ({
  children,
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
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
      default:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
    }
  };

  return (
    <div className={`grid ${getGridClasses()} gap-4 w-full ${className}`}>
      {children}
    </div>
  );
};

// ================================
// COMBINED STATS SECTION
// ================================

interface CombinedStatsData {
  users: number;
  outlets: number; 
  products: number;
  usersTrend?: { value: string; isPositive?: boolean };
  outletsTrend?: { value: string; isPositive?: boolean };
  productsTrend?: { value: string; isPositive?: boolean };
  onUsersClick?: () => void;
  onOutletsClick?: () => void;
  onProductsClick?: () => void;
}

interface CombinedStatsRowProps extends CombinedStatsData {
  activityData?: {
    title: string;
    subtitle: string;
    timestamp?: string;
    uploadsCount?: number;
    onButtonClick?: () => void;
  };
  className?: string;
}

export const CombinedStatsRow: React.FC<CombinedStatsRowProps> = ({
  users,
  outlets,
  products,
  usersTrend,
  outletsTrend,
  productsTrend,
  onUsersClick,
  onOutletsClick,
  onProductsClick,
  activityData,
  className = ""
}) => (
  <UniformDashboardLayout
    className={className}
    statsCards={
      <UniformStatsGrid columns={3}>
        <UsersStatsCard
          title="Users"
          value={users}
          trend={usersTrend}
          onClick={onUsersClick}
        />
        <OutletsStatsCard
          title="Outlets"
          value={outlets}
          trend={outletsTrend}
          onClick={onOutletsClick}
        />
        <ProductsStatsCard
          title="Products"
          value={products}
          trend={productsTrend}
          onClick={onProductsClick}
        />
      </UniformStatsGrid>
    }
    activityPanel={
      activityData && (
        <ActivityStatsPanel
          activityTitle={activityData.title}
          activitySubtitle={activityData.subtitle}
          timestamp={activityData.timestamp}
          uploadsCount={activityData.uploadsCount}
          onButtonClick={activityData.onButtonClick}
        />
      )
    }
  >
    {/* This layout is just for stats, children would be additional content */}
    <div></div>
  </UniformDashboardLayout>
);

export default {
  UsersStatsCard,
  OutletsStatsCard,
  ProductsStatsCard,
  ActivityStatsPanel,
  UniformDashboardLayout,
  UniformStatsGrid,
  CombinedStatsRow,
};