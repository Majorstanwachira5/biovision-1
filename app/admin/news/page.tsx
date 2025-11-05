'use client';

import { ArrowLeft, Plus, Search, Filter, Eye, Edit, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const NewsPage = () => {
  const router = useRouter();

  const newsArticles = [
    {
      id: '1',
      title: 'New Farming Techniques Show 40% Yield Increase',
      author: 'Dr. Sarah Johnson',
      date: '2025-06-10',
      status: 'Published',
      views: 1234,
      category: 'Agriculture',
      excerpt: 'Revolutionary farming techniques developed by local researchers demonstrate significant improvements in crop yields...'
    },
    {
      id: '2',
      title: 'Government Announces New Subsidy Program for Small Farmers',
      author: 'John Miller',
      date: '2025-06-08',
      status: 'Published',
      views: 2156,
      category: 'Policy',
      excerpt: 'The government has unveiled a comprehensive subsidy program aimed at supporting small-scale farmers...'
    },
    {
      id: '3',
      title: 'Sustainable Organic Farming Workshop Series Launched',
      author: 'Maria Rodriguez',
      date: '2025-06-07',
      status: 'Draft',
      views: 0,
      category: 'Education',
      excerpt: 'A new series of workshops focusing on sustainable organic farming practices will be launched next month...'
    },
    {
      id: '4',
      title: 'Climate Change Impact on Local Agriculture',
      author: 'Dr. Michael Chen',
      date: '2025-06-05',
      status: 'Published',
      views: 1876,
      category: 'Environment',
      excerpt: 'Recent studies reveal the significant impact of climate change on local agricultural practices...'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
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
              <h1 className="text-3xl font-bold text-gray-900 mb-2">News Management</h1>
              <p className="text-gray-600">Create, edit, and manage news articles</p>
            </div>
          </div>
          <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
            <Plus className="w-4 h-4" />
            Create Article
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-gray-900 mb-1">12</div>
            <div className="text-sm text-gray-600">Published Articles</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-gray-900 mb-1">5</div>
            <div className="text-sm text-gray-600">Draft Articles</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-gray-900 mb-1">8.4K</div>
            <div className="text-sm text-gray-600">Total Views</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="text-2xl font-bold text-gray-900 mb-1">234</div>
            <div className="text-sm text-gray-600">Comments</div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search articles..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="flex gap-2">
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                <option>All Categories</option>
                <option>Agriculture</option>
                <option>Policy</option>
                <option>Education</option>
                <option>Environment</option>
              </select>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                <option>All Status</option>
                <option>Published</option>
                <option>Draft</option>
                <option>Archived</option>
              </select>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filter
              </button>
            </div>
          </div>
        </div>

        {/* Articles Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">All Articles</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Title</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Author</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Category</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Status</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Views</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Date</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {newsArticles.map((article, index) => (
                  <tr key={article.id} className={`border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="py-4 px-6">
                      <div>
                        <div className="font-medium text-gray-900 mb-1">{article.title}</div>
                        <div className="text-sm text-gray-500 line-clamp-2">{article.excerpt}</div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900">{article.author}</td>
                    <td className="py-4 px-6">
                      <span className="inline-block bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                        {article.category}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block text-xs font-medium px-2 py-1 rounded-full ${getStatusColor(article.status)}`}>
                        {article.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900">{article.views.toLocaleString()}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{article.date}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-green-600 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing 1 to 4 of 17 articles
              </div>
              <div className="flex space-x-2">
                <button className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">Previous</button>
                <button className="px-3 py-1 bg-green-600 text-white rounded text-sm">1</button>
                <button className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">2</button>
                <button className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">3</button>
                <button className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;