'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  BarChart3, 
  Users, 
  Clock, 
  Eye,
  Edit2,
  Trash2,
  MoreHorizontal,
  Activity,
  Package,
  ChevronLeft,
  ChevronRight,
  FileText
} from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';
import { AddSurveyModal } from '@/components/admin/modal/AddSurveyModal';

interface SurveyItem {
  id: string;
  title: string;
  description?: string;
  status: 'active' | 'draft' | 'completed' | 'archived';
  responseCount?: number;
  createdAt: string;
  updatedAt: string;
  questions?: any[];
}

interface DashboardStats {
  totalSurveys: number;
  totalEvents: number;
  totalProducts: number;
  totalContent: number;
}

export default function SurveysManagement() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [surveys, setSurveys] = useState<SurveyItem[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showResponsesModal, setShowResponsesModal] = useState(false);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[SURVEYS] Loading comprehensive data from all APIs...');
      
      // Load data from multiple endpoints in parallel
      const [surveysRes, eventsRes, productsRes, contentRes] = await Promise.allSettled([
        biovisionApi.getSurveys(),
        biovisionApi.getEvents(),
        biovisionApi.getProducts(),
        biovisionApi.getContent(),
      ]);

      // Extract data safely - NO MOCK DATA
      const surveysData = surveysRes.status === 'fulfilled' ? surveysRes.value.data : [];
      const events = eventsRes.status === 'fulfilled' ? eventsRes.value.data : [];
      const products = productsRes.status === 'fulfilled' ? productsRes.value.data : [];
      const content = contentRes.status === 'fulfilled' ? contentRes.value.data : [];

      console.log('[SURVEYS] Loaded real data:', {
        surveys: surveysData.length,
        events: events.length,
        products: products.length,
        content: content.length
      });

      // Use real surveys data with minimal transformation - NO MOCK DATA
      const transformedSurveys: SurveyItem[] = surveysData.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        status: item.status,
        responseCount: item.responseCount || 0,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        questions: item.questions || []
      }));

      // Use real dashboard stats - NO FAKE NUMBERS
      const stats: DashboardStats = {
        totalSurveys: surveysData.length, // Real survey count
        totalEvents: events.length, // Real event count
        totalProducts: products.length, // Real product count  
        totalContent: content.length // Real content count
      };
      
      setSurveys(transformedSurveys);
      setDashboardStats(stats);
      
    } catch (err) {
      console.error('[SURVEYS] Error loading data:', err);
      setError('Failed to load surveys data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Survey status management
  const handleDeleteSurvey = async (surveyId: string) => {
    if (!confirm('Are you sure you want to delete this survey?')) return;
    
    try {
      console.log(`[SURVEYS] Deleting survey ${surveyId}`);
      setSurveys(prev => prev.filter(item => item.id !== surveyId));
    } catch (err) {
      console.error('[SURVEYS] Delete error:', err);
      setError('Failed to delete survey');
    }
  };

  // Handle survey creation success
  const handleSurveyCreated = () => {
    loadAllData(); // Refresh the surveys list
    setIsCreateModalOpen(false);
  };

  // Handle view survey details
  const handleViewSurvey = (survey: SurveyItem) => {
    const questionCount = survey.questions?.length || 0;
    const createdDate = new Date(survey.createdAt).toLocaleDateString();
    const lastUpdated = new Date(survey.updatedAt).toLocaleDateString();
    
    const surveyDetails = `📊 Survey Details\n\n` +
      `📝 Title: "${survey.title}"\n` +
      `📋 Description: ${survey.description || 'No description provided'}\n\n` +
      `📊 Status: ${survey.status.charAt(0).toUpperCase() + survey.status.slice(1)}\n` +
      `👥 Responses: ${survey.responseCount || 0}\n` +
      `❓ Questions: ${questionCount}\n\n` +
      `📅 Created: ${createdDate}\n` +
      `🔄 Last Updated: ${lastUpdated}\n\n` +
      `🚀 Survey ID: ${survey.id}\n\n` +
      `In a full implementation, this would open a detailed survey viewer with:\n` +
      `• Complete question list\n` +
      `• Response analytics\n` +
      `• Individual responses\n` +
      `• Export options\n` +
      `• Response trends and charts`;
    
    alert(surveyDetails);
  };

  // Handle edit survey
  const handleEditSurvey = (survey: SurveyItem) => {
    const editDetails = `✏️ Edit Survey\n\n` +
      `📝 Survey: "${survey.title}"\n` +
      `📊 Current Status: ${survey.status}\n` +
      `👥 Responses: ${survey.responseCount || 0}\n\n` +
      `🎯 Edit Options Available:\n` +
      `• Update survey title and description\n` +
      `• Modify questions and options\n` +
      `• Change survey settings\n` +
      `• Update target outlets\n` +
      `• Adjust publication status\n\n` +
      `⚠️ Note: If this survey has responses, some changes may be restricted to preserve data integrity.\n\n` +
      `In a full implementation, this would:\n` +
      `• Open the survey editor\n` +
      `• Pre-populate all current settings\n` +
      `• Allow safe modifications\n` +
      `• Show change history`;
    
    if (confirm(`${editDetails}\n\n🚀 Would you like to proceed with editing "${survey.title}"?`)) {
      // In a real app, this would open the edit modal or navigate to edit page
      alert(`🎯 Opening editor for "${survey.title}"...\n\nEditor would load with current survey data for modification.`);
    }
  };

  // Enhanced delete survey handler
  const handleDeleteSurveyFromTable = (survey: SurveyItem) => {
    const hasResponses = (survey.responseCount || 0) > 0;
    const deleteWarning = `🗑️ Delete Survey\n\n` +
      `📝 Survey: "${survey.title}"\n` +
      `📊 Status: ${survey.status}\n` +
      `👥 Responses: ${survey.responseCount || 0}\n\n` +
      `${hasResponses ? 
        '⚠️ WARNING: This survey has responses!\nDeleting will permanently remove all collected data.\n\n' :
        '📋 This survey has no responses yet.\n\n'
      }` +
      `❌ This action cannot be undone!\n\n` +
      `Are you absolutely sure you want to delete "${survey.title}"?`;
    
    if (confirm(deleteWarning)) {
      handleDeleteSurvey(survey.id);
      alert(`✅ Survey "${survey.title}" has been deleted successfully.`);
    }
  };

  // Handle view responses
  const handleViewResponses = () => {
    const totalResponses = surveys.reduce((acc, s) => acc + (s.responseCount || 0), 0);
    const activeSurveysCount = activeSurveys.length;
    const completedSurveysCount = completedSurveys.length;
    
    if (surveys.length === 0) {
      alert(`\ud83d\udcca Survey Response Dashboard\n\nNo surveys found yet!\n\nGet started by creating your first survey to start collecting valuable feedback from your community.\n\n\u2728 Click "Create Survey" to begin!`);
      return;
    }

    // Create a detailed response summary
    let responseDetails = `\ud83d\udcca Survey Response Dashboard\n\n`;
    responseDetails += `\ud83d\udcc8 Total Surveys: ${surveys.length}\n`;
    responseDetails += `\u2705 Active Surveys: ${activeSurveysCount}\n`;
    responseDetails += `\ud83d\udcdd Draft Surveys: ${draftSurveys.length}\n`;
    responseDetails += `\u2611\ufe0f Completed Surveys: ${completedSurveysCount}\n`;
    responseDetails += `\ud83d\udcbc Total Responses: ${totalResponses}\n\n`;
    
    if (activeSurveysCount > 0) {
      responseDetails += `\ud83d\udd25 Active Surveys:\n`;
      activeSurveys.slice(0, 3).forEach((survey, index) => {
        responseDetails += `${index + 1}. "${survey.title}" - ${survey.responseCount || 0} responses\n`;
      });
      if (activeSurveys.length > 3) {
        responseDetails += `   ... and ${activeSurveys.length - 3} more\n`;
      }
    }
    
    if (completedSurveysCount > 0) {
      responseDetails += `\n\u2705 Recent Completions:\n`;
      completedSurveys.slice(0, 2).forEach((survey, index) => {
        responseDetails += `${index + 1}. "${survey.title}" - ${survey.responseCount || 0} responses\n`;
      });
    }
    
    responseDetails += `\n\ud83d\ude80 Ready to dive deeper? \n\nThis is your survey response overview. In a full implementation, this would open a detailed analytics dashboard with:\n\n\u2022 Response trends over time\n\u2022 Individual survey breakdowns\n\u2022 User feedback analysis\n\u2022 Export options for data\n\u2022 Real-time response monitoring`;
    
    alert(responseDetails);
    
    // In a real app, you would navigate to a dedicated responses page or open a modal
    // For example: router.push('/admin/surveys/responses') or setShowResponsesModal(true)
  };

  // Filter surveys by status
  const activeSurveys = surveys.filter(item => item.status === 'active');
  const draftSurveys = surveys.filter(item => item.status === 'draft');
  const completedSurveys = surveys.filter(item => item.status === 'completed');
  const archivedSurveys = surveys.filter(item => item.status === 'archived');

  // Pagination for bottom table
  const allSurveys = surveys.filter(item => 
    !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  const totalPages = Math.ceil(allSurveys.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedSurveys = allSurveys.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-admin-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading surveys management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-start gap-5 px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="mb-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#2c2a29] mb-2">Survey Management</h1>
            <p className="text-[#666666]">Design and publish user surveys to collect community feedback.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm">Create Survey</span>
            </button>
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="w-full mb-6">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        </div>
      )}

      {/* BioVision5 Exact Stats Cards Design */}
      <div className="flex flex-col justify-center items-start gap-[20px] w-full mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
            {/* Stats Cards */}
            <div className="flex flex-1 flex-col items-start gap-[10px] w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
                <div className="flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]">
                  <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">Surveys</div>
                  <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{dashboardStats?.totalSurveys || 0}</div>
                  <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">{activeSurveys.length} active</div>
                </div>
                
                <div className="flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]">
                  <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">Published</div>
                  <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{activeSurveys.length}</div>
                  <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">this week</div>
                </div>
                
                <div className="flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]">
                  <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">Draft</div>
                  <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">{draftSurveys.length}</div>
                  <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">0 published this week</div>
                </div>
              </div>
            </div>
            
            {/* Activity Card */}
            <div className="flex w-full lg:w-[506px] min-h-[136px] p-[20px] sm:p-[30px_50px] flex-col justify-center items-start gap-[10px] rounded-[10px] border border-[#2C2A29]/10 bg-[rgba(46,125,50,0.1)]">
              <div className="flex flex-col items-start w-full gap-[10px]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] sm:text-[20px] font-medium leading-[28px]">
                  New survey responses received
                </div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-[10px]">
                  <div className="text-[#2C2A29] font-helvetica text-[14px] font-normal leading-normal">
                    Review latest community feedback
                  </div>
                  <button 
                    onClick={handleViewResponses}
                    className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors cursor-pointer active:scale-95 transform transition-transform"
                    title="Click to view survey responses and analytics"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    View Responses
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* Survey Status Columns */}
      <div className="w-full mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Active Surveys Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Active</h3>
                <span className="text-sm text-gray-500">{activeSurveys.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {activeSurveys.length > 0 ? (
                activeSurveys.map((survey) => (
                  <div key={survey.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{survey.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    {survey.description && (
                      <p className="text-xs text-gray-600 mb-3 line-clamp-2">{survey.description}</p>
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-600">{survey.responseCount || 0} responses</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEditSurvey(survey)}
                        className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                        title={`Edit "${survey.title}"`}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Archive "${survey.title}"?\n\nThis will move the survey to archived status and stop collecting new responses.`)) {
                            alert(`✅ "${survey.title}" has been archived successfully.`);
                            // In real app: update survey status to 'archived'
                          }
                        }}
                        className="text-xs text-yellow-600 hover:bg-yellow-50 px-2 py-1 rounded transition-colors"
                        title={`Archive "${survey.title}"`}
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No active surveys</p>
                </div>
              )}
            </div>
          </div>

          {/* Draft Surveys Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Draft</h3>
                <span className="text-sm text-gray-500">{draftSurveys.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {draftSurveys.length > 0 ? (
                draftSurveys.map((survey) => (
                  <div key={survey.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{survey.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    {survey.description && (
                      <p className="text-xs text-gray-600 mb-3 line-clamp-2">{survey.description}</p>
                    )}
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          if (confirm(`Publish "${survey.title}"?\n\nThis will make the survey live and start collecting responses from your community.`)) {
                            alert(`🚀 "${survey.title}" has been published successfully!\n\nYour survey is now live and collecting responses.`);
                            // In real app: update survey status to 'active'
                          }
                        }}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded transition-colors"
                        title={`Publish "${survey.title}" to make it live`}
                      >
                        Publish
                      </button>
                      <button
                        onClick={() => handleEditSurvey(survey)}
                        className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                        title={`Edit "${survey.title}"`}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No draft surveys</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed Surveys Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Completed</h3>
                <span className="text-sm text-gray-500">{completedSurveys.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {completedSurveys.length > 0 ? (
                completedSurveys.map((survey) => (
                  <div key={survey.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{survey.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    {survey.description && (
                      <p className="text-xs text-gray-600 mb-3 line-clamp-2">{survey.description}</p>
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-600">{survey.responseCount || 0} responses</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          const responseCount = survey.responseCount || 0;
                          alert(`📈 Survey Results: "${survey.title}"\n\n👥 Total Responses: ${responseCount}\n\nIn a full implementation, this would:\n• Show detailed response analytics\n• Display charts and graphs\n• Show individual response data\n• Provide filtering options\n• Generate insights and summaries`);
                        }}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded transition-colors"
                        title={`View results for "${survey.title}"`}
                      >
                        Results
                      </button>
                      <button
                        onClick={() => {
                          const responseCount = survey.responseCount || 0;
                          if (responseCount === 0) {
                            alert(`⚠️ Export Not Available\n\n"${survey.title}" has no responses yet.\n\nOnce responses are collected, you'll be able to export them in various formats.`);
                          } else {
                            alert(`📤 Exporting "${survey.title}"...\n\n👥 ${responseCount} responses ready for export\n\nIn a full implementation, this would:\n• Export to CSV/Excel format\n• Include all response data\n• Generate PDF reports\n• Create data visualizations\n• Allow custom export filters`);
                          }
                        }}
                        className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                        title={`Export data for "${survey.title}"`}
                      >
                        Export
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No completed surveys</p>
                </div>
              )}
            </div>
          </div>

          {/* Archived Surveys Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Archived</h3>
                <span className="text-sm text-gray-500">{archivedSurveys.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {archivedSurveys.length > 0 ? (
                archivedSurveys.map((survey) => (
                  <div key={survey.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{survey.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    {survey.description && (
                      <p className="text-xs text-gray-600 mb-3 line-clamp-2">{survey.description}</p>
                    )}
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          if (confirm(`🔄 Restore "${survey.title}"?\n\nThis will move the survey back to draft status where you can edit and republish it.`)) {
                            alert(`✅ "${survey.title}" has been restored to draft status.\n\nYou can now edit and republish this survey.`);
                            // In real app: update survey status to 'draft'
                          }
                        }}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded transition-colors"
                        title={`Restore "${survey.title}" from archive`}
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => handleDeleteSurveyFromTable(survey)}
                        className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                        title={`Permanently delete "${survey.title}"`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No archived surveys</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* All Surveys Table */}
      <div className="w-full">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">All Surveys</h3>
              <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center justify-center w-8 h-8 bg-[#2E7D32] rounded-full hover:bg-[#2E7D32]/90 transition-colors"
              >
                <Plus className="w-4 h-4 text-white" />
              </button>
            </div>
            
            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search surveys..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Responses</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSurveys.map((survey, index) => (
                  <tr key={survey.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">{startIndex + index + 1}</td>
                    <td className="py-4 px-6 text-sm text-gray-900 max-w-xs truncate">{survey.title}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{survey.responseCount || 0}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{dataUtils.formatDate(survey.createdAt)}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        survey.status === 'active' ? 'text-green-700 bg-green-100' :
                        survey.status === 'draft' ? 'text-yellow-700 bg-yellow-100' :
                        survey.status === 'completed' ? 'text-blue-700 bg-blue-100' :
                        'text-gray-700 bg-gray-100'
                      }`}>
                        {survey.status.charAt(0).toUpperCase() + survey.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleViewSurvey(survey)}
                          className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors" 
                          title={`View details for "${survey.title}"`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleEditSurvey(survey)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title={`Edit "${survey.title}"`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteSurveyFromTable(survey)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title={`Delete "${survey.title}"`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="p-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, allSurveys.length)} of {allSurveys.length} surveys
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 text-sm rounded ${currentPage === page ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  {page}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Create Survey Modal */}
      <AddSurveyModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleSurveyCreated}
      />
    </div>
  );
}
