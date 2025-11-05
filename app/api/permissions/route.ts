import { NextRequest, NextResponse } from 'next/server';

const USER_SERVICE_BASE_URL = 'http://139.59.165.92:3010/api/userservice/v1';
const USER_SERVICE_API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

// Helper functions for permission transformation
function getPermissionModule(title: string): string {
  const parts = title.split(':');
  return parts[0] || 'general';
}

function formatPermissionName(title: string): string {
  const parts = title.split(':');
  if (parts.length !== 2) return title;
  
  const [module, action] = parts;
  const actionMap: Record<string, string> = {
    'create': 'Create',
    'view': 'View',
    'list': 'List',
    'update': 'Edit',
    'delete': 'Delete',
    'manage': 'Manage',
    'manage_variants': 'Manage Variants',
    'manage_roles': 'Manage Roles',
    'manage_permissions': 'Manage Permissions',
    'manage_subscribers': 'Manage Subscribers',
    'register': 'Register',
    'config': 'Configure',
    'monitoring': 'Monitor',
    'publish': 'Publish',
    'moderate': 'Moderate',
    'respond': 'Respond',
    'analyze': 'Analyze',
    'send': 'Send',
    'analytics': 'Analytics',
    'export': 'Export',
    'dashboard': 'Dashboard',
    'report': 'Report',
    'refunds': 'Refunds',
    'receive': 'Receive',
    'upload': 'Upload',
    'basic': 'Basic',
    'advanced': 'Advanced',
    'admin': 'Admin',
    'local': 'Local'
  };
  
  const moduleMap: Record<string, string> = {
    'apiKeys': 'API Keys',
    'admin_users': 'Admin Users',
    'newsletters': 'Newsletters'
  };
  
  const formattedAction = actionMap[action] || action.charAt(0).toUpperCase() + action.slice(1);
  const formattedModule = moduleMap[module] || module.charAt(0).toUpperCase() + module.slice(1);
  
  return `${formattedAction} ${formattedModule}`;
}

export async function GET(request: NextRequest) {
  try {
    console.log('[API-PERMISSIONS] Fetching permissions from User Service...');
    
    // Get authorization token from request headers
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authorization header required' },
        { status: 401 }
      );
    }

    const response = await fetch(`${USER_SERVICE_BASE_URL}/roles/permissions`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': USER_SERVICE_API_KEY,
        'Authorization': authHeader,
      },
      signal: AbortSignal.timeout(15000),
    });

    console.log(`[API-PERMISSIONS] User Service response: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[API-PERMISSIONS] User Service error:', errorText);
      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const rawPermissions = await response.json();
    console.log(`[API-PERMISSIONS] Fetched ${rawPermissions.length || 0} raw permissions`);

    // Transform the User Service permissions into the expected format
    const transformedPermissions = rawPermissions.map((perm: any) => ({
      id: perm.title,           // Use title as id (e.g., "users:view")
      name: formatPermissionName(perm.title),  // Convert to readable name
      module: getPermissionModule(perm.title), // Extract module from title
      description: perm.description || `Permission to ${perm.title.replace(':', ' ')}`
    }));

    console.log(`[API-PERMISSIONS] Transformed ${transformedPermissions.length} permissions`);
    
    return NextResponse.json({ permissions: transformedPermissions });
  } catch (error) {
    console.error('[API-PERMISSIONS] Server error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}