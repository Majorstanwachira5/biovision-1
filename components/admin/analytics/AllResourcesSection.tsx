"use client";

import React, { useState } from "react";

interface AllResourcesSectionProps {
  onNavigate?: (section: string) => void;
}

const AllResourcesSection: React.FC<AllResourcesSectionProps> = ({
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState("News");

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
      <div className="flex items-center justify-between p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">All Resources</h2>
        <button className="w-10 h-10 bg-green-600 hover:bg-green-700 text-white rounded-full flex items-center justify-center">
          +
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b">
        {["News", "Stories", "Learning", "Directory"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "text-green-600 border-b-2 border-green-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="px-6 py-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-800">
                Agricultural Market Updates
              </h4>
              <p className="text-xs text-gray-500 mt-1">
                Market Analysis • 2 hours ago
              </p>
            </div>
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              View →
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-800">
                Weather Forecast Impact
              </h4>
              <p className="text-xs text-gray-500 mt-1">
                Weather Report • 4 hours ago
              </p>
            </div>
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              View →
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-800">
                Policy Changes in Agriculture
              </h4>
              <p className="text-xs text-gray-500 mt-1">
                Policy Update • 6 hours ago
              </p>
            </div>
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              View →
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button className="text-green-600 hover:text-green-700 font-medium text-sm">
            View All {activeTab} →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllResourcesSection;
