"use client"

import { useRef, useEffect, useState } from "react";
import { FileUpload } from '../contentModalComp/FileUpload';
import { biovisionApi } from '@/lib/api-config';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleModal: string;
  setTitleModal: (title: string) => void;
  description: string;
  setDescription: (description: string) => void;
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  onEventCreated?: (eventId: string) => void;
}

const eventTags = [
  "Workshop", "Webinar", "Conference", "Training", "Seminar", 
  "Agricultural Fair", "Product Launch", "Site Visit", "Community Event", 
  "Research Presentation", "Networking", "Educational"
];

const eventCategories = [
  "Agricultural Training", "Product Education", "Research & Development", "Community Outreach",
  "Industry Conference", "Technical Workshop", "Certification Program", "Market Events"
];

export default function AddEventModal ({
  isOpen,
  onClose,
  titleModal,
  setTitleModal,
  description,
  setDescription,
  selectedTags,
  toggleTag,
  onEventCreated
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [mediaFiles, setMediaFiles] = useState<any[]>([]);
  const [eventId, setEventId] = useState<string | undefined>();
  const [isCreating, setIsCreating] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  
  // Event-specific form fields
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [eventCategory, setEventCategory] = useState('Agricultural Training');
  const [eventType, setEventType] = useState<'workshop' | 'webinar' | 'conference' | 'training'>('workshop');
  const [locationType, setLocationType] = useState<'physical' | 'virtual' | 'hybrid'>('physical');
  const [location, setLocation] = useState('');
  const [virtualMeetingUrl, setVirtualMeetingUrl] = useState('');
  const [maxAttendees, setMaxAttendees] = useState('');
  const [registrationRequired, setRegistrationRequired] = useState(true);
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [status, setStatus] = useState<'draft' | 'published' | 'cancelled'>('draft');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal');

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isOpen]);

  const handleFileUpload = (files: File[]) => {
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const handleUploadComplete = (results: any[]) => {
    setMediaFiles(prev => [...prev, ...results]);
    console.log('Event images uploaded:', results);
  };

  const handleAddEvent = async () => {
    if (!titleModal.trim()) {
      alert('Please enter an event title');
      return;
    }

    if (!description.trim()) {
      alert('Please enter event description');
      return;
    }

    if (!startDate || !startTime) {
      alert('Please set event start date and time');
      return;
    }

    // Validate that start date is not in the past
    const startDateTime = new Date(`${startDate}T${startTime}`);
    const now = new Date();
    if (startDateTime < now) {
      alert('Event start date and time cannot be in the past');
      return;
    }

    setIsCreating(true);
    try {
      // Calculate datetime strings
      const startDateTimeISO = new Date(`${startDate}T${startTime}`).toISOString();
      const endDateTimeISO = endDate && endTime ? new Date(`${endDate}T${endTime}`).toISOString() : null;

      // Generate slug from title
      const generateSlug = (title: string) => {
        return title.toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim('-');
      };

      // Map to BioVision API format matching existing structure
      const eventPayload = {
        title: titleModal.trim(),
        slug: generateSlug(titleModal.trim()),
        category: eventCategory,
        date: startDateTimeISO,
        eventSummary: description.trim(),
        whatYouWillLearn: selectedTags.slice(0, 3),
        whoShouldAttend: ["General audience"],
        whyItMatters: "Important community event",
        location: {
          type: locationType,
          venue: location.trim() || "TBD",
          address: location.trim() || "TBD"
        },
        time: {
          start: startTime,
          end: endTime || startTime,
          timezone: "EAT"
        },
        registration: {
          type: registrationUrl.trim() ? "external" : "internal",
          ...(registrationUrl.trim() && { externalUrl: registrationUrl.trim() }),
          ...(maxAttendees && { maxParticipants: parseInt(maxAttendees) }),
          isLimited: !!maxAttendees
        },
        contact: {
          email: contactEmail.trim() || "events@biovision.org"
        },
        status: status === "published" ? "upcoming" : "draft",
        featured: "false",
        ...(mediaFiles.length > 0 && { image: mediaFiles[0]?.data?.path || mediaFiles[0]?.data?.url })
      };

      console.log('Creating event with BioVision API:', eventPayload);
      const response = await biovisionApi.createEvent(eventPayload);
      
      const newEventId = response.data?.id || response.id || `event-${Date.now()}`;
      setEventId(newEventId);
      console.log('Event created successfully:', response);
      
      if (onEventCreated) {
        onEventCreated(newEventId);
      }
      
      alert('Event created successfully!');
      onClose();
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Error creating event. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setUploadedFiles([]);
    setMediaFiles([]);
    setEventId(undefined);
    setShowFileUpload(false);
    setStartDate('');
    setStartTime('');
    setEndDate('');
    setEndTime('');
    setEventCategory('Agricultural Training');
    setEventType('workshop');
    setLocationType('physical');
    setLocation('');
    setVirtualMeetingUrl('');
    setMaxAttendees('');
    setRegistrationRequired(true);
    setRegistrationUrl('');
    setContactEmail('');
    setStatus('draft');
    setPriority('normal');
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-hidden">
      
      {/* Background overlay */}
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>

      {/* Modal container */}
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Modal content */}
        <div
          ref={modalRef}
          className="relative w-full max-w-[1000px] transform rounded-[50px] bg-white/90 backdrop-blur-[10px] p-6 sm:p-8 lg:p-12 transition-all duration-300 ease-in-out max-h-[95vh] overflow-y-auto"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? 'scale(0.6)' : 'scale(0.54)'
          }}
        >
          {/* Back Button */}
          <div className="flex items-start gap-12 mb-5">
            <button 
              onClick={onClose}
              className="flex w-12 h-12 items-center justify-center rounded-full border border-[#2C2A29]/40 hover:bg-gray-50 transition-colors"
            >
              <svg
                width="16"
                height="14"
                viewBox="0 0 16 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.29289 0.292893C6.68342 -0.0976311 7.31643 -0.0976311 7.70696 0.292893C8.09748 0.683417 8.09748 1.31643 7.70696 1.70696L3.41399 5.99992H14.9999C15.5522 5.99992 15.9999 6.44764 15.9999 6.99992C15.9999 7.55221 15.5522 7.99992 14.9999 7.99992H3.41399L7.70696 12.2929L7.77532 12.3691C8.09567 12.7618 8.07307 13.3408 7.70696 13.707C7.34084 14.0731 6.76184 14.0957 6.36907 13.7753L6.29289 13.707L0.292893 7.70696C-0.0976311 7.31643 -0.0976311 6.68342 0.292893 6.29289L6.29289 0.292893Z"
                  fill="#2C2A29"
                  fillOpacity="0.4"
                />
              </svg>
            </button>
          </div>

          {/* Header */}
          <div className="flex flex-col items-center gap-2.5 mb-5">
            <h1 className="text-[#2C2A29] text-2xl sm:text-3xl font-bold leading-normal tracking-[-0.96px] text-center">
              Create Event
            </h1>
            <p className="text-[#2C2A29] text-lg sm:text-xl font-normal leading-[150%] text-center">
              Organize and schedule events to engage your community effectively.
            </p>
          </div>

          {/* Event Title Input */}
          <div className="w-full mb-5">
            <input
              type="text"
              value={titleModal}
              onChange={(e) => setTitleModal(e.target.value)}
              placeholder="Event Title"
              className="w-full text-[#2C2A29]/60 text-3xl sm:text-4xl font-bold leading-normal tracking-[-1.2px] p-5 text-center border border-[#2C2A29]/40 rounded-[25px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
            />
          </div>

          {/* Category and Type Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📂 Event Category</h3>
              <select
                value={eventCategory}
                onChange={(e) => setEventCategory(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                {eventCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">🎯 Event Type</h3>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as 'workshop' | 'webinar' | 'conference' | 'training')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="workshop">Workshop</option>
                <option value="webinar">Webinar</option>
                <option value="conference">Conference</option>
                <option value="training">Training Session</option>
              </select>
            </div>
          </div>

          {/* Start Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📅 Start Date</h3>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              />
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">⏰ Start Time</h3>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              />
            </div>
          </div>

          {/* End Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📅 End Date (Optional)</h3>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              />
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">⏰ End Time (Optional)</h3>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              />
            </div>
          </div>

          {/* Location Type and Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">🌍 Location Type</h3>
              <select
                value={locationType}
                onChange={(e) => setLocationType(e.target.value as 'physical' | 'virtual' | 'hybrid')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="physical">Physical Location</option>
                <option value="virtual">Virtual/Online</option>
                <option value="hybrid">Hybrid (Physical + Virtual)</option>
              </select>
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📊 Status</h3>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'cancelled')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish Event</option>
                <option value="cancelled">Mark as Cancelled</option>
              </select>
            </div>
          </div>

          {/* Location/Virtual URL */}
          {(locationType === 'physical' || locationType === 'hybrid') && (
            <div className="mb-5">
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📍 Physical Location</h3>
              <textarea
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter the physical address or location details..."
                rows={2}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
              />
            </div>
          )}

          {(locationType === 'virtual' || locationType === 'hybrid') && (
            <div className="mb-5">
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">💻 Virtual Meeting URL</h3>
              <input
                type="url"
                value={virtualMeetingUrl}
                onChange={(e) => setVirtualMeetingUrl(e.target.value)}
                placeholder="https://zoom.us/... or meeting platform URL"
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
              />
            </div>
          )}

          {/* Registration and Contact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">👥 Max Attendees</h3>
              <input
                type="number"
                value={maxAttendees}
                onChange={(e) => setMaxAttendees(e.target.value)}
                placeholder="Enter maximum number of attendees"
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
              />
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📞 Contact Email</h3>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="organizer@company.com"
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
              />
            </div>
          </div>

          {/* Registration URL */}
          <div className="mb-5">
            <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">🎟️ Registration URL (Optional)</h3>
            <input
              type="url"
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              placeholder="https://eventbrite.com/... or registration platform URL"
              className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
            />
          </div>

          {/* Event Tags */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Event Tags
            </h2>
            <div className="flex flex-wrap gap-2.5 min-h-[76px] items-start content-start">
              {eventTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-sm font-normal leading-[150%] px-4 py-1.5 rounded-[30px] cursor-pointer transition-colors ${
                    selectedTags.includes(tag)
                      ? "bg-[#2E7D32] text-[#FDFBF6]"
                      : "bg-[#2E7D32]/10 text-[#2C2A29] hover:bg-[#2E7D32]/20"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Event Description */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Event Description
            </h2>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide detailed information about the event, agenda, what participants will learn, and any requirements..."
              rows={6}
              className="w-full text-[#2C2A29]/60 text-xl font-normal leading-[150%] p-5 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
            />
          </div>

          {/* Upload Images */}
          <div className="mb-12 bg-[#efe9e1] border border-[#A3A2A2] rounded-[25px] p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-7">
                <div className="relative w-[94px] h-[94px] flex-shrink-0">
                  <svg
                    width="94"
                    height="94"
                    viewBox="0 0 94 94"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-0 top-0"
                  >
                    <circle
                      cx="47"
                      cy="47"
                      r="46"
                      fill="white"
                      stroke="#D9D9D9"
                      strokeWidth="2"
                    />
                  </svg>
                  <svg
                    width="46"
                    height="46"
                    viewBox="0 0 46 46"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-[24px] top-[24px]"
                  >
                    <path
                      d="M14.2991 37.0685H10.619C4.984 36.666 2.4541 32.3343 2.4541 28.4818C2.4541 24.6293 4.98403 20.2785 10.5232 19.8951C11.309 19.8185 11.999 20.4318 12.0565 21.2368C12.114 22.0226 11.5199 22.7126 10.7149 22.7701C6.9966 23.0385 5.3291 25.8368 5.3291 28.501C5.3291 31.1651 6.9966 33.9635 10.7149 34.2318H14.2991C15.0849 34.2318 15.7366 34.8835 15.7366 35.6693C15.7366 36.4551 15.0849 37.0685 14.2991 37.0685Z"
                      fill="#2E7D32"
                    />
                    <path
                      d="M31.9502 37.0687C31.9119 37.0687 31.8927 37.0687 31.8544 37.0687C31.0686 37.0687 30.3403 36.4171 30.3403 35.6312C30.3403 34.8071 30.9536 34.1937 31.7586 34.1937C34.1161 34.1937 36.2244 33.3696 37.8728 31.8937C40.8628 29.2871 41.0544 25.5304 40.2494 22.8854C39.4444 20.2596 37.2019 17.2504 33.2919 16.7712C32.6594 16.6946 32.161 16.2154 32.046 15.5829C31.2794 10.9829 28.8069 7.80125 25.0503 6.65125C21.1786 5.44375 16.6552 6.63208 13.8377 9.58374C11.0969 12.4396 10.4644 16.4454 12.0552 20.8538C12.3236 21.6013 11.9403 22.4254 11.1928 22.6937C10.4453 22.9621 9.6211 22.5787 9.35277 21.8312C7.41694 16.4262 8.29862 11.2512 11.7678 7.60958C15.3136 3.89125 21.0061 2.4154 25.8936 3.9104C30.3786 5.2904 33.541 8.98957 34.691 14.1262C38.601 15.0079 41.7444 17.9788 42.9902 22.0804C44.3511 26.5463 43.1244 31.1463 39.7703 34.0596C37.6428 35.9762 34.8636 37.0687 31.9502 37.0687Z"
                      fill="#2E7D32"
                    />
                    <path
                      d="M23.0003 42.7038C19.1478 42.7038 15.5445 40.6529 13.5704 37.3371C13.3595 37.0113 13.1487 36.6279 12.9762 36.2063C12.3245 34.8454 11.9795 33.2929 11.9795 31.6829C11.9795 25.6071 16.9245 20.6621 23.0003 20.6621C29.0762 20.6621 34.0212 25.6071 34.0212 31.6829C34.0212 33.3121 33.6762 34.8454 32.9862 36.2638C32.8329 36.6279 32.622 37.0113 32.392 37.3754C30.4562 40.6529 26.8528 42.7038 23.0003 42.7038ZM23.0003 23.5371C18.5153 23.5371 14.8545 27.1979 14.8545 31.6829C14.8545 32.8713 15.1037 33.9829 15.5828 34.9988C15.7362 35.3246 15.8703 35.5929 16.0236 35.8421C17.4803 38.3146 20.1445 39.8288 22.9811 39.8288C25.8178 39.8288 28.482 38.3146 29.9195 35.8804C30.092 35.5929 30.2454 35.3246 30.3604 35.0563C30.8779 34.0021 31.127 32.8904 31.127 31.7021C31.1461 27.1979 27.4853 23.5371 23.0003 23.5371Z"
                      fill="#2E7D32"
                    />
                    <path
                      d="M21.9074 35.0183C21.5432 35.0183 21.1791 34.8841 20.8916 34.5966L18.994 32.6991C18.4382 32.1433 18.4382 31.2233 18.994 30.6674C19.5499 30.1116 20.4699 30.1116 21.0257 30.6674L21.9458 31.5874L25.0124 28.7508C25.6066 28.2141 26.5074 28.2524 27.044 28.8274C27.5807 29.4024 27.5424 30.3224 26.9674 30.8591L22.8849 34.6349C22.5974 34.8841 22.2524 35.0183 21.9074 35.0183Z"
                      fill="#2E7D32"
                    />
                  </svg>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[#2C2A29] text-2xl font-medium leading-normal">
                    Upload event images
                  </h3>
                  <p className="text-[#2C2A29]/60 text-base font-medium leading-normal">
                    Add photos, banners, or promotional materials for your event
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowFileUpload(!showFileUpload)}
                className="flex w-12 h-12 items-center justify-center rounded-full border border-[#2C2A29]/40 flex-shrink-0 hover:bg-gray-50 transition-colors"
              >
                <svg
                  width="14"
                  height="8"
                  viewBox="0 0 14 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{
                    transform: showFileUpload ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease-in-out'
                  }}
                >
                  <path
                    d="M12.2929 0.292893C12.6834 -0.0976311 13.3164 -0.0976311 13.707 0.292893C14.0975 0.683417 14.0975 1.31643 13.707 1.70696L7.70696 7.70696C7.31643 8.09748 6.68342 8.09748 6.29289 7.70696L0.292893 1.70696C-0.0976311 1.31643 -0.0976311 0.683417 0.292893 0.292893C0.683417 -0.0976311 1.31643 -0.0976311 1.70696 0.292893L6.99992 5.58586L12.2929 0.292893Z"
                    fill="#2C2A29"
                    fillOpacity="0.4"
                  />
                </svg>
              </button>
            </div>
            
            {/* File Upload Section */}
            {showFileUpload && (
              <div className="mt-8">
                <FileUpload
                  onFileUpload={handleFileUpload}
                  onUploadComplete={handleUploadComplete}
                  acceptedTypes=".jpeg,.jpg,.png,.gif,.webp"
                  maxSizeMB={10}
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center">
            <button 
              type="button"
              onClick={handleAddEvent}
              disabled={isCreating}
              className="bg-[#2E7D32] text-[#FDFBF6] text-sm font-bold leading-normal px-[60px] py-5 rounded-full hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
            >
              {isCreating ? 'Creating Event...' : 
                status === 'published' ? 'Publish Event' : 'Save Event'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
