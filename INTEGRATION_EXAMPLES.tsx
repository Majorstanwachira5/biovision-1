/**
 * Complete Integration Examples
 * Copy-paste ready code for integrating API services into CRM pages
 */

// ============================================================================
// EXAMPLE 1: Products Management Page
// ============================================================================

'use client';
import { useApiMutation, useAuditLogs, useComments, useContentById, useProducts, useStats } from '@/hooks/useApi';
import { authService, commentService, eventService, mediaService, productService, surveyService } from '@/lib/services';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ProductsManagementPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useProducts({ page, limit: 20 });
  const deleteMutation = useApiMutation(productService.deleteProduct);
  const createMutation = useApiMutation(productService.createProduct);

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteMutation.mutate(id);
      refetch();
    } catch (error) {
      alert('Failed to delete product');
    }
  }

  async function handleCreate(formData: any) {
    try {
      await createMutation.mutate({
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
      });
      refetch();
    } catch (error) {
      alert('Failed to create product');
    }
  }

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Products</h1>

      <div className="grid gap-4">
        {data?.data.map(product => (
          <div key={product.id} className="border p-4 rounded">
            <h3 className="font-bold">{product.name}</h3>
            <p>{product.description}</p>
            <p className="text-lg">${product.price}</p>
            <p>Stock: {product.stock}</p>
            <button
              onClick={() => handleDelete(product.id)}
              className="bg-red-500 text-white px-4 py-2 rounded mt-2"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Previous
        </button>
        <span className="px-4 py-2">Page {page}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={!data?.data.length}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Next
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// EXAMPLE 2: Event Creation Form
// ============================================================================

'use client';

export function EventCreationForm() {
  const [imageUrl, setImageUrl] = useState('');
  const createEvent = useApiMutation(eventService.createEvent);
  const uploadMedia = useApiMutation((params: { file: File; category: string }) =>
    mediaService.uploadFile(params.file, params.category)
  );

  async function handleImageUpload(file: File) {
    try {
      const result = await uploadMedia.mutate({ file, category: 'event' });
      setImageUrl(result.url);
    } catch (error) {
      alert('Failed to upload image');
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createEvent.mutate({
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        start_date: formData.get('start_date') as string,
        end_date: formData.get('end_date') as string,
        location: formData.get('location') as string,
        image_url: imageUrl,
        max_attendees: parseInt(formData.get('max_attendees') as string),
      });
      alert('Event created successfully!');
    } catch (error) {
      alert('Failed to create event');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Create Event</h1>

      <div className="mb-4">
        <label className="block mb-2">Title</label>
        <input
          name="title"
          required
          className="w-full border p-2 rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">Description</label>
        <textarea
          name="description"
          required
          className="w-full border p-2 rounded"
          rows={4}
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">Start Date</label>
        <input
          name="start_date"
          type="datetime-local"
          required
          className="w-full border p-2 rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">End Date</label>
        <input
          name="end_date"
          type="datetime-local"
          className="w-full border p-2 rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">Location</label>
        <input
          name="location"
          className="w-full border p-2 rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">Max Attendees</label>
        <input
          name="max_attendees"
          type="number"
          className="w-full border p-2 rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">Event Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImageUpload(file);
          }}
          className="w-full border p-2 rounded"
        />
        {imageUrl && <img src={imageUrl} alt="Preview" className="mt-2 max-w-xs" />}
      </div>

      <button
        type="submit"
        disabled={createEvent.loading}
        className="bg-blue-500 text-white px-6 py-2 rounded"
      >
        {createEvent.loading ? 'Creating...' : 'Create Event'}
      </button>
    </form>
  );
}

// ============================================================================
// EXAMPLE 3: Dashboard with Statistics
// ============================================================================

'use client';

export function DashboardPage() {
  const { data, loading, error } = useStats();

  if (loading) return <div>Loading statistics...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={data?.total_users || 0}
          icon="👥"
        />
        <StatCard
          title="Total Products"
          value={data?.total_products || 0}
          icon="📦"
        />
        <StatCard
          title="Total Outlets"
          value={data?.total_outlets || 0}
          icon="🏪"
        />
        <StatCard
          title="Total Events"
          value={data?.total_events || 0}
          icon="📅"
        />
        <StatCard
          title="Total Content"
          value={data?.total_content || 0}
          icon="📝"
        />
        <StatCard
          title="Total Surveys"
          value={data?.total_surveys || 0}
          icon="📊"
        />
        <StatCard
          title="Total Newsletters"
          value={data?.total_newsletters || 0}
          icon="📧"
        />
        <StatCard
          title="Total Farmers"
          value={data?.total_farmers || 0}
          icon="🌾"
        />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: string }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold mt-2">{value.toLocaleString()}</p>
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
    </div>
  );
}

// ============================================================================
// EXAMPLE 4: Survey Builder
// ============================================================================

'use client';

export function SurveyBuilder() {
  const [questions, setQuestions] = useState<any[]>([]);
  const createSurvey = useApiMutation(surveyService.createSurvey);
  const addQuestion = useApiMutation((params: { surveyId: string; data: any }) =>
    surveyService.addQuestion(params.surveyId, params.data)
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      // Create survey
      const survey = await createSurvey.mutate({
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        start_date: formData.get('start_date') as string,
        end_date: formData.get('end_date') as string,
      });

      // Add questions
      for (const question of questions) {
        await addQuestion.mutate({
          surveyId: survey.id,
          data: {
            question_text: question.text,
            question_type: question.type,
            options: question.options,
            required: question.required,
            order: question.order,
          },
        });
      }

      alert('Survey created successfully!');
    } catch (error) {
      alert('Failed to create survey');
    }
  }

  function addNewQuestion() {
    setQuestions([
      ...questions,
      {
        text: '',
        type: 'text',
        options: [],
        required: false,
        order: questions.length,
      },
    ]);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Create Survey</h1>

      <div className="mb-4">
        <label className="block mb-2">Survey Title</label>
        <input
          name="title"
          required
          className="w-full border p-2 rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2">Description</label>
        <textarea
          name="description"
          className="w-full border p-2 rounded"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block mb-2">Start Date</label>
          <input
            name="start_date"
            type="date"
            className="w-full border p-2 rounded"
          />
        </div>
        <div>
          <label className="block mb-2">End Date</label>
          <input
            name="end_date"
            type="date"
            className="w-full border p-2 rounded"
          />
        </div>
      </div>

      <div className="mb-4">
        <h2 className="text-xl font-bold mb-2">Questions</h2>
        {questions.map((q, index) => (
          <div key={index} className="border p-4 rounded mb-2">
            <input
              placeholder="Question text"
              value={q.text}
              onChange={(e) => {
                const newQuestions = [...questions];
                newQuestions[index].text = e.target.value;
                setQuestions(newQuestions);
              }}
              className="w-full border p-2 rounded mb-2"
            />
            <select
              value={q.type}
              onChange={(e) => {
                const newQuestions = [...questions];
                newQuestions[index].type = e.target.value;
                setQuestions(newQuestions);
              }}
              className="border p-2 rounded"
            >
              <option value="text">Text</option>
              <option value="multiple_choice">Multiple Choice</option>
              <option value="checkbox">Checkbox</option>
              <option value="rating">Rating</option>
            </select>
          </div>
        ))}
        <button
          type="button"
          onClick={addNewQuestion}
          className="bg-gray-200 px-4 py-2 rounded"
        >
          Add Question
        </button>
      </div>

      <button
        type="submit"
        disabled={createSurvey.loading}
        className="bg-blue-500 text-white px-6 py-2 rounded"
      >
        {createSurvey.loading ? 'Creating...' : 'Create Survey'}
      </button>
    </form>
  );
}

// ============================================================================
// EXAMPLE 5: Content Management with Comments
// ============================================================================

'use client';

export function ContentDetailPage({ contentId }: { contentId: string }) {
  const { data: content, loading: contentLoading } = useContentById(contentId);
  const { data: comments, loading: commentsLoading, refetch } = useComments(contentId);
  const createComment = useApiMutation((params: { contentId: string; data: any }) =>
    commentService.createComment(params.contentId, params.data)
  );

  async function handleCommentSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      await createComment.mutate({
        contentId,
        data: {
          content: formData.get('comment') as string,
        },
      });
      refetch();
      e.currentTarget.reset();
    } catch (error) {
      alert('Failed to post comment');
    }
  }

  if (contentLoading) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <article className="mb-8">
        <h1 className="text-3xl font-bold mb-4">{content?.title}</h1>
        {content?.featured_image && (
          <img
            src={content.featured_image}
            alt={content.title}
            className="w-full rounded-lg mb-4"
          />
        )}
        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: content?.body || '' }}
        />
      </article>

      <div className="border-t pt-8">
        <h2 className="text-2xl font-bold mb-4">Comments</h2>

        <form onSubmit={handleCommentSubmit} className="mb-6">
          <textarea
            name="comment"
            placeholder="Write a comment..."
            required
            className="w-full border p-3 rounded"
            rows={3}
          />
          <button
            type="submit"
            disabled={createComment.loading}
            className="bg-blue-500 text-white px-4 py-2 rounded mt-2"
          >
            {createComment.loading ? 'Posting...' : 'Post Comment'}
          </button>
        </form>

        {commentsLoading ? (
          <div>Loading comments...</div>
        ) : (
          <div className="space-y-4">
            {comments?.map(comment => (
              <div key={comment.id} className="border p-4 rounded">
                <p>{comment.content}</p>
                <p className="text-sm text-gray-500 mt-2">
                  {new Date(comment.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// EXAMPLE 6: Audit Logs Viewer
// ============================================================================

'use client';

export function AuditLogsPage() {
  const [filters, setFilters] = useState({
    action: '',
    resource: '',
    page: 1,
    limit: 50,
  });

  const { data, loading, error } = useAuditLogs(filters);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Audit Logs</h1>

      <div className="mb-4 flex gap-4">
        <select
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
        </select>

        <select
          value={filters.resource}
          onChange={(e) => setFilters({ ...filters, resource: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="">All Resources</option>
          <option value="product">Product</option>
          <option value="event">Event</option>
          <option value="content">Content</option>
        </select>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div>Error: {error}</div>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 text-left">User</th>
              <th className="p-2 text-left">Action</th>
              <th className="p-2 text-left">Resource</th>
              <th className="p-2 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {data?.data.map(log => (
              <tr key={log.id} className="border-t">
                <td className="p-2">{log.user_id}</td>
                <td className="p-2">{log.action}</td>
                <td className="p-2">{log.resource}</td>
                <td className="p-2">
                  {new Date(log.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ============================================================================
// EXAMPLE 7: Login Page
// ============================================================================

'use client';

export function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      await authService.login({ email, password });
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  function handleGoogleLogin() {
    window.location.href = authService.getGoogleLoginUrl();
  }

  function handleFacebookLogin() {
    window.location.href = authService.getFacebookLoginUrl();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-2">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full border p-2 rounded"
            />
          </div>

          <div className="mb-6">
            <label className="block mb-2">Password</label>
            <input
              name="password"
              type="password"
              required
              className="w-full border p-2 rounded"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6">
          <div className="text-center text-gray-500 mb-4">Or login with</div>
          <div className="flex gap-4">
            <button
              onClick={handleGoogleLogin}
              className="flex-1 border py-2 rounded hover:bg-gray-50"
            >
              Google
            </button>
            <button
              onClick={handleFacebookLogin}
              className="flex-1 border py-2 rounded hover:bg-gray-50"
            >
              Facebook
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
