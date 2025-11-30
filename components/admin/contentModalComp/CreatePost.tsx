import React, { useState } from 'react';
import { PostHeader } from './PostHeader';
import { TitleInput } from './TitleInput';
import { TagSelector } from './TagSelector';

import { RichTextEditor } from './RichTextEditor';
import { FileUpload } from './FileUpload';
import { ActionButtons } from './ActionButtons';
import { StoryEditor } from './StoryEditor';
import { MediaUploadResponse } from '@/lib/api/mediaService';
import { contentManagementApi } from '@/lib/api/adminRealApiService';

interface Tag {
  id: string;
  name: string;
  selected: boolean;
}

interface PostData {
  title: string;
  selectedTags: string[];
  story: string;
  richContent: string;
  uploadedFiles: File[];
  mediaFiles: MediaUploadResponse[];
  contentId?: string;
}

interface ContentApiResponse {
  id: string;
  // Add other properties if needed, but 'id' is the one causing the error
}

export const CreatePost: React.FC = () => {
  const [postData, setPostData] = useState<PostData>({
    title: '',
    selectedTags: ['stories'],
    story: '',
    richContent: '',
    uploadedFiles: [],
    mediaFiles: []
  });

  const [tags, setTags] = useState<Tag[]>([
    { id: 'news', name: 'News', selected: false },
    { id: 'stories', name: 'Stories', selected: true },
    { id: 'directory', name: 'Directory', selected: false },
    { id: 'resources', name: 'Resources', selected: false }
  ]);

  const [isPublishing, setIsPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleTitleChange = (title: string) => {
    setPostData(prev => ({ ...prev, title }));
  };

  const handleTagToggle = (tagId: string) => {
    setTags(prev =>
      prev.map(tag =>
        tag.id === tagId
          ? { ...tag, selected: !tag.selected }
          : tag
      )
    );

    setPostData(prev => ({
      ...prev,
      selectedTags: tags
        .map(tag => tag.id === tagId ? { ...tag, selected: !tag.selected } : tag)
        .filter(tag => tag.selected)
        .map(tag => tag.id)
    }));
  };

  const handleStoryChange = (story: string) => {
    setPostData(prev => ({ ...prev, story }));
  };

  const handleRichContentChange = (richContent: string) => {
    setPostData(prev => ({ ...prev, richContent }));
  };

  const handleFileUpload = (files: File[]) => {
    setPostData(prev => ({
      ...prev,
      uploadedFiles: [...prev.uploadedFiles, ...files]
    }));
  };

  const handleUploadComplete = (results: MediaUploadResponse[]) => {
    setPostData(prev => ({
      ...prev,
      mediaFiles: [...prev.mediaFiles, ...results]
    }));
    console.log('Media files uploaded:', results);
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const contentPayload = {
        title: postData.title,
        body: postData.richContent, // Use 'body' instead of 'content'
        type: 'article', // Required field
        excerpt: postData.story, // Map story to excerpt
        tags: postData.selectedTags,
        slug: postData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        mediaFiles: postData.mediaFiles.map(media => media.data?.id).filter(Boolean),
        featuredImage: postData.mediaFiles.length > 0 ? postData.mediaFiles[0].data?.url : null,
        images: postData.mediaFiles.map(media => media.data?.url).filter(Boolean),
        published: true,
        status: 'published'
      };

      console.log('Publishing content:', contentPayload);
      const response: ContentApiResponse = await contentManagementApi.create(contentPayload);

      setPostData(prev => ({ ...prev, contentId: response.id }));
      console.log('Content published successfully:', response);
      alert('Post published successfully!');
    } catch (error) {
      console.error('Error publishing post:', error);
      alert('Error publishing post. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      const contentPayload = {
        title: postData.title,
        body: postData.richContent, // Use 'body' instead of 'content'
        type: 'article', // Required field
        excerpt: postData.story, // Map story to excerpt
        tags: postData.selectedTags,
        slug: postData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        mediaFiles: postData.mediaFiles.map(media => media.data?.id).filter(Boolean),
        featuredImage: postData.mediaFiles.length > 0 ? postData.mediaFiles[0].data?.url : null,
        images: postData.mediaFiles.map(media => media.data?.url).filter(Boolean),
        published: false,
        status: 'draft'
      };

      console.log('Saving draft:', contentPayload);

      let response: ContentApiResponse;
      if (postData.contentId) {
        // Update existing draft
        response = await contentManagementApi.update(postData.contentId, contentPayload);
      } else {
        // Create new draft
        response = await contentManagementApi.create(contentPayload);
        setPostData(prev => ({ ...prev, contentId: response.id }));
      }

      console.log('Draft saved successfully:', response);
      alert('Draft saved successfully!');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Error saving draft. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="bg-[rgba(255,255,255,0.9)] flex flex-col items-stretch p-[50px] rounded-[50px] max-md:px-5">
      <PostHeader
        title="Create Post"
        description="Add, edit, schedule, and manage content."
        iconSrc="https://api.builder.io/api/v1/image/assets/c88595b038cb4ee6a726ac924480b160/82be12881b8e03529d3653a8df4162779bef6b1e?placeholderIfAbsent=true"
      />

      <form onSubmit={(e) => e.preventDefault()}>
        <TitleInput
          value={postData.title}
          onChange={handleTitleChange}
          placeholder="Title goes here"
        />

        <TagSelector
          tags={tags}
          onTagToggle={handleTagToggle}
        />

        <StoryEditor
          value={postData.story}
          onChange={handleStoryChange}
          placeholder="Tell your story... |"
        />

        <RichTextEditor
          content={postData.richContent}
          onChange={handleRichContentChange}
        />

        <FileUpload
          onFileUpload={handleFileUpload}
          onUploadComplete={handleUploadComplete}
          entityType="content"
          entityId={postData.contentId}
          acceptedTypes=".jpeg,.jpg,.png,.gif,.webp,.mp4,.pdf"
          maxSizeMB={50}
        />

        <ActionButtons
          onPublish={handlePublish}
          onSaveDraft={handleSaveDraft}
          isPublishing={isPublishing}
          isSaving={isSaving}
        />
      </form>
    </main>
  );
};
