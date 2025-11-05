'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Calendar, 
  Users, 
  Clock, 
  MapPin,
  Eye,
  Edit2,
  Trash2,
  MoreHorizontal,
  Activity,
  Package,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';
import AddEventModal from '@/components/admin/modal/AddEventModal';

interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  event_type: string;
  start_datetime: string;
  end_datetime: string;
  location_type: string;
  physical_address?: string;
  virtual_meeting_url?: string;
  status: 'published' | 'draft' | 'cancelled';
  max_attendees?: number;
  createdAt: string;
  updatedAt: string;
  categories: any[];
}

interface DashboardStats {
  totalEvents: number;
  totalProducts: number;
  totalSurveys: number;
  totalNewsletters: number;
}

export default function EventsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const itemsPerPage = 10;

  // Form state for comprehensive event modal (similar to newsletter/outlets)
  const [titleModal, setTitleModal] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[EVENTS] Loading comprehensive data from all APIs...');
      
      // Load data from multiple endpoints in parallel
      const [eventsRes, productsRes, surveysRes, newslettersRes] = await Promise.allSettled([
        biovisionApi.getEvents(),
        biovisionApi.getProducts(),
        biovisionApi.getSurveys(),
        biovisionApi.getNewsletters(),
      ]);

      // Extract data safely - NO MOCK DATA
      const eventsData = eventsRes.status === 'fulfilled' ? eventsRes.value.data : [];
      const products = productsRes.status === 'fulfilled' ? productsRes.value.data : [];
      const surveys = surveysRes.status === 'fulfilled' ? surveysRes.value.data : [];
      const newsletters = newslettersRes.status === 'fulfilled' ? 
        (newslettersRes.value.data?.data || newslettersRes.value.data || []) : [];

      console.log('[EVENTS] Loaded real data:', {
        events: eventsData.length,
        products: products.length,
        surveys: surveys.length,
        newsletters: newsletters.length
      });

      // Use real events data with minimal transformation - NO MOCK DATA
      const transformedEvents: EventItem[] = eventsData.map((item: any) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        description: item.description,
        event_type: item.event_type,
        start_datetime: item.start_datetime,
        end_datetime: item.end_datetime,
        location_type: item.location_type,
        physical_address: item.physical_address,
        virtual_meeting_url: item.virtual_meeting_url,
        status: item.status,
        max_attendees: item.max_attendees,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        categories: item.categories || []
      }));

      // Use real dashboard stats - NO FAKE NUMBERS
      const stats: DashboardStats = {
        totalEvents: eventsData.length, // Real event count
        totalProducts: products.length, // Real product count
        totalSurveys: surveys.length, // Real survey count  
        totalNewsletters: newsletters.length // Real newsletter count
      };
      
      setEvents(transformedEvents);
      setDashboardStats(stats);
      
    } catch (err) {
      console.error('[EVENTS] Error loading data:', err);
      setError('Failed to load events data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleEventCreated = (eventId: string) => {
    console.log('Event created with ID:', eventId);
    loadAllData(); // Refresh the events list
    setShowAddModal(false);
    setTitleModal('');
    setDescription('');
    setSelectedTags([]);
  };

  const openAddModal = () => {
    setTitleModal('');
    setDescription('');
    setSelectedTags([]);
    setShowAddModal(true);
  };

  // Event status management
  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    
    try {
      console.log(`[EVENTS] Deleting event ${eventId}`);
      setEvents(prev => prev.filter(item => item.id !== eventId));
    } catch (err) {
      console.error('[EVENTS] Delete error:', err);
      setError('Failed to delete event');
    }
  };

  // Filter events by status
  const publishedEvents = events.filter(item => item.status === 'published');
  const draftEvents = events.filter(item => item.status === 'draft');
  const cancelledEvents = events.filter(item => item.status === 'cancelled');

  // Pagination for bottom table
  const allEvents = events.filter(item => 
    !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(allEvents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEvents = allEvents.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading events management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Match newsletter/outlets design */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Events Management</h1>
              <p className="text-sm text-gray-600 mt-1">Create, schedule, and manage events to engage your community.</p>
            </div>
            <button
              onClick={openAddModal}
              className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Events</h3>
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.totalEvents?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-500 mt-1">{publishedEvents.length} published</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Products</h3>
              <Package className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.totalProducts?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-500 mt-1">Total products</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Surveys</h3>
              <Users className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats?.totalSurveys?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-500 mt-1">Total surveys</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Recent Activity</h3>
              <Activity className="h-4 w-4 text-gray-400" />
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-3 w-3 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-900 font-medium">Recent event activity</p>
                  <p className="text-xs text-gray-500 truncate">{events.length} events in system</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-gray-500">{events.length} total events</p>
                <button className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                  View Events
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Event Status Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Published Events Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Published</h3>
                <span className="text-sm text-gray-500">{publishedEvents.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {publishedEvents.length > 0 ? (
                publishedEvents.map((event) => (
                  <div key={event.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{event.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">{event.description}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-600">{dataUtils.formatDateTime(event.start_datetime)}</span>
                    </div>
                    {event.physical_address && (
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600">{event.location_type}</span>
                      </div>
                    )}
                    <div className="flex gap-1">
                      <button
                        onClick={() => console.log('Edit', event.id)}
                        className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => console.log('Unpublish', event.id)}
                        className="text-xs text-yellow-600 hover:bg-yellow-50 px-2 py-1 rounded"
                      >
                        Unpublish
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No published events</p>
                </div>
              )}
            </div>
          </div>

          {/* Draft Events Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Draft</h3>
                <span className="text-sm text-gray-500">{draftEvents.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {draftEvents.length > 0 ? (
                draftEvents.map((event) => (
                  <div key={event.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{event.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">{event.description}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-600">{dataUtils.formatDateTime(event.start_datetime)}</span>
                    </div>
                    {event.physical_address && (
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600">{event.location_type}</span>
                      </div>
                    )}
                    <div className="flex gap-1">
                      <button
                        onClick={() => console.log('Publish', event.id)}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                      >
                        Publish
                      </button>
                      <button
                        onClick={() => console.log('Edit', event.id)}
                        className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No draft events</p>
                </div>
              )}
            </div>
          </div>

          {/* Cancelled Events Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Cancelled</h3>
                <span className="text-sm text-gray-500">{cancelledEvents.length}</span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {cancelledEvents.length > 0 ? (
                cancelledEvents.map((event) => (
                  <div key={event.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">{event.title}</h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">{event.description}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-600">{dataUtils.formatDateTime(event.start_datetime)}</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => console.log('Restore', event.id)}
                        className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No cancelled events</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* All Events Table */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">All Events</h3>
              <button 
                onClick={openAddModal}
                className="p-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100"
                title="Create New Event"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search events..."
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
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Start Date</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEvents.map((event, index) => (
                  <tr key={event.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">{startIndex + index + 1}</td>
                    <td className="py-4 px-6 text-sm text-gray-900 max-w-xs truncate">{event.title}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{event.event_type}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{dataUtils.formatDate(event.start_datetime)}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        event.status === 'published' ? 'text-green-700 bg-green-100' :
                        event.status === 'draft' ? 'text-yellow-700 bg-yellow-100' :
                        'text-red-700 bg-red-100'
                      }`}>
                        {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-green-600 hover:bg-green-50 rounded">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-red-600 hover:bg-red-50 rounded">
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
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, allEvents.length)} of {allEvents.length} events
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
      
      {/* Comprehensive Add Event Modal */}
      <AddEventModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        titleModal={titleModal}
        setTitleModal={setTitleModal}
        description={description}
        setDescription={setDescription}
        selectedTags={selectedTags}
        toggleTag={toggleTag}
        onEventCreated={handleEventCreated}
      />
    </div>
  );
}
