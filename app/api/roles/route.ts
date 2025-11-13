import { NextRequest, NextResponse } from "next/server";

const USER_SERVICE_BASE_URL = "http://139.59.165.92:3010/api/userservice/v1";
const USER_SERVICE_API_KEY =
  "GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==";

interface RouteContext {
  params: {
    roleId: string;
  };
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    console.log("[API-PERMISSIONS] Fetching permissions...");

    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const { roleId } = context.params;

    const response = await fetch(
      `${USER_SERVICE_BASE_URL}/roles/${roleId}/permissions`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-api-key": USER_SERVICE_API_KEY,
          Authorization: authHeader,
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    console.log(`[API-PERMISSIONS] Response: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[API-PERMISSIONS] Error:", errorText);
      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("[API-PERMISSIONS] Permissions fetched successfully");
    return NextResponse.json(data);
  } catch (error) {
    console.error("[API-PERMISSIONS] Server error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[API-ROLES] Creating role...");

    // Get authorization token from request headers
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const body = await request.text();

    const response = await fetch(`${USER_SERVICE_BASE_URL}/roles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-api-key": USER_SERVICE_API_KEY,
        Authorization: authHeader,
      },
      body: body,
      signal: AbortSignal.timeout(15000),
    });

    console.log(`[API-ROLES] Create role response: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[API-ROLES] Create role error:", errorText);
      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("[API-ROLES] Role created successfully");

    return NextResponse.json(data);
  } catch (error) {
    console.error("[API-ROLES] Create role server error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log("[API-ROLES] Deleting role...");

    // Get authorization token from request headers
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    // Get role ID from URL
    const url = new URL(request.url);
    const roleId = url.searchParams.get("id");

    if (!roleId) {
      return NextResponse.json({ error: "Role ID required" }, { status: 400 });
    }

    const response = await fetch(`${USER_SERVICE_BASE_URL}/roles/${roleId}`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        "x-api-key": USER_SERVICE_API_KEY,
        Authorization: authHeader,
      },
      signal: AbortSignal.timeout(15000),
    });

    console.log(`[API-ROLES] Delete role response: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[API-ROLES] Delete role error:", errorText);
      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("[API-ROLES] Role deleted successfully");

    return NextResponse.json(data);
  } catch (error) {
    console.error("[API-ROLES] Delete role server error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
