import React from "react";
import { ChevronDown, TrendingUp, Calendar, Package, Users, Eye, Award } from "lucide-react";

interface ChartSectionProps {
  onViewAllStories?: () => void;
}

const ChartSection: React.FC<ChartSectionProps> = ({ onViewAllStories }) => {
  const performingStories = [
    {
      id: 1,
      title: 'I Doubled My Income with No Chemicals',
      author: 'John Okwu',
      date: '14 June 2023',
      rank: 1,
      trend: 'up'
    },
    {
      id: 2,
      title: 'North Raching',
      subtitle: 'I Learnt Digital I. Learnt H...',
      author: 'Faith O Shee',
      date: '15 May 2023',
      rank: 2,
      trend: 'up'
    },
    {
      id: 3,
      title: 'Beginner\'s Guide to Hydroponics',
      author: 'Mary Johnson',
      date: '10 April 2023',
      rank: 3,
      trend: 'up'
    }
  ];

  const performingData = {
    month: {
      name: 'November',
      submissions: '216 Submissions',
      description: 'Get tools to create'
    },
    product: {
      name: 'Maize',
      description: 'See Tools sold for the month',
      status: 'Top performing'
    }
  };

  const handleViewAllStories = () => {
    if (onViewAllStories) {
      onViewAllStories();
    } else {
      window.location.href = '/admin/stories';
    }
  };

  return (
    <div className="space-y-8">
      {/* Platform Analytics Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-4 mb-6 gap-2 sm:gap-0">
        <h2 className="text-gray-900 text-xl font-semibold">
          Platform Analytics
        </h2>
        <div className="flex items-center gap-1 cursor-pointer">
          <span className="text-gray-600 text-sm">
            Last 30 Days
          </span>
          <ChevronDown className="w-4 h-4 text-gray-600" />
        </div>
      </div>

      {/* Chart Area */}
      <div className="flex items-start gap-4 mb-6">
        <div className="flex flex-col justify-between h-32 py-2 text-xs">
          {["100k", "75k", "50k", "25k", "0"].map((label) => (
            <span key={label} className="text-gray-600 text-xs font-medium">
              {label}
            </span>
          ))}
        </div>
        <div className="flex-1 relative">
          <div className="w-full h-32 relative bg-gradient-to-b from-green-100 to-transparent rounded-lg">
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 400 128"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0 80 L50 60 L100 90 L150 45 L200 70 L250 30 L300 55 L350 85 L400 65"
                stroke="#22C55E"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M0 80 L50 60 L100 90 L150 45 L200 70 L250 30 L300 55 L350 85 L400 65 L400 128 L0 128 Z"
                fill="url(#chartGradient)"
                opacity="0.3"
              />
              <defs>
                <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="flex justify-between mt-4 px-2">
            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map((month) => (
              <span key={month} className="text-gray-600 text-xs font-medium">
                {month}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600 mb-1">85.2%</div>
          <div className="text-sm text-gray-600">User Engagement</div>
          <div className="text-xs text-gray-500 mt-1">+5.2% from last month</div>
        </div>
        
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-blue-600 mb-1">2.4K</div>
          <div className="text-sm text-gray-600">Daily Active Users</div>
          <div className="text-xs text-gray-500 mt-1">+12.3% from last month</div>
        </div>
        
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-purple-600 mb-1">98.7%</div>
          <div className="text-sm text-gray-600">System Uptime</div>
          <div className="text-xs text-gray-500 mt-1">+0.2% from last month</div>
        </div>
      </div>
      </div>
      
      {/* Top Performing Stories Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Performing Stories */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Top Performing Stories
            </h3>
            <button 
              onClick={handleViewAllStories}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              View All
            </button>
          </div>
          
          <div className="space-y-4">
            {performingStories.map((story, index) => (
              <div key={story.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 text-sm font-semibold">{story.rank}</span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 mb-1 leading-tight">
                    {story.title}
                  </h4>
                  {story.subtitle && (
                    <p className="text-xs text-gray-500 mb-1">{story.subtitle}</p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{story.author}</span>
                    <span>{story.date}</span>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  {story.trend === 'up' && (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Month */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Top Performing Month
            </h3>
          </div>
          
          <div className="text-center">
            <div className="bg-blue-50 rounded-lg p-6 mb-4">
              <h4 className="text-2xl font-bold text-blue-900 mb-2">
                {performingData.month.name}
              </h4>
              <p className="text-blue-700 text-sm font-medium mb-1">
                {performingData.month.submissions}
              </p>
              <p className="text-blue-600 text-xs">
                {performingData.month.description}
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-900">42</div>
                <div className="text-xs text-gray-500">Stories</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-900">18</div>
                <div className="text-xs text-gray-500">Events</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-900">156</div>
                <div className="text-xs text-gray-500">Views</div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Performing Product */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-orange-600" />
              Top Performing Product
            </h3>
          </div>
          
          <div className="text-center">
            <div className="bg-orange-50 rounded-lg p-6 mb-4">
              <div className="w-16 h-16 bg-orange-200 rounded-full mx-auto mb-3 flex items-center justify-center">
                <Package className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="text-xl font-bold text-orange-900 mb-2">
                {performingData.product.name}
              </h4>
              <p className="text-orange-700 text-sm mb-1">
                {performingData.product.description}
              </p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                {performingData.product.status}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-lg font-bold text-gray-900 mb-1">
                  <Users className="w-4 h-4" />
                  216
                </div>
                <div className="text-xs text-gray-500">Buyers</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-lg font-bold text-gray-900 mb-1">
                  <Eye className="w-4 h-4" />
                  2.4k
                </div>
                <div className="text-xs text-gray-500">Views</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartSection;
