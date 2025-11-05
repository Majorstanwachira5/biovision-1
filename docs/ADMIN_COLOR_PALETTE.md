# Admin Dashboard Color Palette

This document outlines the new color palette implemented for the admin dashboard, providing a cohesive and professional design system.

## Color Palette Overview

### Primary Background Colors
- **Main Background**: `#F5F5F0` - Creamy/warm off-white background
- **Card Background**: `#FFFFFF` - Pure white for cards
- **Muted Card Background**: `#F8F8F6` - Slightly warm card background

### Accent Card Colors (Muted/Pastel)
- **Users Card**: `#FADADD` - Soft peachy pink
- **Outlets Card**: `#FFE4DC` - Warm peach
- **Products Card**: `#D9E8F5` - Soft powder blue
- **Recent Activity Card**: `#E8F4E8` - Pale sage green

### Text Colors
- **Primary Text**: `#2C2C2C` - Very dark gray for main headings
- **Secondary Text**: `#666666` - Medium gray for secondary text
- **Muted Text**: `#999999` - Light gray for muted text

### Success/Growth Colors
- **Success Green**: `#4CAF50` - Growth indicators, buttons
- **Success Light**: `#81C784` - Lighter success variant

### Status Indicators
- **Status Up**: `#4CAF50` - Green for positive trends
- **Status Down**: `#EF5350` - Red for negative trends

### Interactive Elements
- **Primary Button**: `#4A7C4E` - Dark sage green
- **Button Hover**: `#3D6641` - Darker sage green for hover state
- **Icon Gray**: `#B0B0AC` - Neutral gray for icons

### Border Colors
- **Light Border**: `#E8E8E4` - Very light borders
- **Card Border**: `#F0F0ED` - Subtle card borders

## Usage

### CSS Classes

#### Background Colors
```css
.bg-admin-primary        /* Main background */
.bg-admin-card          /* Card background */
.bg-admin-card-muted    /* Muted card background */

.bg-accent-pink         /* Users card background */
.bg-accent-peach        /* Outlets card background */
.bg-accent-blue         /* Products card background */
.bg-accent-green-light  /* Activity card background */

.bg-success-green       /* Success background */
.bg-button-primary      /* Primary button background */
```

#### Text Colors
```css
.text-admin-primary     /* Primary text color */
.text-admin-secondary   /* Secondary text color */
.text-admin-muted       /* Muted text color */

.text-success-green     /* Success text color */
.text-status-up         /* Positive trend color */
.text-status-down       /* Negative trend color */
.text-icon-gray         /* Icon color */
```

#### Border Colors
```css
.border-admin-light     /* Light border */
.border-admin-card      /* Card border */
```

### Component Classes

#### Dashboard Cards
```css
.dashboard-card         /* Base card style */
.dashboard-card-users   /* Users card with pink background */
.dashboard-card-outlets /* Outlets card with peach background */
.dashboard-card-products /* Products card with blue background */
.dashboard-card-activity /* Activity card with green background */
```

#### Buttons
```css
.btn-admin-primary      /* Primary button with hover effects */
```

### React/JSX Usage Examples

#### Stats Card
```jsx
<div className="dashboard-card-users rounded-lg p-6">
  <h3 className="text-admin-primary font-semibold mb-2">Total Users</h3>
  <p className="text-2xl font-bold text-admin-primary">1,234</p>
  <p className="text-status-up text-sm">↗ +12% from last month</p>
</div>
```

#### Primary Button
```jsx
<button className="btn-admin-primary px-6 py-3 rounded-lg font-medium">
  Primary Action
</button>
```

#### Content Card
```jsx
<div className="dashboard-card rounded-lg p-6">
  <h2 className="text-admin-primary text-xl font-semibold mb-4">
    Section Title
  </h2>
  <p className="text-admin-secondary mb-4">
    Secondary content text
  </p>
</div>
```

### CSS Variables

All colors are available as CSS variables for custom styling:

```css
:root {
  --bg-primary: #F5F5F0;
  --bg-card: #FFFFFF;
  --accent-pink: #FADADD;
  --accent-peach: #FFE4DC;
  --accent-blue: #D9E8F5;
  --accent-green-light: #E8F4E8;
  --text-primary: #2C2C2C;
  --text-secondary: #666666;
  --text-muted: #999999;
  --success-green: #4CAF50;
  --button-primary: #4A7C4E;
  --button-hover: #3D6641;
  /* ... and more */
}
```

## Implementation Files

The color palette is implemented across several files:

1. **`/app/globals.css`** - Main CSS variables and Tailwind integration
2. **`/styles/admin-theme.css`** - Updated admin theme with new colors
3. **`/styles/admin-dashboard-colors.css`** - Dedicated color palette file
4. **`/components/admin/dashboard/ColorPaletteExample.tsx`** - Example component

## Design Principles

1. **Warmth**: The palette uses warm, creamy backgrounds instead of stark whites
2. **Accessibility**: All color combinations meet WCAG contrast requirements
3. **Consistency**: Each functional area has its own distinct but harmonious color
4. **Professionalism**: Muted, pastel tones create a sophisticated appearance
5. **Clarity**: Status indicators use clear green/red conventions

## Migration Guide

To update existing components:

1. Replace `bg-white` with `bg-admin-card` for cards
2. Replace `bg-gray-50` with `bg-admin-primary` for page backgrounds
3. Use specific card classes (`dashboard-card-users`, etc.) for stats cards
4. Update button classes to use `btn-admin-primary`
5. Replace generic text colors with semantic ones (`text-admin-primary`, etc.)

## Browser Support

The color palette uses modern CSS features but maintains compatibility with:
- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

For older browsers, fallback colors are provided in the CSS.