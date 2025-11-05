"use client"

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface BaseCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  onClick?: () => void;
  className?: string;
}

interface ChartCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  onClick?: () => void;
  className?: string;
}

// Users Card - Light Blue Theme
export const UsersCard: React.FC<BaseCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  onClick,
  className = ""
}) => {
  return (
    <div 
      className={`bg-[#EBF5FF] rounded-lg p-4 border border-blue-200 cursor-pointer hover:shadow-md hover:border-blue-400 transition-all duration-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-[#3B82F6]">{title}</h3>
        <Icon className="h-4 w-4 text-[#3B82F6]" />
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-[#3B82F6]">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {subtitle && <p className="text-xs text-blue-600 mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

// Outlets Card - Light Orange Theme
export const OutletsCard: React.FC<BaseCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  onClick,
  className = ""
}) => {
  return (
    <div 
      className={`bg-[#FFF7ED] rounded-lg p-4 border border-orange-200 cursor-pointer hover:shadow-md hover:border-orange-400 transition-all duration-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-[#F97316]">{title}</h3>
        <Icon className="h-4 w-4 text-[#F97316]" />
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-[#F97316]">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {subtitle && <p className="text-xs text-orange-600 mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

// Products Card - Light Purple Theme
export const ProductsCard: React.FC<BaseCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  onClick,
  className = ""
}) => {
  return (
    <div 
      className={`bg-[#F3E8FF] rounded-lg p-4 border border-violet-200 cursor-pointer hover:shadow-md hover:border-violet-400 transition-all duration-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-[#9333EA]">{title}</h3>
        <Icon className="h-4 w-4 text-[#9333EA]" />
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-[#9333EA]">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {subtitle && <p className="text-xs text-violet-600 mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

// Activity Card - Light Green Theme
export const ActivityCard: React.FC<BaseCardProps & { 
  children?: React.ReactNode;
  buttonText?: string;
  onButtonClick?: () => void;
}> = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  onClick,
  className = "",
  children,
  buttonText,
  onButtonClick
}) => {
  return (
    <div 
      className={`bg-[#ECFDF5] rounded-lg p-4 border border-emerald-200 cursor-pointer hover:shadow-md hover:border-emerald-400 transition-all duration-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-[#10B981]">{title}</h3>
        <Icon className="h-4 w-4 text-[#10B981]" />
      </div>
      
      {children ? (
        <div className="space-y-2">
          {children}
          {buttonText && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-gray-500">{subtitle}</p>
              <button 
                onClick={onButtonClick}
                className="text-xs bg-[#10B981] text-white px-2 py-1 rounded hover:bg-emerald-600 transition-colors"
              >
                {buttonText}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold text-[#10B981]">{typeof value === 'number' ? value.toLocaleString() : value}</p>
            {subtitle && <p className="text-xs text-emerald-600 mt-1">{subtitle}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

// Chart Card - White with Green Accent
export const ChartCard: React.FC<ChartCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  onClick,
  className = ""
}) => {
  return (
    <div 
      className={`bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-green-300 transition-all duration-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        <div className="h-4 w-4 text-gray-400">⋯</div>
      </div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="text-2xl font-bold text-gray-900">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className="h-16 w-32 bg-gradient-to-r from-[#22C55E]/20 to-[#22C55E]/40 rounded relative">
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#22C55E] rounded-b opacity-80"></div>
        </div>
      </div>
    </div>
  );
};

// Generic Colored Card for custom themes
export const ColoredCard: React.FC<BaseCardProps & {
  theme: 'blue' | 'orange' | 'purple' | 'green';
}> = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  onClick,
  theme,
  className = ""
}) => {
  const themeStyles = {
    blue: {
      bg: 'bg-[#EBF5FF]',
      border: 'border-blue-200',
      hoverBorder: 'hover:border-blue-400',
      text: 'text-[#3B82F6]',
      icon: 'text-[#3B82F6]',
      subtitle: 'text-blue-600'
    },
    orange: {
      bg: 'bg-[#FFF7ED]',
      border: 'border-orange-200',
      hoverBorder: 'hover:border-orange-400',
      text: 'text-[#F97316]',
      icon: 'text-[#F97316]',
      subtitle: 'text-orange-600'
    },
    purple: {
      bg: 'bg-[#F3E8FF]',
      border: 'border-violet-200',
      hoverBorder: 'hover:border-violet-400',
      text: 'text-[#9333EA]',
      icon: 'text-[#9333EA]',
      subtitle: 'text-violet-600'
    },
    green: {
      bg: 'bg-[#ECFDF5]',
      border: 'border-emerald-200',
      hoverBorder: 'hover:border-emerald-400',
      text: 'text-[#10B981]',
      icon: 'text-[#10B981]',
      subtitle: 'text-emerald-600'
    }
  };

  const styles = themeStyles[theme];

  return (
    <div 
      className={`${styles.bg} rounded-lg p-4 border ${styles.border} cursor-pointer hover:shadow-md ${styles.hoverBorder} transition-all duration-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className={`text-sm font-medium ${styles.text}`}>{title}</h3>
        <Icon className={`h-4 w-4 ${styles.icon}`} />
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className={`text-2xl font-bold ${styles.text}`}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {subtitle && <p className={`text-xs ${styles.subtitle} mt-1`}>{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

// Export all components
export {
  UsersCard as default,
  OutletsCard,
  ProductsCard,
  ActivityCard,
  ChartCard,
  ColoredCard
};