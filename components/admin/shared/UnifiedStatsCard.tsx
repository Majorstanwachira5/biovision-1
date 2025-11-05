import React from 'react';

interface UnifiedStatsCardProps {
  title: string;
  value: string;
  change: string;
  bgGradient?: 'orange' | 'red' | 'blue' | 'green' | 'purple' | 'indigo' | 'white';
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

const gradientClasses = {
  orange: 'bg-gradient-to-br from-orange-50 to-orange-100',
  red: 'bg-gradient-to-br from-red-50 to-red-100',
  blue: 'bg-gradient-to-br from-blue-50 to-blue-100',
  green: 'bg-gradient-to-br from-green-50 to-green-100',
  purple: 'bg-gradient-to-br from-purple-50 to-purple-100',
  indigo: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
  white: 'bg-white'
};

const trendColors = {
  up: 'text-green-600',
  down: 'text-red-600',
  neutral: 'text-gray-600'
};

export const UnifiedStatsCard: React.FC<UnifiedStatsCardProps> = ({
  title,
  value,
  change,
  bgGradient = 'white',
  icon,
  trend = 'neutral'
}) => {
  const TrendIcon = () => {
    if (trend === 'up') {
      return (
        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
        </svg>
      );
    }
    if (trend === 'down') {
      return (
        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
        </svg>
      );
    }
    return null;
  };

  return (
    <div className={`
      flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] 
      flex-col justify-center items-start gap-[16px] 
      rounded-[10px] border border-[#2C2A29]/10 
      shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]
      transition-all duration-200 hover:shadow-[2px_8px_12px_0px_rgba(0,0,0,0.08)]
      ${gradientClasses[bgGradient]}
    `}>
      {/* Header with title and optional icon */}
      <div className="flex items-center justify-between w-full">
        <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
          {title}
        </div>
        {icon && (
          <div className="text-[#2C2A29]/40">
            {icon}
          </div>
        )}
      </div>
      
      {/* Main value */}
      <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
        {value}
      </div>
      
      {/* Change indicator */}
      <div className="flex items-center gap-1">
        <TrendIcon />
        <span className={`font-helvetica text-[16px] font-normal leading-[24px] ${trendColors[trend]}`}>
          {change}
        </span>
      </div>
    </div>
  );
};

// Pre-configured card variants for common use cases
export const UserStatsCard: React.FC<Omit<UnifiedStatsCardProps, 'bgGradient' | 'icon'>> = (props) => (
  <UnifiedStatsCard 
    {...props} 
    bgGradient="orange" 
    icon={
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a4 4 0 110-5.197M15 21H3v-1a6 6 0 0112 0v1z" />
      </svg>
    }
  />
);

export const OutletStatsCard: React.FC<Omit<UnifiedStatsCardProps, 'bgGradient' | 'icon'>> = (props) => (
  <UnifiedStatsCard 
    {...props} 
    bgGradient="red" 
    icon={
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    }
  />
);

export const ProductStatsCard: React.FC<Omit<UnifiedStatsCardProps, 'bgGradient' | 'icon'>> = (props) => (
  <UnifiedStatsCard 
    {...props} 
    bgGradient="blue" 
    icon={
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    }
  />
);

export const SurveyStatsCard: React.FC<Omit<UnifiedStatsCardProps, 'bgGradient' | 'icon'>> = (props) => (
  <UnifiedStatsCard 
    {...props} 
    bgGradient="green" 
    icon={
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    }
  />
);

export const NewsletterStatsCard: React.FC<Omit<UnifiedStatsCardProps, 'bgGradient' | 'icon'>> = (props) => (
  <UnifiedStatsCard 
    {...props} 
    bgGradient="purple" 
    icon={
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    }
  />
);

export const EventStatsCard: React.FC<Omit<UnifiedStatsCardProps, 'bgGradient' | 'icon'>> = (props) => (
  <UnifiedStatsCard 
    {...props} 
    bgGradient="indigo" 
    icon={
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    }
  />
);

export default UnifiedStatsCard;