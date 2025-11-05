# Top Section Card Colors Documentation

## Available Color Schemes

Your global CSS now includes the exact color specifications you requested for top section cards:

### 🔵 Users Card
- **Background**: Light Blue (#EBF5FF)
- **Text/Heading**: Dark Gray (#111827)
- **Accent/Highlight**: Bright Blue (#3B82F6)

### 🟠 Outlets Card
- **Background**: Light Orange (#FFF7ED)
- **Text/Heading**: Dark Gray (#111827)
- **Accent/Highlight**: Orange (#F97316)

### 🟣 Products Card
- **Background**: Light Purple (#F3E8FF)
- **Text/Heading**: Dark Gray (#111827)
- **Accent/Highlight**: Violet (#9333EA)

### 🟢 Recent Activity Box
- **Background**: Light Green (#ECFDF5)
- **Text/Heading**: Dark Gray (#111827)
- **Accent/Highlight**: Emerald Green (#10B981)

### ⚪ Survey Participation
- **Background**: White (#FFFFFF)
- **Accent/Graph Line**: Green (#22C55E)

### ⚪ Newsletter Growth
- **Background**: White (#FFFFFF)
- **Accent/Graph Line**: Green (#22C55E)

## Usage Examples

### Method 1: Using Utility Classes (Recommended)
```jsx
// Users Card
<div className="card-users p-6 rounded-lg">
  <h3 className="text-xl font-bold">Total Users</h3>
  <p className="text-2xl card-users-accent font-bold">1,234</p>
</div>

// Outlets Card
<div className="card-outlets p-6 rounded-lg">
  <h3 className="text-xl font-bold">Active Outlets</h3>
  <p className="text-2xl card-outlets-accent font-bold">56</p>
</div>

// Products Card
<div className="card-products p-6 rounded-lg">
  <h3 className="text-xl font-bold">Products</h3>
  <p className="text-2xl card-products-accent font-bold">789</p>
</div>

// Activity Card
<div className="card-activity p-6 rounded-lg">
  <h3 className="text-xl font-bold">Recent Activity</h3>
  <div className="card-activity-accent">Activity content</div>
</div>

// Survey Card
<div className="card-survey p-6 rounded-lg border">
  <h3 className="text-xl font-bold">Survey Participation</h3>
  <div className="card-survey-accent">Graph content</div>
</div>

// Newsletter Card
<div className="card-newsletter p-6 rounded-lg border">
  <h3 className="text-xl font-bold">Newsletter Growth</h3>
  <div className="card-newsletter-accent">Graph content</div>
</div>
```

### Method 2: Using CSS Custom Properties
```jsx
// In your CSS or inline styles
<div style={{
  backgroundColor: 'hsl(var(--card-users-bg))',
  color: 'hsl(var(--card-users-text))'
}}>
  <span style={{color: 'hsl(var(--card-users-accent))'}}>
    User count
  </span>
</div>
```

### Method 3: Using Tailwind Arbitrary Values
```jsx
// Users Card
<div className="bg-[hsl(var(--card-users-bg))] text-[hsl(var(--card-users-text))]">
  <span className="text-[hsl(var(--card-users-accent))]">Content</span>
</div>

// Outlets Card  
<div className="bg-[hsl(var(--card-outlets-bg))] text-[hsl(var(--card-outlets-text))]">
  <span className="text-[hsl(var(--card-outlets-accent))]">Content</span>
</div>

// Products Card
<div className="bg-[hsl(var(--card-products-bg))] text-[hsl(var(--card-products-text))]">
  <span className="text-[hsl(var(--card-products-accent))]">Content</span>
</div>

// Activity Card
<div className="bg-[hsl(var(--card-activity-bg))] text-[hsl(var(--card-activity-text))]">
  <span className="text-[hsl(var(--card-activity-accent))]">Content</span>
</div>
```

## Complete Component Example

```jsx
const DashboardCards = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Users Card */}
      <div className="card-users p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">Total Users</p>
            <p className="text-3xl font-bold card-users-accent">1,234</p>
          </div>
          <UserIcon className="w-8 h-8 card-users-accent" />
        </div>
      </div>

      {/* Outlets Card */}
      <div className="card-outlets p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">Active Outlets</p>
            <p className="text-3xl font-bold card-outlets-accent">56</p>
          </div>
          <StoreIcon className="w-8 h-8 card-outlets-accent" />
        </div>
      </div>

      {/* Products Card */}
      <div className="card-products p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">Total Products</p>
            <p className="text-3xl font-bold card-products-accent">789</p>
          </div>
          <PackageIcon className="w-8 h-8 card-products-accent" />
        </div>
      </div>

      {/* Activity Card */}
      <div className="card-activity p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">Recent Activity</p>
            <p className="text-lg card-activity-accent font-semibold">High Engagement</p>
          </div>
          <ActivityIcon className="w-8 h-8 card-activity-accent" />
        </div>
      </div>

      {/* Survey Card */}
      <div className="card-survey p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">Survey Participation</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div className="bg-card-survey-accent h-2 rounded-full" style={{width: '75%'}}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Card */}
      <div className="card-newsletter p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-75">Newsletter Growth</p>
            <div className="card-newsletter-accent text-2xl font-bold">+23%</div>
          </div>
          <TrendingUpIcon className="w-8 h-8 card-newsletter-accent" />
        </div>
      </div>
    </div>
  );
};
```

## Available CSS Variables

All colors are available as CSS custom properties:

### Users
- `--card-users-bg`
- `--card-users-text` 
- `--card-users-accent`

### Outlets  
- `--card-outlets-bg`
- `--card-outlets-text`
- `--card-outlets-accent`

### Products
- `--card-products-bg`
- `--card-products-text`
- `--card-products-accent`

### Activity
- `--card-activity-bg`
- `--card-activity-text`
- `--card-activity-accent`

### Survey
- `--card-survey-bg`
- `--card-survey-accent`

### Newsletter
- `--card-newsletter-bg`
- `--card-newsletter-accent`

## Color Summary
- 🔵 **Blue (#3B82F6)** → Users
- 🟠 **Orange (#F97316)** → Outlets
- 🟣 **Purple (#9333EA)** → Products
- 🟢 **Green (#10B981, #22C55E)** → Activity & growth metrics
- ⚪ **Light backgrounds** keep it clean

These colors are now globally available and will maintain consistency across your entire application!