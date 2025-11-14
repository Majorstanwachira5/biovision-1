import { NextRequest, NextResponse } from "next/server";

const USER_SERVICE_BASE_URL =
  "https://biovision-user-service:3010/api/userservice/v1";
const USER_SERVICE_API_KEY =
  "GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==";

export async function GET(request: NextRequest) {
  try {
    console.log("[API-USERS] Fetching users from User Service...");

    // Get authorization token from request headers
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header required" },
        { status: 401 }
      );
    }

    const response = await fetch(`${USER_SERVICE_BASE_URL}/users`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-api-key": USER_SERVICE_API_KEY,
        Authorization: authHeader,
      },
      signal: AbortSignal.timeout(15000),
    });

    console.log(`[API-USERS] User Service response: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[API-USERS] User Service error:", errorText);
      return NextResponse.json(
        { error: `User Service error: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log(`[API-USERS] Fetched ${data.users?.length || 0} users`);

    return NextResponse.json(data);
  } catch (error) {
    console.error("[API-USERS] Server error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
