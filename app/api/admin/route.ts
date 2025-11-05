import { NextRequest, NextResponse } from 'next/server';
import { userService, auditService, notificationService, supportService } from '@/lib/api/externalApiService';

// GET /api/admin - Get admin dashboard data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dateRange = searchParams.get('dateRange') || '7d';
    const userStatus = searchParams.get('userStatus') || 'all';
    const auditSeverity = searchParams.get('auditSeverity') || 'all';
    const notificationType = searchParams.get('notificationType') || 'all';
    const ticketStatus = searchParams.get('ticketStatus') || 'all';

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    switch (dateRange) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
    }

    // Fetch data from external services
    const [usersData, auditData, notificationsData, supportData] = await Promise.allSettled([
      userService.getUsers({ 
        limit: 100,
        status: userStatus !== 'all' ? userStatus : undefined
      }),
      auditService.getLogs({ 
        limit: 10,
        severity: auditSeverity !== 'all' ? auditSeverity : undefined,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      }),
      notificationService.getNotifications({ 
        limit: 10,
        type: notificationType !== 'all' ? notificationType : undefined
      }),
      supportService.getTickets({ 
        limit: 10,
        status: ticketStatus !== 'all' ? ticketStatus : undefined
      })
    ]);

    // Process results
    const users = usersData.status === 'fulfilled' ? usersData.value.users : [];
    const totalUsers = usersData.status === 'fulfilled' ? usersData.value.total : 0;
    const activeUsers = users.filter((u: any) => u.status === 'active').length;

    const auditLogs = auditData.status === 'fulfilled' ? auditData.value.logs : [];
    const totalAuditLogs = auditData.status === 'fulfilled' ? auditData.value.total : 0;

    const notifications = notificationsData.status === 'fulfilled' ? notificationsData.value.notifications : [];
    const totalNotifications = notificationsData.status === 'fulfilled' ? notificationsData.value.total : 0;

    const tickets = supportData.status === 'fulfilled' ? supportData.value.tickets : [];
    const totalSupport = supportData.status === 'fulfilled' ? supportData.value.total : 0;

    // Calculate user growth
    const currentPeriodUsers = users.filter((u: any) => {
      const userDate = new Date(u.createdAt);
      return userDate >= startDate && userDate <= endDate;
    }).length;

    const previousPeriodUsers = users.filter((u: any) => {
      const userDate = new Date(u.createdAt);
      const previousStart = new Date(startDate);
      previousStart.setDate(previousStart.getDate() - (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      return userDate >= previousStart && userDate < startDate;
    }).length;

    const userGrowth = previousPeriodUsers > 0 
      ? ((currentPeriodUsers - previousPeriodUsers) / previousPeriodUsers) * 100 
      : currentPeriodUsers > 0 ? 100 : 0;

    const dashboardData = {
      totalUsers,
      activeUsers,
      totalAuditLogs,
      totalNotifications,
      totalSupport,
      userGrowth: Math.round(userGrowth * 10) / 10,
      recentActivity: auditLogs,
      recentNotifications: notifications,
      recentTickets: tickets,
      filters: {
        dateRange,
        userStatus,
        auditSeverity,
        notificationType,
        ticketStatus
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: dashboardData
    });

  } catch (error: any) {
    console.error('Admin API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch admin dashboard data'
    }, { status: 500 });
  }
}

// POST /api/admin - Perform admin actions
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;

    switch (action) {
      case 'refresh_data':
        // Trigger data refresh
        return NextResponse.json({
          success: true,
          message: 'Data refresh triggered'
        });

      case 'create_user':
        const newUser = await userService.signUp(data);
        return NextResponse.json({
          success: true,
          data: newUser
        });

      case 'update_user':
        const updatedUser = await userService.updateUser(data.userId, data.updates);
        return NextResponse.json({
          success: true,
          data: updatedUser
        });

      case 'create_notification':
        const notification = await notificationService.createNotification(data);
        return NextResponse.json({
          success: true,
          data: notification
        });

      case 'create_ticket':
        const ticket = await supportService.createTicket(data);
        return NextResponse.json({
          success: true,
          data: ticket
        });

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action'
        }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Admin POST API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to perform admin action'
    }, { status: 500 });
  }
}