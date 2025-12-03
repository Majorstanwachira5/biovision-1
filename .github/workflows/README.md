# GitHub Workflows - Deployment Guide

## Overview
These workflows provide zero-downtime deployment for your BioVision services to any server (EC2, DigitalOcean, bare metal).

## Workflows

### 1. `deploy-crm.yml` - CRM/Admin Panel
- Triggers on push to `main` or `staging` branches
- Builds Docker image for CRM service
- Deploys to port 3001

### 2. `deploy-backend.yml` - Backend API
- Triggers on push to `main` or `staging` branches (only when backend files change)
- Builds Docker image for backend service
- Deploys to port 8000

### 3. `deploy-frontend.yml` - Frontend Website
- Triggers on push to `main` or `staging` branches (only when frontend files change)
- Builds Docker image for frontend service
- Deploys to port 3000

## Required GitHub Secrets

Add these secrets in your GitHub repository settings (Settings → Secrets and variables → Actions):

```
SERVER_HOST          # Your server IP or domain (e.g., 192.168.1.100 or example.com)
SERVER_USER          # SSH username (e.g., ubuntu, root)
SERVER_SSH_KEY       # Private SSH key for authentication
SERVER_PORT          # SSH port (optional, defaults to 22)
```

## Server Setup

### 1. Install Docker on your server:
```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Verify
docker --version
```

### 2. Create environment files:
```bash
sudo mkdir -p /opt/biovision

# CRM environment
sudo nano /opt/biovision/.env.crm

# Backend environment
sudo nano /opt/biovision/.env.backend

# Frontend environment
sudo nano /opt/biovision/.env.frontend
```

### 3. Configure SSH access:
```bash
# On your local machine, generate SSH key if needed
ssh-keygen -t ed25519 -C "github-actions"

# Copy public key to server
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@server

# Add private key to GitHub secrets
cat ~/.ssh/id_ed25519  # Copy this to SERVER_SSH_KEY secret
```

## Deployment Strategy

The workflows use a **blue-green deployment** approach:

1. **Build**: Code is scanned and Docker image is built
2. **Transfer**: Image is transferred to server
3. **Test**: New container starts on alternate port
4. **Health Check**: Waits 10 seconds for container to stabilize
5. **Switch**: If healthy, old container stops and new one takes over
6. **Rollback**: If unhealthy, new container is removed, old one stays running

This ensures **zero downtime** and automatic rollback on failure.

## Manual Deployment

Trigger manually from GitHub Actions tab:
1. Go to Actions → Select workflow
2. Click "Run workflow"
3. Select branch and run

## Monitoring

Check deployment status:
```bash
# On server
docker ps
docker logs biovision-crm
docker logs biovision-backend
docker logs biovision-frontend
```

## Nginx Configuration (Optional)

For production, use Nginx as reverse proxy:

```nginx
# /etc/nginx/sites-available/biovision
server {
    listen 80;
    server_name your-domain.com;

    location /admin {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable:
```bash
sudo ln -s /etc/nginx/sites-available/biovision /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Troubleshooting

### Deployment fails
```bash
# Check logs
docker logs biovision-crm-new

# Check if port is in use
sudo netstat -tulpn | grep :3001

# Manually clean up
docker stop biovision-crm-new
docker rm biovision-crm-new
```

### Container won't start
```bash
# Check environment file
cat /opt/biovision/.env.crm

# Test container locally
docker run -it --rm --env-file /opt/biovision/.env.crm biovision-crm:latest sh
```

### SSH connection issues
```bash
# Test SSH connection
ssh -i ~/.ssh/id_ed25519 user@server

# Check SSH key permissions
chmod 600 ~/.ssh/id_ed25519
```

## Notes

- Database and object storage are NOT touched during deployment
- Only application code is updated
- Environment variables are preserved from existing `.env` files
- Old Docker images are automatically cleaned up
- Containers restart automatically on server reboot
