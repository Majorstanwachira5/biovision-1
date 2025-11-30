#!/bin/bash
set -e
echo "🚀 Deploying CRM Frontend..."
cd ../..
echo "⬇️ Stopping existing services..."
docker-compose down
echo "🔨 Building and starting services..."
docker-compose up -d --build
echo "✅ CRM Frontend Deployed!"
