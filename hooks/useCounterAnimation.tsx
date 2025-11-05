import { useState, useEffect } from 'react';

interface UseCounterAnimationProps {
  target: number;
  duration?: number;
  delay?: number;
}

export const useCounterAnimation = ({ 
  target, 
  duration = 2000, 
  delay = 0 
}: UseCounterAnimationProps) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const startTime = Date.now() + delay;
    const animate = () => {
      const currentTime = Date.now();
      const elapsed = Math.max(0, currentTime - startTime);
      
      if (elapsed < duration) {
        // Use easeOutQuart for smooth animation
        const progress = elapsed / duration;
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(easeOutQuart * target);
        
        setCount(currentValue);
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    const timeoutId = setTimeout(() => {
      requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [target, duration, delay]);

  return count;
};