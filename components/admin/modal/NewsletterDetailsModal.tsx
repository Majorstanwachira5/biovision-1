"use client"

import { useRef, useEffect, useState } from "react";
import { biovisionApi } from '@/lib/api-config';
import { X, Users, Activity, Mail, Calendar } from 'lucide-react';

interface NewsletterDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  newsletter: {
    id: string;
    title: string;
    subject: string;
    content: string;
    scheduledAt: string;
    createdAt: string;
    status: string;
  };
}

export default function NewsletterDetailsModal({
  isOpen,
  onClose,
  newsletter
}: NewsletterDetailsModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'subscribers' | 'logs'>('subscribers');
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
      loadNewsletterData();
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, onClose, newsletter.id]);

  const loadNewsletterData = async () => {
    if (!newsletter.id) return;
    
    setLoading(true);
    try {
      const [subscribersRes, logsRes] = await Promise.all([
        biovisionApi.getNewsletterSubscribers(newsletter.id),
        biovisionApi.getNewsletterLogs(newsletter.id)
      ]);
      
      setSubscribers(subscribersRes.data || []);
      setLogs(logsRes.data || []);
    } catch (error) {
      console.error('Error loading newsletter data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>
      
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        <div
          ref={modalRef}
          className="relative w-full max-w-4xl transform rounded-lg bg-white p-6 transition-all duration-300 ease-in-out max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{newsletter.title}</h2>
              <p className="text-gray-600 mt-1">Newsletter Details & Analytics</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Newsletter Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Subject</p>
                <p className="font-medium">{newsletter.subject}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Scheduled</p>
                <p className="font-medium">{new Date(newsletter.scheduledAt).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="font-medium capitalize">{newsletter.status}</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('subscribers')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'subscribers'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Users className="h-4 w-4 inline mr-2" />
              Subscribers ({subscribers.length})
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'logs'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Activity className="h-4 w-4 inline mr-2" />
              Activity Logs ({logs.length})
            </button>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div>
              {activeTab === 'subscribers' && (
                <div>
                  {subscribers.length > 0 ? (
                    <div className="space-y-2">
                      {subscribers.map((subscriber, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{subscriber.email || subscriber.name || 'Unknown'}</p>
                            <p className="text-sm text-gray-600">
                              Subscribed: {subscriber.subscribedAt ? new Date(subscriber.subscribedAt).toLocaleDateString() : 'Unknown'}
                            </p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            subscriber.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {subscriber.status || 'Active'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No subscribers found for this newsletter</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'logs' && (
                <div>
                  {logs.length > 0 ? (
                    <div className="space-y-2">
                      {logs.map((log, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{log.action || log.event || 'Activity'}</p>
                            <p className="text-sm text-gray-600">
                              {log.description || log.message || 'No description'}
                            </p>
                            <p className="text-xs text-gray-500">
                              {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Unknown time'}
                            </p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            log.status === 'success' ? 'bg-green-100 text-green-800' : 
                            log.status === 'error' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {log.status || 'Info'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No activity logs found for this newsletter</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}