import React from 'react';
import { LucideIcon } from 'lucide-react';
import { spacing, typography, effects } from '@/lib/design-system';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconBgClass?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  stats?: Array<{
    label: string;
    value: string | number;
    color?: 'primary' | 'success' | 'warning' | 'error';
  }>;
}

export default function AdminHeader({
  title,
  subtitle,
  icon: Icon,
  iconBgClass = 'bg-gradient-to-r from-green-500 to-green-600',
  action,
  children,
  stats,
}: AdminHeaderProps) {
  return (
    <header className={`bg-white shadow-sm border-b border-gray-100`}>
      <div className={`${spacing.maxWidth} ${spacing.pageX} ${spacing.sectionY}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center space-x-4">
            {Icon && (
              <div className={`p-3 ${iconBgClass} ${effects.borderRadiusLarge} shadow-sm`}>
                <Icon className="h-8 w-8 text-white" />
              </div>
            )}
            <div>
              <h1 className={typography.h1}>{title}</h1>
              {subtitle && (
                <p className={typography.subtitle}>{subtitle}</p>
              )}
            </div>
          </div>
          
          <div className="mt-6 sm:mt-0 flex items-center space-x-6">
            {/* Inline Stats */}
            {stats && (
              <div className="hidden sm:flex items-center space-x-6 text-sm">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className={`text-2xl font-bold ${
                      stat.color === 'success' ? 'text-green-600' :
                      stat.color === 'warning' ? 'text-amber-600' :
                      stat.color === 'error' ? 'text-red-600' :
                      'text-gray-900'
                    }`}>
                      {stat.value}
                    </div>
                    <div className="text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Action Button */}
            {action}
          </div>
        </div>
        
        {/* Additional children content */}
        {children}
      </div>
    </header>
  );
}