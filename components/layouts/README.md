# BioVision Uniform Layout System

A comprehensive, reusable layout system for the BioVision admin dashboard that ensures consistent design across all pages and sections.

## 🎨 Design Principles

This layout system is built based on the exact design specifications from your screenshots, featuring:

- **Color-coded stats cards**: Users (blue), Outlets (orange), Products (purple), Activity (green)
- **Consistent spacing and typography** throughout all components
- **Modular architecture** for easy customization and maintenance
- **Responsive design** that works on all screen sizes
- **Accessibility-first** approach with proper ARIA labels and semantic HTML

## 📁 File Structure

```
components/layouts/
├── GlobalLayout.tsx          # Core layout components
├── UniformStatsCards.tsx     # Specialized stats cards with color themes
├── UniformContentSections.tsx # Content management components
├── ExampleUsage.tsx         # Usage examples and templates
├── index.ts                 # Centralized exports
└── README.md               # This documentation
```

## 🚀 Quick Start

### Basic Import

```tsx
import { 
  GlobalContainer, 
  UniformPageHeader, 
  CombinedStatsRow 
} from '@/components/layouts';
```

### Complete Dashboard Page

```tsx
import React from 'react';
import { 
  GlobalContainer,
  UniformPageHeader,
  CombinedStatsRow,
  UniformAnalyticsSection,
  type StatsCardData,
  type ActivityData 
} from '@/components/layouts';

const Dashboard = () => {
  const statsData: StatsCardData = {
    users: 49937,
    outlets: 3590,
    products: 78093,
    usersTrend: { value: '+1,252 past week', isPositive: true },
    outletsTrend: { value: '+118 new this week', isPositive: true },
    productsTrend: { value: '+247 this week', isPositive: true },
  };

  const activityData: ActivityData = {
    title: 'BioVision uploaded a new product',
    subtitle: 'Check the requirements and make sure everything is right.',
    uploadsCount: 12,
  };

  return (
    <GlobalContainer>
      <UniformPageHeader
        title="Welcome Back, Admin"
        subtitle="Here's a snapshot of how the platform is performing."
      />
      
      <CombinedStatsRow
        {...statsData}
        activityData={activityData}
        onUsersClick={() => router.push('/admin/users')}
        onOutletsClick={() => router.push('/admin/outlets')}
        onProductsClick={() => router.push('/admin/products')}
      />

      <UniformAnalyticsSection>
        {/* Your analytics content */}
      </UniformAnalyticsSection>
    </GlobalContainer>
  );
};
```

## 🧩 Components Overview

### Core Layout Components

#### `GlobalContainer`
The main wrapper for all pages with consistent padding and max-width.

```tsx
<GlobalContainer className="custom-class">
  {/* Your page content */}
</GlobalContainer>
```

#### `UniformPageHeader`
Standardized page header with title and subtitle.

```tsx
<UniformPageHeader
  title="Page Title"
  subtitle="Optional subtitle text"
/>
```

### Stats Cards

#### `CombinedStatsRow`
Complete stats section with Users, Outlets, Products cards and Activity panel.

```tsx
<CombinedStatsRow
  users={49937}
  outlets={3590}
  products={78093}
  usersTrend={{ value: '+5.2%', isPositive: true }}
  activityData={{
    title: 'Recent activity title',
    subtitle: 'Activity description',
    uploadsCount: 12
  }}
  onUsersClick={() => {/* handle click */}}
/>
```

#### Individual Stats Cards

```tsx
import { UsersStatsCard, OutletsStatsCard, ProductsStatsCard } from '@/components/layouts';

<UsersStatsCard
  value={49937}
  trend={{ value: '+1,252 past week', isPositive: true }}
  onClick={() => navigate('/users')}
/>

<OutletsStatsCard
  value={3590}
  subtitle="+118 new this week"
  onClick={() => navigate('/outlets')}
/>

<ProductsStatsCard
  value={78093}
  trend={{ value: '+247 this week', isPositive: true }}
  onClick={() => navigate('/products')}
/>
```

#### `ActivityStatsPanel`
The right-side activity panel with green background.

```tsx
<ActivityStatsPanel
  activityTitle="BioVision uploaded a new product"
  activitySubtitle="Check requirements and ensure everything is correct"
  uploadsCount={12}
  onButtonClick={() => navigate('/activity')}
/>
```

### Content Management

#### `UniformContentSection`
Complete content management section with tabs, search, and view modes.

```tsx
<UniformContentSection
  title="Content Management"
  tabs={[
    { id: 'approved', label: 'Approved', color: 'green', count: 4 },
    { id: 'pending', label: 'Pending', color: 'yellow', count: 8 },
    { id: 'rejected', label: 'Rejected', color: 'red', count: 2 }
  ]}
  activeTab={activeTab}
  onTabChange={setActiveTab}
  viewMode={viewMode}
  onViewModeChange={setViewMode}
  searchQuery={searchQuery}
  onSearch={setSearchQuery}
  onAdd={() => console.log('Add new content')}
>
  {/* Your content grid or table */}
</UniformContentSection>
```

#### `UniformContentGrid`
Grid layout for content cards.

```tsx
<UniformContentGrid
  cards={contentItems}
  onEdit={(id) => console.log('Edit', id)}
  onDelete={(id) => console.log('Delete', id)}
  columns={3}
/>
```

#### `UniformDataTable`
Standardized data table with pagination.

```tsx
<UniformDataTable
  title="All Resources"
  columns={[
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' }
  ]}
  data={tableData}
  renderRow={(item) => (
    <tr key={item.id}>
      <td className="py-4 px-6">{item.name}</td>
      <td className="py-4 px-6">{item.status}</td>
      <td className="py-4 px-6">{/* Actions */}</td>
    </tr>
  )}
  pagination={{
    currentPage: 1,
    totalPages: 10,
    itemsPerPage: 12,
    totalItems: 120,
    onPageChange: setPage
  }}
/>
```

### Charts and Analytics

#### `UniformChartCard`
Standardized chart containers.

```tsx
<UniformChartCard
  title="Survey Participation"
  value="216"
  subtitle="Total surveys"
>
  {/* Custom chart component */}
</UniformChartCard>
```

#### `UniformAnalyticsSection`
Analytics section wrapper with period selector.

```tsx
<UniformAnalyticsSection
  title="Analytics"
  period="Monthly"
  onPeriodChange={(period) => setPeriod(period)}
>
  {/* Your analytics content */}
</UniformAnalyticsSection>
```

## 🎨 Color System

The layout system uses the exact color scheme from your CSS variables:

### Stats Cards Colors
- **Users Card**: Light Blue (`card-users` class)
- **Outlets Card**: Light Orange (`card-outlets` class)  
- **Products Card**: Light Purple (`card-products` class)
- **Activity Panel**: Light Green (`card-activity` class)

### Status Colors
- **Approved/Green**: `text-green-700 bg-green-100`
- **Pending/Yellow**: `text-yellow-700 bg-yellow-100`
- **Rejected/Red**: `text-red-700 bg-red-100`

## 📱 Responsive Behavior

All components are fully responsive:

- **Mobile**: Single column layout
- **Tablet**: Two column layout where appropriate
- **Desktop**: Full multi-column layout
- **Large screens**: Optimized spacing and proportions

## ♿ Accessibility Features

- Proper ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader friendly
- High contrast support
- Semantic HTML structure

## 🔧 Customization

### Custom Styling
You can add custom classes to any component:

```tsx
<GlobalContainer className="my-custom-styles">
  <UniformPageHeader className="custom-header" />
</GlobalContainer>
```

### Custom Icons
All components accept custom icons:

```tsx
<UsersStatsCard
  icon={CustomUserIcon}
  value={1234}
/>
```

### Theming
The system respects your CSS custom properties. Update the values in `globals.css`:

```css
:root {
  --card-users-bg: #EBF5FF;
  --card-outlets-bg: #FFF7ED;
  --card-products-bg: #F3E8FF;
  --card-activity-bg: #ECFDF5;
}
```

## 📋 TypeScript Interfaces

The system provides comprehensive TypeScript support:

```tsx
import type { 
  StatsCardData, 
  ActivityData, 
  ContentItem, 
  StatusTab 
} from '@/components/layouts';
```

## 🎯 Best Practices

1. **Use CombinedStatsRow for dashboard pages** - It automatically handles the layout and color coding
2. **Leverage DEFAULT_LAYOUTS** - Pre-configured common patterns
3. **Keep consistent spacing** - Use the provided grid systems
4. **Follow the color coding** - Users (blue), Outlets (orange), Products (purple), Activity (green)
5. **Use proper TypeScript types** - Import interfaces for better development experience

## 📖 Examples

Check `ExampleUsage.tsx` for complete working examples including:

- Full dashboard page layout
- Content management page with tabs and filters
- Table views with pagination
- Grid views with cards
- Empty states and loading states

## 🤝 Integration with Existing Code

To migrate existing pages to use the uniform layout:

1. Replace your current container with `GlobalContainer`
2. Use `UniformPageHeader` for page titles
3. Replace stats cards with the themed versions
4. Update content sections to use `UniformContentSection`
5. Apply the standardized table and grid components

## 🐛 Troubleshooting

### Colors not showing correctly
Make sure your CSS custom properties are properly defined in `globals.css` and the utility classes are available.

### Layout issues on mobile
Ensure you're not overriding the responsive classes. The components handle responsive behavior automatically.

### TypeScript errors
Import the proper types from the index file and ensure your data matches the expected interfaces.

---

For more detailed examples and advanced usage patterns, refer to the `ExampleUsage.tsx` file in this directory.