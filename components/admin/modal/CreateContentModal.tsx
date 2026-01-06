"use client"

import MediaUploader, { MediaItem } from '@/components/admin/shared/MediaUploader';
import { biovisionApi } from '@/lib/api-config';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const contentTags = [
  "Article", "Tutorial", "Guide", "News", "Research", "Case Study",
  "Best Practices", "Innovation", "Technology", "Agriculture", "Sustainability",
  "Education", "Community", "Product Review", "Industry Update", "Resources"
];

const contentCategories = [
  "News", "Stories", "Learning", "Directory"
];

const contentTypes = [
  "Article", "Blog Post", "News Story", "Guide", "Tutorial", "Case Study", "White Paper", "Press Release"
];

function CreateContentModal ({
  isOpen,
  onClose,
  onSuccess
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [uploadedMedia, setUploadedMedia] = useState<MediaItem[]>([]);
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string>('');
  const [contentId, setContentId] = useState<string | undefined>();
  const [isCreating, setIsCreating] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Content-specific form fields
  const [titleModal, setTitleModal] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [contentCategory, setContentCategory] = useState('News');
  const [availableCategories, setAvailableCategories] = useState<any[]>([]);
  const [contentType, setContentType] = useState<string>('Article');
  const [authorName, setAuthorName] = useState('');
  const [publishDate, setPublishDate] = useState('');
  const [publishTime, setPublishTime] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled'>('draft');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal');
  const [isFeature, setIsFeature] = useState(false);
  const [allowComments, setAllowComments] = useState(true);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Tag handling
  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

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

  const handleMediaUploadComplete = (media: MediaItem) => {
    console.log('Content media uploaded successfully:', media);
    setUploadedMedia(prev => [...prev, media]);

    // Set first uploaded image as featured image if not already set
    if (!featuredImageUrl && media.path) {
      setFeaturedImageUrl(media.path);
    }
  };

  const handleAddContent = async () => {
    // Validation
    if (!titleModal.trim()) {
      alert('Please enter a content title');
      return;
    }

    if (!description.trim()) {
      alert('Please enter content description (body)');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      console.log('[CREATE-CONTENT] Starting content creation...');

      // Generate slug from title
      const slug = titleModal
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();

      // Extract image URLs from uploaded media
      const imageUrls = uploadedMedia
        .filter(media => media.type === 'image' && media.path)
        .map(media => media.path);

      // Determine featured image
      const finalFeaturedImage = featuredImageUrl || (imageUrls.length > 0 ? imageUrls[0] : null);

      // Generate excerpt if not provided (make it optional like in Swagger)
      const finalExcerpt = excerpt.trim() || (description.length > 200 ? description.substring(0, 200).trim() + '...' : description.trim());

      // Map content type to API format (lowercase, no spaces)
      const apiType = contentType.toLowerCase().replace(/\s+/g, '');

      // Prepare payload matching your API structure exactly (like Swagger)
      const contentPayload: any = {
        title: titleModal.trim(),
        slug: slug,
        type: apiType,
        content: description.trim(), // Changed from 'body' to 'content'
        status: status === 'published' ? 'published' : 'draft'
      };

      // Add excerpt only if provided (Swagger shows it as optional/null)
      if (excerpt.trim()) {
        contentPayload.excerpt = excerpt.trim();
      }

      // Add featured image if available (exactly like Swagger)
      if (finalFeaturedImage) {
        contentPayload.featuredImage = finalFeaturedImage;
        console.log('[CREATE-CONTENT] Featured image:', finalFeaturedImage);
      }

      // Add images array if available (exactly like Swagger)
      if (imageUrls.length > 0) {
        contentPayload.images = imageUrls;
        console.log('[CREATE-CONTENT] Images:', imageUrls);
      }

      // Add category IDs if available (optional)
      const selectedCategoryObj = availableCategories.find(cat => cat.name === contentCategory);
      if (selectedCategoryObj?.id) {
        contentPayload.categoryIds = [selectedCategoryObj.id];
        console.log('[CREATE-CONTENT] Category ID:', selectedCategoryObj.id);
      }

      console.log('[CREATE-CONTENT] Payload:', JSON.stringify(contentPayload, null, 2));

      // Call API
      const response = await biovisionApi.createContent(contentPayload);

      console.log('[CREATE-CONTENT] Response:', response);

      if (response.success && response.data) {
        const newContentId = response.data.id;
        setContentId(newContentId);

        console.log('[CREATE-CONTENT] ✅ Content created successfully!');
        console.log('[CREATE-CONTENT] Content ID:', newContentId);
        console.log('[CREATE-CONTENT] Title:', response.data.title);
        console.log('[CREATE-CONTENT] Status:', response.data.status);

        // Show success message
        setSuccessMessage(`Content "${response.data.title}" created successfully!`);

        // Call success callback
        if (onSuccess) {
          onSuccess();
        }

        // Close modal after short delay
        setTimeout(() => {
          resetForm();
          onClose();
        }, 1500);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('[CREATE-CONTENT] ❌ Error:', error);
      console.error('[CREATE-CONTENT] Error details:', {
        message: error.message,
        stack: error.stack,
        error: error
      });

      let errorMessage = 'Failed to create content. ';

      if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += 'Please try again.';
      }

      setError(errorMessage);

      // Show alert with error
      alert(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setTitleModal('');
    setDescription('');
    setSelectedTags([]);
    setUploadedMedia([]);
    setFeaturedImageUrl('');
    setContentId(undefined);
    setShowFileUpload(false);
    setContentCategory('News');
    setContentType('Article');
    setAuthorName('');
    setPublishDate('');
    setPublishTime('');
    setExcerpt('');
    setStatus('draft');
    setPriority('normal');
    setIsFeature(false);
    setAllowComments(true);
    setSeoTitle('');
    setSeoDescription('');
    setError(null);
    setSuccessMessage(null);
  };

  // Load categories when modal opens and reset form when it closes
  useEffect(() => {
    if (isOpen && availableCategories.length === 0) {
      // Fetch categories from API if not already loaded
      loadCategories();
    } else if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const loadCategories = async () => {
    try {
      // Try to fetch categories from your BioVision API
      // For now, we'll use the predefined categories with mock IDs
      const mockCategories = [
        { id: '004f74ee-a32a-4a38-b505-4fa7b23b943a', name: 'News', title: 'News' },
        { id: '004f74ee-a32a-4a38-b505-4fa7b23b943b', name: 'Stories', title: 'Stories' },
        { id: '004f74ee-a32a-4a38-b505-4fa7b23b943c', name: 'Learning', title: 'Learning' },
        { id: '004f74ee-a32a-4a38-b505-4fa7b23b943d', name: 'Directory', title: 'Directory' }
      ];
      setAvailableCategories(mockCategories);
    } catch (error) {
      console.error('Error loading categories:', error);
      // Fallback to basic categories
      setAvailableCategories([
        { id: '004f74ee-a32a-4a38-b505-4fa7b23b943a', name: 'News', title: 'News' }
      ]);
    }
  };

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
              Create Content
            </h1>
            <p className="text-[#2C2A29] text-lg sm:text-xl font-normal leading-[150%] text-center">
              Create and publish engaging content for your audience.
            </p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-5 p-4 bg-green-50 border-2 border-green-500 rounded-[15px] flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              <p className="text-green-800 font-medium">{successMessage}</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-4 bg-red-50 border-2 border-red-500 rounded-[15px] flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Content Title Input */}
          <div className="w-full mb-5">
            <input
              type="text"
              value={titleModal}
              onChange={(e) => setTitleModal(e.target.value)}
              placeholder="Content Title"
              className="w-full text-[#2C2A29]/60 text-3xl sm:text-4xl font-bold leading-normal tracking-[-1.2px] p-5 text-center border border-[#2C2A29]/40 rounded-[25px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
            />
          </div>

          {/* Category and Type Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📂 Content Category</h3>
              <select
                value={contentCategory}
                onChange={(e) => setContentCategory(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>{category.title}</option>
                ))}
              </select>
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📝 Content Type</h3>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                {contentTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Author and Status Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">✍️ Author Name</h3>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Enter author name"
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
              />
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📊 Publication Status</h3>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'scheduled')}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish Now</option>
                <option value="scheduled">Schedule for Later</option>
              </select>
            </div>
          </div>

          {/* Scheduling (only show if status is scheduled) */}
          {status === 'scheduled' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <div>
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📅 Publish Date</h3>
                <input
                  type="date"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                />
              </div>
              <div>
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">⏰ Publish Time</h3>
                <input
                  type="time"
                  value={publishTime}
                  onChange={(e) => setPublishTime(e.target.value)}
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Excerpt */}
          <div className="mb-5">
            <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📄 Content Excerpt</h3>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Write a brief excerpt or summary of the content..."
              rows={3}
              className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
            />
          </div>

          {/* Priority and Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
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
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">⭐ Content Features</h3>
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={isFeature}
                    onChange={(e) => setIsFeature(e.target.checked)}
                    className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                  />
                  <span className="ml-2 text-sm text-[#2C2A29]">Featured Content</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={allowComments}
                    onChange={(e) => setAllowComments(e.target.checked)}
                    className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                  />
                  <span className="ml-2 text-sm text-[#2C2A29]">Allow Comments</span>
                </label>
              </div>
            </div>
          </div>

          {/* SEO Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">🔍 SEO Title</h3>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="SEO title (optional, defaults to content title)"
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
              />
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">📋 SEO Description</h3>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="SEO meta description..."
                rows={2}
                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
              />
            </div>
          </div>

          {/* Content Tags */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Content Tags
            </h2>
            <div className="flex flex-wrap gap-2.5 min-h-[76px] items-start content-start">
              {contentTags.map((tag) => (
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

          {/* Main Content */}
          <div className="mb-5">
            <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
              Main Content
            </h2>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write your main content here... This will be the body of your article, post, or resource. Provide detailed information that will be valuable to your readers."
              rows={8}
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
                    Upload content media
                  </h3>
                  <p className="text-[#2C2A29]/60 text-base font-medium leading-normal">
                    Add images, videos, or documents to enhance your content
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

            {/* Media Upload Section */}
            {showFileUpload && (
              <div className="mt-8">
                <MediaUploader
                  category="content"
                  onMediaUploaded={handleMediaUploadComplete}
                  allowMultiple={true}
                  allowedTypes={['image/*', 'video/*', '.pdf', '.doc', '.docx']}
                  maxSize={50 * 1024 * 1024} // 50MB in bytes
                  className="border-2 border-dashed border-[#2E7D32]/30 rounded-[25px] p-6 bg-white/70"
                />

                {uploadedMedia.length > 0 && (
                  <div className="mt-4 space-y-3">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-[15px]">
                      <p className="text-sm text-green-800 font-medium">
                        ✓ {uploadedMedia.length} media file{uploadedMedia.length > 1 ? 's' : ''} uploaded successfully
                      </p>
                    </div>

                    {/* Display uploaded images */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {uploadedMedia.map((media, index) => (
                        <div key={media.id} className="relative group">
                          <img
                            src={media.path}
                            alt={media.originalName}
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => setFeaturedImageUrl(media.path)}
                              className={`px-3 py-1 text-xs rounded ${
                                featuredImageUrl === media.path
                                  ? 'bg-green-600 text-white'
                                  : 'bg-white text-gray-800'
                              }`}
                            >
                              {featuredImageUrl === media.path ? '★ Featured' : 'Set as Featured'}
                            </button>
                          </div>
                          {featuredImageUrl === media.path && (
                            <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                              ★ Featured
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleAddContent}
              disabled={isCreating}
              className="bg-[#2E7D32] text-[#FDFBF6] text-sm font-bold leading-normal px-[60px] py-5 rounded-full hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
            >
              {isCreating ? 'Creating Content...' :
                status === 'scheduled' ? 'Schedule Content' :
                status === 'published' ? 'Publish Content' : 'Save Content'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export { CreateContentModal };
