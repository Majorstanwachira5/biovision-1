"use client";

import {
  Activity,
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Globe,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import AddEventModal from "@/components/admin/modal/AddEventModal";
import RegistrationsModal from "@/components/admin/modal/RegistrationsModal";
import AdminPageGuard from "@/components/auth/AdminPageGuard";
import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
  components,
  errorStates,
  getStatusBadgeClass,
  pagination,
  typography,
} from "@/lib/biovision5-design";
import { FEATURE_PERMISSIONS } from "@/lib/real-permissions";
import {
  advancedSearch,
  paginateItems,
  searchConfigs,
  sortItems,
} from "@/lib/search-utils";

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
  status: "published" | "draft" | "cancelled";
  max_attendees?: number;
  createdAt: string;
  updatedAt: string;
  categories: any[];
}

interface EventStats {
  total: number;
  published: number;
  draft: number;
  cancelled: number;
  upcomingEvents: number;
}

function EventsPageContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [activeSortField, setActiveSortField] = useState("");
  const [activeSortDirection, setActiveSortDirection] = useState<
    "asc" | "desc"
  >("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [showRegistrationsModal, setShowRegistrationsModal] = useState(false);
  const [selectedEventForRegistrations, setSelectedEventForRegistrations] = useState<EventItem | null>(null);

  // Modal state for AddEventModal
  const [titleModal, setTitleModal] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const itemsPerPage = 10;

  // Calculate stats
  const stats: EventStats = {
    total: events.length,
    published: events.filter((e) => e.status === "published").length,
    draft: events.filter((e) => e.status === "draft").length,
    cancelled: events.filter((e) => e.status === "cancelled").length,
    upcomingEvents: events.filter(
      (e) => e.status === "published" && new Date(e.start_datetime) > new Date()
    ).length,
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("[EVENTS] Loading comprehensive data from all APIs...");

      // Load events data
      const eventsRes = await biovisionApi.getEvents();
      const eventsData = eventsRes.data || [];

      console.log("[EVENTS] Loaded real data:", {
        events: eventsData.length,
      });

      // Transform events data with proper mapping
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
        categories: item.categories || [],
      }));

      setEvents(transformedEvents);
    } catch (err) {
      console.error("[EVENTS] Error loading data:", err);
      setError("Failed to load events data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;

    try {
      await biovisionApi.deleteEvent(eventId);
      console.log(`[EVENTS] Deleting event ${eventId}`);
      setEvents((prev) => prev.filter((item) => item.id !== eventId));
      setSuccessMessage("Event deleted successfully!");
    } catch (err) {
      console.error("[EVENTS] Delete error:", err);
      if (err instanceof Error && err.message.includes("not found")) {
        setEvents((prev) => prev.filter((item) => item.id !== eventId));
      } else {
        setError("Failed to delete event. Please try again.");
      }
    }
  };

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

  const handleEventCreated = (eventId: string) => {
    console.log("Event created with ID:", eventId);
    loadAllData();
    setShowAddModal(false);
    resetModalState();
    setSuccessMessage("Event created successfully!");
  };

  const handleViewEvent = (event: EventItem) => {
    setSelectedEvent(event);
    setIsViewModalOpen(true);
  };

  const handleEditEvent = (event: EventItem) => {
    setSelectedEvent(event);
    setIsEditModalOpen(true);
  };

  const handleViewRegistrations = (event: EventItem) => {
    setSelectedEventForRegistrations(event);
    setShowRegistrationsModal(true);
  };

  const handleEditSave = async (updatedEvent: Partial<EventItem>) => {
    if (!selectedEvent) return;
    try {
      await biovisionApi.updateEvent(selectedEvent.id, updatedEvent);
      setEvents((prev) =>
        prev.map((item) =>
          item.id === selectedEvent.id
            ? { ...item, ...updatedEvent, updatedAt: new Date().toISOString() }
            : item
        )
      );
      setSuccessMessage("Event updated successfully!");
      setIsEditModalOpen(false);
    } catch (err) {
      setError("Failed to update event.");
    }
  };

  // Clear messages after delay
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  // Search and filter handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleFilter = (filters: Record<string, any>) => {
    setActiveFilters(filters);
    setCurrentPage(1);
  };

  const handleSort = (field: string, direction: "asc" | "desc") => {
    setActiveSortField(field);
    setActiveSortDirection(direction);
    setCurrentPage(1);
  };

  // Apply search, filters, and sorting
  let filteredEvents = advancedSearch(
    events,
    searchQuery,
    activeFilters,
    searchConfigs.events
  );

  if (activeSortField) {
    filteredEvents = sortItems(
      filteredEvents,
      activeSortField,
      activeSortDirection
    );
  }

  // Get paginated results
  const paginationResult = paginateItems(
    filteredEvents,
    currentPage,
    itemsPerPage
  );
  const {
    paginatedItems: paginatedEvents,
    totalPages,
    startIndex,
    endIndex,
    totalItems,
  } = paginationResult;

  // Loading state
  const loadingClasses = {
    page: "min-h-[200px] w-full flex items-center justify-center",
    spinner: "animate-spin h-8 w-8 mx-auto text-green-600",
    text: "text-xl font-medium mt-2",
  };

  if (loading) {
    return (
      <div className={loadingClasses.page}>
        <div className="text-center">
          <Loader2 className={loadingClasses.spinner} />
          <h2 className={loadingClasses.text}>Loading Event Management...</h2>
          <p className="text-gray-600">Fetching event data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && events.length === 0) {
    return (
      <div className={errorStates.container}>
        <div className="text-center">
          <AlertTriangle className={errorStates.icon} />
          <h2 className={errorStates.title}>Error Loading Events</h2>
          <p className={errorStates.message}>{error}</p>
          <button onClick={loadAllData} className={components.button.primary}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const formatEventDateTime = (dateTime: string) => {
    return (
      dataUtils.formatDate(dateTime) +
      " " +
      new Date(dateTime).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  };

  const getEventTypeIcon = (eventType: string) => {
    if (!eventType) return <Calendar className="h-4 w-4" />;

    switch (eventType.toLowerCase()) {
      case "workshop":
        return <Activity className="h-4 w-4" />;
      case "conference":
        return <Users className="h-4 w-4" />;
      case "webinar":
        return <Globe className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex w-full min-h-screen flex-col items-start px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="mb-4 pt-4 relative w-full flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className={typography.pageTitle}>Event Management</h1>
          <p className={typography.pageSubtitle}>
            Create, manage, and track events for your community.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-96 pl-10 px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all"
          />
        </div>
      </section>

      {/* Success/Error Messages */}
      {(error || successMessage) && (
        <div className="w-full mb-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {successMessage}
            </div>
          )}
        </div>
      )}

      {/* BioVision5 Exact Stats Cards Design */}
      <div className="flex flex-col justify-center items-start gap-[20px] w-full">
        <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
          {/* Stats Cards */}
          <div
            className="flex flex-1 flex-col items-start gap-[10px] w-full"
            onClick={() => {
              handleFilter({ status: "published" });
              document
                .querySelector(".events-table")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Events
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.total}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  +2 past week
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Upcoming
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.upcomingEvents}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  this week
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Pending
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.draft}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  0 published this week
                </div>
              </div>
            </div>
          </div>

          {/* Activity Card */}
          <div className="flex w-full lg:w-[506px] min-h-[160px] p-[24px] sm:p-[32px_50px] flex-col justify-center items-start gap-[12px] rounded-[10px] border border-[#2C2A29]/10 bg-[rgba(46,125,50,0.1)]">
            <div className="flex flex-col items-start w-full gap-[12px]">
              <div className="text-[#2C2A29] font-helvetica text-[18px] sm:text-[20px] font-medium leading-[28px]">
                There is an upcoming outlet visit
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-[12px]">
                <div className="text-[#2C2A29] font-helvetica text-[14px] font-normal leading-normal">
                  Why not check it out?
                </div>
                <div className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap">
                  See All Events
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions and Search Section */}
      <div className="w-full mb-6 pt-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex w-full items-center">
            <div className={typography.sectionTitle}>All Events</div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={activeFilters.status || "all"}
              onChange={(e) =>
                handleFilter({ ...activeFilters, status: e.target.value })
              }
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={activeFilters.event_type || "all"}
              onChange={(e) =>
                handleFilter({ ...activeFilters, event_type: e.target.value })
              }
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Types</option>
              <option value="workshop">Workshop</option>
              <option value="conference">Conference</option>
              <option value="webinar">Webinar</option>
              <option value="meeting">Meeting</option>
            </select>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="w-full events-table">
        <div className={components.table.container}>
          <table className="w-full">
            <thead className={components.table.header}>
              <tr>
                <th className={components.table.headerCell}>Event</th>
                <th className={components.table.headerCell}>Type</th>
                <th className={components.table.headerCell}>Date & Time</th>
                <th className={components.table.headerCell}>Location</th>
                <th className={components.table.headerCell}>Status</th>
                <th className={components.table.headerCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedEvents.map((event) => (
                <tr key={event.id} className={components.table.row}>
                  <td className={components.table.cellPrimary}>
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {getEventTypeIcon(event.event_type)}
                        {event.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {event.description.length > 60
                          ? event.description.substring(0, 60) + "..."
                          : event.description}
                      </div>
                    </div>
                  </td>
                  <td className={components.table.cellSecondary}>
                    <span className="capitalize">{event.event_type}</span>
                  </td>
                  <td className={components.table.cellSecondary}>
                    <div>
                      <div className="text-sm">
                        {formatEventDateTime(event.start_datetime)}
                      </div>
                      {event.end_datetime && (
                        <div className="text-xs text-gray-500">
                          to {formatEventDateTime(event.end_datetime)}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className={components.table.cellSecondary}>
                    <div className="flex items-center gap-1">
                      {event.location_type === "virtual" ? (
                        <>
                          <Globe className="h-3 w-3" />
                          <span className="text-xs">Virtual</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="h-3 w-3" />
                          <span className="text-xs">
                            {event.physical_address
                              ? event.physical_address.substring(0, 20) + "..."
                              : "Physical"}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className={components.table.cell}>
                    <span className={getStatusBadgeClass(event.status)}>
                      {event.status.charAt(0).toUpperCase() +
                        event.status.slice(1)}
                    </span>
                  </td>
                  <td className={components.table.cell}>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewRegistrations(event)}
                        className={`${components.button.icon} text-purple-600 hover:bg-purple-50`}
                        title="View Registrations"
                      >
                        <Users className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleViewEvent(event)}
                        className={`${components.button.icon} text-green-600 hover:bg-green-50`}
                        title="View Event"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditEvent(event)}
                        className={`${components.button.icon} text-blue-600 hover:bg-blue-50`}
                        title="Edit Event"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        className={`${components.button.icon} text-red-600 hover:bg-red-50`}
                        title="Delete Event"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedEvents.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No events found</p>
              {(searchQuery || Object.keys(activeFilters).length > 0) && (
                <p className="text-sm mt-2">
                  Try adjusting your search terms or filters
                </p>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={pagination.container}>
              <div className={pagination.info}>
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, totalItems)} of{" "}
                {totalItems} events
              </div>
              <div className={pagination.controls}>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className={pagination.button}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={
                        currentPage === page
                          ? pagination.activePageButton
                          : pagination.inactivePageButton
                      }
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={pagination.button}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <AddEventModal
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
          onEventCreated={handleEventCreated}
        />
      )}

      {/* Registrations Modal */}
      {showRegistrationsModal && selectedEventForRegistrations && (
        <RegistrationsModal
          isOpen={showRegistrationsModal}
          onClose={() => {
            setShowRegistrationsModal(false);
            setSelectedEventForRegistrations(null);
          }}
          eventId={selectedEventForRegistrations.id}
          eventTitle={selectedEventForRegistrations.title}
        />
      )}
    </div>
  );
}

// Client wrapper component with permission guards
function ClientPageRoot() {
  return (
    <AdminPageGuard
      requiredPermissions={[...FEATURE_PERMISSIONS.EVENT_MANAGEMENT]}
    >
      <EventsPageContent />
    </AdminPageGuard>
  );
}

export default ClientPageRoot;
