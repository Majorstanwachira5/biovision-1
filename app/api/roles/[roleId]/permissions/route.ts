import { API_CONFIG } from "@/lib/api-config";
import { NextRequest, NextResponse } from "next/server";

type RouteParams = {
  params: Promise<{ roleId: string }>;
};

// Update role permissions
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { roleId } = await params;
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const { permissions } = await request.json();

    console.log(
      `[ROLE-PERMISSIONS-API] Updating permissions for role ${roleId}:`,
      permissions
    );

    const response = await fetch(
      `${API_CONFIG.USER_SERVICE.BASE_URL}/roles/${roleId}/permissions`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_CONFIG.USER_SERVICE.API_KEY,
          Authorization: authHeader,
        },
        body: JSON.stringify({ permissions }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `[ROLE-PERMISSIONS-API] Failed to update permissions: ${response.status}`,
        errorText
      );
      return NextResponse.json(
        { error: "Failed to update role permissions" },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log(
      `[ROLE-PERMISSIONS-API] Successfully updated role ${roleId} permissions`
    );

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("[ROLE-PERMISSIONS-API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Get role permissions
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { roleId } = await params;
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_CONFIG.USER_SERVICE.BASE_URL}/roles/${roleId}/permissions`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_CONFIG.USER_SERVICE.API_KEY,
          Authorization: authHeader,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `[ROLE-PERMISSIONS-API] Failed to fetch role permissions: ${response.status}`,
        errorText
      );
      return NextResponse.json(
        { error: "Failed to fetch role permissions" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("[ROLE-PERMISSIONS-API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Delete role permissions
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { roleId } = await params;
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_CONFIG.USER_SERVICE.BASE_URL}/roles/${roleId}/permissions`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_CONFIG.USER_SERVICE.API_KEY,
          Authorization: authHeader,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `[ROLE-PERMISSIONS-API] Failed to delete role permissions: ${response.status}`,
        errorText
      );
      return NextResponse.json(
        { error: "Failed to delete role permissions" },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log(
      `[ROLE-PERMISSIONS-API] Successfully deleted role ${roleId} permissions`
    );

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("[ROLE-PERMISSIONS-API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
