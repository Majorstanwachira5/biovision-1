'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { spacing, components } from '@/lib/design-system';
import AdminHeader from './AdminHeader';
import StatsCard from './StatsCard';

interface Stat {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

interface AdminLayoutProps {
  // Header props
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconBgClass?: string;
  headerAction?: React.ReactNode;
  headerStats?: Array<{
    label: string;
    value: string | number;
    color?: 'primary' | 'success' | 'warning' | 'error';
  }>;
  
  // Stats cards
  stats?: Stat[];
  statsColumns?: 2 | 3 | 4;
  
  // Content
  children: React.ReactNode;
  
  // Layout options
  showStats?: boolean;
  className?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  subtitle,
  icon,
  iconBgClass,
  headerAction,
  headerStats,
  stats,
  statsColumns = 4,
  children,
  showStats = true,
  className,
}) => {
  const getGridCols = (columns: number) => {
    switch (columns) {
      case 2: return 'grid-cols-1 md:grid-cols-2';
      case 3: return 'grid-cols-1 md:grid-cols-3';
      case 4: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
      default: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${className || ''}`}>
      {/* Header */}
      <AdminHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        iconBgClass={iconBgClass}
        action={headerAction}
        stats={headerStats}
      />

      {/* Main Content Container */}
      <div className={`${spacing.maxWidth} ${spacing.pageX} ${spacing.pageY}`}>
        {/* Stats Cards */}
        {showStats && stats && stats.length > 0 && (
          <div className={`${components.grid} ${getGridCols(statsColumns)} ${spacing.sectionGap}`}>
            {stats.map((stat, index) => (
              <StatsCard
                key={index}
                title={stat.title}
                value={stat.value}
                subtitle={stat.subtitle}
                icon={stat.icon}
                iconColor={stat.iconColor}
                trend={stat.trend}
              />
            ))}
          </div>
        )}
        
        {/* Page Content */}
        {children}
      </div>
    </div>
  );
};

// Export individual components for more granular usage
export { AdminHeader, StatsCard };

// Helper hook for common admin page patterns
export const useAdminPageData = () => {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState('');

  const handleError = (err: unknown) => {
    const message = err instanceof Error ? err.message : 'An error occurred';
    setError(message);
    setSuccessMessage('');
  };

  const handleSuccess = (message: string) => {
    setSuccessMessage(message);
    setError(null);
  };

  const clearMessages = () => {
    setError(null);
    setSuccessMessage('');
  };

  return {
    loading,
    setLoading,
    error,
    setError,
    successMessage,
    setSuccessMessage,
    handleError,
    handleSuccess,
    clearMessages,
  };
};

export default AdminLayout;
