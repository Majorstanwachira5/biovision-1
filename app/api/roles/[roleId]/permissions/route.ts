import { NextRequest, NextResponse } from "next/server";

const USER_SERVICE_BASE_URL = "http://139.59.165.92:3010/api/userservice/v1";
const USER_SERVICE_API_KEY =
  "GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roleId: string }> }
) {
  const { roleId } = await params;

  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    if (!roleId) {
      return NextResponse.json(
        { error: "Missing roleId parameter" },
        { status: 400 }
      );
    }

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

    if (!response.ok) {
      const text = await response.text();

      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: text },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Internal server error",
        details: err instanceof Error ? err.message : "Unknown",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ roleId: string }> }
) {
  const { roleId } = await params;

  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    if (!roleId) {
      return NextResponse.json(
        { error: "Missing roleId parameter" },
        { status: 400 }
      );
    }

    const { permissions } = await request.json();
    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        { error: "'permissions' must be an array" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${USER_SERVICE_BASE_URL}/roles/${roleId}/permissions`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": USER_SERVICE_API_KEY,
          Authorization: authHeader,
        },
        body: JSON.stringify({ permissions }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: text },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Internal server error",
        details: err instanceof Error ? err.message : "Unknown",
      },
      { status: 500 }
    );
  }
}
