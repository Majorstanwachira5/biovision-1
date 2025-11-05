'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Mail,
  Send,
  Users,
  X,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';

import { biovisionApi, dataUtils } from '@/lib/api-config';
import AddNewsletterModal from '@/components/admin/modal/AddNewsletterModal';

interface Newsletter {
  id: string;
  subject: string;
  body: string;
  status: 'draft' | 'sent' | 'sending';
  createdAt: string;
  updatedAt: string;
  subscribers?: any[];
  logs?: any[];
}

const NewsletterPage = () => {
  // State management (replacing useAdminPageData)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const handleError = (err: any) => {
    const message = err?.message || 'An error occurred';
    setError(message);
    setSuccessMessage(null);
  };
  
  const handleSuccess = (message: string) => {
    setSuccessMessage(message);
    setError(null);
  };
  
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNewsletter, setEditingNewsletter] = useState<Newsletter | null>(null);
  const [deletingNewsletter, setDeletingNewsletter] = useState<Newsletter | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form state for comprehensive newsletter modal (similar to outlets)
  const [titleModal, setTitleModal] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Form state for add/edit
  const [formData, setFormData] = useState({
    subject: '',
    body: '',
    status: 'draft' as 'draft' | 'sent' | 'sending'
  });

  // Stats calculation
  const stats = {
    total: newsletters.length,
    draft: newsletters.filter(n => n.status === 'draft').length,
    sent: newsletters.filter(n => n.status === 'sent').length,
    sending: newsletters.filter(n => n.status === 'sending').length
  };


  useEffect(() => {
    loadNewsletters();
  }, []);

  const loadNewsletters = async () => {
    try {
      setLoading(true);
      clearMessages();
      const response = await biovisionApi.getNewsletters();
      
      // Handle nested data structure
      const newslettersData = response.data?.data || response.data || [];
      setNewsletters(newslettersData);
      console.log('[NEWSLETTER] Loaded newsletters:', newslettersData);
    } catch (err) {
      console.error('[NEWSLETTER] Error loading newsletters:', err);
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNewsletter = async () => {
    if (!formData.subject.trim() || !formData.body.trim()) {
      handleError(new Error('Subject and content are required'));
      return;
    }

    setActionLoading(true);
    try {
      await biovisionApi.createNewsletter({
        subject: formData.subject.trim(),
        body: formData.body.trim(),
        status: formData.status
      });
      
      handleSuccess('Newsletter created successfully!');
      setShowAddModal(false);
      resetForm();
      loadNewsletters();
    } catch (err) {
      handleError(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditNewsletter = async () => {
    if (!editingNewsletter || !formData.subject.trim() || !formData.body.trim()) {
      handleError(new Error('Subject and content are required'));
      return;
    }

    setActionLoading(true);
    try {
      await biovisionApi.updateNewsletter(editingNewsletter.id, {
        subject: formData.subject.trim(),
        body: formData.body.trim(),
        status: formData.status
      });
      
      handleSuccess('Newsletter updated successfully!');
      setEditingNewsletter(null);
      resetForm();
      loadNewsletters();
    } catch (err) {
      handleError(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteNewsletter = async () => {
    if (!deletingNewsletter) return;

    setActionLoading(true);
    try {
      await biovisionApi.deleteNewsletter(deletingNewsletter.id);
      handleSuccess('Newsletter deleted successfully!');
      setDeletingNewsletter(null);
      loadNewsletters();
    } catch (err) {
      handleError(err);
    } finally {
      setActionLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      subject: '',
      body: '',
      status: 'draft'
    });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleNewsletterCreated = (newsletterId: string) => {
    console.log('Newsletter created with ID:', newsletterId);
    loadNewsletters(); // Refresh the newsletters list
    setShowAddModal(false);
    setTitleModal('');
    setDescription('');
    setSelectedTags([]);
  };

  const openAddModal = () => {
    resetForm();
    setTitleModal('');
    setDescription('');
    setSelectedTags([]);
    setShowAddModal(true);
    clearMessages();
  };

  const openEditModal = (newsletter: Newsletter) => {
    setFormData({
      subject: newsletter.subject,
      body: newsletter.body,
      status: newsletter.status
    });
    setEditingNewsletter(newsletter);
    clearMessages();
  };

  const filteredNewsletters = newsletters.filter(newsletter => {
    const matchesSearch = !searchQuery || 
      newsletter.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      newsletter.body.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = !statusFilter || newsletter.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'sending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'draft': return <AlertCircle className="w-4 h-4 text-gray-600" />;
      default: return <Mail className="w-4 h-4 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading newsletter management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Match outlets design */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Newsletter Management</h1>
              <p className="text-sm text-gray-600 mt-1">Create, schedule, and manage newsletter campaigns for your subscribers.</p>
            </div>
            <button
              onClick={openAddModal}
              className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Newsletter
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
          <button onClick={() => clearMessages()} className="float-right">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="mx-6 mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          <p>{successMessage}</p>
          <button onClick={() => clearMessages()} className="float-right">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Dashboard Cards */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Newsletters Card */}
          <div className="card-newsletter p-6 rounded-lg bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <Mail className="h-8 w-8 text-[#22C55E]" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-600 opacity-75">Total Newsletters</p>
              </div>
            </div>
          </div>

          {/* Sent Campaigns Card */}
          <div className="card-newsletter p-6 rounded-lg bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-[#22C55E]" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.sent}</p>
                <p className="text-sm text-gray-600 opacity-75">Sent Campaigns</p>
              </div>
            </div>
          </div>

          {/* Draft Campaigns Card */}
          <div className="card-newsletter p-6 rounded-lg bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-[#22C55E]" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.draft}</p>
                <p className="text-sm text-gray-600 opacity-75">Draft Campaigns</p>
              </div>
            </div>
          </div>

          {/* Sending Campaigns Card */}
          <div className="card-newsletter p-6 rounded-lg bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <Send className="h-8 w-8 text-[#22C55E]" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.sending}</p>
                <p className="text-sm text-gray-600 opacity-75">Sending Now</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div className="px-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search newsletters..."
                  className="pl-4 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent w-full sm:w-64"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="sending">Sending</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className={`px-6 pb-6`}>

        {/* Newsletter Grid */}
        <div className="grid gap-4 md:gap-6">
            {filteredNewsletters.length > 0 ? (
              filteredNewsletters.map(newsletter => (
                <div key={newsletter.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(newsletter.status)}
                        <h3 className="text-lg font-semibold text-[#2c2a29]">
                          {newsletter.subject}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${dataUtils.getStatusColor(newsletter.status)}`}>
                          {newsletter.status.toUpperCase()}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-2 line-clamp-2">
                        {newsletter.body.length > 100 
                          ? newsletter.body.substring(0, 100) + '...' 
                          : newsletter.body
                        }
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Created: {dataUtils.formatDate(newsletter.createdAt)}</span>
                        {newsletter.updatedAt !== newsletter.createdAt && (
                          <span>Updated: {dataUtils.formatDate(newsletter.updatedAt)}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(newsletter)}
                        className="p-2 text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        title="Edit newsletter"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingNewsletter(newsletter)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete newsletter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No newsletters found
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchQuery || statusFilter 
                    ? 'Try adjusting your search or filters'
                    : 'Get started by creating your first newsletter campaign'
                  }
                </p>
                {!searchQuery && !statusFilter && (
                  <button
                    onClick={openAddModal}
                    className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Create Newsletter
                  </button>
                )}
              </div>
            )}
        </div>
      </div>

      {/* Comprehensive Add Newsletter Modal */}
      <AddNewsletterModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        titleModal={titleModal}
        setTitleModal={setTitleModal}
        description={description}
        setDescription={setDescription}
        selectedTags={selectedTags}
        toggleTag={toggleTag}
        onNewsletterCreated={handleNewsletterCreated}
      />

      {/* Edit Newsletter Modal - Keep existing edit functionality */}
      {editingNewsletter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#2c2a29]">
                Edit Newsletter
              </h2>
              <button
                onClick={() => setEditingNewsletter(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject *
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Enter newsletter subject"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content *
                </label>
                <textarea
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  placeholder="Enter newsletter content"
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent resize-vertical"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'sent' | 'sending' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="sending">Sending</option>
                  <option value="sent">Sent</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleEditNewsletter}
                disabled={actionLoading}
                className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-1"
              >
                {actionLoading ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>Updating...</>
                ) : (
                  'Update Newsletter'
                )}
              </button>
              <button
                onClick={() => setEditingNewsletter(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={actionLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingNewsletter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-[#2c2a29]">
                Delete Newsletter
              </h2>
              <button
                onClick={() => setDeletingNewsletter(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>"{deletingNewsletter.subject}"</strong>? 
              This action cannot be undone.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={handleDeleteNewsletter}
                disabled={actionLoading}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {actionLoading ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>Deleting...</>
                ) : (
                  'Delete Newsletter'
                )}
              </button>
              <button
                onClick={() => setDeletingNewsletter(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={actionLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsletterPage;
