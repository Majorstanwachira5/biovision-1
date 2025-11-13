"use client";

import {
  Calendar,
  Clock,
  FileText,
  Globe,
  MapPin,
  Tag,
  Users,
  X,
} from "lucide-react";
import React from "react";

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

interface ViewEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem;
}

const ViewEventModal: React.FC<ViewEventModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="relative w-full max-w-3xl transform rounded-[25px] bg-white p-6 sm:p-8 transition-all duration-300 ease-in-out max-h-[95vh] overflow-y-auto shadow-2xl">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Event Details
                </h2>
                <p className="text-sm text-gray-500">Viewing: {event.title}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {event.title}
              </h3>
              <p className="text-gray-600">{event.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Clock className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Start Time</p>
                  <p className="font-medium">
                    {formatDate(event.start_datetime)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Clock className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">End Time</p>
                  <p className="font-medium">
                    {formatDate(event.end_datetime)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Tag className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Event Type</p>
                  <p className="font-medium capitalize">{event.event_type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <FileText className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-medium capitalize">{event.status}</p>
                </div>
              </div>
            </div>

            {event.location_type === "physical" && event.physical_address && (
              <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                <MapPin className="h-5 w-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-medium">{event.physical_address}</p>
                </div>
              </div>
            )}

            {event.location_type === "virtual" && event.virtual_meeting_url && (
              <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                <Globe className="h-5 w-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Virtual URL</p>
                  <a
                    href={event.virtual_meeting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 hover:underline break-all"
                  >
                    {event.virtual_meeting_url}
                  </a>
                </div>
              </div>
            )}

            {event.max_attendees && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Users className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Max Attendees</p>
                  <p className="font-medium">{event.max_attendees}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewEventModal;
