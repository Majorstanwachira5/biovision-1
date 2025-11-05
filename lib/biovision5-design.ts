// BioVision 5 Design System
// Consistent design patterns and utilities for admin pages

// Color scheme - BioVision 5
export const colors = {
  primary: '#2E7D32',       // Green primary
  primaryHover: '#1B5E20',  // Darker green hover
  background: '#FFFFFF',    // White background
  surface: '#FFFFFF',       // White surface
  text: {
    primary: '#2c2a29',     // Dark text
    secondary: '#666666',   // Medium gray text
    muted: '#9CA3AF',       // Light gray text
  },
  border: '#E5E7EB',        // Light border
  success: '#22C55E',
  warning: '#F59E0B', 
  error: '#EF4444',
  info: '#3B82F6'
};

// Typography - BioVision 5
export const typography = {
  pageTitle: 'text-3xl font-bold text-[#2c2a29] mb-2',
  pageSubtitle: 'text-[#666666] mb-8',
  sectionTitle: 'text-xl md:text-2xl font-bold text-[#2c2a29] leading-9',
  cardTitle: 'text-lg font-semibold text-gray-900',
  cardSubtitle: 'text-sm font-medium text-gray-700',
  bodyText: 'text-sm text-gray-600',
  buttonText: 'font-medium'
};

// Layout patterns - BioVision 5
export const layout = {
  container: 'flex w-full min-h-screen flex-col items-start gap-5 p-4 bg-white font-sans',
  containerFullWidth: 'flex w-full min-h-screen flex-col items-start gap-5 p-0 bg-white font-sans',
  pageHeader: 'mb-8 px-4',
  section: 'w-full mb-6 px-4',
  sectionFullWidth: 'w-full mb-6',
  card: 'bg-white rounded-xl p-6 border border-gray-200 shadow-sm',
  cardInteractive: 'bg-white rounded-xl p-6 border border-gray-200 shadow-sm cursor-pointer hover:shadow-lg hover:border-green-300 hover:-translate-y-1 transition-all duration-200',
  cardHeader: 'bg-white rounded-t-xl p-6 border-b border-gray-100',
  cardBody: 'bg-white p-6',
  cardFooter: 'bg-gray-50 rounded-b-xl p-4 border-t border-gray-100',
  cardGradient: 'bg-gradient-to-br from-white to-gray-50 rounded-xl p-6 border border-gray-200 shadow-sm',
  cardAccent: 'bg-white rounded-xl p-6 border-l-4 border-l-green-500 shadow-sm',
  grid: {
    two: 'grid grid-cols-1 xl:grid-cols-2 gap-4 w-full',
    three: 'grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 w-full',
    four: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full'
  },
  mainContent: 'flex-1 w-full', // Full width for main content
  sidebarLayout: 'flex min-h-screen bg-white'
};

// Component styles - BioVision 5
export const components = {
  button: {
    primary: 'px-6 py-2.5 bg-[#2E7D32] text-white rounded-xl hover:bg-[#1B5E20] hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 font-medium',
    secondary: 'px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 font-medium',
    outline: 'px-6 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 font-medium',
    danger: 'px-6 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 font-medium',
    success: 'px-6 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 font-medium',
    icon: 'p-2.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-all duration-200',
    small: 'px-4 py-2 text-xs font-medium rounded-lg hover:shadow-sm transition-all duration-200'
  },
  input: {
    base: 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none transition-all',
    search: 'w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] outline-none'
  },
  table: {
    container: 'w-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden',
    header: 'border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100',
    headerCell: 'text-left py-4 px-6 text-xs font-semibold text-gray-700 uppercase tracking-wider',
    row: 'border-b border-gray-100 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-25 transition-all duration-150',
    rowEven: 'bg-gray-25 border-b border-gray-100 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-25 transition-all duration-150',
    cell: 'py-5 px-6 text-sm',
    cellPrimary: 'py-5 px-6 text-sm font-medium text-gray-900',
    cellSecondary: 'py-5 px-6 text-sm text-gray-600',
    cellAction: 'py-5 px-6 text-sm text-right'
  },
  badge: {
    success: 'inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full text-green-800 bg-green-100 border border-green-200 shadow-sm',
    warning: 'inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full text-amber-800 bg-amber-100 border border-amber-200 shadow-sm',
    error: 'inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full text-red-800 bg-red-100 border border-red-200 shadow-sm',
    info: 'inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full text-blue-800 bg-blue-100 border border-blue-200 shadow-sm',
    neutral: 'inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-full text-gray-800 bg-gray-100 border border-gray-200 shadow-sm',
    large: 'inline-flex items-center px-4 py-2 text-sm font-semibold rounded-full shadow-sm'
  },
  stats: {
    card: 'bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200',
    cardPrimary: 'bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200 shadow-sm',
    cardSuccess: 'bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 rounded-xl border border-emerald-200 shadow-sm',
    cardWarning: 'bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-xl border border-amber-200 shadow-sm',
    cardError: 'bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border border-red-200 shadow-sm',
    cardInfo: 'bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200 shadow-sm',
    number: 'text-3xl font-bold text-[#2c2a29]',
    numberLarge: 'text-4xl font-bold text-[#2c2a29]',
    label: 'text-sm font-medium text-gray-700 mt-2',
    growth: 'text-xs font-medium text-green-600 mt-2 flex items-center gap-1',
    decline: 'text-xs font-medium text-red-600 mt-2 flex items-center gap-1',
    icon: 'h-8 w-8 opacity-80'
  },
  sidebar: {
    container: 'min-h-screen border-r border-gray-200 bg-white hidden md:flex flex-col transition-all duration-300 ease-in-out',
    collapsed: 'w-20', // Collapsed to a narrow strip with icons
    expanded: 'w-1/5', // 20% of the screen width
    navItem: 'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
    navItemActive: 'bg-[#F5F6F8] border border-[#E6E7EC] text-[#2E7D32] font-semibold',
    navItemInactive: 'text-[#2c2a29] hover:bg-[#F5F6F8]',
    logo: 'object-contain transition-all duration-300',
    logoExpanded: 'h-[80px] w-[140px]',
    logoCollapsed: 'h-[50px] w-[40px]'
  }
};

// Status color mapping
export const statusColors = {
  published: components.badge.success,
  draft: components.badge.warning,
  pending: components.badge.warning,
  cancelled: components.badge.error,
  approved: components.badge.success,
  rejected: components.badge.error,
  sent: components.badge.success,
  sending: components.badge.info
};

// Pagination styles
export const pagination = {
  container: 'p-4 border-t border-gray-200 flex items-center justify-between',
  info: 'text-sm text-gray-600',
  controls: 'flex items-center gap-2',
  button: 'p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 transition-colors',
  pageButton: 'w-8 h-8 text-sm rounded transition-colors',
  activePageButton: 'w-8 h-8 text-sm rounded bg-[#2E7D32] text-white',
  inactivePageButton: 'w-8 h-8 text-sm rounded text-gray-600 hover:bg-gray-100'
};

// Loading states
export const loading = {
  page: 'min-h-screen bg-white flex items-center justify-center',
  spinner: 'h-12 w-12 animate-spin text-[#2E7D32] mx-auto mb-4',
  text: 'text-xl font-semibold text-gray-900 mb-2'
};

// Error states  
export const errorStates = {
  container: 'min-h-screen bg-white flex items-center justify-center',
  icon: 'h-12 w-12 text-red-500 mx-auto mb-4',
  title: 'text-xl font-semibold text-gray-900 mb-2',
  message: 'text-gray-600 mb-4'
};

// Helper functions
export const getStatusBadgeClass = (status: string): string => {
  const normalizedStatus = status.toLowerCase();
  return statusColors[normalizedStatus as keyof typeof statusColors] || components.badge.neutral;
};

export const formatPageTitle = (title: string, subtitle?: string) => {
  return {
    title: typography.pageTitle,
    subtitle: subtitle ? typography.pageSubtitle : ''
  };
};

// Animation utilities
export const animations = {
  fadeIn: 'animate-fade-in',
  slideUp: 'animate-slide-up',
  transition: 'transition-all duration-200'
};

export default {
  colors,
  typography,
  layout,
  components,
  statusColors,
  pagination,
  loading,
  errorStates,
  getStatusBadgeClass,
  formatPageTitle,
  animations
};