'use client';

import { useState } from 'react';
import { Eye, MessageSquare, Users, Calendar, ArrowRight, MoreHorizontal } from 'lucide-react';

interface ResourceItem {
  id: string;
  name: string;
  contributor: string;
  targetAmount: string;
  status: 'Closed' | 'Active' | 'Pending' | 'Draft';
  actions: Array<'view' | 'edit' | 'delete'>;
}

const sampleResources: ResourceItem[] = [
  {
    id: '1',
    name: 'sgjfhlsuewr9djyht47',
    contributor: 'John Doe',
    targetAmount: '40,000.00',
    status: 'Closed',
    actions: ['view', 'edit', 'delete']
  },
  {
    id: '2', 
    name: 'sgjfhlsuewr9djyht47',
    contributor: 'John Doe',
    targetAmount: '40,000.00', 
    status: 'Active',
    actions: ['view', 'edit', 'delete']
  },
  {
    id: '3',
    name: 'sgjfhlsuewr9djyht47',
    contributor: 'John Doe', 
    targetAmount: '40,000.00',
    status: 'Pending',
    actions: ['view', 'edit', 'delete']
  },
  {
    id: '4',
    name: 'sgjfhlsuewr9djyht47',
    contributor: 'John Doe',
    targetAmount: '40,000.00',
    status: 'Draft',
    actions: ['view', 'edit', 'delete']
  },
  {
    id: '5',
    name: 'sgjfhlsuewr9djyht47',
    contributor: 'John Doe',
    targetAmount: '40,000.00',
    status: 'Closed',
    actions: ['view', 'edit', 'delete']
  }
];

type TabType = 'News' | 'Stories' | 'Learning' | 'Directory';

interface AllResourcesSectionProps {
  onViewAll?: (tab: TabType) => void;
}

const AllResourcesSection: React.FC<AllResourcesSectionProps> = ({ onViewAll }) => {
  const [activeTab, setActiveTab] = useState<TabType>('News');

  const tabs: TabType[] = ['News', 'Stories', 'Learning', 'Directory'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Closed':
        return 'bg-gray-100 text-gray-800';
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Draft':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewAll = (tab: TabType) => {
    if (onViewAll) {
      onViewAll(tab);
    } else {
      // Default navigation logic
      const routes = {
        News: '/admin/content?category=news',
        Stories: '/admin/content?category=stories',
        Learning: '/admin/content?category=learning',
        Directory: '/admin/directory'
      };
      window.location.href = routes[tab];
    }
  };

  const ActionButton = ({ action, onClick }: { action: 'view' | 'edit' | 'delete'; onClick: () => void }) => {
    const icons = {
      view: <Eye className="w-4 h-4" />,
      edit: <MessageSquare className="w-4 h-4" />,
      delete: <Users className="w-4 h-4" />
    };

    const colors = {
      view: 'text-green-600 hover:bg-green-50',
      edit: 'text-blue-600 hover:bg-blue-50', 
      delete: 'text-red-600 hover:bg-red-50'
    };

    return (
      <button
        onClick={onClick}
        className={`p-2 rounded-full transition-colors ${colors[action]}`}
        title={action.charAt(0).toUpperCase() + action.slice(1)}
      >
        {icons[action]}
      </button>
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">All Resources</h2>
        <button 
          onClick={() => handleViewAll(activeTab)}
          className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center gap-1"
        >
          View All <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Resource Type</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Name</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Contributor</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Target Amount</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Status</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sampleResources.map((resource, index) => (
              <tr key={resource.id} className="hover:bg-gray-50">
                <td className="py-3 px-2 text-sm text-gray-900">
                  {activeTab}
                </td>
                <td className="py-3 px-2 text-sm text-gray-900">
                  {resource.name}
                </td>
                <td className="py-3 px-2 text-sm text-gray-900">
                  {resource.contributor}
                </td>
                <td className="py-3 px-2 text-sm text-gray-900">
                  {resource.targetAmount}
                </td>
                <td className="py-3 px-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(resource.status)}`}>
                    {resource.status}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center space-x-1">
                    <ActionButton 
                      action="view" 
                      onClick={() => console.log('View', resource.id)} 
                    />
                    <ActionButton 
                      action="edit" 
                      onClick={() => console.log('Edit', resource.id)} 
                    />
                    <ActionButton 
                      action="delete" 
                      onClick={() => console.log('Delete', resource.id)} 
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          Showing 1 to {sampleResources.length} of {sampleResources.length} entries
        </div>
        <div className="flex items-center space-x-2">
          <button className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm hover:bg-green-700 transition-colors">
            1
          </button>
          <button className="w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100 flex items-center justify-center text-sm transition-colors">
            2
          </button>
          <button className="w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100 flex items-center justify-center text-sm transition-colors">
            3
          </button>
          <span className="text-gray-400">...</span>
          <button className="w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100 flex items-center justify-center text-sm transition-colors">
            10
          </button>
          <button className="w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100 flex items-center justify-center text-sm transition-colors">
            →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllResourcesSection;