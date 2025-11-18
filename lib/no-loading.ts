import React from 'react';

// Global configuration to eliminate loading states
export const NO_LOADING_CONFIG = {
  // Default states for immediate page display
  initialStates: {
    loading: false,
    error: null,
    data: null
  },

  // Placeholder data generators
  generatePlaceholders: {
    stats: (count: number = 4) => Array(count).fill(0).map((_, i) => ({
      label: `Metric ${i + 1}`,
      value: 0,
      change: '+0%'
    })),
    
    tableRows: (count: number = 5) => Array(count).fill(0).map((_, i) => ({
      id: `placeholder-${i}`,
      name: 'Loading...',
      status: 'pending',
      created: new Date().toISOString()
    })),
    
    cards: (count: number = 3) => Array(count).fill(0).map((_, i) => ({
      id: `card-${i}`,
      title: 'Loading...',
      description: 'Data loading...',
      value: 0
    }))
  },

  // Apply to any page component
  applyNoLoading: <T>(component: React.ComponentType<T>) => {
    return (props: T) => {
      // Wrap component to ensure no loading states
      return React.createElement(component as any, props as any);
    };
  }
};

// Hook for instant data loading
export const useInstantLoad = <T>(
  loadFunction: () => Promise<T>,
  initialData: T
) => {
  const [data, setData] = React.useState<T>(initialData);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    loadFunction()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return { data, error, loading: false }; // Never return loading: true
};