# Production Deployment Guide 🚀

## Issue: "No space left on device"

Your server ran out of disk space during Docker build. This happens because:
1. Docker images and containers accumulate over time
2. Build cache takes up space
3. Old unused images aren't cleaned up

## Solution: Clean and Deploy

### Step 1: Clean Up Docker (On Server)

```bash
# SSH into your server
ssh root@139.59.165.92

# Navigate to project directory
cd /opt/docker/biovision/frontend/crm-service

# Run cleanup script
./scripts/cleanup-docker.sh
```

This will:
- Stop all containers
- Remove unused containers
- Remove unused images
- Remove build cache
- Free up disk space

### Step 2: Check Disk Space

```bash
# Check available disk space
df -h /

# You should have at least 5GB free
```

If still low on space:
```bash
# Remove old logs
rm -f *.log

# Remove old .next build
rm -rf .next

# Clean npm cache
npm cache clean --force
```

### Step 3: Deploy Application

```bash
# Run deployment script
./scripts/deploy-production.sh
```

This will:
1. Clean up old Docker resources
2. Build new Docker image
3. Stop old container
4. Start new container
5. Show logs

## Manual Deployment (If Scripts Don't Work)

### 1. Cleanup
```bash
docker stop $(docker ps -aq)
docker system prune -a -f
docker builder prune -a -f
```

### 2. Build
```bash
docker build -t biovision-crm:latest .
```

### 3. Run
```bash
docker run -d \
  --name biovision-crm \
  --restart unless-stopped \
  -p 3001:3001 \
  --env-file .env \
  biovision-crm:latest
```

### 4. Check Status
```bash
docker ps
docker logs biovision-crm
```

## Environment Configuration

Your `.env` file should have:

```bash
# Main Backend
NEXT_PUBLIC_API_URL=http://139.59.165.92:5000

# All services point to main backend
NEXT_PUBLIC_USER_SERVICE_URL=http://139.59.165.92:5000
NEXT_PUBLIC_AUDIT_SERVICE_URL=http://139.59.165.92:5000
NEXT_PUBLIC_NOTIFICATION_SERVICE_URL=http://139.59.165.92:5000
NEXT_PUBLIC_SUPPORT_SERVICE_URL=http://139.59.165.92:5000
NEXT_PUBLIC_MEDIA_SERVICE_URL=http://139.59.165.92:5000

# Application
NODE_ENV=production
PORT=3001
NEXT_TELEMETRY_DISABLED=1
```

## Troubleshooting

### Still Out of Space?

1. **Check Docker disk usage:**
   ```bash
   docker system df
   ```

2. **Remove specific large images:**
   ```bash
   docker images
   docker rmi <image-id>
   ```

3. **Check system disk usage:**
   ```bash
   du -sh /* | sort -h
   ```

4. **Clean system logs:**
   ```bash
   journalctl --vacuum-time=3d
   ```

### Container Won't Start?

1. **Check logs:**
   ```bash
   docker logs biovision-crm
   ```

2. **Check if port is in use:**
   ```bash
   lsof -i :3001
   ```

3. **Restart Docker:**
   ```bash
   systemctl restart docker
   ```

## Monitoring

### Check Application Status
```bash
# Container status
docker ps | grep biovision-crm

# View logs
docker logs -f biovision-crm

# Check resource usage
docker stats biovision-crm
```

### Access Application
- **Frontend**: http://139.59.165.92:3001
- **Backend API**: http://139.59.165.92:5000

### Health Check
```bash
curl http://localhost:3001
```

## Maintenance

### Regular Cleanup (Weekly)
```bash
./scripts/cleanup-docker.sh
```

### Update Application
```bash
# Pull latest code
git pull

# Deploy
./scripts/deploy-production.sh
```

### Backup Before Deploy
```bash
# Backup .env
cp .env .env.backup

# Backup database (if applicable)
# Add your backup commands here
```

## Security Checklist

- [x] `.env` file not committed to git
- [x] `node_modules` excluded from Docker
- [x] Debug pages disabled in production
- [x] Secure logging enabled
- [x] Rate limiting active
- [x] Input validation enabled

## Support

If you encounter issues:
1. Check logs: `docker logs biovision-crm`
2. Check disk space: `df -h`
3. Check Docker status: `docker ps -a`
4. Review this guide

---

**Your application is ready for production deployment!** 🎉
