# Branch Strategy

## Current Setup

### Active Branches
- **integration**: Main development and deployment branch
- **main**: Backend uses this as primary branch
- **staging**: Reserved for staging deployments (not currently used)

### Deployment Configuration

All services deploy from their respective active branches:

1. **Frontend (biovision-web-service)**
   - Active Branch: `integration`
   - Deploys to: http://68.183.45.149:8080
   - Workflow: `.github/workflows/deploy-frontend.yml`

2. **Backend (biovision-unified-backend)**
   - Active Branch: `main`
   - Deploys to: http://68.183.45.149:5000
   - Workflow: `.github/workflows/deploy-backend.yml`

3. **CRM (biovision-crm-service)**
   - Active Branch: `integration`
   - Deploys to: http://68.183.45.149:3001
   - Workflow: `.github/workflows/deploy-crm.yml`

## Important Configuration

### API URLs (Production)
All services are configured to use:
- API Base URL: `http://68.183.45.149:5000`
- Frontend URL: `http://68.183.45.149:8080`
- CRM URL: `http://68.183.45.149:3001`

### Critical Files with Hardcoded URLs
When making changes, ensure these files have correct IPs:

**CRM:**
- `lib/constants/index.ts` - API_BASE_URL fallback
- `lib/api-config.ts` - BASE_URL fallback
- `next.config.ts` - env, images.domains, rewrites

**Frontend:**
- `lib/constants.ts` - API_BASE_URL fallback
- `lib/axios-client.ts` - API_BASE_URL fallback

**Backend:**
- `.env` or environment variables - CORS_ORIGINS

## Developer Guidelines

### Making Changes
1. Always pull latest from `integration` (or `main` for backend) before starting work
2. Test locally before pushing
3. Push to the active branch to trigger automatic deployment

### Preventing Overrides
- **DO NOT** hardcode `localhost` or `139.59.165.92` in any configuration files
- **ALWAYS** use `68.183.45.149` for production server references
- Use environment variables with proper fallbacks

### Deployment Process
1. Push to active branch (`integration` or `main`)
2. GitHub Actions automatically:
   - Runs security scans
   - Builds Docker image with correct build args
   - Deploys to production server
   - Performs zero-downtime deployment

## Build Arguments

Docker builds now use build arguments to inject API URLs:

```bash
--build-arg NEXT_PUBLIC_API_URL=http://68.183.45.149:5000
--build-arg NEXT_PUBLIC_API_BASE_URL=http://68.183.45.149:5000
```

These are defined in:
- `.github/workflows/deploy-*.yml` (workflow files)
- `Dockerfile` (ARG and ENV declarations)

## Troubleshooting

If services can't connect after deployment:
1. Check `next.config.ts` for hardcoded IPs
2. Verify Dockerfile has ARG declarations
3. Confirm workflow passes build args
4. Check server env files in `/opt/biovision/.env.*`

## Last Updated
December 8, 2025 - After fixing API URL configuration issues
