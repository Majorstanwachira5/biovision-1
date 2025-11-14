import {
  CreateUserRequest,
  PermissionListResponse,
  RoleListResponse,
  UpdateUserRequest,
  UserListResponse,
  UserQueryParams,
  UserServiceError,
  UserServiceUser,
} from "@/types/userService";
import { NextRequest, NextResponse } from "next/server";

// Environment variables
const USER_SERVICE_BASE_URL = process.env.USER_SERVICE_BASE_URL;
const USER_SERVICE_API_KEY = process.env.USER_SERVICE_API_KEY;
const USER_SERVICE_AUTH_HEADER =
  process.env.USER_SERVICE_AUTH_HEADER || "x-api-key";

if (!USER_SERVICE_BASE_URL || !USER_SERVICE_API_KEY) {
  console.warn("USER_SERVICE_BASE_URL or USER_SERVICE_API_KEY not configured");
}

// Helper function to create headers for User Service requests
function createUserServiceHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (USER_SERVICE_API_KEY) {
    if (USER_SERVICE_AUTH_HEADER === "Authorization") {
      headers["Authorization"] = `Bearer ${USER_SERVICE_API_KEY}`;
    } else {
      headers[USER_SERVICE_AUTH_HEADER] = USER_SERVICE_API_KEY;
    }
  }

  return headers;
}

// Helper function to make requests to User Service
async function userServiceRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T | null> {
  if (!USER_SERVICE_BASE_URL || !USER_SERVICE_API_KEY) {
    console.warn("User Service not configured, returning null");
    return null;
  }

  try {
    const url = `${USER_SERVICE_BASE_URL}${endpoint}`;
    console.log(`Making request to User Service: ${url}`);

    const response = await fetch(url, {
      ...options,
      headers: {
        ...createUserServiceHeaders(),
        ...options.headers,
      },
      // Add timeout
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`User Service error ${response.status}:`, errorText);

      // Try to parse error as JSON
      try {
        const errorData = JSON.parse(errorText) as UserServiceError;
        throw new Error(
          `User Service error: ${errorData.message || errorText}`
        );
      } catch {
        throw new Error(`User Service error: ${response.status} ${errorText}`);
      }
    }

    const data = await response.json();
    console.log("User Service response received");
    return data;
  } catch (error) {
    console.error("User Service request failed:", error);
    return null;
  }
}

// GET handler - supports multiple operations based on query params
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const operation = searchParams.get("operation");

    switch (operation) {
      case "users": {
        // Get users with optional filtering
        const params: UserQueryParams = {
          page: searchParams.get("page")
            ? parseInt(searchParams.get("page")!)
            : 1,
          limit: searchParams.get("limit")
            ? parseInt(searchParams.get("limit")!)
            : 20,
          role: searchParams.get("role") as any,
          status: searchParams.get("status") as any,
          search: searchParams.get("search") || undefined,
          sortBy: (searchParams.get("sortBy") as any) || "createdAt",
          sortOrder: (searchParams.get("sortOrder") as any) || "desc",
        };

        // Build query string for User Service
        const queryString = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryString.append(key, value.toString());
          }
        });

        const data = await userServiceRequest<UserListResponse>(
          `/api/users?${queryString.toString()}`
        );

        if (!data) {
          // Return error if User Service is unavailable
          return NextResponse.json(
            { error: "User Service unavailable" },
            { status: 503 }
          );
        }

        return NextResponse.json(data);
      }

      case "roles": {
        const data = await userServiceRequest<RoleListResponse>("/api/roles");

        if (!data) {
          return NextResponse.json(
            { error: "User Service unavailable" },
            { status: 503 }
          );
        }

        return NextResponse.json(data);
      }

      case "permissions": {
        const data = await userServiceRequest<PermissionListResponse>(
          "/api/permissions"
        );

        if (!data) {
          return NextResponse.json(
            { error: "User Service unavailable" },
            { status: 503 }
          );
        }

        return NextResponse.json(data);
      }

      case "user": {
        // Get single user by ID
        const userId = searchParams.get("id");
        if (!userId) {
          return NextResponse.json(
            { error: "User ID is required" },
            { status: 400 }
          );
        }

        const data = await userServiceRequest<UserServiceUser>(
          `/api/users/${userId}`
        );

        if (!data) {
          return NextResponse.json(
            { error: "User not found or User Service unavailable" },
            { status: 404 }
          );
        }

        return NextResponse.json(data);
      }

      default: {
        return NextResponse.json(
          {
            error:
              "Invalid operation. Supported operations: users, roles, permissions, user",
          },
          { status: 400 }
        );
      }
    }
  } catch (error) {
    console.error("User Service proxy error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST handler - Create new user
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const operation = searchParams.get("operation");

    if (operation !== "create-user") {
      return NextResponse.json(
        { error: "Invalid operation. Use operation=create-user" },
        { status: 400 }
      );
    }

    const body: CreateUserRequest = await request.json();

    // Validate required fields
    if (!body.email || !body.firstName || !body.lastName || !body.role) {
      return NextResponse.json(
        { error: "Missing required fields: email, firstName, lastName, role" },
        { status: 400 }
      );
    }

    const data = await userServiceRequest<UserServiceUser>("/api/users", {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (!data) {
      return NextResponse.json(
        { error: "Failed to create user or User Service unavailable" },
        { status: 503 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("User creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT handler - Update user
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const operation = searchParams.get("operation");

    if (operation !== "update-user") {
      return NextResponse.json(
        { error: "Invalid operation. Use operation=update-user" },
        { status: 400 }
      );
    }

    const body: UpdateUserRequest = await request.json();

    if (!body.id) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const { id, ...updateData } = body;

    const data = await userServiceRequest<UserServiceUser>(`/api/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(updateData),
    });

    if (!data) {
      return NextResponse.json(
        { error: "Failed to update user or User Service unavailable" },
        { status: 503 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("User update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE handler - Delete user
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("id");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const success = await userServiceRequest<{ success: boolean }>(
      `/api/users/${userId}`,
      {
        method: "DELETE",
      }
    );

    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete user or User Service unavailable" },
        { status: 503 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("User deletion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
