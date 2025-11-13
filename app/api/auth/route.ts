import { NextRequest, NextResponse } from "next/server";

// WasaaChat User Service Configuration
// Use environment variables with fallbacks
const USER_SERVICE_BASE_URL =
  process.env.USER_SERVICE_URL || "http://139.59.165.92:3010";
const USER_SERVICE_API_KEY =
  process.env.USER_SERVICE_API_KEY ||
  "GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==";

// Get service URLs for fallback logic
const getServiceUrls = () => {
  const urls = [];

  // Always use the configured URL first
  urls.push(USER_SERVICE_BASE_URL);

  // In production, if external IP fails, try localhost as fallback
  if (
    process.env.NODE_ENV === "production" &&
    USER_SERVICE_BASE_URL.includes("139.59.165.92")
  ) {
    urls.push("http://139.59.165.92:3010");
  }

  // Remove duplicates
  return [...new Set(urls)];
};

// Helper function to make requests to WasaaChat User Service
async function userServiceRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T | null> {
  const urlsToTry = getServiceUrls();

  for (const baseUrl of urlsToTry) {
    try {
      const url = `${baseUrl}${endpoint}`;
      console.log(`[AUTH] Attempting request to: ${url}`);

      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-api-key": USER_SERVICE_API_KEY,
          "API-Key": USER_SERVICE_API_KEY,
          Authorization: `Bearer ${USER_SERVICE_API_KEY}`,
          ...options.headers,
        },
        // Add timeout
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `[AUTH] User Service error ${response.status} from ${url}:`,
          errorText
        );

        // If this isn't the last URL, continue to try the next one
        if (baseUrl !== urlsToTry[urlsToTry.length - 1]) {
          console.log(`[AUTH] Trying next URL...`);
          continue;
        }

        // Try to parse error as JSON, fallback to text
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = {
            error: "Authentication failed",
            message: errorText,
            status: response.status,
          };
        }

        return errorData;
      }

      const data = await response.json();
      console.log(`[AUTH] Successful response from: ${url}`);
      return data;
    } catch (error) {
      console.error(`[AUTH] Request failed for ${baseUrl}${endpoint}:`, error);

      // If this isn't the last URL, continue to try the next one
      if (baseUrl !== urlsToTry[urlsToTry.length - 1]) {
        console.log(`[AUTH] Trying next URL due to error...`);
        continue;
      }
    }
  }

  console.error(`[AUTH] All service URLs failed for endpoint: ${endpoint}`);
  return null;
}

// POST handler for authentication operations
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const operation = searchParams.get("operation");

    switch (operation) {
      case "signin": {
        const body = await request.json();

        // Validate required fields
        if (!body.email || !body.password) {
          return NextResponse.json(
            { error: "Email and password are required" },
            { status: 400 }
          );
        }

        // Add required login_type field
        const signinData = {
          ...body,
          login_type: body.login_type || "email",
        };

        const urlsToTry = getServiceUrls();
        console.log(
          `[AUTH] Attempting signin for: ${signinData.email} (type: ${
            signinData.login_type
          }) in ${process.env.NODE_ENV || "development"} mode`
        );
        console.log(`[AUTH] Will try URLs in order:`, urlsToTry);
        console.log(
          `[AUTH] Environment variables: NODE_ENV=${process.env.NODE_ENV}, USER_SERVICE_URL=${process.env.USER_SERVICE_URL}`
        );
        console.log(`[AUTH] Using base URL config: ${USER_SERVICE_BASE_URL}`);
        console.log(
          `[AUTH] API Key present: ${
            USER_SERVICE_API_KEY ? "Yes" : "No"
          } (length: ${USER_SERVICE_API_KEY?.length || 0})`
        );

        // Quick connectivity test before actual signin
        console.log(`[AUTH] Testing connectivity to user service...`);
        for (const baseUrl of urlsToTry) {
          try {
            const testResponse = await fetch(
              `${baseUrl}/api/userservice/v1/health/check`,
              {
                method: "GET",
                headers: {
                  "x-api-key": USER_SERVICE_API_KEY,
                  "API-Key": USER_SERVICE_API_KEY,
                  Authorization: `Bearer ${USER_SERVICE_API_KEY}`,
                },
                signal: AbortSignal.timeout(5000),
              }
            );
            console.log(
              `[AUTH] Health check for ${baseUrl}: ${testResponse.status} ${testResponse.statusText}`
            );
          } catch (error) {
            console.log(
              `[AUTH] Health check failed for ${baseUrl}:`,
              error instanceof Error ? error.message : String(error)
            );
          }
        }

        const response = await userServiceRequest<any>(
          "/api/userservice/v1/auth/signin",
          {
            method: "POST",
            body: JSON.stringify(signinData),
          }
        );

        console.log(
          "User service response received:",
          response ? "Success" : "Failed"
        );

        if (!response) {
          const urlsAttempted = getServiceUrls();
          console.error(
            `[AUTH] No response from user service. Tried URLs:`,
            urlsAttempted
          );
          return NextResponse.json(
            {
              error: "User Service unavailable",
              message:
                "Cannot connect to authentication service. Please try again later.",
              debug:
                process.env.NODE_ENV === "development"
                  ? { urls: urlsAttempted }
                  : undefined,
            },
            { status: 503 }
          );
        }

        // Check for authentication errors from the user service
        if (response.error) {
          console.error(
            "User service auth error:",
            response.message || response.error
          );
          return NextResponse.json(
            {
              error:
                response.message || response.error || "Authentication failed",
            },
            { status: 401 }
          );
        }

        // Transform the response to match our expected format
        if (response && response.user && response.tokens) {
          console.log("Mapping successful authentication response");

          const authResponse = {
            success: true,
            token: response.tokens.access_token,
            refreshToken: response.tokens.refresh_token,
            user: {
              id: response.user.id,
              email: response.user.email,
              firstName: response.user.first_name || "User",
              lastName: response.user.last_name || "",
              role: "admin", // Default role for now
              status: response.user.account_status || "active",
              phone: response.user.phone_number,
              isVerified: response.user.is_verified || false,
              kycStatus: response.user.kyc_status || false,
              profilePhoto: response.user.profile_photo,
              city: response.user.city,
              country: response.user.country,
              roleId: response.user.role_id,
              createdAt: response.user.createdAt,
              updatedAt: response.user.updatedAt,
              lastLogin: response.user.last_login,
            },
            message: response.message || "Login successful",
            expiresIn: 3600, // Default 1 hour
          };

          return NextResponse.json(authResponse);
        }

        return NextResponse.json(response);
      }

      case "signup": {
        const body = await request.json();

        // Validate required fields
        const email = body.email || body.Email;
        const password = body.password || body.Password;
        const firstName = body.firstName || body.first_name || body.FirstName;
        const lastName = body.lastName || body.last_name || body.LastName;

        if (!email || !password || !firstName || !lastName) {
          console.log("[AUTH] Validation failed:", {
            email: !!email,
            password: !!password,
            firstName: !!firstName,
            lastName: !!lastName,
          });
          console.log("[AUTH] Received body:", JSON.stringify(body, null, 2));
          return NextResponse.json(
            {
              success: false,
              error: "Email, password, first name, and last name are required",
            },
            { status: 400 }
          );
        }

        // Role mapping from string names to actual database UUIDs
        const roleMapping: Record<string, string> = {
          super_admin: "2c0c9b69-557a-4d1c-ace3-5655d1543fee",
          admin: "14c97db4-76a3-4d69-90cb-ffdd59b689b1",
          admin_2: "a16eae8a-2faf-4d6d-bada-9f7a664cbdcb",
          super_admin_2: "2b2e4a80-6319-47b9-bb33-a1e129a569ea",
          organizer: "d826ce64-8a9b-47eb-a90e-b80376baac7e",
          outlet_manager: "3fe4dcdf-fc92-4eec-b252-f22b3f4afb93",
          analyst: "82065658-b493-4504-aa1f-039302052a65",
          consumer: "848ef73c-f127-4784-82ab-3d5b8d0c504a",
          producer: "b1c80e0c-300b-48bd-89c6-317480ad6dd3",
          researcher: "b46814f4-4111-4a59-aa47-d8d534f4880b",
          content_manager: "dcc8ff64-07c8-4d69-86c7-173173ec6e4c",
        };

        const roleId = body.roleId || body.role_id || "consumer";
        const actualRoleId = roleMapping[roleId] || roleId;
        console.log(`[AUTH] Mapping role ${roleId} to UUID: ${actualRoleId}`);

        // Convert field names to match API expectations
        const apiData = {
          email: email,
          password: password,
          first_name: firstName,
          last_name: lastName,
          phone_number: body.phoneNumber || body.phone_number || "1234567890",
          country_code: body.countryCode || body.country_code || "+254",
          role_id: actualRoleId,
        };

        console.log(
          "[AUTH] Client signup request data:",
          JSON.stringify(apiData, null, 2)
        );

        const response = await userServiceRequest<any>(
          "/api/userservice/v1/auth/signup",
          {
            method: "POST",
            body: JSON.stringify(apiData),
          }
        );

        console.log(
          "[AUTH] Client signup response:",
          JSON.stringify(response, null, 2)
        );

        if (!response) {
          return NextResponse.json(
            {
              success: false,
              error: "Registration failed or User Service unavailable",
            },
            { status: 400 }
          );
        }

        // Check if response has error
        if (response.error) {
          return NextResponse.json(
            {
              success: false,
              error: response.error,
              message: response.message,
            },
            { status: 400 }
          );
        }

        return NextResponse.json({ success: true, data: response });
      }

      case "admin-signup": {
        const body = await request.json();

        // Validate required fields for admin signup
        const email = body.email || body.Email;
        const password = body.password || body.Password;
        const firstName = body.firstName || body.first_name || body.FirstName;
        const lastName = body.lastName || body.last_name || body.LastName;

        if (!email || !password || !firstName || !lastName) {
          console.log("[AUTH] Admin validation failed:", {
            email: !!email,
            password: !!password,
            firstName: !!firstName,
            lastName: !!lastName,
          });
          console.log("[AUTH] Received body:", JSON.stringify(body, null, 2));
          return NextResponse.json(
            {
              success: false,
              error: "Email, password, first name, and last name are required",
            },
            { status: 400 }
          );
        }

        // Role mapping from string names to actual database UUIDs
        const roleMapping: Record<string, string> = {
          super_admin: "2c0c9b69-557a-4d1c-ace3-5655d1543fee",
          admin: "14c97db4-76a3-4d69-90cb-ffdd59b689b1",
          admin_2: "a16eae8a-2faf-4d6d-bada-9f7a664cbdcb",
          super_admin_2: "2b2e4a80-6319-47b9-bb33-a1e129a569ea",
          organizer: "d826ce64-8a9b-47eb-a90e-b80376baac7e",
          outlet_manager: "3fe4dcdf-fc92-4eec-b252-f22b3f4afb93",
          analyst: "82065658-b493-4504-aa1f-039302052a65",
          consumer: "848ef73c-f127-4784-82ab-3d5b8d0c504a",
          producer: "b1c80e0c-300b-48bd-89c6-317480ad6dd3",
          researcher: "b46814f4-4111-4a59-aa47-d8d534f4880b",
          content_manager: "dcc8ff64-07c8-4d69-86c7-173173ec6e4c",
        };

        const roleId = body.roleId || body.role_id;
        const actualRoleId = roleMapping[roleId] || roleId;
        console.log(`[AUTH] Mapping role ${roleId} to UUID: ${actualRoleId}`);

        // Convert field names to match API expectations
        const apiData = {
          email: email,
          password: password,
          first_name: firstName,
          last_name: lastName,
          phone_number: body.phoneNumber || body.phone_number || "1234567890",
          country_code: body.countryCode || body.country_code || "+254",
          role_id: actualRoleId,
        };

        console.log(
          "[AUTH] Admin signup request data:",
          JSON.stringify(apiData, null, 2)
        );

        const response = await userServiceRequest<any>(
          "/api/userservice/v1/auth/admin/signup",
          {
            method: "POST",
            body: JSON.stringify(apiData),
          }
        );

        console.log(
          "[AUTH] Admin signup response:",
          JSON.stringify(response, null, 2)
        );

        if (!response) {
          return NextResponse.json(
            {
              success: false,
              error: "Admin user creation failed or User Service unavailable",
            },
            { status: 400 }
          );
        }

        // Check if response has error
        if (response.error) {
          return NextResponse.json(
            {
              success: false,
              error: response.error,
              message: response.message,
            },
            { status: 400 }
          );
        }

        return NextResponse.json({ success: true, data: response });
      }

      case "admin-create": {
        const body = await request.json();

        // Validate required fields for admin user creation
        if (!body.email) {
          return NextResponse.json(
            { error: "Email is required" },
            { status: 400 }
          );
        }

        // Role mapping from string names to actual database UUIDs
        const roleMapping: Record<string, string> = {
          super_admin: "2c0c9b69-557a-4d1c-ace3-5655d1543fee",
          admin: "14c97db4-76a3-4d69-90cb-ffdd59b689b1",
          admin_2: "a16eae8a-2faf-4d6d-bada-9f7a664cbdcb",
          super_admin_2: "2b2e4a80-6319-47b9-bb33-a1e129a569ea",
          organizer: "d826ce64-8a9b-47eb-a90e-b80376baac7e",
          outlet_manager: "3fe4dcdf-fc92-4eec-b252-f22b3f4afb93",
          analyst: "82065658-b493-4504-aa1f-039302052a65",
          consumer: "848ef73c-f127-4784-82ab-3d5b8d0c504a",
          producer: "b1c80e0c-300b-48bd-89c6-317480ad6dd3",
          researcher: "b46814f4-4111-4a59-aa47-d8d534f4880b",
          content_manager: "dcc8ff64-07c8-4d69-86c7-173173ec6e4c",
        };

        const roleId = body.roleId || body.role_id;
        const actualRoleId = roleMapping[roleId] || roleId;
        console.log(`[AUTH] Mapping role ${roleId} to UUID: ${actualRoleId}`);

        // Convert field names to match API expectations
        const apiData = {
          email: body.email,
          first_name: body.firstName || body.first_name,
          last_name: body.lastName || body.last_name,
          phone_number: body.phoneNumber || body.phone_number,
          role_id: actualRoleId,
        };

        console.log(
          "[AUTH] Admin create request data:",
          JSON.stringify(apiData, null, 2)
        );

        const response = await userServiceRequest<any>(
          "/api/userservice/v1/admin",
          {
            method: "POST",
            body: JSON.stringify(apiData),
          }
        );

        console.log(
          "[AUTH] Admin create response:",
          JSON.stringify(response, null, 2)
        );

        if (!response) {
          return NextResponse.json(
            {
              success: false,
              error: "Admin user creation failed or User Service unavailable",
            },
            { status: 400 }
          );
        }

        // Check if response has error
        if (response.error) {
          return NextResponse.json(
            {
              success: false,
              error: response.error,
              message: response.message,
            },
            { status: 400 }
          );
        }

        return NextResponse.json({ success: true, data: response });
      }

      case "signout": {
        const response = await userServiceRequest<any>(
          "/api/userservice/v1/auth/signout",
          {
            method: "POST",
          }
        );

        if (!response) {
          return NextResponse.json(
            { error: "Sign out failed or User Service unavailable" },
            { status: 400 }
          );
        }

        return NextResponse.json({ success: true });
      }

      case "refresh": {
        const body = await request.json();

        if (!body.refreshToken) {
          return NextResponse.json(
            { error: "Refresh token is required" },
            { status: 400 }
          );
        }

        const response = await userServiceRequest<any>(
          "/api/userservice/v1/auth/refresh",
          {
            method: "POST",
            body: JSON.stringify({ refreshToken: body.refreshToken }),
          }
        );

        if (!response) {
          return NextResponse.json(
            { error: "Token refresh failed or User Service unavailable" },
            { status: 401 }
          );
        }

        return NextResponse.json(response);
      }

      case "forgot-password": {
        const body = await request.json();

        if (!body.email) {
          return NextResponse.json(
            { error: "Email is required" },
            { status: 400 }
          );
        }

        const response = await userServiceRequest<any>(
          "/api/userservice/v1/auth/forgot-password",
          {
            method: "POST",
            body: JSON.stringify({ email: body.email }),
          }
        );

        if (!response) {
          return NextResponse.json(
            { error: "Password reset failed or User Service unavailable" },
            { status: 400 }
          );
        }

        return NextResponse.json({
          success: true,
          message: "Password reset email sent",
        });
      }

      default: {
        return NextResponse.json(
          {
            error:
              "Invalid operation. Supported operations: signin, signup, admin-signup, admin-create, signout, refresh, forgot-password",
          },
          { status: 400 }
        );
      }
    }
  } catch (error) {
    console.error("Authentication proxy error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET handler for health check and other auth-related queries
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const operation = searchParams.get("operation");

    switch (operation) {
      case "health": {
        const response = await userServiceRequest<any>(
          "/api/userservice/v1/health/check"
        );

        if (!response) {
          return NextResponse.json(
            { error: "User Service unavailable" },
            { status: 503 }
          );
        }

        return NextResponse.json(response);
      }

      default: {
        // Return service info
        return NextResponse.json({
          message: "BioVision Authentication Proxy",
          service: "WasaaChat Authentication Service",
          baseUrl: USER_SERVICE_BASE_URL,
          version: "1.0.0",
          environment: process.env.NODE_ENV || "development",
          urls: getServiceUrls(),
        });
      }
    }
  } catch (error) {
    console.error("Authentication proxy GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
