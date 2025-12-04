# Port Configuration Change: 3000 → 3001

## Summary
Successfully updated the BioVision CRM application to run on port **3001** instead of port 3000 for production deployment.

## Files Updated

### 1. **package.json**
- `dev` script: `next dev -p 3001`
- `start` script: `next start -p 3001`

### 2. **.env.example**
- `PORT=3001`
- Updated CORS allowed origins

### 3. **docker-compose.yml**
- Port mapping: `"${PORT:-3001}:3001"`
- Health check: `http://localhost:3001`

### 4. **Dockerfile**
- `EXPOSE 3001`
- Comments updated

### 5. **.gitlab-ci.yml**
- Docker test container: `-p 3001:3001`
- Health check: `http://localhost:3001`

### 6. **API Configuration Files**
- `lib/api-config.ts`
- `lib/constants/index.ts`
- `lib/services/api-client.ts`
- `lib/services/unifiedApiService.ts`
- `lib/services/seedDataService.ts`
- `lib/api/adminRealApiService.ts`
- `app/api/biovision/route.ts`

### 7. **Frontend Pages**
- `app/live/page.tsx`
- `app/admin/seed-data/page.tsx`

### 8. **Scripts**
- `scripts/test-auth.js`

## How to Use

### Development
```bash
npm run dev
# Application runs on http://localhost:3001
```

### Production (Docker)
```bash
docker-compose up -d
# Application runs on http://localhost:3001
```

### Production (Manual)
```bash
npm run build
npm start
# Application runs on http://localhost:3001
```

## Environment Variables
The application uses the following fallback chain:
1. `process.env.NEXT_PUBLIC_API_URL` (from .env file)
2. Default: `http://localhost:3001` (development)
3. Production: `http://139.59.165.92:5000` (configured in .env)

## Verification
To verify the port change:
```bash
# Check package.json scripts
grep "\"dev\":" package.json
grep "\"start\":" package.json

# Check environment configuration
grep "PORT=" .env.example

# Check Docker configuration
grep "ports:" docker-compose.yml -A 1
```

## Notes
- All localhost references now use port 3001
- Production API URL remains unchanged (http://139.59.165.92:5000)
- Docker container exposes port 3001
- Health checks updated to use port 3001
- CORS configuration updated to allow port 3001

## Status
✅ **Complete** - All files updated and verified
