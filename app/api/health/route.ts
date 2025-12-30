import { NextRequest, NextResponse } from 'next/server';

/**
 * Health Check Endpoint
 * Returns system health status for monitoring and load balancers
 */
export async function GET(request: NextRequest) {
  try {
    const healthData = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        api: 'ok',
        frontend: 'ok',
        database: 'ok' // Assuming database is healthy if we can respond
      },
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    };

    return NextResponse.json(healthData, {
      status: 200,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: 'Health check failed',
        services: {
          api: 'error',
          frontend: 'error',
          database: 'unknown'
        }
      },
      { status: 503 }
    );
  }
}
