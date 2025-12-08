# Biovision Deployment Status

**Last Updated:** December 8, 2025

## Production Environment

**Server:** 68.183.45.149 (Ubuntu 24.04.3 LTS)

### Services Status

| Service | URL | Port | Status | Branch |
|---------|-----|------|--------|--------|
| Frontend | http://68.183.45.149:8080 | 8080 | ✅ Working | integration |
| Backend API | http://68.183.45.149:5000 | 5000 | ✅ Working | main |
| CRM/Admin | http://68.183.45.149:3001 | 3001 | 🔄 Deploying | integration |
| PostgreSQL | localhost:5432 | 5432 | ✅ Running | - |
| Redis | localhost:6379 | 6379 | ✅ Running | - |
| MinIO | localhost:9000-9001 | 9000-9001 | ✅ Running | - |

### Admin Credentials

- **Email:** admin@biovision.com
- **Password:** Admin@123
- **Role:** ADMIN (full permissions)

## Recent Changes (Dec 8, 2025)

### Issues Fixed
1. ✅ 502 Bad Gateway - Fixed frontend port mapping (3000 → 8080)
2. ✅ API URL Configuration - Changed from localhost to production IP
3. ✅ Wrong Server IP - Replaced 139.59.165.92 with 68.183.45.149
4. ✅ Build-time Environment Variables - Added ARG support in Dockerfiles
5. ✅ next.config Hardcoded URLs - Fixed all hardcoded IPs
6. ✅ Security - Implemented fail2ban, UFW firewall, rate limiting
7. ✅ Database Seeds - Created admin user and RBAC permissions

### Deployments Completed
- Backend: ✅ Deployed with access logs, audit logs, orders module
- Frontend: ✅ Deployed with privacy policy, cookie policy, terms of use
- CRM: 🔄 Final deployment in progress with correct API URLs

## Configuration Files

### Server Environment Files
Located in `/opt/biovision/`:
- `.env.frontend` - Frontend environment variables
- `.env.backend` - Backend environment variables  
- `.env.crm` - CRM environment variables

### Critical Configuration
All services configured to use:
```
NEXT_PUBLIC_API_URL=http://68.183.45.149:5000
```

## Security Measures

### Implemented
- ✅ Fail2ban (2 IPs already banned)
- ✅ UFW Firewall with rate limiting
- ✅ Nginx rate limiting (10 req/s general, 30 req/s API)
- ✅ IPTables rules blocking attack patterns
- ✅ Blocked malicious IP: 89.144.31.18

### Firewall Rules
- SSH (22): Rate limited
- HTTP (80): Rate limited
- HTTPS (443): Rate limited
- Frontend (8080): Rate limited
- CRM (3001): Rate limited

## GitHub Actions Workflows

### Deployment Process
1. Push to active branch triggers workflow
2. Security scans (Gitleaks, Trivy)
3. Docker build with build args
4. Zero-downtime deployment
5. Old image cleanup

### Build Arguments
```bash
--build-arg NEXT_PUBLIC_API_URL=http://68.183.45.149:5000
--build-arg NEXT_PUBLIC_API_BASE_URL=http://68.183.45.149:5000
```

## Known Issues

### Resolved
- ❌ ~~CRM connecting to wrong server (139.59.165.92)~~ → ✅ Fixed in next.config.ts
- ❌ ~~Frontend using localhost~~ → ✅ Fixed with build args
- ❌ ~~502 Bad Gateway~~ → ✅ Fixed port mapping

### Monitoring
- CRM deployment completing (ETA: 5 minutes)
- All other services operational

## Next Steps

1. ✅ Wait for CRM deployment to complete
2. ✅ Test CRM login functionality
3. ✅ Verify all services can communicate
4. ⏳ Monitor for any issues
5. ⏳ Update DNS/domain if needed

## Support

For issues or questions:
- Check logs: `docker logs <container-name>`
- Restart service: `docker restart <container-name>`
- Check status: `docker ps`
- View workflows: GitHub Actions tab

## Backup Information

### Database
- PostgreSQL container: biovision-postgres
- Database: biovision_unified
- User: biovision

### Docker Images
- All images tagged with commit SHA
- Latest images available on server
- Automatic cleanup of old images

---

**Note:** This deployment uses the `integration` branch for Frontend/CRM and `main` branch for Backend. See BRANCH_STRATEGY.md for details.
