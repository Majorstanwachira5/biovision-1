import React from 'react';
import { useCounterAnimation } from '@/hooks/useCounterAnimation';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  delay?: number;
  className?: string;
  formatNumber?: boolean;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  duration = 2000,
  delay = 0,
  className = '',
  formatNumber = true,
}) => {
  const animatedValue = useCounterAnimation({ 
    target: value, 
    duration, 
    delay 
  });

  const displayValue = formatNumber 
    ? animatedValue.toLocaleString() 
    : animatedValue.toString();

  return (
    <span className={className}>
      {displayValue}
    </span>
  );
};