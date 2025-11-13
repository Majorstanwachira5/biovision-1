import { API_CONFIG } from "@/lib/api-config";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const roleId = params?.roleId;
    if (!roleId) {
      return NextResponse.json(
        { error: "Missing roleId parameter" },
        { status: 400 }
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
      const text = await response.text();
      console.error(
        `[ROLE-PERMISSIONS-API] Failed to fetch role permissions: ${response.status}`,
        text
      );
      return NextResponse.json(
        { error: "Failed to fetch role permissions" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("[ROLE-PERMISSIONS-API] GET Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const roleId = params?.roleId;
    const { permissions } = await request.json();

    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        { error: "'permissions' must be an array" },
        { status: 400 }
      );
    }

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
      const text = await response.text();
      console.error(
        `[ROLE-PERMISSIONS-API] Failed to update permissions: ${response.status}`,
        text
      );
      return NextResponse.json(
        { error: "Failed to update role permissions" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("[ROLE-PERMISSIONS-API] PUT Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
