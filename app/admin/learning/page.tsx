'use client';

import { ArrowLeft, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';

const LearningPage = () => {
  const router = useRouter();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center mb-8">
          <button
            onClick={() => router.back()}
            className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Learning Management</h1>
            <p className="text-gray-600">Manage educational content and resources</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <BookOpen className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Learning Resources</h3>
          <p className="text-gray-600">Educational content and training materials management.</p>
        </div>
      </div>
    </div>
  );
};

export default LearningPage;