'use client';

import React, { useState, useEffect } from 'react';
import { biovisionApi } from '@/lib/api-config';
import { sampleArticles } from '@/app/data/sampledata';
import { seedData } from '@/lib/data/seedData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AnalyticsConfig {
  defaultRange?: string; // e.g., 'last_30_days', 'last_90_days', '6-months'
  // Add other configurable properties here as needed
}

interface AnalyticsSectionProps {
  topStories?: Array<{ rank: number; title: string; author?: string; time: string }>;
  config?: AnalyticsConfig; // New config prop
}

const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({ topStories, config }) => {
  const [realTopStories, setRealTopStories] = useState<any[]>([]);
  const [siteVisits, setSiteVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [siteVisitsLoading, setSiteVisitsLoading] = useState(true);
  const [selectedRange, setSelectedRange] = useState(config?.defaultRange || '6-months'); // Initialize with config or default

  const defaultTopStories = [
    { rank: 1, title: 'Create your first content to see analytics', author: 'System', time: new Date().toISOString(), commentCount: 0 },
    { rank: 2, title: 'Add engaging stories to track performance', author: 'System', time: new Date().toISOString(), commentCount: 0 },
    { rank: 3, title: 'Monitor comment engagement here', author: 'System', time: new Date().toISOString(), commentCount: 0 }
  ];

  // Effect to update selectedRange when config changes
  useEffect(() => {
    if (config?.defaultRange) {
      setSelectedRange(config.defaultRange);
    }
  }, [config?.defaultRange]);

  // Load real top performing content from database
  useEffect(() => {
    loadTopPerformingContent();
  }, []); // Only load content once on mount

  useEffect(() => {
    loadSiteVisitsData();
  }, [selectedRange]); // Re-fetch site visits when selectedRange changes

  const loadSiteVisitsData = async () => {
    try {
      setSiteVisitsLoading(true);
      console.log(`[ANALYTICS] Loading site visits data from API for range: ${selectedRange}...`);
      const response = await biovisionApi.getAnalytics({ type: 'site-visits', range: selectedRange });
      if (response.success && response.data) {
        setSiteVisits(response.data);
      }
    } catch (error) {
      console.error('[ANALYTICS] Error loading site visits:', error);
      // Fallback to empty data on error
      setSiteVisits([]);
    } finally {
      setSiteVisitsLoading(false);
    }
  };


  const loadTopPerformingContent = async () => {
    try {
      setLoading(true);
      console.log('[ANALYTICS] Loading real stories from content management...');
      
      // Get all content from the database
      const allContentResponse = await biovisionApi.getContent({ limit: 50 });
      const allContent = allContentResponse.data || [];
      
      console.log('[ANALYTICS] Total content available:', allContent.length);
      
      if (allContent.length > 0) {
        // Try to get top performing content with comment counts first
        try {
          const topContentResponse = await biovisionApi.getTopPerformingContent();
          const topContent = topContentResponse.data || [];
          console.log('[ANALYTICS] Top performing content with metrics:', topContent);

          if (topContent && topContent.length > 0 && topContent.some((c: any) => c.commentCount > 0)) {
            // We have real performance data - use top performing stories
            const formattedStories = topContent.slice(0, 3).map((content: any, index: number) => ({
              rank: index + 1,
              title: content.title || 'Untitled Content',
              author: content.authorId ? `User ${content.authorId.slice(0, 8)}...` : 'System User',
              time: content.createdAt || content.updatedAt || new Date().toISOString(),
              commentCount: content.commentCount || 0,
              id: content.id,
              status: 'top-performing'
            }));
            setRealTopStories(formattedStories);
            console.log('[ANALYTICS] Using top performing stories with real metrics:', formattedStories);
            return;
          }
        } catch (perfError) {
          console.log('[ANALYTICS] Performance metrics not available, using real stories as placeholders');
        }
        
        // Use real stories from content management as placeholders
        // Sort by creation date to show most recent first
        const sortedContent = allContent.sort((a: any, b: any) => {
          const dateA = new Date(a.createdAt || a.updatedAt || 0);
          const dateB = new Date(b.createdAt || b.updatedAt || 0);
          return dateB.getTime() - dateA.getTime();
        });
        
        const realStories = sortedContent.slice(0, 3).map((content: any, index: number) => ({
          rank: index + 1,
          title: content.title || 'Untitled Content',
          author: content.authorId ? `User ${content.authorId.slice(0, 8)}...` : 'System User',
          time: content.createdAt || content.updatedAt || new Date().toISOString(),
          commentCount: 0, // No performance data yet
          id: content.id,
          status: 'real-story'
        }));
        
        setRealTopStories(realStories);
        console.log('[ANALYTICS] Using real stories from content management:', realStories);
        
      } else {
        console.log('[ANALYTICS] No content found in database, using sample stories');
        // Use sample articles as real content placeholders
        const sampleStories = sampleArticles.slice(0, 3).map((article, index) => ({
          rank: index + 1,
          title: article.title,
          author: article.author.name,
          time: article.publishedOn,
          commentCount: 0, // No performance data yet
          id: article.id,
          status: 'sample-story'
        }));
        
        setRealTopStories(sampleStories);
        console.log('[ANALYTICS] Using sample stories as placeholders:', sampleStories);
      }
    } catch (error) {
      console.error('[ANALYTICS] Error loading content:', error);
      // Even on error, show sample stories instead of error messages
      const fallbackStories = sampleArticles.slice(0, 3).map((article, index) => ({
        rank: index + 1,
        title: article.title,
        author: article.author.name,
        time: article.publishedOn,
        commentCount: 0,
        id: article.id,
        status: 'sample-story'
      }));
      
      setRealTopStories(fallbackStories);
      console.log('[ANALYTICS] Using sample stories as error fallback:', fallbackStories);
    } finally {
      setLoading(false);
    }
  };

  const stories = realTopStories.length > 0 ? realTopStories : (topStories || defaultTopStories);

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Analytics</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Site Visits Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-medium text-gray-700">Site Visits</h3>
            <select 
              className="text-sm border border-gray-200 rounded px-3 py-1"
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
            >
              <option value="last_30_days">Last 30 Days</option>
              <option value="last_90_days">Last 90 Days</option>
              <option value="6-months">Last 6 Months</option>
              <option value="12-months">Last 12 Months</option>
            </select>
          </div>
          
          {siteVisitsLoading ? (
            <div className="flex items-center justify-center h-[200px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            </div>
          ) : siteVisits.length === 0 ? (
            <div className="flex items-center justify-center h-[200px]">
              <p className="text-gray-500">No site visit data available.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={siteVisits} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-gray-200" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} className="text-xs text-gray-500" />
                <YAxis axisLine={false} tickLine={false} className="text-xs text-gray-500" />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }} 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderColor: '#e5e7eb', 
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem' 
                  }}
                  itemStyle={{ color: '#1f2937' }}
                  labelStyle={{ color: '#6b7280' }}
                />
                <Bar dataKey="visits" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top Performing Stories */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700">
                {stories.some(s => s.status === 'top-performing') ? 'Top Performing Stories' : 
                 stories.some(s => s.status === 'real-story') ? 'Recent Stories' : 
                 'Featured Stories'}
              </h3>
              {(stories.some(s => s.status === 'real-story') || stories.some(s => s.status === 'sample-story')) && (
                <p className="text-xs text-gray-500 mt-1">
                  {stories.some(s => s.status === 'real-story') ? 
                    'Performance tracking will show here when available' :
                    'Create content to see your top performing stories here'
                  }
                </p>
              )}
            </div>
            <button 
              onClick={loadTopPerformingContent}
              disabled={loading}
              className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center gap-1"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-green-600"></div>
              ) : (
                '↻'
              )}
              Refresh
            </button>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Loading stories...</p>
            </div>
          ) : (
            <div className="overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-2 pb-2 mb-3 border-b border-gray-100 text-xs font-medium text-gray-500 uppercase">
                <div className="col-span-1">#</div>
                <div className="col-span-6">Story</div>
                <div className="col-span-3">Author</div>
                <div className="col-span-2">Trend</div>
              </div>
              
              {/* Table Rows */}
              <div className="space-y-3">
                {stories.map((story, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-start py-2 hover:bg-gray-50 rounded">
                    {/* Rank */}
                    <div className="col-span-1">
                      <span className="text-sm font-medium text-gray-600">{story.rank}</span>
                    </div>
                    
                    {/* Story */}
                    <div className="col-span-6">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex-shrink-0"></div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-gray-800 leading-tight line-clamp-2">
                            {story.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {story.status === 'sample-story' ? 
                              story.time : // Use the formatted date from sample data
                              new Date(story.time).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'long', 
                                year: 'numeric'
                              })
                            }
                            {story.commentCount !== undefined && story.commentCount > 0 && (
                              <span className="ml-2 text-blue-600">💬 {story.commentCount}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Author */}
                    <div className="col-span-3">
                      <div className="text-sm text-gray-700">{story.author || 'Unknown'}</div>
                    </div>
                    
                    {/* Trend */}
                    <div className="col-span-2">
                      {story.status === 'empty' || story.status === 'error' ? (
                        <div className="text-lg text-gray-400">-</div>
                      ) : story.status === 'top-performing' ? (
                        <div className={`text-lg ${
                          story.commentCount > 5 ? 'text-green-500' : 
                          story.commentCount > 2 ? 'text-yellow-500' : 
                          'text-orange-500'
                        }`}>
                          ▲
                        </div>
                      ) : story.status === 'sample-story' ? (
                        <div className="text-lg text-blue-400" title="Sample content">
                          ★
                        </div>
                      ) : (
                        <div className="text-lg text-gray-400" title="No performance data yet">
                          ○
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* All Stories Link */}
              <div className="pt-4 border-t border-gray-100 mt-4">
                <button 
                  onClick={() => window.location.href = '/admin/content'}
                  className="text-sm text-green-600 hover:text-green-700 font-medium w-full text-center"
                >
                  View All Stories →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Performing Month and Product */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Top Performing Month</h3>
          <div className="text-2xl font-bold text-gray-800">-</div>
          <div className="text-sm text-gray-500">0 Subscribers</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Top Performing Product</h3>
          <div className="text-2xl font-bold text-gray-800">-</div>
          <div className="text-sm text-gray-500">No products yet</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Top topic</h3>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">📊</span>
            <div className="text-xl font-bold text-gray-800">Getting Started</div>
          </div>
          <div className="text-sm text-gray-500">Setup</div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsSection;