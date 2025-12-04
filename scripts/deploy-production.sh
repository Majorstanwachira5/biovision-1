#!/bin/bash

# Production Deployment Script
# Builds and deploys the application with proper cleanup

set -e

echo "🚀 Starting production deployment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create .env file with production configuration"
    exit 1
fi

# Cleanup first
echo "🧹 Cleaning up old Docker resources..."
./scripts/cleanup-docker.sh

# Check disk space
echo ""
echo "💾 Checking disk space..."
df -h /

# Build the application
echo ""
echo "🔨 Building Docker image..."
docker build -t biovision-crm:latest .

# Stop old container if running
echo ""
echo "🛑 Stopping old container..."
docker stop biovision-crm 2>/dev/null || echo "No container to stop"
docker rm biovision-crm 2>/dev/null || echo "No container to remove"

# Run new container
echo ""
echo "▶️  Starting new container..."
docker run -d \
  --name biovision-crm \
  --restart unless-stopped \
  -p 3001:3001 \
  --env-file .env \
  biovision-crm:latest

# Wait for container to start
echo ""
echo "⏳ Waiting for container to start..."
sleep 5

# Check container status
echo ""
echo "📊 Container status:"
docker ps | grep biovision-crm

# Show logs
echo ""
echo "📝 Container logs:"
docker logs biovision-crm --tail 20

echo ""
echo "✅ Deployment complete!"
echo "🌐 Application running at: http://localhost:3001"
