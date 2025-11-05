"use client"

import { useRef, useEffect, useState } from "react";
import { biovisionApi } from '@/lib/api-config';
import { X, Mail, Send, Users } from 'lucide-react';

interface SendNewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
  newsletter: {
    id: string;
    title?: string;
    subject: string;
    body: string;
  };
  onSent?: () => void;
}

export default function SendNewsletterModal({
  isOpen,
  onClose,
  newsletter,
  onSent
}: SendNewsletterModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [emails, setEmails] = useState('');
  const [sendToAll, setSendToAll] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, onClose]);

  const handleSend = async () => {
    if (!sendToAll && !emails.trim()) {
      alert('Please enter email addresses or select "Send to All Subscribers"');
      return;
    }

    setIsSending(true);
    try {
      if (sendToAll) {
        await biovisionApi.sendNewsletterToSubscribers(newsletter.id);
        alert('Newsletter sent to all subscribers successfully!');
      } else {
        const emailList = emails.split(',').map(email => email.trim()).filter(Boolean);
        if (emailList.length === 0) {
          alert('Please enter valid email addresses');
          return;
        }
        await biovisionApi.sendNewsletterToEmail(newsletter.id, emailList);
        alert(`Newsletter sent to ${emailList.length} email(s) successfully!`);
      }
      
      if (onSent) onSent();
      onClose();
    } catch (error) {
      console.error('Error sending newsletter:', error);
      alert('Failed to send newsletter. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>
      
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        <div
          ref={modalRef}
          className="relative w-full max-w-md transform rounded-lg bg-white p-6 transition-all duration-300 ease-in-out"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Send Newsletter</h2>
              <p className="text-gray-600 mt-1">{newsletter.subject}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Send Options */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={sendToAll}
                  onChange={(e) => setSendToAll(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <Users className="h-4 w-4 ml-2 mr-1" />
                <span className="text-sm font-medium">Send to All Subscribers</span>
              </label>
            </div>

            {!sendToAll && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="h-4 w-4 inline mr-1" />
                  Email Addresses
                </label>
                <textarea
                  value={emails}
                  onChange={(e) => setEmails(e.target.value)}
                  placeholder="Enter emails separated by commas (e.g., user1@example.com, user2@example.com)"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate multiple emails with commas
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isSending}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={isSending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Newsletter
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}