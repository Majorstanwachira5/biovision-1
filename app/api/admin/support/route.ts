import { NextRequest, NextResponse } from 'next/server';
import { supportService } from '@/lib/api/externalApiService';

// GET /api/admin/support - Get support tickets with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || undefined;
    const priority = searchParams.get('priority') || undefined;
    const userId = searchParams.get('userId') || undefined;

    const tickets = await supportService.getTickets({
      page,
      limit,
      status,
      priority,
      userId
    });

    return NextResponse.json({
      success: true,
      data: tickets
    });

  } catch (error: any) {
    console.error('Support API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch support tickets'
    }, { status: 500 });
  }
}

// POST /api/admin/support - Create support ticket
export async function POST(request: NextRequest) {
  try {
    const ticketData = await request.json();
    
    const newTicket = await supportService.createTicket(ticketData);

    return NextResponse.json({
      success: true,
      data: newTicket
    });

  } catch (error: any) {
    console.error('Create support ticket API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to create support ticket'
    }, { status: 500 });
  }
}