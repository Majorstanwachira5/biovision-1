# BioVision Unified Design System

This document outlines the unified design system for all BioVision admin pages, ensuring consistency and maintainability across the entire application.

## Overview

The unified design system provides:
- **Consistent visual design** across all admin pages
- **Reusable components** for common patterns
- **Standardized layouts** and spacing
- **Color-coded stats cards** with gradient backgrounds
- **Responsive design** for all screen sizes
- **Accessible components** with proper ARIA labels

## 🎨 Design Principles

### Color Palette
- **Users**: Orange gradient (`from-orange-50 to-orange-100`)
- **Outlets**: Red gradient (`from-red-50 to-red-100`) 
- **Products**: Blue gradient (`from-blue-50 to-blue-100`)
- **Surveys**: Green gradient (`from-green-50 to-green-100`)
- **Newsletters**: Purple gradient (`from-purple-50 to-purple-100`)
- **Events**: Indigo gradient (`from-indigo-50 to-indigo-100`)
- **Primary Green**: `#2E7D32`
- **Text Primary**: `#2C2A29`

### Typography
- **Font Family**: Helvetica Neue, system fonts
- **Headings**: Bold weights with proper line heights
- **Body Text**: Regular weights with good readability
- **Stats Numbers**: Large, bold display text

## 📦 Core Components

### 1. UnifiedStatsCard
The foundation component for all statistics displays.

```tsx
import { UnifiedStatsCard } from '@/components/admin/shared/UnifiedStatsCard';

<UnifiedStatsCard
  title="Users"
  value="49,937"
  change="+1,292 past week"
  bgGradient="orange"
  trend="up"
  icon={<UserIcon />}
/>
```

#### Pre-configured Variants
```tsx
import { 
  UserStatsCard, 
  OutletStatsCard, 
  ProductStatsCard, 
  SurveyStatsCard,
  NewsletterStatsCard,
  EventStatsCard 
} from '@/components/admin/shared/UnifiedStatsCard';

// Usage - just pass title, value, change, and trend
<UserStatsCard
  title="Total Users"
  value="49,937"
  change="+1,292 past week"
  trend="up"
/>
```

### 2. UnifiedAdminLayout
Provides consistent page structure for all admin pages.

```tsx
import UnifiedAdminLayout from '@/components/admin/layouts/UnifiedAdminLayout';

<UnifiedAdminLayout
  title="Page Title"
  description="Page description"
>
  {/* Your page content */}
</UnifiedAdminLayout>
```

### 3. Layout Components

#### MainContentLayout
```tsx
import { MainContentLayout } from '@/components/admin/layouts/UnifiedAdminLayout';

<MainContentLayout
  statsCards={<StatsGrid>{/* stats cards */}</StatsGrid>}
  activityCard={<ActivityCard {...props} />}
>
  {/* Main content */}
</MainContentLayout>
```

#### ContentSection
```tsx
import { ContentSection } from '@/components/admin/layouts/UnifiedAdminLayout';

<ContentSection
  title="Section Title"
  onSearch={handleSearch}
  showAddButton={true}
  onAddClick={handleAdd}
>
  {/* Section content */}
</ContentSection>
```

#### StatsGrid
```tsx
import { StatsGrid } from '@/components/admin/layouts/UnifiedAdminLayout';

<StatsGrid columns={3}>
  <UserStatsCard {...props} />
  <OutletStatsCard {...props} />
  <ProductStatsCard {...props} />
</StatsGrid>
```

### 4. ActivityCard
Standardized activity/notification card.

```tsx
import { ActivityCard } from '@/components/admin/layouts/UnifiedAdminLayout';

<ActivityCard
  title="Recent Activity"
  subtitle="Description of the activity"
  buttonText="View All"
  onButtonClick={handleClick}
/>
```

## 🏗️ Page Structure Template

Here's the standard structure for any admin page:

```tsx
'use client';

import { useState } from 'react';
import UnifiedAdminLayout, { 
  MainContentLayout,
  ContentSection,
  StatsGrid,
  ActivityCard
} from '@/components/admin/layouts/UnifiedAdminLayout';
import { 
  UserStatsCard, 
  OutletStatsCard, 
  ProductStatsCard 
} from '@/components/admin/shared/UnifiedStatsCard';

export default function YourAdminPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Event handlers
  const handleSearch = (query: string) => {
    console.log('Search:', query);
  };

  const handleAdd = () => {
    setIsModalOpen(true);
  };

  // Stats cards
  const statsCards = (
    <StatsGrid columns={3}>
      <UserStatsCard
        title="Users"
        value="1,234"
        change="+5.2% from last week"
        trend="up"
      />
      <OutletStatsCard
        title="Outlets"
        value="567"
        change="+2 new this week"
        trend="up"
      />
      <ProductStatsCard
        title="Products"
        value="8,901"
        change="+127 this month"
        trend="up"
      />
    </StatsGrid>
  );

  // Activity card
  const activityCard = (
    <ActivityCard
      title="Recent activity title"
      subtitle="Activity description"
      buttonText="View Details"
      onButtonClick={() => console.log('Activity clicked')}
    />
  );

  return (
    <>
      {/* Your modals */}
      
      <UnifiedAdminLayout
        title="Your Page Title"
        description="Your page description"
      >
        <MainContentLayout
          statsCards={statsCards}
          activityCard={activityCard}
        >
          <ContentSection
            title="Your Content Section"
            onSearch={handleSearch}
            showAddButton={true}
            onAddClick={handleAdd}
          >
            <div className="admin-content-wrapper">
              {/* Your data table or content */}
            </div>
          </ContentSection>
        </MainContentLayout>
      </UnifiedAdminLayout>
    </>
  );
}
```

## 🎛️ CSS Utility Classes

The system includes comprehensive CSS utility classes:

### Layout Classes
```css
.admin-container          /* Main page container */
.admin-page-content      /* Page content wrapper */
.admin-content-wrapper   /* Content section wrapper */
```

### Stats Card Classes
```css
.stats-card-orange       /* Orange gradient background */
.stats-card-red         /* Red gradient background */
.stats-card-blue        /* Blue gradient background */
.stats-card-green       /* Green gradient background */
.stats-card-purple      /* Purple gradient background */
.stats-card-indigo      /* Indigo gradient background */
```

### Activity Card Classes
```css
.admin-activity-card          /* Base activity card */
.admin-activity-card-header   /* Activity card header */
.admin-activity-card-title    /* Activity card title */
.admin-activity-card-button   /* Activity card button */
```

### Status Indicators
```css
.admin-status-active     /* Green status badge */
.admin-status-inactive   /* Gray status badge */
.admin-status-pending    /* Yellow status badge */
.admin-status-error      /* Red status badge */
```

### Trend Indicators
```css
.admin-trend-up         /* Green trend with up arrow */
.admin-trend-down       /* Red trend with down arrow */
.admin-trend-neutral    /* Gray trend indicator */
```

## 📱 Responsive Behavior

The system is mobile-first and responsive:

- **Mobile**: Single column layout, stacked elements
- **Tablet**: 2-column stats grid, adjusted spacing
- **Desktop**: 3-column stats grid, side-by-side layout

## 🔄 Migration Guide

To migrate existing pages to the unified system:

### 1. Replace Page Structure
```tsx
// OLD
<div className="flex flex-col items-start gap-[20px] p-4 sm:p-[20px] bg-[#F8F9FA] min-h-screen w-full max-w-[1277px] mx-auto">
  <Header title="..." description="..." />
  {/* content */}
</div>

// NEW
<UnifiedAdminLayout title="..." description="...">
  {/* content */}
</UnifiedAdminLayout>
```

### 2. Replace Stats Cards
```tsx
// OLD
<StatCard
  title="Users"
  value="49,937"
  change="+1,292 past week"
  bgColor="bg-white"
/>

// NEW
<UserStatsCard
  title="Users"
  value="49,937"
  change="+1,292 past week"
  trend="up"
/>
```

### 3. Update Layout Structure
```tsx
// OLD - Custom layout
<div className="flex flex-col lg:flex-row...">
  <div className="grid grid-cols-1 md:grid-cols-3...">
    {/* stats cards */}
  </div>
  {/* activity card */}
</div>

// NEW - Unified layout
<MainContentLayout
  statsCards={<StatsGrid columns={3}>{/* stats */}</StatsGrid>}
  activityCard={<ActivityCard {...props} />}
>
  {/* content sections */}
</MainContentLayout>
```

## 📋 Implementation Checklist

For each admin page, ensure:

- [ ] Uses `UnifiedAdminLayout` as the root component
- [ ] Stats cards use the pre-configured variants
- [ ] Proper color coding for different data types
- [ ] Consistent spacing using the layout components
- [ ] Search and add functionality properly integrated
- [ ] Activity cards follow the standard format
- [ ] Responsive design works on all screen sizes
- [ ] Loading states are implemented
- [ ] Error states are handled appropriately

## 🚀 Benefits

Using this unified system provides:

1. **Consistency**: All pages look and feel the same
2. **Maintainability**: Changes to design are centralized
3. **Developer Experience**: Less custom CSS, more reusable components
4. **Performance**: Optimized CSS classes, reduced bundle size
5. **Accessibility**: Built-in ARIA labels and semantic HTML
6. **Responsiveness**: Mobile-first design that scales beautifully

## 📝 Examples

See the example implementations:
- `/app/admin/page-unified.tsx` - Dashboard example
- `/app/admin/surveys/page-unified.tsx` - Content management example

## 🔧 Customization

To customize the system:
1. Modify `/styles/admin-theme.css` for global styles
2. Update `/components/admin/shared/UnifiedStatsCard.tsx` for card variants
3. Extend `/components/admin/layouts/UnifiedAdminLayout.tsx` for layout options

This unified design system ensures that all your admin pages maintain the same high-quality, professional appearance while being easy to develop and maintain.