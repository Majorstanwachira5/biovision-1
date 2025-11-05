# BioVision CRM Service - Docker Deployment

This document explains how to deploy the BioVision CRM Service (Admin Panel) using Docker.

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and start the CRM service
docker-compose up --build -d

# View logs
docker-compose logs -f biovision-crm

# Stop the service
docker-compose down
```

### Using Docker directly

```bash
# Build the image
docker build -t biovision-crm-service .

# Run the container
docker run -d \
  --name biovision-crm \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e NEXT_PUBLIC_API_URL=http://localhost:5000 \
  biovision-crm-service

# View logs
docker logs -f biovision-crm

# Stop the container
docker stop biovision-crm && docker rm biovision-crm
```

## Environment Variables

Create a `.env.local` file based on `.env.example`:

```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

## Production Deployment

### Environment Variables

- `NODE_ENV=production`
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_SERVER_URL` - Server URL for API calls
- `NEXT_TELEMETRY_DISABLED=1` - Disable Next.js telemetry
- `ADMIN_SESSION_SECRET` - Session secret for admin authentication
- `ADMIN_JWT_SECRET` - JWT secret for token signing

### Health Check

The service includes a health check endpoint:
- URL: `http://localhost:3000`
- Interval: 30s
- Timeout: 10s
- Retries: 3

### Ports

- **3000**: CRM service port (Admin Panel)

## Features

### Admin Panel Functions
- User management and analytics
- Content management system
- Product catalog management
- Event management
- Survey creation and analytics
- Newsletter management
- System settings and configuration

### External Service Integration
- User Service (Authentication & User Management)
- Audit Service (Activity logging)
- Notification Service (System notifications)
- Support Service (Ticket management)

## Development

For development, use the regular npm commands:

```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run start  # Start production server
```

## Docker Services

The docker-compose.yml includes:

1. **biovision-crm**: The main CRM service (port 3000)
2. **biovision-backend**: Backend API service (port 5000)

## Troubleshooting

### Container won't start
- Check logs: `docker logs biovision-crm`
- Verify environment variables
- Ensure port 3000 is not already in use

### Build fails
- Clear Docker cache: `docker system prune`
- Check Node.js version compatibility
- Verify all dependencies are properly installed

### Service not accessible
- Check if port 3000 is mapped correctly
- Verify firewall settings
- Ensure the backend API is running on port 5000

### Database/API Issues
- Check backend API connectivity
- Verify external service API keys
- Review environment variable configuration