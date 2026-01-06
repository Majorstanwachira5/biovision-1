"use client"

import { biovisionApi } from "@/lib/api-config";
import { useEffect, useRef, useState } from "react";
import { MediaItem, MediaUploader } from '../shared/MediaUploader';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleModal: string;
  setTitleModal: (title: string) => void;
  description: string;
  setDescription: (description: string) => void;
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  onNewsletterCreated?: (newsletterId: string) => void;
}

const newsletterTags = [
  "Weekly Update", "Product News", "Agricultural Tips", "Market Insights",
  "Seasonal Guide", "Educational", "Promotional", "Community News",
  "Research Updates", "Event Announcements", "Sustainability", "Innovation"
];

const newsletterCategories = [
  "General Newsletter", "Product Updates", "Agricultural Guide", "Market Report",
  "Educational Content", "Event Notifications", "Seasonal Tips", "Research Findings"
];

export default function AddNewsletterModal({
  isOpen,
  onClose,
  titleModal,
  setTitleModal,
  description,
  setDescription,
  selectedTags,
  toggleTag,
  onNewsletterCreated
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  const [newsletterId, setNewsletterId] = useState<string | undefined>();
  const [isCreating, setIsCreating] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);

  // Newsletter-specific form fields
  const [recipientEmail, setRecipientEmail] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [newsletterCategory, setNewsletterCategory] = useState('General Newsletter');
  const [status, setStatus] = useState<'draft' | 'scheduled' | 'sent'>('draft');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal');
  const [templateType, setTemplateType] = useState<'basic' | 'featured' | 'announcement'>('basic');
  const [sendToSegments, setSendToSegments] = useState<string[]>([]);

  // Available recipient segments
  const recipientSegments = [
    "All Subscribers", "Active Users", "Premium Members", "Farmers",
    "Distributors", "Retailers", "Research Partners", "Beta Testers"
  ];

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

  const handleImageUpload = (media: MediaItem) => {
    setUploadedImageUrls(prev => [...prev, media.path]);
    console.log('Newsletter image uploaded:', media.path);
  };

  const toggleSegment = (segment: string) => {
    setSendToSegments(prev =>
      prev.includes(segment)
        ? prev.filter(s => s !== segment)
        : [...prev, segment]
    );
  };

  const handleAddNewsletter = async () => {
    if (!titleModal.trim()) {
      alert('Please enter a newsletter subject');
      return;
    }

    if (!description.trim()) {
      alert('Please enter newsletter content');
      return;
    }

    setIsCreating(true);
    try {
      // Calculate scheduled datetime
      let scheduledAt = new Date().toISOString();
      if (scheduledDate && scheduledTime && status === 'scheduled') {
        scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
      }

      // Build payload matching lib/api/types.ts and Swagger
      const newsletterPayload: any = {
        subject: titleModal.trim(),
        body: description.trim(),
        scheduledFor: scheduledAt, // Using the calculated ISO string but renamed to scheduledFor
      };

      // Add image if uploaded (Swagger mentions this)
      if (uploadedImageUrls.length > 0) {
        newsletterPayload.imageUrl = uploadedImageUrls[0];
      }

      console.log('[NEWSLETTER] Creating with payload:', JSON.stringify(newsletterPayload, null, 2));

      const response = await biovisionApi.createNewsletter(newsletterPayload);

      if (!response.success) {
        throw new Error(response.message || 'Failed to create newsletter');
      }

      const newNewsletterId = response.data?.id || `newsletter-${Date.now()}`;
      setNewsletterId(newNewsletterId);

      console.log('[NEWSLETTER] ✅ Created successfully:', newNewsletterId);

      // Send to test emails if provided
      if (recipientEmail.trim()) {
        try {
          const emailList = recipientEmail.split(',').map(email => email.trim()).filter(Boolean);
          const sendResponse = await biovisionApi.sendNewsletterToEmail(newNewsletterId, emailList);
          if (sendResponse.success) {
            alert(`Newsletter created and sent to ${emailList.length} email(s)!`);
          } else {
            alert(`Newsletter created but failed to send: ${sendResponse.message}`);
          }
        } catch (emailError) {
          console.error('[NEWSLETTER] Email send error:', emailError);
          alert('Newsletter created but failed to send test emails.');
        }
      } else {
        alert('Newsletter created successfully!');
      }

      if (onNewsletterCreated) {
        onNewsletterCreated(newNewsletterId);
      }

      onClose();
    } catch (error) {
      console.error('[NEWSLETTER] ❌ Error:', error);
      alert('Error creating newsletter. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setUploadedImageUrls([]);
    setNewsletterId(undefined);
    setShowFileUpload(false);
    setRecipientEmail('');
    setScheduledDate('');
    setScheduledTime('');
    setNewsletterCategory('General Newsletter');
    setStatus('draft');
    setPriority('normal');
    setTemplateType('basic');
    setSendToSegments([]);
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
              Create Newsletter Campaign
            </h1>
            <p className="text-[#2C2A29] text-lg sm:text-xl font-normal leading-[150%] text-center">
              Design and schedule your newsletter to reach your audience effectively.
            </p>
          </div>

          {/* Newsletter Subject Input */}
          <div className="w-full mb-5">
            <input
              type="text"
              value={titleModal}
              onChange={(e) => setTitleModal(e.target.value)}
              placeholder="Newsletter Subject"
              className="w-full text-[#2C2A29]/60 text-3xl sm:text-4xl font-bold leading-normal tracking-[-1.2px] p-5 text-center border border-[#2C2A29]/40 rounded-[25px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
            />
          </div>

          {/* Category and Template Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📂 Newsletter Category</h3>
              <select
                value={newsletterCategory}
                onChange={(e) => setNewsletterCategory(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                {newsletterCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">🎨 Template Type</h3>
              <select
                value={templateType}
                onChange={(e) => setTemplateType(e.target.value as 'basic' | 'featured' | 'announcement')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="basic">Basic Newsletter</option>
                <option value="featured">Featured Content</option>
                <option value="announcement">Important Announcement</option>
              </select>
            </div>
          </div>

          {/* Status and Priority Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📊 Status</h3>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'scheduled' | 'sent')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="draft">Save as Draft</option>
                <option value="scheduled">Schedule for Later</option>
                <option value="sent">Send Immediately</option>
              </select>
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">⚡ Priority Level</h3>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'normal' | 'high')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="low">Low Priority</option>
                <option value="normal">Normal Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
          </div>

          {/* Scheduling (only show if status is scheduled) */}
          {status === 'scheduled' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <div>
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📅 Schedule Date</h3>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                />
              </div>
              <div>
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">⏰ Schedule Time</h3>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Test Recipient Emails */}
          <div className="mb-5">
            <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">✉️ Test Recipient Emails (Optional)</h3>
            <textarea
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="Enter emails separated by commas (e.g., user1@example.com, user2@example.com)"
              rows={3}
              className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
            />
            <p className="text-xs text-[#2C2A29]/60 mt-1">
              💡 Separate multiple emails with commas. Newsletter will be sent immediately to these addresses.
            </p>
          </div>

          {/* Recipient Segments */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Target Audience Segments
            </h2>
            <div className="flex flex-wrap gap-2.5 min-h-[76px] items-start content-start">
              {recipientSegments.map((segment) => (
                <button
                  key={segment}
                  onClick={() => toggleSegment(segment)}
                  className={`text-sm font-normal leading-[150%] px-4 py-1.5 rounded-[30px] cursor-pointer transition-colors ${sendToSegments.includes(segment)
                      ? "bg-[#2E7D32] text-[#FDFBF6]"
                      : "bg-[#2E7D32]/10 text-[#2C2A29] hover:bg-[#2E7D32]/20"
                    }`}
                >
                  {segment}
                </button>
              ))}
            </div>
          </div>

          {/* Content Tags */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Content Tags
            </h2>
            <div className="flex flex-wrap gap-2.5 min-h-[76px] items-start content-start">
              {newsletterTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`text-sm font-normal leading-[150%] px-4 py-1.5 rounded-[30px] cursor-pointer transition-colors ${selectedTags.includes(tag)
                      ? "bg-[#2E7D32] text-[#FDFBF6]"
                      : "bg-[#2E7D32]/10 text-[#2C2A29] hover:bg-[#2E7D32]/20"
                    }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Newsletter Content */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Newsletter Content
            </h2>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write your newsletter content here... You can include updates, announcements, tips, or any information you want to share with your subscribers."
              rows={8}
              className="w-full text-[#2C2A29]/60 text-xl font-normal leading-[150%] p-5 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
            />
          </div>

          {/* Upload Images */}
          <div className="mb-12 border border-[#A3A2A2] rounded-[25px] p-8">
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
                    Upload newsletter images
                  </h3>
                  <p className="text-[#2C2A29]/60 text-base font-medium leading-normal">
                    Add images, graphics, or banners for your newsletter
                  </p>
                </div>
              </div>
              <button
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
                <MediaUploader
                  category="newsletter"
                  onMediaUploaded={handleImageUpload}
                  allowedTypes={['image/*']}
                  maxSize={10 * 1024 * 1024} // 10MB in bytes
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center">
            <button
              onClick={handleAddNewsletter}
              disabled={isCreating}
              className="bg-[#2E7D32] text-[#FDFBF6] text-sm font-bold leading-normal px-[60px] py-5 rounded-full hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
            >
              {isCreating ? 'Creating Newsletter...' :
                status === 'scheduled' ? 'Schedule Newsletter' :
                  status === 'sent' ? 'Send Newsletter' : 'Save Newsletter'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
