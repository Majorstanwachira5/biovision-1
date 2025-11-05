// BioVision Design System - Centralized styling constants and utilities

// ================================
// SPACING & LAYOUT
// ================================
export const spacing = {
  // Padding
  pageX: 'px-4 sm:px-6 lg:px-8', // Horizontal page padding
  pageY: 'py-8', // Vertical page padding
  sectionY: 'py-6', // Section vertical padding
  cardPadding: 'p-6', // Standard card padding
  cardPaddingSmall: 'p-4', // Small card padding
  cardPaddingLarge: 'p-8', // Large card padding
  
  // Margins
  sectionGap: 'mb-8', // Gap between major sections
  cardGap: 'mb-6', // Gap between cards
  elementGap: 'mb-4', // Gap between elements
  smallGap: 'mb-2', // Small gap between elements
  
  // Layout containers
  maxWidth: 'max-w-7xl mx-auto', // Main content container
  gridGap: 'gap-6', // Standard grid gap
  flexGap: 'space-x-4', // Horizontal flex gap
  flexGapVertical: 'space-y-4', // Vertical flex gap
} as const;

// ================================
// COLORS & GRADIENTS
// ================================
export const colors = {
  // Primary brand colors
  primary: {
    50: 'bg-green-50',
    100: 'bg-green-100',
    500: 'bg-green-500',
    600: 'bg-green-600',
    700: 'bg-green-700',
    text: 'text-green-600',
    textDark: 'text-green-700',
    border: 'border-green-500',
  },
  
  // Status colors
  success: {
    bg: 'bg-green-500',
    text: 'text-green-600',
    light: 'bg-green-50',
    border: 'border-green-200',
  },
  warning: {
    bg: 'bg-amber-500',
    text: 'text-amber-600',
    light: 'bg-amber-50',
    border: 'border-amber-200',
  },
  error: {
    bg: 'bg-red-500',
    text: 'text-red-600',
    light: 'bg-red-50',
    border: 'border-red-200',
  },
  info: {
    bg: 'bg-blue-500',
    text: 'text-blue-600',
    light: 'bg-blue-50',
    border: 'border-blue-200',
  },
  
  // Neutral colors
  gray: {
    50: 'bg-gray-50',
    100: 'bg-gray-100',
    200: 'bg-gray-200',
    300: 'bg-gray-300',
    400: 'text-gray-400',
    500: 'text-gray-500',
    600: 'text-gray-600',
    700: 'text-gray-700',
    800: 'text-gray-800',
    900: 'text-gray-900',
  },
  
  // Gradients
  gradients: {
    primary: 'bg-gradient-to-r from-green-500 to-green-600',
    primaryHover: 'hover:from-green-600 hover:to-green-700',
    blue: 'bg-gradient-to-r from-blue-500 to-blue-600',
    purple: 'bg-gradient-to-r from-purple-500 to-purple-600',
    amber: 'bg-gradient-to-r from-amber-500 to-orange-500',
    background: 'bg-gradient-to-br from-green-50 to-green-100',
  },
} as const;

// ================================
// TYPOGRAPHY
// ================================
export const typography = {
  // Headings
  h1: 'text-3xl font-bold text-gray-900',
  h2: 'text-2xl font-bold text-gray-900',
  h3: 'text-xl font-semibold text-gray-900',
  h4: 'text-lg font-semibold text-gray-900',
  
  // Body text
  body: 'text-gray-600',
  bodySmall: 'text-sm text-gray-600',
  bodyLarge: 'text-lg text-gray-600',
  
  // Labels and captions
  label: 'text-sm font-medium text-gray-700',
  caption: 'text-xs text-gray-500',
  
  // Special text
  subtitle: 'text-gray-600 mt-1',
  muted: 'text-gray-400',
} as const;

// ================================
// SHADOWS & BORDERS
// ================================
export const effects = {
  // Shadows
  card: 'shadow-sm',
  cardHover: 'hover:shadow-lg',
  button: 'shadow-sm',
  buttonHover: 'hover:shadow-md',
  
  // Borders
  border: 'border border-gray-100',
  borderHover: 'hover:border-green-200',
  borderRadius: 'rounded-lg',
  borderRadiusLarge: 'rounded-xl',
  
  // Transitions
  transition: 'transition-all duration-200',
  transitionLong: 'transition-all duration-300',
} as const;

// ================================
// COMPONENT COMBINATIONS
// ================================
export const components = {
  // Cards
  card: `bg-white ${effects.borderRadiusLarge} ${effects.card} ${effects.border} ${spacing.cardPadding} ${effects.cardHover} ${effects.transitionLong}`,
  cardCompact: `bg-white ${effects.borderRadius} ${effects.card} ${effects.border} ${spacing.cardPaddingSmall}`,
  
  // Buttons
  buttonPrimary: `inline-flex items-center px-6 py-3 ${colors.gradients.primary} text-white ${effects.borderRadiusLarge} ${colors.gradients.primaryHover} ${effects.transition} ${effects.buttonHover} font-medium`,
  buttonSecondary: `inline-flex items-center px-4 py-2 bg-white text-gray-700 ${effects.border} ${effects.borderRadius} hover:bg-gray-50 ${effects.transition}`,
  buttonDanger: `inline-flex items-center px-4 py-2 bg-red-600 text-white ${effects.borderRadius} hover:bg-red-700 ${effects.transition}`,
  
  // Form elements
  input: `w-full border border-gray-300 ${effects.borderRadius} px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 ${effects.transition}`,
  select: `appearance-none border border-gray-300 ${effects.borderRadius} px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 ${effects.transition} bg-white`,
  
  // Layout
  container: `${spacing.maxWidth} ${spacing.pageX}`,
  section: `${spacing.sectionGap}`,
  grid: `grid ${spacing.gridGap}`,
} as const;

// ================================
// THEME VARIATIONS FOR CARDS
// ================================
export const cardThemes = {
  users: {
    background: 'bg-[#EBF5FF]', // Light Blue
    textHeading: 'text-[#111827]', // Dark Gray
    accentHighlight: 'text-[#3B82F6]', // Bright Blue
  },
  outlets: {
    background: 'bg-[#FFF7ED]', // Light Orange
    textHeading: 'text-[#111827]', // Dark Gray
    accentHighlight: 'text-[#F97316]', // Orange
  },
  products: {
    background: 'bg-[#F3E8FF]', // Light Purple
    textHeading: 'text-[#111827]', // Dark Gray
    accentHighlight: 'text-[#9333EA]', // Violet
  },
  activity: {
    background: 'bg-[#ECFDF5]', // Light Green
    text: 'text-[#111827]', // Dark Gray
    accentHighlight: 'text-[#10B981]', // Emerald Green
  },
  survey: {
    background: 'bg-[#FFFFFF]', // White
    accentGraphLine: 'text-[#22C55E]', // Green
  },
  newsletter: {
    background: 'bg-[#FFFFFF]', // White
    accentGraphLine: 'text-[#22C55E]', // Green
  }
} as const;

// ================================
// UTILITY FUNCTIONS
// ================================
export const utils = {
  // Combine classes utility
  cn: (...classes: (string | undefined | null | false)[]): string => {
    return classes.filter(Boolean).join(' ');
  },
  
  // Status color mapper
  getStatusColor: (status: string) => {
    switch (status.toLowerCase()) {
      case 'certified':
      case 'active':
      case 'success':
        return {
          bg: colors.success.bg,
          text: 'text-white',
          light: colors.success.light,
          border: colors.success.border,
        };
      case 'pending':
      case 'warning':
        return {
          bg: colors.warning.bg,
          text: 'text-white',
          light: colors.warning.light,
          border: colors.warning.border,
        };
      case 'rejected':
      case 'error':
      case 'inactive':
        return {
          bg: colors.error.bg,
          text: 'text-white',
          light: colors.error.light,
          border: colors.error.border,
        };
      default:
        return {
          bg: 'bg-gray-500',
          text: 'text-white',
          light: 'bg-gray-50',
          border: 'border-gray-200',
        };
    }
  },
  
  // Icon color mapper
  getIconColor: (type: 'primary' | 'success' | 'warning' | 'error' | 'info') => {
    switch (type) {
      case 'primary':
        return colors.gradients.primary;
      case 'success':
        return colors.gradients.primary;
      case 'warning':
        return colors.gradients.amber;
      case 'error':
        return 'bg-gradient-to-r from-red-500 to-red-600';
      case 'info':
        return colors.gradients.blue;
      default:
        return colors.gradients.primary;
    }
  },
};

// ================================
// RESPONSIVE BREAKPOINTS
// ================================
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

export default {
  spacing,
  colors,
  typography,
  effects,
  components,
  utils,
  breakpoints,
};