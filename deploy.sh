#!/bin/bash
set -e
echo "🚀 Deploying CRM Frontend..."

echo "⬇️ Stopping existing services..."
docker-compose down

echo "🔨 Building and starting services..."
docker-compose up -d --build biovision-crm

echo "✅ CRM Frontend Deployed!"
