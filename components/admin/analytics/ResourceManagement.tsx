'use client';

import React from 'react';

const ResourceManagement: React.FC = () => {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Resource Management</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recently Uploaded */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Recently Uploaded</h3>
          <div className="space-y-4">
            <div>
              <div className="text-sm font-medium text-gray-800">Understanding UI every department</div>
              <div className="text-xs text-gray-500">Tuesday, 7:45 PM</div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-800">Meeting HR Department</div>
              <div className="text-xs text-gray-500">Tuesday, 7:45 PM</div>
              <div className="text-xs text-gray-600 mt-1">IT Department must face the news concerning the program of UI/UX designer position</div>
              <div className="text-xs text-gray-500 mt-1">Thursday, 7:45 PM</div>
            </div>
            <button className="text-sm text-green-600 hover:text-green-700 font-medium">View All →</button>
          </div>
        </div>

        {/* Pending Approval */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Pending Approval</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-medium text-gray-800">Review candidates applications</div>
                <div className="text-xs text-gray-500">Today</div>
              </div>
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Overdue</span>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-800">Interview with candidates</div>
              <div className="text-xs text-gray-500">Today, 5:45 PI</div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-800">Short meeting with product designer from IT Department</div>
              <div className="text-xs text-gray-500">Today, 10:15 PI</div>
            </div>
            <button className="text-sm text-green-600 hover:text-green-700 font-medium">View All →</button>
          </div>
        </div>
      </div>

      {/* Trending Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-green-700 rounded-lg shadow-sm p-6 text-white">
          <div className="text-sm mb-2">Recently Activity</div>
          <h3 className="text-lg font-semibold mb-2">This Post is trending on Facebook</h3>
          <p className="text-sm opacity-90 mb-4">Molly check the documents and terms of work and make sure everything is right.</p>
          <div className="text-xs opacity-75 mb-4">There has been 12 upvotes today</div>
          <button className="bg-white text-green-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100">
            See All Activity
          </button>
        </div>

        <div className="bg-green-700 rounded-lg shadow-sm p-6 text-white">
          <div className="text-sm mb-2">Recently Activity</div>
          <h3 className="text-lg font-semibold mb-2">This Post is trending on Facebook</h3>
          <p className="text-sm opacity-90 mb-4">Molly check the documents and terms of work and make sure everything is right.</p>
          <div className="text-xs opacity-75 mb-4">There has been 12 upvotes today</div>
          <button className="bg-white text-green-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100">
            See All Activity
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResourceManagement;