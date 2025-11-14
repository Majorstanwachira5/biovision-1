'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';

interface ActivityData {
  id: string;
  user_id?: string;
  user_name?: string;
  user_email?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  entity_name?: string;
  description?: string;
  metadata?: any;
  timestamp: string;
  ip_address?: string;
  user_agent?: string;
}

interface ActivityItem {
  id: string;
  user: {
    name: string;
    avatar: string;
    initials: string;
  };
  action: string;
  target: string;
  time: string;
  description?: string;
}

interface EnhancedRecentActivityProps {
  onSeeAllActivity?: () => void;
  activities?: ActivityItem[];
  uploadsToday?: number;
  showSocialButtons?: boolean;
  maxItems?: number;
}

const EnhancedRecentActivity: React.FC<EnhancedRecentActivityProps> = ({
  onSeeAllActivity,
  activities: passedActivities,
  uploadsToday = 0,
  showSocialButtons = true,
  maxItems = 3
}) => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [actualUploadsToday, setActualUploadsToday] = useState(uploadsToday);

  // Helper functions
  const getUserInitials = (userName?: string, userEmail?: string) => {
    if (userName) {
      const names = userName.split(' ');
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase();
      }
      return userName.substring(0, 2).toUpperCase();
    }
    if (userEmail) {
      return userEmail.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const getActionText = (action: string, entityType: string, entityName?: string) => {
    const target = entityName || `${entityType}`;
    
    switch (action?.toLowerCase()) {
      case 'create':
      case 'created':
        return `created ${target}`;
      case 'update':
      case 'updated':
        return `updated ${target}`;
      case 'delete':
      case 'deleted':
        return `deleted ${target}`;
      case 'upload':
      case 'uploaded':
        return `uploaded ${target}`;
      case 'login':
      case 'logged_in':
        return 'logged in';
      case 'logout':
      case 'logged_out':
        return 'logged out';
      default:
        return `${action} ${target}`.toLowerCase();
    }
  };

  const formatActivityTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
      
      if (diffInHours < 1) {
        const diffInMinutes = Math.floor(diffInHours * 60);
        return `${diffInMinutes} minutes ago`;
      } else if (diffInHours < 24) {
        return `${Math.floor(diffInHours)} hours ago`;
      } else {
        return dataUtils.formatDateTime(timestamp);
      }
    } catch {
      return 'Unknown time';
    }
  };

  const transformActivityData = (apiActivities: ActivityData[]): ActivityItem[] => {
    return apiActivities.map(activity => ({
      id: activity.id,
      user: {
        name: activity.user_name || activity.user_email || 'Unknown User',
        avatar: '',
        initials: getUserInitials(activity.user_name, activity.user_email)
      },
      action: activity.action,
      target: getActionText(activity.action, activity.entity_type, activity.entity_name),
      time: formatActivityTime(activity.timestamp),
      description: activity.description
    }));
  };

  // Load recent activities from API
  const loadRecentActivities = async () => {
    if (passedActivities) {
      setActivities(passedActivities);
      return;
    }

    setLoading(true);
    try {
      console.log('[ENHANCED-ACTIVITY] Fetching recent activities...');
      
      const response = await biovisionApi.getActivities({
        page: 1,
        limit: maxItems,
        date_from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Last 24 hours
      });
      
      if (response.success && response.data) {
        let activityData = response.data;
                    if (Array.isArray(activityData)) {
                      setActivities(transformActivityData(activityData.slice(0, maxItems)));
                    } else {
                      console.error('Unexpected activity data format:', activityData);
                      setActivities([]);
                    }      }

      // Also try to get upload stats
      try {
        const statsResponse = await biovisionApi.getActivityStats();
        if (statsResponse.success && statsResponse.data?.uploads_today) {
          setActualUploadsToday(statsResponse.data.uploads_today);
        }
      } catch (error) {
        console.warn('[ENHANCED-ACTIVITY] Could not fetch upload stats:', error);
      }
      
    } catch (error) {
      console.error('[ENHANCED-ACTIVITY] Error loading activities:', error);
      // Fallback to empty array on error
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadRecentActivities();
  }, [passedActivities, maxItems]);

  const activityData = activities;

  const handleSeeAllActivity = () => {
    if (onSeeAllActivity) {
      onSeeAllActivity();
    } else {
      // Default navigation to activity log
      window.location.href = '/admin/activity';
    }
  };

  const SocialButton: React.FC<{ platform: 'facebook' | 'twitter'; isActive?: boolean }> = ({ platform, isActive = true }) => {
    const handleSocialClick = () => {
      const messages = {
        facebook: 'This Post is trending on Facebook\nReady check the engagement and terms of work and make sure everything is right.\n\nThere have been 15 uploads today',
        twitter: 'This Post is trending on Twitter\nReady check the engagement and reach metrics for optimal performance.\n\nThere have been 15 uploads today'
      };
      
      alert(messages[platform]);
    };

    return (
      <div 
        className={`${platform === 'facebook' ? 'bg-green-600' : 'bg-blue-500'} text-white p-4 rounded-lg cursor-pointer hover:opacity-90 transition-opacity`}
        onClick={handleSocialClick}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-medium">
            This Post is trending on {platform === 'facebook' ? 'Facebook' : 'Twitter'}
          </div>
        </div>
        <div className="text-xs opacity-90 mb-3">
          Ready check the engagement and terms of work and make sure everything is right.
        </div>
        <div className="text-xs opacity-75 mb-3">
          There have been 15 uploads today
        </div>
        <button 
          className="bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded text-xs font-medium transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            handleSocialClick();
          }}
        >
          See All Activity
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Recent Activity Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          <button
            onClick={handleSeeAllActivity}
            className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center gap-1 transition-colors"
          >
            See All Activity <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {loading ? (
            // Loading skeleton
            [...Array(3)].map((_, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/4 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            ))
          ) : activityData.length === 0 ? (
            // Empty state
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">No recent activities</div>
              <button
                onClick={loadRecentActivities}
                className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center gap-1 mx-auto transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          ) : (
            // Activity list
            activityData.map((activity, index) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 text-sm font-semibold">
                      {activity.user.initials}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-500 mb-1">{activity.time}</div>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.user.name}</span> {activity.target}
                  </p>
                  {activity.description && (
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      {activity.description}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="bg-green-600 text-white px-4 py-2 rounded-lg text-center text-sm">
            There have been {actualUploadsToday} uploads today
          </div>
        </div>
      </div>

      {/* Social Media Trending Cards */}
      {showSocialButtons && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SocialButton platform="facebook" />
          <SocialButton platform="facebook" />
        </div>
      )}
    </div>
  );
};

export default EnhancedRecentActivity;