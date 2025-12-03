# Environment Variables Documentation

This document provides detailed information about all environment variables used in the BioVision CRM application.

## Table of Contents

1. [Application Configuration](#application-configuration)
2. [API Services](#api-services)
3. [Search & Analytics](#search--analytics)
4. [Third-Party Integrations](#third-party-integrations)
5. [Security](#security)
6. [Database](#database)
7. [Email Configuration](#email-configuration)
8. [File Upload & Storage](#file-upload--storage)
9. [Feature Flags](#feature-flags)
10. [Setup Instructions](#setup-instructions)

---

## Application Configuration

### `NODE_ENV`
- **Type:** String
- **Default:** `production`
- **Options:** `development`, `production`, `test`
- **Description:** Defines the environment mode. Affects logging, error handling, and security features.

### `PORT`
- **Type:** Number
- **Default:** `3001`
- **Description:** Port number on which the application runs.

### `NEXT_TELEMETRY_DISABLED`
- **Type:** Number (0 or 1)
- **Default:** `1`
- **Description:** Disables Next.js telemetry data collection.

### `NEXT_PUBLIC_APP_NAME`
- **Type:** String
- **Default:** `Biovision`
- **Description:** Application name displayed in the UI.

### `NEXT_PUBLIC_APP_DESCRIPTION`
- **Type:** String
- **Default:** `Biovision products that helps farmers have a better life`
- **Description:** Application description for metadata and SEO.

---

## API Services

### Main Unified API

#### `NEXT_PUBLIC_API_URL`
- **Type:** URL
- **Required:** Yes
- **Example:** `http://139.59.165.92:5000`
- **Description:** Base URL for the main unified backend API. Handles products, content, events, surveys, projects, indicators, and more.

#### `NEXT_PUBLIC_API_KEY`
- **Type:** String
- **Required:** No (currently not enforced)
- **Description:** API key for authenticating requests to the unified API.

### User Service

#### `USER_SERVICE_BASE_URL` / `USER_SERVICE_URL`
- **Type:** URL
- **Required:** Yes
- **Example:** `http://139.59.165.92:3010`
- **Description:** Base URL for the User Service API. Handles authentication, user management, and role-based access control.

#### `USER_SERVICE_API_KEY`
- **Type:** String
- **Required:** Yes
- **Description:** API key for authenticating requests to the User Service.

#### `NEXT_PUBLIC_USER_SERVICE_URL`
- **Type:** URL
- **Required:** Yes
- **Description:** Public-facing User Service URL (accessible from browser).

#### `NEXT_PUBLIC_USER_SERVICE_API_KEY`
- **Type:** String
- **Required:** Yes
- **Description:** Public API key for User Service (used in client-side requests).

### Audit Service

#### `NEXT_PUBLIC_AUDIT_SERVICE_URL`
- **Type:** URL
- **Required:** Yes
- **Example:** `http://139.59.165.92:5000`
- **Description:** Base URL for the Audit Service. Tracks user activities and system events.

#### `NEXT_PUBLIC_AUDIT_SERVICE_API_KEY`
- **Type:** String
- **Required:** Yes
- **Description:** API key for authenticating requests to the Audit Service.

### Notification Service

#### `NEXT_PUBLIC_NOTIFICATION_SERVICE_URL`
- **Type:** URL
- **Required:** Yes
- **Example:** `http://139.59.165.92:3002`
- **Description:** Base URL for the Notification Service. Handles email, SMS, and push notifications.

#### `NEXT_PUBLIC_NOTIFICATION_SERVICE_API_KEY`
- **Type:** String
- **Required:** Yes
- **Description:** API key for authenticating requests to the Notification Service.

### Support Service

#### `NEXT_PUBLIC_SUPPORT_SERVICE_URL`
- **Type:** URL
- **Required:** Yes
- **Example:** `http://139.59.165.92:4001`
- **Description:** Base URL for the Support Service. Manages customer support tickets and Q&A.

#### `NEXT_PUBLIC_SUPPORT_SERVICE_API_KEY`
- **Type:** String
- **Required:** Yes
- **Description:** API key for authenticating requests to the Support Service.

### Media Service

#### `NEXT_PUBLIC_MEDIA_SERVICE_URL`
- **Type:** URL
- **Required:** Yes
- **Example:** `http://139.59.165.92:5015`
- **Description:** Base URL for the Media Service. Handles file uploads, image processing, and media management.

### BioVision API

#### `NEXT_PUBLIC_BIOVISION_API_KEY`
- **Type:** String
- **Required:** Optional
- **Description:** API key for legacy BioVision API service (if still in use).

---

## Search & Analytics

### `NEXT_PUBLIC_ELASTICSEARCH_URL`
- **Type:** URL
- **Default:** `http://localhost:9200`
- **Description:** Elasticsearch instance URL for search and analytics features.

---

## Third-Party Integrations

### Google Maps

#### `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
- **Type:** String
- **Required:** Yes (for map features)
- **Description:** Google Maps API key for displaying maps and location services.
- **How to get:** [Google Cloud Console](https://console.cloud.google.com/)

### Google OAuth

#### `GOOGLE_CLIENT_ID`
- **Type:** String
- **Required:** Optional (for social login)
- **Description:** Google OAuth 2.0 client ID for social authentication.

#### `GOOGLE_CLIENT_SECRET`
- **Type:** String
- **Required:** Optional (for social login)
- **Description:** Google OAuth 2.0 client secret.

### Facebook OAuth

#### `FACEBOOK_APP_ID`
- **Type:** String
- **Required:** Optional (for social login)
- **Description:** Facebook App ID for social authentication.

#### `FACEBOOK_APP_SECRET`
- **Type:** String
- **Required:** Optional (for social login)
- **Description:** Facebook App secret.

---

## Security

### `NEXT_PUBLIC_ENABLE_PROTECTION`
- **Type:** Boolean (true/false)
- **Default:** `false`
- **Description:** Enables security features like devtools protection and text selection blocking in production.

### `JWT_SECRET`
- **Type:** String
- **Required:** Yes
- **Description:** Secret key for signing JWT access tokens. Use a strong, random string.
- **Generate:** `openssl rand -base64 32`

### `JWT_REFRESH_SECRET`
- **Type:** String
- **Required:** Yes
- **Description:** Secret key for signing JWT refresh tokens. Should be different from JWT_SECRET.

### `SESSION_SECRET`
- **Type:** String
- **Required:** Yes
- **Description:** Secret key for session management.

---

## Database

### `DATABASE_URL`
- **Type:** Connection String
- **Example:** `postgresql://user:password@localhost:5432/biovision`
- **Description:** Full database connection string (if using direct database connection).

### `DATABASE_HOST`
- **Type:** String
- **Default:** `localhost`
- **Description:** Database server hostname.

### `DATABASE_PORT`
- **Type:** Number
- **Default:** `5432` (PostgreSQL)
- **Description:** Database server port.

### `DATABASE_NAME`
- **Type:** String
- **Example:** `biovision`
- **Description:** Database name.

### `DATABASE_USER`
- **Type:** String
- **Description:** Database username.

### `DATABASE_PASSWORD`
- **Type:** String
- **Description:** Database password.

---

## Email Configuration

### `SMTP_HOST`
- **Type:** String
- **Example:** `smtp.gmail.com`
- **Description:** SMTP server hostname for sending emails.

### `SMTP_PORT`
- **Type:** Number
- **Default:** `587`
- **Description:** SMTP server port (587 for TLS, 465 for SSL).

### `SMTP_USER`
- **Type:** String
- **Description:** SMTP authentication username (usually email address).

### `SMTP_PASSWORD`
- **Type:** String
- **Description:** SMTP authentication password or app-specific password.

### `SMTP_FROM`
- **Type:** Email
- **Example:** `noreply@biovision.com`
- **Description:** Default "from" email address for outgoing emails.

---

## File Upload & Storage

### `MAX_FILE_SIZE`
- **Type:** Number (bytes)
- **Default:** `10485760` (10MB)
- **Description:** Maximum allowed file upload size.

### `ALLOWED_FILE_TYPES`
- **Type:** Comma-separated string
- **Default:** `image/jpeg,image/png,image/gif,image/webp,application/pdf`
- **Description:** Allowed MIME types for file uploads.

### `UPLOAD_DIR`
- **Type:** Path
- **Default:** `./public/uploads`
- **Description:** Directory path for storing uploaded files.

---

## Feature Flags

### `ENABLE_SOCIAL_LOGIN`
- **Type:** Boolean
- **Default:** `true`
- **Description:** Enable/disable social login (Google, Facebook).

### `ENABLE_EMAIL_VERIFICATION`
- **Type:** Boolean
- **Default:** `true`
- **Description:** Require email verification for new users.

### `ENABLE_TWO_FACTOR_AUTH`
- **Type:** Boolean
- **Default:** `false`
- **Description:** Enable two-factor authentication.

### `ENABLE_ANALYTICS`
- **Type:** Boolean
- **Default:** `true`
- **Description:** Enable analytics tracking.

---

## Setup Instructions

### 1. Initial Setup

```bash
# Copy the example file
cp .env.example .env

# Edit the .env file with your values
nano .env  # or use your preferred editor
```

### 2. Required Variables

At minimum, you must configure:

- `NEXT_PUBLIC_API_URL` - Main backend API
- `USER_SERVICE_BASE_URL` - User authentication service
- `USER_SERVICE_API_KEY` - User service authentication
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` - For map features

### 3. Development vs Production

**Development:**
```env
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:5000
DEBUG=true
```

**Production:**
```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
DEBUG=false
NEXT_PUBLIC_ENABLE_PROTECTION=true
```

### 4. Docker Deployment

When using Docker Compose, the `.env` file is automatically loaded:

```bash
docker-compose up -d
```

### 5. Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use different keys** for development and production
3. **Rotate secrets regularly** (every 90 days recommended)
4. **Use strong, random values** for all secrets
5. **Limit access** to production environment variables
6. **Use environment-specific secrets management** (AWS Secrets Manager, HashiCorp Vault, etc.)

### 6. Generating Secure Secrets

```bash
# Generate a random secret
openssl rand -base64 32

# Generate multiple secrets
for i in {1..3}; do openssl rand -base64 32; done
```

### 7. Validation

After setting up your `.env` file, verify the configuration:

```bash
# Start the application
npm run dev

# Check the health endpoint
curl http://localhost:3001/api/health

# Check API connectivity
curl http://localhost:3001/api/diagnose
```

---

## Troubleshooting

### Issue: API Connection Failed

**Solution:** Verify that:
- API URLs are correct and accessible
- API keys are valid
- Network/firewall allows connections
- Services are running

### Issue: Authentication Not Working

**Solution:** Check:
- `USER_SERVICE_BASE_URL` is correct
- `USER_SERVICE_API_KEY` is valid
- JWT secrets are configured
- Tokens are not expired

### Issue: File Upload Fails

**Solution:** Ensure:
- `NEXT_PUBLIC_MEDIA_SERVICE_URL` is correct
- Upload directory has write permissions
- File size is within `MAX_FILE_SIZE` limit
- File type is in `ALLOWED_FILE_TYPES`

---

## Support

For additional help:
- Check application logs: `docker logs biovision-crm-service`
- Review API documentation
- Contact system administrator

---

**Last Updated:** December 2024
