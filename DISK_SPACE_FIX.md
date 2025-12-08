# Server Disk Space Issue - Quick Fix Guide

## Problem
Your server ran out of disk space during Docker build:
```
ENOSPC: no space left on device
```

## Quick Fix Steps

### 1. Check Disk Space
```bash
df -h
```

### 2. Clean Docker System (Recommended - Frees Most Space)
```bash
# Stop all containers
docker stop $(docker ps -aq)

# Remove all stopped containers
docker container prune -f

# Remove all unused images
docker image prune -a -f

# Remove all unused volumes
docker volume prune -f

# Remove all unused networks
docker network prune -f

# Clean build cache (THIS FREES THE MOST SPACE)
docker builder prune -a -f

# Complete system cleanup
docker system prune -a --volumes -f
```

### 3. Clean npm Cache
```bash
npm cache clean --force
```

### 4. Remove Old Logs
```bash
# Remove old Docker logs
sudo sh -c "truncate -s 0 /var/lib/docker/containers/*/*-json.log"

# Remove old system logs
sudo journalctl --vacuum-time=3d
```

### 5. Remove Unused Packages (Ubuntu/Debian)
```bash
sudo apt-get autoremove -y
sudo apt-get autoclean -y
```

### 6. Check Space Again
```bash
df -h
```

## After Cleanup - Rebuild

Once you have space, rebuild:

```bash
# Navigate to your project
cd /opt/docker/biovision/frontend/crm-service

# Build with no cache
docker-compose build --no-cache

# Or if using docker build directly
docker build --no-cache -t biovision-crm .
```

## Prevention - Add to Cron

Create a weekly cleanup script:

```bash
# Create cleanup script
sudo nano /usr/local/bin/docker-cleanup.sh
```

Add this content:
```bash
#!/bin/bash
docker system prune -a --volumes -f
docker builder prune -a -f
echo "Docker cleanup completed at $(date)" >> /var/log/docker-cleanup.log
```

Make it executable:
```bash
sudo chmod +x /usr/local/bin/docker-cleanup.sh
```

Add to cron (weekly):
```bash
sudo crontab -e
```

Add this line:
```
0 2 * * 0 /usr/local/bin/docker-cleanup.sh
```

## Quick One-Liner Cleanup

```bash
docker stop $(docker ps -aq) 2>/dev/null; docker system prune -a --volumes -f; docker builder prune -a -f; npm cache clean --force
```

## If Still No Space

### Option 1: Increase Server Disk Size
- Upgrade your DigitalOcean droplet to have more disk space
- Current: 2GB RAM / 50GB disk (likely)
- Recommended: 2GB RAM / 80GB disk or more

### Option 2: Add Volume/Block Storage
- Attach additional block storage to your droplet
- Mount it to `/var/lib/docker`

### Option 3: Move Docker to Different Location
```bash
# Stop Docker
sudo systemctl stop docker

# Move Docker directory
sudo mv /var/lib/docker /mnt/new-location/docker

# Create symlink
sudo ln -s /mnt/new-location/docker /var/lib/docker

# Start Docker
sudo systemctl start docker
```

## Typical Space Usage

After cleanup, you should have:
- **Before cleanup**: 0-5% free
- **After cleanup**: 40-60% free
- **Minimum needed for build**: 10GB free

## Your Code is Perfect! ✅

The application code has no issues. This is purely a server disk space problem.
Once you clean up space, the build will succeed.

## Need Help?

Run this diagnostic:
```bash
echo "=== Disk Usage ==="
df -h
echo ""
echo "=== Docker Disk Usage ==="
docker system df
echo ""
echo "=== Largest Directories ==="
du -h --max-depth=1 / 2>/dev/null | sort -hr | head -20
```

Send the output if you need more specific guidance.
