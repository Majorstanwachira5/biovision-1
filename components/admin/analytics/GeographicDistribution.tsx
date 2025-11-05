'use client';

import React, { useState, useEffect } from 'react';
import { elasticsearchService, GeographicData } from '@/lib/services/elasticsearch';
import { MapPin, Users, Clock } from 'lucide-react';

export function GeographicDistribution() {
  const [data, setData] = useState<GeographicData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const geographicData = await elasticsearchService.getGeographicDistribution();
        setData(geographicData);
      } catch (error) {
        console.error('Failed to fetch geographic data:', error);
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
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const totalUsers = data.reduce((sum, country) => sum + country.users, 0);
  const formatDuration = (seconds: number) => `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

  return (
    <div className="w-full">
      <div className="space-y-4 h-80 overflow-y-auto">
        {data.map((country, index) => {
          const percentage = (country.users / totalUsers) * 100;
          
          return (
            <div key={country.country} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-6 rounded-sm flex items-center justify-center text-white text-xs font-medium ${
                    index === 0 ? 'bg-[#2E7D32]' : 
                    index === 1 ? 'bg-[#4CAF50]' : 
                    index === 2 ? 'bg-[#81C784]' : 
                    'bg-[#A5D6A7]'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">{country.country}</h4>
                    <div className="text-sm text-gray-600">{percentage.toFixed(1)}% of total users</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-800">{country.users.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">users</div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" />
                  <div>
                    <div className="font-medium">{country.sessions.toLocaleString()}</div>
                    <div className="text-gray-600">sessions</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-500" />
                  <div>
                    <div className="font-medium">{formatDuration(country.avgSessionDuration)}</div>
                    <div className="text-gray-600">avg duration</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    country.bounceRate < 30 ? 'bg-green-500' :
                    country.bounceRate < 40 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}></div>
                  <div>
                    <div className="font-medium">{country.bounceRate}%</div>
                    <div className="text-gray-600">bounce rate</div>
                  </div>
                </div>
              </div>
              
              {/* Progress bar for visual representation */}
              <div className="mt-3 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    index === 0 ? 'bg-[#2E7D32]' : 
                    index === 1 ? 'bg-[#4CAF50]' : 
                    index === 2 ? 'bg-[#81C784]' : 
                    'bg-[#A5D6A7]'
                  }`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}