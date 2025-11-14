'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  Eye, 
  ArrowUp,
  ArrowDown,
  FileText,
  CheckSquare,
  Circle,
  Star,
  Calendar,
  Loader2,
  AlertTriangle,
  CheckCircle,
  ArrowLeft
} from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';

interface Question {
  id: string;
  type: 'text' | 'multiple-choice' | 'rating' | 'yes-no' | 'date' | 'textarea';
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
  order?: number;
}

interface Survey {
  id?: string;
  title: string;
  description: string;
  outlet_id?: string;
  questions: Question[];
  status: 'draft' | 'published';
  created_at?: string;
  updated_at?: string;
}

interface Outlet {
  id: string;
  name: string;
  location: string | { type: string; coordinates: number[]; crs?: any }; // Can be string or GeoJSON
  address?: string;
  city?: string;
  region?: string;
}

export default function SurveyBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  
  const [survey, setSurvey] = useState<Survey>({
    title: 'New Survey',
    description: 'Survey description',
    outlet_id: '',
    questions: [],
    status: 'draft'
  });

  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setInitialLoading(true);
        setError(null);
        
        console.log('[SURVEY BUILDER] Loading outlets and survey data...');
        
        // Load outlets in parallel with survey (if editing)
        const promises = [loadOutlets()];
        if (editId) {
          promises.push(loadSurvey(editId));
        }
        
        await Promise.all(promises);
        
      } catch (err) {
        console.error('[SURVEY BUILDER] Error loading initial data:', err);
        setError('Failed to load data. Please try again.');
      } finally {
        setInitialLoading(false);
      }
    };
    
    loadInitialData();
  }, [editId]);
  
  // Load outlets from API
  const loadOutlets = async () => {
    try {
      console.log('[SURVEY BUILDER] Loading outlets...');
      const response = await biovisionApi.getOutlets();
      
      if (response.success && response.data) {
        setOutlets(response.data);
        console.log('[SURVEY BUILDER] Loaded outlets:', response.data.length);
      } else {
        throw new Error(response.message || 'Failed to load outlets');
      }
    } catch (err) {
      console.error('[SURVEY BUILDER] Error loading outlets:', err);
      // Continue with empty outlets array - user can still create surveys
      setOutlets([]);
    }
  };
  
  // Load existing survey for editing
  const loadSurvey = async (surveyId: string) => {
    try {
      console.log('[SURVEY BUILDER] Loading survey:', surveyId);
      const response = await biovisionApi.getSurveys();
      
      if (response.success && response.data) {
        const existingSurvey = response.data.find((s: any) => s.id === surveyId);
        if (existingSurvey) {
          setSurvey({
            id: existingSurvey.id,
            title: existingSurvey.title,
            description: existingSurvey.description || 'Survey description',
            outlet_id: existingSurvey.outlet_id || '',
            questions: existingSurvey.questions || [],
            status: existingSurvey.status || 'draft',
            created_at: existingSurvey.created_at,
            updated_at: existingSurvey.updated_at
          });
          console.log('[SURVEY BUILDER] Loaded existing survey:', existingSurvey.title);
        } else {
          throw new Error('Survey not found');
        }
      } else {
        throw new Error('Failed to load survey');
      }
    } catch (err) {
      console.error('[SURVEY BUILDER] Error loading survey:', err);
      setError('Failed to load survey. Please try again.');
    }
  };
  
  // Clear messages after delay
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);
  
  const questionTypes = [
    { value: 'text', label: 'Short Text', icon: FileText },
    { value: 'textarea', label: 'Long Text', icon: FileText },
    { value: 'multiple-choice', label: 'Multiple Choice', icon: CheckSquare },
    { value: 'rating', label: 'Rating Scale', icon: Star },
    { value: 'yes-no', label: 'Yes/No', icon: Circle },
    { value: 'date', label: 'Date', icon: Calendar }
  ];

  const addQuestion = (type: Question['type']) => {
    const newQuestion: Question = {
      id: `q_${Date.now()}`,
      type,
      title: 'New Question',
      required: false,
      options: type === 'multiple-choice' ? ['Option 1', 'Option 2'] : undefined
    };

    setSurvey(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    setActiveQuestion(newQuestion.id);
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.map(q => 
        q.id === questionId ? { ...q, ...updates } : q
      )
    }));
  };

  const deleteQuestion = (questionId: string) => {
    setSurvey(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId)
    }));
    setActiveQuestion(null);
  };

  const moveQuestion = (questionId: string, direction: 'up' | 'down') => {
    setSurvey(prev => {
      const questions = [...prev.questions];
      const index = questions.findIndex(q => q.id === questionId);
      
      if (direction === 'up' && index > 0) {
        [questions[index], questions[index - 1]] = [questions[index - 1], questions[index]];
      } else if (direction === 'down' && index < questions.length - 1) {
        [questions[index], questions[index + 1]] = [questions[index + 1], questions[index]];
      }
      
      return { ...prev, questions };
    });
  };

  const addOption = (questionId: string) => {
    updateQuestion(questionId, {
      options: [...(survey.questions.find(q => q.id === questionId)?.options || []), 'New Option']
    });
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (question?.options) {
      const newOptions = [...question.options];
      newOptions[optionIndex] = value;
      updateQuestion(questionId, { options: newOptions });
    }
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (question?.options) {
      const newOptions = question.options.filter((_, i) => i !== optionIndex);
      updateQuestion(questionId, { options: newOptions });
    }
  };

  const saveSurvey = async (publishMode = false) => {
    if (!survey.title.trim()) {
      setError('Survey title is required');
      return;
    }
    
    if (survey.questions.length === 0) {
      setError('Survey must have at least one question');
      return;
    }
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const surveyData = {
        title: survey.title.trim(),
        description: survey.description.trim(),
        outlet_id: survey.outlet_id,
        questions: survey.questions.map((q, index) => ({
          id: q.id,
          type: q.type,
          title: q.title.trim(),
          description: q.description?.trim(),
          required: q.required,
          options: q.options,
          order: index + 1
        })),
        status: publishMode ? 'published' : 'draft'
      };
      
      console.log('[SURVEY BUILDER] Saving survey:', surveyData);
      
      let response;
      if (survey.id && survey.id !== 'new') {
        // Update existing survey
        response = await biovisionApi.updateSurvey(survey.id, surveyData);
      } else {
        // Create new survey
        response = await biovisionApi.createSurvey(surveyData);
      }
      
      if (response.success) {
        const savedSurvey = response.data;
        setSurvey(prev => ({
          ...prev,
          id: savedSurvey.id || prev.id,
          status: publishMode ? 'published' : 'draft',
          updated_at: new Date().toISOString()
        }));
        
        const action = publishMode ? 'published' : 'saved';
        setSuccess(`Survey ${action} successfully!`);
        
        console.log(`[SURVEY BUILDER] Survey ${action}:`, savedSurvey);
        
        // Update URL if this was a new survey
        if (!survey.id || survey.id === 'new') {
          router.replace(`/admin/survey-builder?edit=${savedSurvey.id}`);
        }
      } else {
        throw new Error(response.message || `Failed to ${publishMode ? 'publish' : 'save'} survey`);
      }
    } catch (err) {
      console.error('[SURVEY BUILDER] Save error:', err);
      const action = publishMode ? 'publish' : 'save';
      setError(`Failed to ${action} survey. Please try again.`);
    } finally {
      setSaving(false);
    }
  };
  
  const publishSurvey = () => saveSurvey(true);

  const renderQuestionEditor = (question: Question) => {
    const Icon = questionTypes.find(t => t.value === question.type)?.icon || FileText;

    return (
      <Card key={question.id} className={`mb-4 ${activeQuestion === question.id ? 'ring-2 ring-blue-500' : ''}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon className="w-5 h-5 text-gray-600" />
              <Badge variant="outline">
                {questionTypes.find(t => t.value === question.type)?.label}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => moveQuestion(question.id, 'up')}
                disabled={survey.questions.indexOf(question) === 0}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => moveQuestion(question.id, 'down')}
                disabled={survey.questions.indexOf(question) === survey.questions.length - 1}
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveQuestion(activeQuestion === question.id ? null : question.id)}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteQuestion(question.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {activeQuestion === question.id ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Question Title
                </label>
                <Input
                  value={question.title}
                  onChange={(e) => updateQuestion(question.id, { title: e.target.value })}
                  placeholder="Enter question title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <Input
                  value={question.description || ''}
                  onChange={(e) => updateQuestion(question.id, { description: e.target.value })}
                  placeholder="Enter question description"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`required-${question.id}`}
                  checked={question.required}
                  onChange={(e) => updateQuestion(question.id, { required: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor={`required-${question.id}`} className="text-sm text-gray-700">
                  Required question
                </label>
              </div>

              {question.type === 'multiple-choice' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Options
                  </label>
                  <div className="space-y-2">
                    {question.options?.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          value={option}
                          onChange={(e) => updateOption(question.id, index, e.target.value)}
                          placeholder={`Option ${index + 1}`}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeOption(question.id, index)}
                          disabled={question.options!.length <= 2}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addOption(question.id)}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Option
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">
                {question.title}
                {question.required && <span className="text-red-500 ml-1">*</span>}
              </h3>
              {question.description && (
                <p className="text-sm text-gray-600">{question.description}</p>
              )}
              
              {question.type === 'text' && (
                <Input placeholder="Short answer text" disabled />
              )}
              {question.type === 'textarea' && (
                <textarea 
                  className="w-full p-2 border border-gray-300 rounded-md" 
                  rows={3} 
                  placeholder="Long answer text" 
                  disabled 
                />
              )}
              {question.type === 'multiple-choice' && (
                <div className="space-y-2">
                  {question.options?.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input type="radio" disabled />
                      <span className="text-sm">{option}</span>
                    </div>
                  ))}
                </div>
              )}
              {question.type === 'rating' && (
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <Star key={rating} className="w-6 h-6 text-gray-300" />
                  ))}
                </div>
              )}
              {question.type === 'yes-no' && (
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input type="radio" disabled />
                    <span>Yes</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" disabled />
                    <span>No</span>
                  </label>
                </div>
              )}
              {question.type === 'date' && (
                <Input type="date" disabled />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // Show loading screen during initial load
  if (initialLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-[#2E7D32] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Survey Builder...</h2>
            <p className="text-gray-600">Fetching outlets and survey data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Temporarily hide the Survey Builder
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="text-center py-12">
        <div className="flex items-center justify-center mb-6">
          <Button 
            variant="outline" 
            onClick={() => router.push('/admin/surveys')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Surveys
          </Button>
        </div>
        
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-12">
            <div className="text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Survey Builder Temporarily Unavailable
              </h1>
              <p className="text-gray-600 mb-6">
                We're currently working on improvements to the survey builder. 
                This feature will be back online soon.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-700 text-sm">
                  In the meantime, you can still view and manage existing surveys from the main surveys page.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}