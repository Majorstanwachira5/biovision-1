import { NextRequest, NextResponse } from 'next/server';
import { biovisionApi } from '@/lib/api-config';

export async function GET(request: NextRequest) {
  try {
    console.log('[TOP-PERFORMING] Fetching top performing content...');
    
    // Get top performing content using the existing method
    const topContent = await biovisionApi.getTopPerformingContent();
    
    console.log('[TOP-PERFORMING] Retrieved content:', topContent);

    return NextResponse.json({
      success: true,
      data: topContent.data || topContent,
      count: (topContent.data || topContent).length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[TOP-PERFORMING] Error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch top performing content',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}