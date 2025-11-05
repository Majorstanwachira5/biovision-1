'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, User, Activity, TrendingUp, RefreshCw, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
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

interface ActivityStats {
  total_today: number;
  active_users: number;
  new_submissions: number;
  uploads_today: number;
}

const ActivityPage = () => {
  const router = useRouter();
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [activityStats, setActivityStats] = useState<ActivityStats>({
    total_today: 0,
    active_users: 0,
    new_submissions: 0,
    uploads_today: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  // Load activities from API
  const loadActivities = async (page = 1, showLoader = true) => {
    if (showLoader) setLoading(true);
    setError(null);
    
    try {
      console.log('[ACTIVITY-PAGE] Fetching activities from available endpoints...');
      
      // Since there's no dedicated activities endpoint, we'll create activity data
      // from the available endpoints: content, products, events, surveys, newsletters
      const [contentResponse, productsResponse, eventsResponse, surveysResponse, newslettersResponse] = await Promise.all([
        biovisionApi.getContent({ limit: 10 }),
        biovisionApi.getProducts({ limit: 10 }),
        biovisionApi.getEvents({ limit: 10 }),
        biovisionApi.getSurveys({ limit: 10 }),
        biovisionApi.getNewsletters({ limit: 10 })
      ]);
      
      console.log('[ACTIVITY-PAGE] Data responses:', {
        content: contentResponse,
        products: productsResponse,
        events: eventsResponse,
        surveys: surveysResponse,
        newsletters: newslettersResponse
      });
      
      // Convert data to activity format
      const activities: ActivityData[] = [];
      
      // Process content
      if (contentResponse?.success && Array.isArray(contentResponse.data)) {
        contentResponse.data.forEach((item: any) => {
          activities.push({
            id: `content-${item.id}`,
            action: item.status === 'published' ? 'published' : 'created',
            entity_type: 'content',
            entity_id: item.id,
            entity_name: item.title,
            description: `${item.type}: ${item.title}`,
            timestamp: item.updatedAt || item.createdAt || new Date().toISOString(),
            user_name: 'Admin User', // Default since we don't have user info
            metadata: {
              type: item.type,
              status: item.status,
              slug: item.slug
            }
          });
        });
      }
      
      // Process products
      if (productsResponse?.success && Array.isArray(productsResponse.data)) {
        productsResponse.data.forEach((item: any) => {
          activities.push({
            id: `product-${item.id}`,
            action: 'created',
            entity_type: 'product',
            entity_id: item.id,
            entity_name: item.name,
            description: `Product: ${item.name} - ${item.short_description}`,
            timestamp: item.updated_at || item.created_at || new Date().toISOString(),
            user_name: 'Admin User',
            metadata: {
              certification_status: item.certification_status,
              certification_body: item.certification_body
            }
          });
        });
      }
      
      // Process events
      if (eventsResponse?.success && Array.isArray(eventsResponse.data)) {
        eventsResponse.data.forEach((item: any) => {
          activities.push({
            id: `event-${item.id}`,
            action: item.status === 'published' ? 'published' : 'created',
            entity_type: 'event',
            entity_id: item.id,
            entity_name: item.title,
            description: `Event: ${item.title}`,
            timestamp: item.updatedAt || item.createdAt || new Date().toISOString(),
            user_name: 'Admin User',
            metadata: {
              event_type: item.event_type,
              status: item.status,
              slug: item.slug
            }
          });
        });
      }
      
      // Process surveys
      if (surveysResponse?.success && Array.isArray(surveysResponse.data)) {
        surveysResponse.data.forEach((item: any) => {
          activities.push({
            id: `survey-${item.id}`,
            action: 'created',
            entity_type: 'survey',
            entity_id: item.id,
            entity_name: item.title || item.name || 'Untitled Survey',
            description: `Survey: ${item.title || item.name || 'Untitled Survey'}`,
            timestamp: item.updatedAt || item.createdAt || item.updated_at || item.created_at || new Date().toISOString(),
            user_name: 'Admin User',
            metadata: item
          });
        });
      }
      
      // Process newsletters
      if (newslettersResponse?.success && Array.isArray(newslettersResponse.data)) {
        newslettersResponse.data.forEach((item: any) => {
          activities.push({
            id: `newsletter-${item.id}`,
            action: 'created',
            entity_type: 'newsletter',
            entity_id: item.id,
            entity_name: item.title || item.subject || 'Newsletter',
            description: `Newsletter: ${item.title || item.subject || 'Newsletter'}`,
            timestamp: item.updatedAt || item.createdAt || item.updated_at || item.created_at || new Date().toISOString(),
            user_name: 'Admin User',
            metadata: item
          });
        });
      }
      
      // Sort activities by timestamp (most recent first)
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      // Paginate activities
      const startIndex = (page - 1) * 20;
      const endIndex = startIndex + 20;
      const paginatedActivities = activities.slice(startIndex, endIndex);
      
      setActivities(paginatedActivities);
      setTotalPages(Math.ceil(activities.length / 20));
      
      console.log('[ACTIVITY-PAGE] Generated activities:', paginatedActivities);
      
    } catch (error) {
      console.error('[ACTIVITY-PAGE] Error loading activities:', error);
      setError(error instanceof Error ? error.message : 'Failed to load activities');
    }
  };

  // Load activity stats
  const loadActivityStats = async () => {
    try {
      console.log('[ACTIVITY-PAGE] Calculating activity stats from real data...');
      
      // Fetch data from all endpoints to calculate stats
      const [contentResponse, productsResponse, eventsResponse, surveysResponse, newslettersResponse] = await Promise.all([
        biovisionApi.getContent({ limit: 100 }),
        biovisionApi.getProducts({ limit: 100 }),
        biovisionApi.getEvents({ limit: 100 }),
        biovisionApi.getSurveys({ limit: 100 }),
        biovisionApi.getNewsletters({ limit: 100 })
      ]);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();
      
      let totalToday = 0;
      let newSubmissions = 0;
      let uploadsToday = 0;
      
      // Count items created/updated today
      [contentResponse, productsResponse, eventsResponse, surveysResponse, newslettersResponse].forEach(response => {
        if (response?.success && Array.isArray(response.data)) {
          response.data.forEach((item: any) => {
            const createdAt = item.createdAt || item.created_at;
            const updatedAt = item.updatedAt || item.updated_at;
            
            // Check if created today
            if (createdAt && new Date(createdAt) >= today) {
              totalToday++;
              newSubmissions++;
            }
            
            // Check if updated today (and not created today)
            else if (updatedAt && new Date(updatedAt) >= today) {
              totalToday++;
            }
            
            // Count media uploads (if item has media)
            if ((item.featuredImageId || item.mediaFiles || item.attachments) && 
                createdAt && new Date(createdAt) >= today) {
              uploadsToday++;
            }
          });
        }
      });
      
      setActivityStats({
        total_today: totalToday,
        active_users: Math.min(5, Math.max(1, Math.floor(totalToday / 3))), // Estimate active users
        new_submissions: newSubmissions,
        uploads_today: uploadsToday
      });
      
      console.log('[ACTIVITY-PAGE] Calculated stats:', {
        total_today: totalToday,
        active_users: Math.min(5, Math.max(1, Math.floor(totalToday / 3))),
        new_submissions: newSubmissions,
        uploads_today: uploadsToday
      });
      
    } catch (error) {
      console.error('[ACTIVITY-PAGE] Error loading stats:', error);
      // Don't show error for stats, just use defaults
    }
  };

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        loadActivities(1, true),
        loadActivityStats()
      ]);
      setLoading(false);
    };
    
    loadData();
  }, []);

  // Refresh all data
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadActivities(currentPage, false),
      loadActivityStats()
    ]);
    setRefreshing(false);
  };

  // Load more activities
  const handleLoadMore = async () => {
    if (currentPage < totalPages) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      await loadActivities(nextPage, false);
    }
  };

  // Helper functions
  const getTypeColor = (type: string) => {
    const colors = {
      'product': 'bg-green-100 text-green-600',
      'event': 'bg-purple-100 text-purple-600',
      'outlet': 'bg-orange-100 text-orange-600',
      'content': 'bg-blue-100 text-blue-600',
      'survey': 'bg-teal-100 text-teal-600',
      'newsletter': 'bg-indigo-100 text-indigo-600',
      'user': 'bg-pink-100 text-pink-600',
      'media': 'bg-yellow-100 text-yellow-600',
      'system': 'bg-gray-100 text-gray-600'
    };
    return colors[type?.toLowerCase() as keyof typeof colors] || 'bg-gray-100 text-gray-600';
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
      case 'view':
      case 'viewed':
        return `viewed ${target}`;
      default:
        return `${action} ${target}`.toLowerCase();
    }
  };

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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => router.back()}
              className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">All Activity</h1>
              <p className="text-gray-600">Monitor all platform activities and user interactions</p>
            </div>
          </div>
          
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : dataUtils.formatNumber(activityStats.total_today)}
                </p>
                <p className="text-sm text-gray-600">Total Activities Today</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <User className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : dataUtils.formatNumber(activityStats.active_users)}
                </p>
                <p className="text-sm text-gray-600">Active Users</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : dataUtils.formatNumber(activityStats.new_submissions)}
                </p>
                <p className="text-sm text-gray-600">New Submissions</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : dataUtils.formatNumber(activityStats.uploads_today)}
                </p>
                <p className="text-sm text-gray-600">Uploads Today</p>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">Recent Activity Feed</h2>
          </div>
          
          <div className="p-6">
            {/* Error State */}
            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <div>
                  <p className="text-red-800 font-medium">Failed to load activities</p>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
                <button
                  onClick={handleRefresh}
                  className="ml-auto px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 text-sm rounded transition-colors"
                >
                  Retry
                </button>
              </div>
            )}
            
            {/* Loading State */}
            {loading && (
              <div className="space-y-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-start space-x-4 pb-6 border-b border-gray-100">
                    <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Activities List */}
            {!loading && !error && (
              <div className="space-y-6">
                {activities.length === 0 ? (
                  <div className="text-center py-12">
                    <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
                    <p className="text-gray-500 mb-4">There are no recent activities to display.</p>
                    <button
                      onClick={handleRefresh}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Refresh
                    </button>
                  </div>
                ) : (
                  activities.map((activity) => {
                    const userInitials = getUserInitials(activity.user_name, activity.user_email);
                    const actionText = getActionText(activity.action, activity.entity_type, activity.entity_name);
                    const timeText = formatActivityTime(activity.timestamp);
                    
                    return (
                      <div key={activity.id} className="flex items-start space-x-4 pb-6 border-b border-gray-100 last:border-b-0">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-600 text-sm font-semibold">
                              {userInitials}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(activity.entity_type)}`}>
                              {activity.entity_type}
                            </span>
                            <span className="text-xs text-gray-500">{timeText}</span>
                          </div>
                          
                          <p className="text-sm text-gray-900 mb-1">
                            <span className="font-medium">
                              {activity.user_name || activity.user_email || 'Unknown User'}
                            </span> {actionText}
                          </p>
                          
                          {activity.description && (
                            <p className="text-xs text-gray-600 leading-relaxed">
                              {activity.description}
                            </p>
                          )}
                          
                          {/* Additional metadata */}
                          {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                            <div className="mt-2 text-xs text-gray-500">
                              <details className="cursor-pointer">
                                <summary className="hover:text-gray-700">View details</summary>
                                <pre className="mt-1 p-2 bg-gray-50 rounded text-xs overflow-auto">
                                  {JSON.stringify(activity.metadata, null, 2)}
                                </pre>
                              </details>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-shrink-0">
                          <button className="text-gray-400 hover:text-gray-600 p-1">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
            
            {/* Load More Button */}
            {!loading && !error && activities.length > 0 && currentPage < totalPages && (
              <div className="mt-8 text-center">
                <button 
                  onClick={handleLoadMore}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Load More Activities
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityPage;