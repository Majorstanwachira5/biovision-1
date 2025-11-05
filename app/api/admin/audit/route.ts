import { NextRequest, NextResponse } from 'next/server';
import { auditService } from '@/lib/api/externalApiService';

// GET /api/admin/audit - Get audit logs with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const userId = searchParams.get('userId') || undefined;
    const action = searchParams.get('action') || undefined;
    const resource = searchParams.get('resource') || undefined;
    const severity = searchParams.get('severity') || undefined;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;

    const logs = await auditService.getLogs({
      page,
      limit,
      userId,
      action,
      resource,
      severity,
      startDate,
      endDate
    });

    return NextResponse.json({
      success: true,
      data: logs
    });

  } catch (error: any) {
    console.error('Audit API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch audit logs'
    }, { status: 500 });
  }
}

// POST /api/admin/audit - Create audit log
export async function POST(request: NextRequest) {
  try {
    const logData = await request.json();
    
    const newLog = await auditService.createLog(logData);

    return NextResponse.json({
      success: true,
      data: newLog
    });

  } catch (error: any) {
    console.error('Create audit log API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to create audit log'
    }, { status: 500 });
  }
}