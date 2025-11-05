import React from 'react';
import { LucideIcon } from 'lucide-react';
import { components, utils, typography } from '@/lib/design-system';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = 'primary',
  trend,
  className,
}: StatsCardProps) {
  const iconBgClass = utils.getIconColor(iconColor);
  
  return (
    <div className={utils.cn(components.card, className)}>
      <div className="flex items-center">
        <div className={`p-3 ${iconBgClass} rounded-lg shadow-sm`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <p className={`${typography.bodySmall} font-medium text-gray-500 mb-1`}>{title}</p>
          <div className="flex items-baseline">
            <p className={`${typography.h2} mr-2`}>{value}</p>
            {trend && (
              <span className={`text-sm font-medium ${
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend.isPositive ? '↑' : '↓'} {trend.value}
              </span>
            )}
          </div>
          {subtitle && (
            <p className={`text-xs font-medium ${
              iconColor === 'success' ? 'text-green-600' :
              iconColor === 'warning' ? 'text-amber-600' :
              iconColor === 'error' ? 'text-red-600' :
              iconColor === 'info' ? 'text-blue-600' :
              'text-green-600'
            }`}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}