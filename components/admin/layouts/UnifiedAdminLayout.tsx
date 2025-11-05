import React from 'react';
import { Plus, Search } from 'lucide-react';
import Header from '@/components/admin/shared/Header';

interface UnifiedAdminLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  showAddButton?: boolean;
  addButtonLabel?: string;
  onAddClick?: () => void;
  headerActions?: React.ReactNode;
  className?: string;
}

export const UnifiedAdminLayout: React.FC<UnifiedAdminLayoutProps> = ({
  title,
  description,
  children,
  searchPlaceholder = "Search...",
  onSearch,
  showAddButton = false,
  addButtonLabel = "Add New",
  onAddClick,
  headerActions,
  className = ""
}) => {
  return (
    <div className={`admin-container ${className}`}>
      {/* Page Header */}
      <Header title={title} description={description} />
      
      {/* Main Content Area */}
      <div className="flex flex-col gap-[20px] w-full">
        {children}
      </div>
    </div>
  );
};

// Stats Section Component
interface StatsSection {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
}

export const StatsSection: React.FC<StatsSection> = ({ 
  children, 
  title, 
  subtitle,
  className = "" 
}) => (
  <div className={`flex flex-col gap-5 w-full ${className}`}>
    {(title || subtitle) && (
      <div className="flex flex-col gap-1">
        {title && (
          <h2 className="admin-section-title">{title}</h2>
        )}
        {subtitle && (
          <p className="text-[#2C2A29]/60 text-lg font-normal">{subtitle}</p>
        )}
      </div>
    )}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full">
      {children}
    </div>
  </div>
);

// Content Section with Header
interface ContentSectionProps {
  title: string;
  children: React.ReactNode;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  showAddButton?: boolean;
  addButtonLabel?: string;
  onAddClick?: () => void;
  headerActions?: React.ReactNode;
  className?: string;
}

export const ContentSection: React.FC<ContentSectionProps> = ({
  title,
  children,
  searchPlaceholder = "Search...",
  onSearch,
  showAddButton = false,
  addButtonLabel = "Add New",
  onAddClick,
  headerActions,
  className = ""
}) => {
  return (
    <div className={`flex flex-col gap-[20px] w-full ${className}`}>
      {/* Section Header with Search and Actions */}
      <div className="admin-flex-between">
        <div className="admin-section-title">
          {title}
        </div>
        
        <div className="admin-flex-end">
          {/* Search Input */}
          {onSearch && (
            <div className="admin-search-container">
              <Search className="w-[19px] h-[19px] text-gray-400" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                className="admin-search-input"
                onChange={(e) => onSearch(e.target.value)}
              />
            </div>
          )}

          {/* Custom Header Actions */}
          {headerActions}

          {/* Add Button */}
          {showAddButton && onAddClick && (
            <button
              onClick={onAddClick}
              className="admin-action-btn"
              aria-label={addButtonLabel}
              title={addButtonLabel}
            >
              <Plus className="w-[12px] h-[12px] text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Section Content */}
      <div className="w-full">
        {children}
      </div>
    </div>
  );
};

// Activity Card Container
interface ActivityCardProps {
  title: string;
  subtitle: string;
  buttonText: string;
  onButtonClick?: () => void;
  backgroundColor?: string;
  buttonColor?: string;
  time?: string;
  className?: string;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({
  title,
  subtitle,
  buttonText,
  onButtonClick,
  backgroundColor = "bg-[#2E7D32]/10",
  buttonColor = "bg-dashboard-green",
  time = "10.40 AM, Fri 10 June 2025",
  className = ""
}) => (
  <div className={`
    flex w-full lg:w-[506px] min-h-[317px] p-6 md:p-8 
    flex-col justify-center items-start gap-2.5 
    rounded-[10px] border border-gray-200 
    ${backgroundColor} ${className}
  `}>
    <div className="flex w-full max-w-[395px] flex-col items-start gap-5">
      <div className="h-7 self-stretch text-dashboard-text text-xl md:text-2xl font-bold leading-7">
        Recently Activity
      </div>
      <div className="flex flex-col items-start gap-5 self-stretch">
        <div className="flex flex-col items-start gap-1.5 self-stretch">
          <div className="self-stretch text-dashboard-text text-xs font-medium leading-normal opacity-60">
            {time}
          </div>
          <div className="self-stretch text-dashboard-text text-base md:text-lg font-medium leading-7">
            {title}
          </div>
          <div className="self-stretch text-dashboard-text text-sm font-normal leading-5 opacity-80">
            {subtitle}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row h-auto sm:h-12 justify-between items-start sm:items-center self-stretch gap-3 sm:gap-0">
          <div className="text-dashboard-text text-sm font-normal leading-normal">
            12 uploads today
          </div>
          <button
            onClick={onButtonClick}
            className={`flex h-9 px-4 py-2.5 justify-center items-center gap-2.5 rounded-[20px] ${buttonColor} whitespace-nowrap hover:opacity-90 transition-opacity`}
          >
            <div className="text-white text-center text-sm font-medium leading-normal">
              {buttonText}
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
);

// Grid Layouts
export const StatsGrid: React.FC<{ children: React.ReactNode; columns?: 2 | 3 | 4; className?: string }> = ({ 
  children, 
  columns = 3,
  className = "" 
}) => {
  const gridClasses = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
  };

  return (
    <div className={`grid ${gridClasses[columns]} gap-[20px] w-full ${className}`}>
      {children}
    </div>
  );
};

// Main content wrapper with stats and activity
interface MainContentLayoutProps {
  statsCards: React.ReactNode;
  activityCard?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const MainContentLayout: React.FC<MainContentLayoutProps> = ({
  statsCards,
  activityCard,
  children,
  className = ""
}) => (
  <div className={`flex flex-col gap-[20px] w-full ${className}`}>
    {/* Stats and Activity Section */}
    <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
      {/* Stats Cards */}
      <div className="flex flex-1 flex-col items-start gap-[10px] w-full">
        {statsCards}
      </div>

      {/* Activity Card */}
      {activityCard && (
        <div className="flex-shrink-0">
          {activityCard}
        </div>
      )}
    </div>

    {/* Main Content */}
    {children}
  </div>
);

export default UnifiedAdminLayout;