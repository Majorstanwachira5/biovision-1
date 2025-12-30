import { NextRequest, NextResponse } from 'next/server';

/**
 * Content Management API
 * Handles CRUD operations for content management
 */

// Mock content data (in production, this would be from database)
const mockContent = [
  {
    id: '1',
    title: 'Organic Farming Best Practices',
    content: 'Learn about sustainable organic farming techniques...',
    type: 'article',
    status: 'published',
    category: 'learning',
    slug: 'organic-farming-best-practices',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    author: 'Admin'
  },
  {
    id: '2',
    title: 'Seasonal Crop Planning',
    content: 'Plan your crops according to seasons for maximum yield...',
    type: 'guide',
    status: 'published',
    category: 'planning',
    slug: 'seasonal-crop-planning',
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z',
    author: 'Expert'
  }
];

// Simple token validation helper
function isValidToken(authHeader: string | null): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.substring(7);
  return token && token.length > 10; // Basic validation
}

/**
 * GET /api/content - Get all content
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const type = searchParams.get('type');

    let filteredContent = [...mockContent];

    // Apply filters
    if (category) {
      filteredContent = filteredContent.filter(item => item.category === category);
    }
    if (status) {
      filteredContent = filteredContent.filter(item => item.status === status);
    }
    if (type) {
      filteredContent = filteredContent.filter(item => item.type === type);
    }

    return NextResponse.json(filteredContent, { status: 200 });
  } catch (error) {
    console.error('Error fetching content:', error);
    return NextResponse.json(
      { error: 'Failed to fetch content' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/content - Create new content
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');

    if (!isValidToken(authHeader)) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Valid authentication required' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();

    // Validate required fields
    if (!body.title || !body.content) {
      return NextResponse.json(
        {
          error: 'Validation Error',
          message: 'Title and content are required fields',
          required: ['title', 'content']
        },
        { status: 400 }
      );
    }

    // Create new content item
    const newContent = {
      id: Date.now().toString(),
      title: body.title,
      content: body.content,
      type: body.type || 'article',
      status: body.status || 'draft',
      category: body.category || 'general',
      slug: body.slug || body.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: 'farmer@biovision.com'
    };

    // In production, this would save to database
    mockContent.push(newContent);

    return NextResponse.json({
      success: true,
      message: 'Content created successfully',
      data: newContent
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating content:', error);

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          error: 'Invalid JSON',
          message: 'Request body must be valid JSON'
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: 'Failed to create content'
      },
      { status: 500 }
    );
  }
}
