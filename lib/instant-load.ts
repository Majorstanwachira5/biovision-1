// Instant loading utilities - show content immediately with placeholders
export const instantLoad = {
  // Default placeholder data for different page types
  placeholders: {
    products: {
      stats: { total: 0, certified: 0, pending: 0, rejected: 0, expired: 0 },
      items: [],
      loading: false
    },
    dashboard: {
      stats: { totalUsers: 0, activeUsers: 0, usersByRole: {} },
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
  createInitialState: <T>(pageType: keyof typeof instantLoad.placeholders): T => {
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