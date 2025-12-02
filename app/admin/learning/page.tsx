'use client';

import { BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';

const LearningPage = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Learning Management</h1>
          <p className="text-sm text-gray-600 mt-1">Manage educational content and resources</p>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        <div className="bg-white rounded-lg border border-gray-100 p-8 text-center">
          <BookOpen className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Learning Resources</h3>
          <p className="text-gray-600">Educational content and training materials management.</p>
        </div>
      </div>
    </div>
  );
};

export default LearningPage;
