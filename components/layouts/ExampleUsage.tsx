import React, { useState } from 'react';
import { Users, MapPin, Package, FileText, Eye, Edit3, Trash2 } from 'lucide-react';
import {
  GlobalContainer,
  UniformPageHeader,
  CombinedStatsRow,
  UniformContentSection,
  UniformStatusTabs,
  UniformContentGrid,
  UniformDataTable,
  UniformEmptyState,
  UniformAnalyticsSection,
  UniformChartCard,
  type StatsCardData,
  type ActivityData,
  type ContentItem,
  type StatusTab,
  DEFAULT_LAYOUTS,
} from './index';

// ================================
// EXAMPLE: ADMIN DASHBOARD PAGE
// ================================

const ExampleDashboardPage: React.FC = () => {
  // Mock data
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
    subtitle: 'Finally check the requirements and learn what comes and make sure everything is right.',
    timestamp: '10.40 AM, Fri 10 June 2025',
    uploadsCount: 12,
  };

  return (
    <GlobalContainer>
      {/* Page Header */}
      <UniformPageHeader
        title="Welcome Back, Admin"
        subtitle="Here's a snapshot of how the platform is performing."
      />

      {/* Stats Row with Activity Panel */}
      <CombinedStatsRow
        {...statsData}
        activityData={activityData}
        onUsersClick={() => console.log('Navigate to users')}
        onOutletsClick={() => console.log('Navigate to outlets')}
        onProductsClick={() => console.log('Navigate to products')}
      />

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <UniformChartCard
          title="Survey Participation"
          value="216"
          subtitle="Total surveys"
        />
        <UniformChartCard
          title="Newsletter Growth"
          value="16"
          subtitle="Total newsletters"
        />
      </div>

      {/* Analytics Section */}
      <UniformAnalyticsSection>
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-4">Site Visits</h4>
          <div className="h-32 bg-gradient-to-r from-green-100 via-green-200 to-green-300 rounded-lg opacity-60 relative">
            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-green-400 to-transparent rounded-b-lg"></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Jan</span><span>Jun</span><span>Jul</span><span>Aug</span>
            <span>Sept</span><span>Oct</span><span>Nov</span><span>Dec</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Top Performing Month</h4>
            <div className="text-lg font-semibold text-gray-900">November</div>
            <div className="text-sm text-gray-600">4,088 Subscribers</div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Top Performing Product</h4>
            <div className="text-lg font-semibold text-gray-900">Certified Products</div>
            <div className="text-sm text-gray-600">986 items sold</div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Top Category</h4>
            <div className="text-lg font-semibold text-gray-900">Organic Vegetables</div>
            <div className="text-sm text-gray-600">Weekly Best Seller</div>
          </div>
        </div>
      </UniformAnalyticsSection>
    </GlobalContainer>
  );
};

// ================================
// EXAMPLE: CONTENT MANAGEMENT PAGE
// ================================

const ExampleContentManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('approved');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock content data
  const contentItems: ContentItem[] = [
    {
      id: '1',
      title: 'Story Title',
      author: 'Jane Doe',
      date: '12 Jun 2022',
      status: 'approved',
      type: 'Story'
    },
    {
      id: '2',
      title: 'Brainstorming brings team members diverse experience into play',
      author: 'Jane Doe',
      date: '12 Jun 2022',
      status: 'pending',
      type: 'Article'
    },
    {
      id: '3',
      title: 'Another Story Title',
      author: 'John Smith',
      date: '10 Jun 2022',
      status: 'rejected',
      type: 'Story'
    }
  ];

  // Filter content based on active tab
  const filteredContent = contentItems.filter(item => {
    if (activeTab === 'approved') return item.status === 'approved' || item.status === 'published';
    if (activeTab === 'pending') return item.status === 'pending' || item.status === 'draft';
    if (activeTab === 'rejected') return item.status === 'rejected';
    return true;
  });

  const handleEdit = (id: string) => {
    console.log('Edit item:', id);
  };

  const handleDelete = (id: string) => {
    console.log('Delete item:', id);
  };

  return (
    <GlobalContainer>
      {/* Page Header */}
      <UniformPageHeader
        title="Content Management"
        subtitle="Add, edit, schedule, and manage content."
      />

      {/* Content Section */}
      <UniformContentSection
        title="Content Management"
        tabs={DEFAULT_LAYOUTS.contentTabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        onAdd={() => console.log('Add new content')}
      >
        {filteredContent.length > 0 ? (
          viewMode === 'grid' ? (
            <UniformContentGrid
              cards={filteredContent}
              onEdit={handleEdit}
              onDelete={handleDelete}
              columns={3}
            />
          ) : (
            <UniformDataTable
              title="All Content"
              columns={[
                { key: 'title', label: 'Title' },
                { key: 'author', label: 'Author' },
                { key: 'date', label: 'Date' },
                { key: 'status', label: 'Status' },
                { key: 'actions', label: 'Actions' }
              ]}
              data={filteredContent}
              renderRow={(item, index) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-6 text-sm text-gray-900">{item.title}</td>
                  <td className="py-4 px-6 text-sm text-gray-600">{item.author}</td>
                  <td className="py-4 px-6 text-sm text-gray-600">{item.date}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      item.status === 'approved' ? 'text-green-700 bg-green-100' :
                      item.status === 'pending' ? 'text-yellow-700 bg-yellow-100' :
                      'text-red-700 bg-red-100'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(item.id)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            />
          )
        ) : (
          <UniformEmptyState
            title="No content found"
            description="There are no items matching your current filters."
            actionText="Add New Content"
            onAction={() => console.log('Add new content')}
            icon={<FileText className="w-full h-full" />}
          />
        )}
      </UniformContentSection>
    </GlobalContainer>
  );
};

// ================================
// EXPORT EXAMPLES
// ================================

export {
  ExampleDashboardPage,
  ExampleContentManagementPage,
};

export default {
  ExampleDashboardPage,
  ExampleContentManagementPage,
};