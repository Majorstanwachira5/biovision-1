import React from 'react';

/**
 * Example component demonstrating the new admin dashboard color palette
 * This shows how to use the new color classes in your components
 */
export const ColorPaletteExample: React.FC = () => {
  return (
    <div className="bg-admin-primary p-6 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-admin-primary text-3xl font-bold mb-2">
          Admin Dashboard Color Palette
        </h1>
        <p className="text-admin-secondary text-lg">
          Demonstrating the new color system
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Users Card */}
        <div className="dashboard-card-users rounded-lg p-6">
          <h3 className="text-admin-primary font-semibold mb-2">Total Users</h3>
          <p className="text-2xl font-bold text-admin-primary">1,234</p>
          <p className="text-status-up text-sm">↗ +12% from last month</p>
        </div>

        {/* Outlets Card */}
        <div className="dashboard-card-outlets rounded-lg p-6">
          <h3 className="text-admin-primary font-semibold mb-2">Active Outlets</h3>
          <p className="text-2xl font-bold text-admin-primary">56</p>
          <p className="text-status-up text-sm">↗ +8% from last month</p>
        </div>

        {/* Products Card */}
        <div className="dashboard-card-products rounded-lg p-6">
          <h3 className="text-admin-primary font-semibold mb-2">Products</h3>
          <p className="text-2xl font-bold text-admin-primary">789</p>
          <p className="text-status-down text-sm">↘ -3% from last month</p>
        </div>

        {/* Activity Card */}
        <div className="dashboard-card-activity rounded-lg p-6">
          <h3 className="text-admin-primary font-semibold mb-2">Recent Activity</h3>
          <p className="text-2xl font-bold text-admin-primary">342</p>
          <p className="text-status-up text-sm">↗ +15% from last month</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mb-8">
        <button className="btn-admin-primary px-6 py-3 rounded-lg font-medium">
          Primary Action
        </button>
        <button className="bg-admin-card text-admin-primary border border-admin-light px-6 py-3 rounded-lg font-medium hover:bg-admin-card-muted transition-colors">
          Secondary Action
        </button>
      </div>

      {/* Content Card */}
      <div className="dashboard-card rounded-lg p-6">
        <h2 className="text-admin-primary text-xl font-semibold mb-4">
          Content Section
        </h2>
        <p className="text-admin-secondary mb-4">
          This is an example of how the new color palette works in practice. 
          The colors are designed to be warm, professional, and easy on the eyes.
        </p>
        <div className="flex items-center gap-4">
          <span className="text-admin-muted text-sm">Status:</span>
          <span className="text-success-green font-medium">Active</span>
        </div>
      </div>

      {/* Color Palette Reference */}
      <div className="mt-8 dashboard-card rounded-lg p-6">
        <h2 className="text-admin-primary text-xl font-semibold mb-4">
          Color Palette Reference
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="bg-accent-pink h-16 rounded mb-2"></div>
            <p className="text-admin-secondary text-sm">Users Pink</p>
          </div>
          <div className="text-center">
            <div className="bg-accent-peach h-16 rounded mb-2"></div>
            <p className="text-admin-secondary text-sm">Outlets Peach</p>
          </div>
          <div className="text-center">
            <div className="bg-accent-blue h-16 rounded mb-2"></div>
            <p className="text-admin-secondary text-sm">Products Blue</p>
          </div>
          <div className="text-center">
            <div className="bg-accent-green-light h-16 rounded mb-2"></div>
            <p className="text-admin-secondary text-sm">Activity Green</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPaletteExample;