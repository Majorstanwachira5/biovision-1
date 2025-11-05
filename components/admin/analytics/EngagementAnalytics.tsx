'use client';

import React, { useState, useEffect } from 'react';
import { elasticsearchService, EngagementData } from '@/lib/services/elasticsearch';
import { TrendingUp, TrendingDown, Minus, Clock, Mail, Share2 } from 'lucide-react';

const getIconForMetric = (metric: string) => {
  if (metric.toLowerCase().includes('duration') || metric.toLowerCase().includes('time')) {
    return Clock;
  }
  if (metric.toLowerCase().includes('email') || metric.toLowerCase().includes('newsletter')) {
    return Mail;
  }
  if (metric.toLowerCase().includes('share')) {
    return Share2;
  }
  return TrendingUp;
};

const getColorForChange = (change: number) => {
  if (change > 0) return 'text-green-600';
  if (change < 0) return 'text-red-600';
  return 'text-gray-600';
};

const getBackgroundForChange = (change: number) => {
  if (change > 0) return 'bg-green-50 border-green-200';
  if (change < 0) return 'bg-red-50 border-red-200';
  return 'bg-gray-50 border-gray-200';
};

export function EngagementAnalytics() {
  const [data, setData] = useState<EngagementData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const engagementData = await elasticsearchService.getEngagementAnalytics();
        setData(engagementData);
      } catch (error) {
        console.error('Failed to fetch engagement analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-80 flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="space-y-4 h-80 overflow-y-auto">
        {data.map((item, index) => {
          const Icon = getIconForMetric(item.metric);
          const isPositive = item.change > 0;
          const isNegative = item.change < 0;
          
          return (
            <div 
              key={index} 
              className={`p-4 rounded-lg border transition-all hover:shadow-sm ${getBackgroundForChange(item.change)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${
                    isPositive ? 'text-green-600' : 
                    isNegative ? 'text-red-600' : 
                    'text-gray-600'
                  }`} />
                  <div>
                    <h4 className="font-medium text-gray-800">{item.metric}</h4>
                    <div className="text-sm text-gray-600">{item.period}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-xl font-bold text-gray-800">
                    {typeof item.value === 'number' 
                      ? item.value % 1 === 0 
                        ? item.value.toLocaleString()
                        : item.value.toFixed(1)
                      : item.value
                    }
                  </div>
                  
                  <div className={`flex items-center gap-1 text-sm ${getColorForChange(item.change)}`}>
                    {isPositive && <TrendingUp className="w-4 h-4" />}
                    {isNegative && <TrendingDown className="w-4 h-4" />}
                    {!isPositive && !isNegative && <Minus className="w-4 h-4" />}
                    <span>
                      {isPositive ? '+' : ''}{item.change}%
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Progress bar for visual representation */}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Performance</span>
                  <span>
                    {isPositive ? 'Improving' : 
                     isNegative ? 'Declining' : 
                     'Stable'}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      isPositive ? 'bg-green-500' : 
                      isNegative ? 'bg-red-500' : 
                      'bg-gray-400'
                    }`}
                    style={{ 
                      width: `${Math.min(Math.max((item.change + 50), 0), 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Section */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {data.filter(item => item.change > 0).length}
            </div>
            <div className="text-xs text-gray-600">Improving</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {data.filter(item => item.change < 0).length}
            </div>
            <div className="text-xs text-gray-600">Declining</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">
              {data.filter(item => item.change === 0).length}
            </div>
            <div className="text-xs text-gray-600">Stable</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-[#2E7D32]">
              {(data.reduce((sum, item) => sum + item.change, 0) / data.length).toFixed(1)}%
            </div>
            <div className="text-xs text-gray-600">Avg Change</div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">📊 Key Insights</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>
            • {data.filter(item => item.change > 0).length > data.filter(item => item.change < 0).length 
               ? 'More metrics are improving than declining' 
               : 'More focus needed on underperforming metrics'}
          </li>
          <li>
            • Highest growth: {data.sort((a, b) => b.change - a.change)[0]?.metric} 
            ({data.sort((a, b) => b.change - a.change)[0]?.change > 0 ? '+' : ''}{data.sort((a, b) => b.change - a.change)[0]?.change}%)
          </li>
          <li>
            • Needs attention: {data.sort((a, b) => a.change - b.change)[0]?.metric}
            ({data.sort((a, b) => a.change - b.change)[0]?.change}%)
          </li>
        </ul>
      </div>
    </div>
  );
}