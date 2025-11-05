# Admin Dashboard Standardization

This document outlines the standardized admin dashboard system implemented across all admin pages in the BioVision application.

## Overview

All admin pages now follow a consistent design system based on the survey management component, ensuring uniformity across the entire admin dashboard.

## Key Components

### 1. AdminLayout Component
**Location:** `/components/admin/layout/AdminLayout.tsx`

The main layout wrapper for all admin pages:
```tsx
<AdminLayout>
  {/* Your admin page content */}
</AdminLayout>
```

### 2. AdminContentWrapper Component
**Location:** `/components/admin/layout/AdminContentWrapper.tsx`

Content wrapper for main content areas:
```tsx
<AdminContentWrapper>
  {/* Tables, grids, or other content */}
</AdminContentWrapper>
```

### 3. Centralized CSS Theme
**Location:** `/styles/admin-theme.css`

Provides consistent styling variables and utility classes:
- CSS custom properties for colors, spacing, and shadows
- Utility classes for common UI patterns
- Consistent button, card, and form styles

## Standardized Pages

### 1. Outlet Management (`/admin/outlets`)
- ✅ Google Maps integration for location display
- ✅ List/Map view toggle
- ✅ Consistent card layout
- ✅ Standardized stats and activity section

### 2. Survey Management (`/admin/surveys`)
- ✅ Base template for standardization
- ✅ Consistent component structure
- ✅ Reusable table component

### 3. Events Management (`/admin/events`)
- ✅ Migrated to standardized layout
- ✅ Consistent stats cards
- ✅ Uniform header and content structure

### 4. Newsletter Management (`/admin/newsletter`)
- ✅ Migrated to standardized layout
- ✅ Consistent with other admin pages
- ✅ Proper content wrapper usage

### 5. Product Management (`/admin/products`)
- ✅ Migrated to standardized layout
- ✅ Loading states with admin styling
- ✅ Consistent stats and content structure

## Design System Features

### Color Palette
- **Primary:** `#2E7D32` (Green)
- **Primary Hover:** `#1B5E20`
- **Background:** `#F8F9FA`
- **Text Primary:** `#2C2A29`

### Typography
- Consistent font weights and sizes
- Proper text hierarchy
- Accessible color contrast

### Components
- **Cards:** Consistent shadow, padding, and border radius
- **Buttons:** Standardized variants (primary, secondary, success, danger)
- **Forms:** Uniform input styling with focus states
- **Tables:** Consistent header and row styling
- **Badges:** Color-coded status indicators

### Layout
- **Grid Systems:** admin-grid-2, admin-grid-3, admin-grid-4
- **Spacing:** Consistent gap and padding using CSS custom properties
- **Responsive:** Mobile-first approach with consistent breakpoints

## Google Maps Integration

### Setup
1. Add your Google Maps API key to `.env.local`:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
   ```

2. The GoogleMap component is ready to use:
   ```tsx
   import GoogleMap from '@/components/admin/maps/GoogleMap';
   
   <GoogleMap
     center={{ lat: -1.2921, lng: 36.8219 }}
     zoom={10}
     markers={mapMarkers}
     className="w-full h-[500px] rounded-lg"
   />
   ```

## Usage Guidelines

### Creating a New Admin Page

1. Use the AdminLayout wrapper:
```tsx
import AdminLayout from '@/components/admin/layout/AdminLayout';
import Header from '@/components/admin/shared/Header';
import StatsAndActivitySection from '@/components/admin/shared/StatsAndActivitySection';

export default function MyAdminPage() {
  return (
    <AdminLayout>
      <Header title="Page Title" description="Page description" />
      <StatsAndActivitySection
        title="Section Title"
        statCardsData={statsData}
        recentUploadCardData={activityData}
        defaultModalType="modalType"
      />
      {/* Your content */}
    </AdminLayout>
  );
}
```

2. Use AdminContentWrapper for main content:
```tsx
<AdminContentWrapper>
  {/* Tables, forms, or other content */}
</AdminContentWrapper>
```

3. Apply admin CSS classes:
```tsx
<div className="admin-card">
  <h3 className="admin-card-title">Title</h3>
  <p className="admin-card-description">Description</p>
</div>
```

### CSS Utility Classes

- **Cards:** `admin-card`, `admin-card-header`, `admin-card-title`
- **Buttons:** `admin-btn-primary`, `admin-btn-secondary`, `admin-btn-success`, `admin-btn-danger`
- **Forms:** `admin-input`, `admin-textarea`, `admin-select`, `admin-label`
- **Tables:** `admin-table`, `admin-table-header`, `admin-table-row`
- **Badges:** `admin-badge`, `admin-badge-success`, `admin-badge-warning`, etc.
- **Layouts:** `admin-grid-2`, `admin-grid-3`, `admin-grid-4`

## Benefits

1. **Consistency:** All admin pages have the same look and feel
2. **Maintainability:** Centralized styling makes updates easy
3. **Scalability:** New pages can be quickly built using the system
4. **User Experience:** Familiar interface across all admin functions
5. **Development Speed:** Pre-built components and styles speed up development

## Testing

The system has been tested with:
- ✅ Build compilation (npm run build)
- ✅ Component integration
- ✅ Responsive design
- ✅ Cross-page consistency

## Next Steps

1. Add your Google Maps API key to environment variables
2. Customize colors or spacing in `/styles/admin-theme.css` if needed
3. Extend the system for any additional admin pages
4. Consider adding dark mode support using CSS custom properties

## Notes

- All existing functionality and API integrations remain intact
- The system is backward compatible with existing components
- Real API calls, modals, and authentication continue to work as before
- The design closely matches the provided design images