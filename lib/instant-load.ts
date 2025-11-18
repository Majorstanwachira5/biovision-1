// Instant loading utilities - show content immediately with placeholders

interface StatItem {
  total: number;
  certified?: number;
  pending?: number;
  rejected?: number;
  expired?: number;
  active?: number;
  inactive?: number;
  published?: number;
  draft?: number;
  totalUsers?: number;
  activeUsers?: number;
  usersByRole?: Record<string, number>;
}

interface ProductPlaceholder {
  stats: StatItem;
  items: any[]; // Assuming items can be any for now
  loading: boolean;
}

interface DashboardPlaceholder {
  stats: StatItem;
  users: any[]; // Assuming users can be any for now
  loading: boolean;
}

interface UserPlaceholder {
  stats: StatItem;
  items: any[]; // Assuming items can be any for now
  loading: boolean;
}

interface ContentPlaceholder {
  stats: StatItem;
  items: any[]; // Assuming items can be any for now
  loading: boolean;
}

interface InstantLoadType {
  placeholders: {
    products: ProductPlaceholder;
    dashboard: DashboardPlaceholder;
    users: UserPlaceholder;
    content: ContentPlaceholder;
  };
  createInitialState: <T>(pageType: keyof InstantLoadType['placeholders']) => T;
  updateWithRealData: <T>(currentState: T, newData: Partial<T>) => T;
}

export const instantLoad: InstantLoadType = {
  // Default placeholder data for different page types
  placeholders: {
    products: {
      stats: { total: 0, certified: 0, pending: 0, rejected: 0, expired: 0 },
      items: [],
      loading: false
    },
    dashboard: {
      stats: { total: 0, totalUsers: 0, activeUsers: 0, usersByRole: {} },
      users: [],
      loading: false
    },
    users: {
      stats: { total: 0, active: 0, inactive: 0 },
      items: [],
      loading: false
    },
    content: {
      stats: { total: 0, published: 0, draft: 0 },
      items: [],
      loading: false
    }
  },

  // Create initial state that shows immediately
  createInitialState: <T>(pageType: keyof InstantLoadType['placeholders']): T => {
    return {
      ...instantLoad.placeholders[pageType],
      loading: false, // Never show loading spinner
      error: null
    } as T;
  },

  // Update state with real data when it arrives
  updateWithRealData: <T>(currentState: T, newData: Partial<T>): T => {
    return {
      ...currentState,
      ...newData,
      loading: false
    };
  }
};