'use client';

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { biovisionApi } from '@/lib/api-config';
import { Calendar, RefreshCw } from 'lucide-react';

interface UserActivityData {
  date: string;
  users: number;
  newUsers: number;
  sessions: number;
  pageViews: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
        <p className="text-gray-600 text-sm mb-2">{`Date: ${label}`}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="text-sm font-medium">
            {`${entry.name}: ${entry.value?.toLocaleString()}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export function UserActivityChart() {
  const [data, setData] = useState<UserActivityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'7' | '30' | '90'>('30');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const generateUserActivityData = async (days: number) => {
    // Get real data from BioVision APIs with error handling
    let usersRes: any = { status: 'rejected', reason: 'No users data' };
    let activitiesRes: any = { status: 'rejected', reason: 'No activities API' };
    
    try {
      usersRes = { status: 'fulfilled', value: await biovisionApi.getUsers() };
    } catch (error) {
      console.warn('[USER_ACTIVITY_CHART] Users API failed:', error);
    }
    
    // Activities API might not exist, so skip it for now
    console.log('[USER_ACTIVITY_CHART] Activities API not implemented, using only user data');

    const users = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
    const activities = activitiesRes.status === 'fulfilled' ? activitiesRes.value.data : [];

    console.log('[USER_ACTIVITY_CHART] Real data loaded:', {
      users: users.length,
      activities: activities.length
    });

    // Generate chart data based on real user registration dates and activities
    const chartData: UserActivityData[] = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Count real users created on this date
      const usersCreatedOnDate = users.filter((user: any) => {
        const userDate = user.created_at ? user.created_at.split('T')[0] : null;
        return userDate === dateStr;
      }).length;
      
      // Count activities on this date
      const activitiesOnDate = activities.filter((activity: any) => {
        const activityDate = activity.created_at ? activity.created_at.split('T')[0] : null;
        return activityDate === dateStr;
      }).length;
      
      // Calculate cumulative users up to this date
      const cumulativeUsers = users.filter((user: any) => {
        const userDate = user.created_at ? new Date(user.created_at) : null;
        return userDate && userDate <= date;
      }).length;
      
      chartData.push({
        date: dateStr,
        users: cumulativeUsers || 0, // Show 0 if no real data
        newUsers: usersCreatedOnDate || 0, // Show 0 if no real data
        sessions: activitiesOnDate || 0, // Show 0 if no real data
        pageViews: activitiesOnDate > 0 ? Math.floor(activitiesOnDate * 2.5) : 0 // Only estimate if we have activities
      });
    }
    
    return chartData;
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const days = parseInt(selectedPeriod);
        const activityData = await generateUserActivityData(days);
        
        // Format data for chart
        const formattedData = activityData.map(item => ({
          ...item,
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        }));
        
        setData(formattedData);
        setLastRefresh(new Date());
      } catch (error) {
        console.error('Failed to fetch user activity data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedPeriod]);

  if (loading) {
    return (
      <div className="w-full h-80 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Period Selector & Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>Time Period</span>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
            title="Refresh data"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-1">
          {[
            { value: '7', label: '7 days' },
            { value: '30', label: '30 days' },
            { value: '90', label: '90 days' }
          ].map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value as '7' | '30' | '90')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                selectedPeriod === period.value
                  ? 'bg-white text-[#2E7D32] shadow-sm font-medium'
                  : 'text-gray-600 hover:text-[#2E7D32]'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickLine={{ stroke: '#e0e0e0' }}
              axisLine={{ stroke: '#e0e0e0' }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickLine={{ stroke: '#e0e0e0' }}
              axisLine={{ stroke: '#e0e0e0' }}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="users" 
              stroke="#2E7D32" 
              strokeWidth={3}
              dot={{ fill: '#2E7D32', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#2E7D32', strokeWidth: 2 }}
              name="Total Users"
            />
            <Line 
              type="monotone" 
              dataKey="newUsers" 
              stroke="#4CAF50" 
              strokeWidth={2}
              dot={{ fill: '#4CAF50', strokeWidth: 2, r: 3 }}
              strokeDasharray="5 5"
              name="New Users"
            />
            <Line 
              type="monotone" 
              dataKey="sessions" 
              stroke="#81C784" 
              strokeWidth={2}
              dot={{ fill: '#81C784', strokeWidth: 2, r: 3 }}
              name="Sessions"
            />
            <Line 
              type="monotone" 
              dataKey="pageViews" 
              stroke="#A5D6A7" 
              strokeWidth={2}
              dot={{ fill: '#A5D6A7', strokeWidth: 2, r: 3 }}
              name="Page Views"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
        {data.length > 0 && (
          <>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#2E7D32]">
                {Math.round(data.reduce((sum, item) => sum + item.users, 0) / data.length).toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">Avg Daily Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#4CAF50]">
                {Math.round(data.reduce((sum, item) => sum + item.newUsers, 0) / data.length).toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">Avg New Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#81C784]">
                {Math.round(data.reduce((sum, item) => sum + item.sessions, 0) / data.length).toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">Avg Sessions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#A5D6A7]">
                {Math.round(data.reduce((sum, item) => sum + item.pageViews, 0) / data.length).toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">Avg Page Views</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}