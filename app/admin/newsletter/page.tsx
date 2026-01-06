"use client";

import AddNewsletterModal from "@/components/admin/modal/AddNewsletterModal";
import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
    ChevronLeft,
    ChevronRight,
    Edit2,
    Eye,
    Mail,
    MoreHorizontal,
    Plus,
    Search,
    Trash2,
    Users
} from "lucide-react";
import { useEffect, useState } from "react";

interface Newsletter {
  id: string;
  subject: string;
  body: string;
  status: "draft" | "sent" | "sending" | "scheduled";
  createdAt: string;
  updatedAt: string;
  subscribers?: any[];
  logs?: any[];
  imageUrl?: string | null;
  scheduledFor?: string;
}

interface NewsletterStats {
  total: number;
  draft: number;
  sent: number;
  sending: number;
  scheduled: number;
  totalSubscribers: number;
}

export default function NewsletterPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [stats, setStats] = useState<NewsletterStats>({
    total: 0,
    draft: 0,
    sent: 0,
    sending: 0,
    scheduled: 0,
    totalSubscribers: 0
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [titleModal, setTitleModal] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[NEWSLETTER] Loading comprehensive data...');

      // Load data from multiple endpoints in parallel
      const [newslettersRes, subscribersRes] = await Promise.allSettled([
        biovisionApi.getNewsletters(),
        biovisionApi.getNewsletterSubscribers(),
      ]);

      // Extract data safely
      const newslettersData = newslettersRes.status === 'fulfilled' && newslettersRes.value.success
        ? (Array.isArray(newslettersRes.value.data) ? newslettersRes.value.data : [])
        : [];

      const subscribersData = subscribersRes.status === 'fulfilled' && subscribersRes.value.success
        ? (Array.isArray(subscribersRes.value.data) ? subscribersRes.value.data : [])
        : [];

      console.log('[NEWSLETTER] Loaded real data:', {
        newsletters: newslettersData.length,
        subscribers: subscribersData.length
      });

      if (newslettersRes.status === 'fulfilled' && !newslettersRes.value.success) {
        console.error('[NEWSLETTER] API Failed:', newslettersRes.value.message);
      }


      // Transform and set newsletters (ensuring type safety)
      const transformedNewsletters: Newsletter[] = newslettersData.map((item: any) => ({
        id: item.id,
        subject: item.subject,
        body: item.body || "",
        status: item.status || "draft",
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        imageUrl: item.imageUrl,
        scheduledFor: item.scheduledFor
      }));

      setNewsletters(transformedNewsletters);

      // Calculate stats based on real data
      setStats({
        total: transformedNewsletters.length,
        draft: transformedNewsletters.filter(n => n.status === "draft").length,
        sent: transformedNewsletters.filter(n => n.status === "sent").length,
        sending: transformedNewsletters.filter(n => n.status === "sending").length,
        scheduled: transformedNewsletters.filter(n => n.status === "scheduled").length,
        totalSubscribers: subscribersData.length
      });

    } catch (err) {
      console.error('[NEWSLETTER] Error loading data:', err);
      setError('Failed to load newsletter data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNewsletter = async (newsletterId: string) => {
    if (!confirm("Are you sure you want to delete this newsletter?")) return;

    try {
      await biovisionApi.deleteNewsletter(newsletterId);
      // Optimistic update
      setNewsletters(prev => prev.filter(n => n.id !== newsletterId));
      loadAllData(); // Refresh to ensure sync
    } catch (err) {
      console.error('[NEWSLETTER] Delete error:', err);
      setError("Failed to delete newsletter");
    }
  };

  // Helper for modal
  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetModalState = () => {
    setTitleModal("");
    setDescription("");
    setSelectedTags([]);
  };

  const handleNewsletterCreated = (newsletterId: string) => {
    console.log("Newsletter created with ID:", newsletterId);
    loadAllData();
    setShowAddModal(false);
    resetModalState();
  };

  // Filter and pagination
  const filteredNewsletters = newsletters.filter(
    (newsletter) =>
      !searchQuery ||
      newsletter.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      newsletter.body.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeNewsletters = newsletters.filter(n => n.status === 'sent' || n.status === 'sending');
  const draftNewsletters = newsletters.filter(n => n.status === 'draft');
  const scheduledNewsletters = newsletters.filter(n => n.status === 'scheduled');

  const totalPages = Math.ceil(filteredNewsletters.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedNewsletters = filteredNewsletters.slice(
    startIndex,
    startIndex + itemsPerPage
  );


  if (loading) {
     return (
       <div className="min-h-screen bg-admin-primary flex items-center justify-center">
         <div className="text-center">
           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
           <p className="text-gray-600">Loading newsletter management...</p>
         </div>
       </div>
     );
   }

  return (
    <div className="flex w-full min-h-screen flex-col items-start px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="relative w-full flex items-center justify-between pt-6 mb-6">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-[#2c2a29] mb-2">Newsletter Management</h1>
          <p className="text-[#666666]">
            Create and manage email campaigns to engage your community.
          </p>
        </div>
      </section>

      {/* Success/Error Messages */}
      {error && (
        <div className="w-full mb-6">
           <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
             {error}
           </div>
        </div>
      )}

      {/* BioVision5 Exact Stats Cards Design */}
      <div className="flex flex-col justify-center items-start w-full mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
          {/* Stats Cards */}
          <div className="flex flex-1 flex-col items-start gap-[10px] w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
              <div className="flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  All Campaigns
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.total}
                </div>
                 <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  {stats.scheduled} scheduled
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Sent
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.sent}
                </div>
                 <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  + {stats.sending} sending
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[136px] p-[12px_12px_20px] flex-col justify-center items-start gap-[16px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Subscribers
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.totalSubscribers}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  Total Audience
                </div>
              </div>
            </div>
          </div>

          {/* Activity Card */}
          <div className="flex w-full lg:w-[506px] min-h-[136px] p-[20px] sm:p-[30px_50px] flex-col justify-center items-start gap-[10px] rounded-[10px] border border-[#2C2A29]/10 bg-[rgba(46,125,50,0.1)]">
            <div className="flex flex-col items-start w-full gap-[10px]">
              <div className="text-[#2C2A29] font-helvetica text-[18px] sm:text-[20px] font-medium leading-[28px]">
                Start a New Campaign
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-[10px]">
                <div className="text-[#2C2A29] font-helvetica text-[14px] font-normal leading-normal">
                  Engage your {stats.totalSubscribers} subscribers today
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Create Newsletter
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

       {/* Newsletter Columns (Drafts, Scheduled, Sent) - aligned with Survey page */}
       <div className="w-full mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

           {/* Drafts Column */}
           <div className="bg-white rounded-lg border border-gray-200">
             <div className="p-4 border-b border-gray-200">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                 <h3 className="font-medium text-gray-900">Drafts</h3>
                 <span className="text-sm text-gray-500">{draftNewsletters.length}</span>
               </div>
             </div>
             <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
               {draftNewsletters.length > 0 ? (
                 draftNewsletters.map((newsletter) => (
                   <div key={newsletter.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                     <div className="flex items-start justify-between mb-2">
                       <h4 className="font-medium text-gray-900 text-sm">{newsletter.subject}</h4>
                       <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                     </div>
                     <p className="text-xs text-gray-600 mb-3 line-clamp-2">{newsletter.body}</p>
                     <div className="flex gap-1">
                        <button className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors">Edit</button>
                        <button
                           onClick={() => handleDeleteNewsletter(newsletter.id)}
                           className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                        >Delete</button>
                     </div>
                   </div>
                 ))
               ) : (
                 <div className="text-center py-8">
                   <p className="text-sm text-gray-500">No drafts</p>
                 </div>
               )}
             </div>
           </div>

           {/* Scheduled Column */}
           <div className="bg-white rounded-lg border border-gray-200">
             <div className="p-4 border-b border-gray-200">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                 <h3 className="font-medium text-gray-900">Scheduled</h3>
                 <span className="text-sm text-gray-500">{scheduledNewsletters.length}</span>
               </div>
             </div>
             <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
                {scheduledNewsletters.length > 0 ? (
                 scheduledNewsletters.map((newsletter) => (
                   <div key={newsletter.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                     <div className="flex items-start justify-between mb-2">
                       <h4 className="font-medium text-gray-900 text-sm">{newsletter.subject}</h4>
                        <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                          {newsletter.scheduledFor ? dataUtils.formatDate(newsletter.scheduledFor) : 'Scheduled'}
                        </span>
                     </div>
                     <p className="text-xs text-gray-600 mb-3 line-clamp-2">{newsletter.body}</p>
                   </div>
                 ))
               ) : (
                 <div className="text-center py-8">
                   <p className="text-sm text-gray-500">No scheduled campaigns</p>
                 </div>
               )}
             </div>
           </div>

           {/* Sent Column */}
           <div className="bg-white rounded-lg border border-gray-200">
             <div className="p-4 border-b border-gray-200">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                 <h3 className="font-medium text-gray-900">Sent</h3>
                  <span className="text-sm text-gray-500">{activeNewsletters.length}</span>
               </div>
             </div>
             <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
                {activeNewsletters.length > 0 ? (
                 activeNewsletters.map((newsletter) => (
                   <div key={newsletter.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                     <div className="flex items-start justify-between mb-2">
                       <h4 className="font-medium text-gray-900 text-sm">{newsletter.subject}</h4>
                       <div className="flex items-center gap-1 text-green-600">
                          <Users className="h-3 w-3" />
                          <span className="text-[10px] sm:text-xs">Sent</span>
                       </div>
                     </div>
                      <p className="text-xs text-gray-600 mb-2">Sent on {dataUtils.formatDate(newsletter.updatedAt)}</p>
                   </div>
                 ))
               ) : (
                 <div className="text-center py-8">
                   <p className="text-sm text-gray-500">No sent campaigns</p>
                 </div>
               )}
             </div>
           </div>
        </div>
       </div>

      {/* All Newsletters Table */}
      <div className="w-full pb-8">
        <div className="bg-white rounded-lg border border-gray-200">
           <div className="p-6 border-b border-gray-200">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold text-gray-900">All Campaigns</h3>
                <div className="relative">
                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                 <input
                   type="text"
                   placeholder="Search newsletters..."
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
                   <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Subject</th>
                   <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                   <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Last Updated</th>
                   <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Scheduled</th>
                   <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedNewsletters.length > 0 ? (
                 paginatedNewsletters.map((newsletter) => (
                  <tr key={newsletter.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">
                       <div className="font-medium">{newsletter.subject}</div>
                       <div className="text-xs text-gray-500 truncate max-w-[200px]">{newsletter.body}</div>
                    </td>
                    <td className="py-4 px-6">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          newsletter.status === 'sent' ? 'text-green-700 bg-green-100' :
                          newsletter.status === 'draft' ? 'text-yellow-700 bg-yellow-100' :
                          newsletter.status === 'scheduled' ? 'text-blue-700 bg-blue-100' :
                          'text-gray-700 bg-gray-100'
                        }`}>
                          {newsletter.status.charAt(0).toUpperCase() + newsletter.status.slice(1)}
                        </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{dataUtils.formatDate(newsletter.updatedAt)}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                       {newsletter.scheduledFor ? dataUtils.formatDate(newsletter.scheduledFor) : '-'}
                    </td>
                    <td className="py-4 px-6">
                       <div className="flex items-center gap-2">
                         <button className="p-1 text-gray-400 hover:text-gray-600" title="View">
                           <Eye className="h-4 w-4" />
                         </button>
                         <button className="p-1 text-blue-600 hover:bg-blue-50 rounded" title="Edit">
                           <Edit2 className="h-4 w-4" />
                         </button>
                         <button
                            onClick={() => handleDeleteNewsletter(newsletter.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Delete"
                          >
                           <Trash2 className="h-4 w-4" />
                         </button>
                       </div>
                    </td>
                  </tr>
                 ))
                ) : (
                   <tr>
                     <td colSpan={5} className="py-8 text-center text-gray-500">
                        <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No newsletters found</p>
                     </td>
                   </tr>
                )}
              </tbody>
            </table>
           </div>

           {/* Pagination */}
           {totalPages > 1 && (
             <div className="p-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredNewsletters.length)} of {filteredNewsletters.length} campaigns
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
           )}
        </div>
      </div>

      {/* Add Newsletter Modal */}
      {showAddModal && (
        <AddNewsletterModal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            resetModalState();
          }}
          titleModal={titleModal}
          setTitleModal={setTitleModal}
          description={description}
          setDescription={setDescription}
          selectedTags={selectedTags}
          toggleTag={toggleTag}
          onNewsletterCreated={handleNewsletterCreated}
        />
      )}
    </div>
  );
}
