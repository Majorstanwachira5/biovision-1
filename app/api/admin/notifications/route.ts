import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/api/externalApiService';

// GET /api/admin/notifications - Get notifications with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const userId = searchParams.get('userId') || undefined;
    const type = searchParams.get('type') || undefined;
    const read = searchParams.get('read') ? searchParams.get('read') === 'true' : undefined;

    const notifications = await notificationService.getNotifications({
      page,
      limit,
      userId,
      type,
      read
    });

    return NextResponse.json({
      success: true,
      data: notifications
    });

  } catch (error: any) {
    console.error('Notifications API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch notifications'
    }, { status: 500 });
  }
}

// POST /api/admin/notifications - Create notification
export async function POST(request: NextRequest) {
  try {
    const notificationData = await request.json();
    
    const newNotification = await notificationService.createNotification(notificationData);

    return NextResponse.json({
      success: true,
      data: newNotification
    });

  } catch (error: any) {
    console.error('Create notification API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to create notification'
    }, { status: 500 });
  }
}