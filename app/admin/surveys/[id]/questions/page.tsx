'use client';

import { biovisionApi } from '@/lib/api-config';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle,
    Edit2,
    GripVertical,
    Plus,
    Save,
    Trash2,
    X as XIcon
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

interface Question {
  id: string;
  text: string;
  type: 'RATING' | 'TEXT' | 'MULTIPLE_CHOICE' | 'BOOLEAN';
  isRequired: boolean;
  order: number;
  options?: string[]; // For multiple choice
}

interface Survey {
  id: string;
  title: string;
  description: string;
  questions?: Question[];
}

export default function SurveyQuestionsPage() {
  const router = useRouter();
  const params = useParams();
  const surveyId = params?.id as string;

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  const [questionText, setQuestionText] = useState('');
  const [questionType, setQuestionType] = useState<'RATING' | 'TEXT' | 'MULTIPLE_CHOICE' | 'BOOLEAN'>('RATING');
  const [isRequired, setIsRequired] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (surveyId) {
      loadSurvey();
    }
  }, [surveyId]);

  const loadSurvey = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await biovisionApi.getSurvey(surveyId);

      if (response.success && response.data) {
        setSurvey(response.data);
      } else {
        setError(response.message || 'Failed to load survey');
      }
    } catch (err) {
      console.error('Error loading survey:', err);
      setError('An error occurred while loading the survey.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setQuestionText('');
    setQuestionType('RATING');
    setIsRequired(true);
    setIsEditing(false);
    setEditingQuestionId(null);
    setIsSubmitting(false);
  };

  const handleEditClick = (question: Question) => {
    setIsEditing(true);
    setEditingQuestionId(question.id);
    setQuestionText(question.text);
    setQuestionType(question.type);
    setIsRequired(question.isRequired);

    // Scroll to form only if needed - simpler UX for now
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleDeleteClick = async (questionId: string) => {
    if (!confirm('Are you sure you want to delete this question? This action cannot be undone.')) return;

    try {
      const response = await biovisionApi.deleteSurveyQuestion(surveyId, questionId);
      if (response.success) {
        await loadSurvey();
        // If we were editing this deleted question, reset form
        if (editingQuestionId === questionId) {
          resetForm();
        }
      } else {
        alert(`Failed to delete question: ${response.message}`);
      }
    } catch (err) {
      console.error('Error deleting question:', err);
      alert('An error occurred while deleting the question.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    try {
      setIsSubmitting(true);

      const nextOrder = survey?.questions && survey.questions.length > 0
        ? Math.max(...survey.questions.map(q => q.order || 0)) + 1
        : 1;

      const payload = {
        text: questionText,
        type: questionType,
        isRequired,
        order: isEditing ? undefined : nextOrder, // Only send order for new, preserve for edit unless we add reordering
        options: [] // Can be extended for Multiple Choice
      };

      let response;
      if (isEditing && editingQuestionId) {
        response = await biovisionApi.updateSurveyQuestion(surveyId, editingQuestionId, payload);
      } else {
        response = await biovisionApi.addSurveyQuestion(surveyId, payload);
      }

      if (response.success) {
        resetForm();
        await loadSurvey();
      } else {
        alert(`Failed to ${isEditing ? 'update' : 'add'} question: ${response.message}`);
      }
    } catch (err) {
      console.error(`Error ${isEditing ? 'updating' : 'adding'} question:`, err);
      alert(`An error occurred while ${isEditing ? 'updating' : 'adding'} the question.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-admin-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading survey details...</p>
        </div>
      </div>
    );
  }

  if (error || !survey) {
    return (
      <div className="min-h-screen bg-admin-primary p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 mb-6 hover:text-[#2E7D32] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Surveys</span>
          </button>

          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg flex items-center gap-3">
            <AlertCircle className="h-5 w-5" />
            <p>{error || 'Survey not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-admin-primary p-6 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/admin/surveys')}
            className="flex items-center gap-2 text-gray-600 mb-4 hover:text-[#2E7D32] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Surveys</span>
          </button>

          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold text-[#2c2a29]">{survey.title}</h1>
            <p className="text-[#666666]">{survey.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Questions List (Left Column) */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-semibold text-[#2c2a29] flex items-center gap-2">
              <span className="bg-[#2E7D32] text-white text-xs px-2 py-1 rounded-full">{survey.questions?.length || 0}</span>
              Survey Questions
            </h2>

            {survey.questions && survey.questions.length > 0 ? (
              <div className="space-y-4">
                {survey.questions
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((question, index) => (
                  <div
                    key={question.id || index}
                    className={`bg-white p-5 rounded-xl border transition-all group relative ${editingQuestionId === question.id ? 'border-[#2E7D32] ring-1 ring-[#2E7D32]' : 'border-gray-200 shadow-sm hover:shadow-md'}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-1 text-gray-400 cursor-move">
                        <GripVertical className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-lg text-gray-900">{question.text}</h3>
                          {question.isRequired && (
                            <span className="bg-red-50 text-red-600 text-xs px-2 py-1 rounded-full border border-red-100">
                              Required
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                          <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-medium">
                            {question.type}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={() => handleEditClick(question)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit question"
                        >
                            <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => handleDeleteClick(question.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete question"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 text-center rounded-xl border border-dashed border-gray-300">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">No questions yet</h3>
                <p className="text-gray-500">Start building your survey by adding a question.</p>
              </div>
            )}
          </div>

          {/* Add/Edit Question Form (Right Column) */}
          <div className="lg:col-span-1">
            <div className={`bg-white p-6 rounded-xl border shadow-sm sticky top-6 ${isEditing ? 'border-[#2E7D32] ring-1 ring-[#2E7D32]/20' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[#2c2a29] flex items-center gap-2">
                    {isEditing ? (
                        <>
                            <Edit2 className="h-5 w-5 text-[#2E7D32]" />
                            Edit Question
                        </>
                    ) : (
                        <>
                            <Plus className="h-5 w-5 text-[#2E7D32]" />
                            Add New Question
                        </>
                    )}
                </h3>
                {isEditing && (
                    <button
                        onClick={handleCancelEdit}
                        className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
                        title="Cancel editing"
                    >
                        <XIcon className="h-5 w-5" />
                    </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question Text <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="e.g. How would you rate our service?"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question Type
                  </label>
                  <select
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none transition-all bg-white"
                  >
                    <option value="RATING">Rating (1-5 Star)</option>
                    <option value="TEXT">Text Answer</option>
                    <option value="BOOLEAN">Yes / No</option>
                    {/* <option value="MULTIPLE_CHOICE">Multiple Choice</option> */}
                  </select>
                </div>

                <div className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    id="required_field"
                    checked={isRequired}
                    onChange={(e) => setIsRequired(e.target.checked)}
                    className="w-4 h-4 text-[#2E7D32] border-gray-300 rounded focus:ring-[#2E7D32]"
                  />
                  <label htmlFor="required_field" className="text-sm text-gray-700 cursor-pointer select-none">
                    This question is required
                  </label>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || !questionText.trim()}
                    className="w-full flex items-center justify-center gap-2 bg-[#2E7D32] text-white py-2.5 rounded-lg hover:bg-[#1B5E20] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {isSubmitting ? (
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      isEditing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />
                    )}
                    {isSubmitting ? (isEditing ? 'Saving...' : 'Adding...') : (isEditing ? 'Update Question' : 'Add Question')}
                  </button>

                  {isEditing && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={isSubmitting}
                        className="w-full text-gray-600 py-2.5 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
