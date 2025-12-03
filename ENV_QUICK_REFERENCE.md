# Environment Variables - Quick Reference Card

## 🎯 Essential Variables (Copy & Update These First)

```env
# === CRITICAL - Application Won't Work Without These ===
NEXT_PUBLIC_API_URL=http://139.59.165.92:5000
USER_SERVICE_BASE_URL=http://139.59.165.92:3010
USER_SERVICE_URL=http://139.59.165.92:3010
USER_SERVICE_API_KEY=your_actual_api_key_here
NEXT_PUBLIC_USER_SERVICE_URL=http://139.59.165.92:3010
NEXT_PUBLIC_USER_SERVICE_API_KEY=your_actual_api_key_here
```

## 🔧 Important Services (Recommended)

```env
# Media uploads
NEXT_PUBLIC_MEDIA_SERVICE_URL=http://139.59.165.92:5015

# Notifications
NEXT_PUBLIC_NOTIFICATION_SERVICE_URL=http://139.59.165.92:3002
NEXT_PUBLIC_NOTIFICATION_SERVICE_API_KEY=your_api_key_here

# Audit logs
NEXT_PUBLIC_AUDIT_SERVICE_URL=http://139.59.165.92:5000
NEXT_PUBLIC_AUDIT_SERVICE_API_KEY=your_api_key_here

# Support tickets
NEXT_PUBLIC_SUPPORT_SERVICE_URL=http://139.59.165.92:4001
NEXT_PUBLIC_SUPPORT_SERVICE_API_KEY=your_api_key_here

# Google Maps (for location features)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key_here
```

## 🔒 Security (Generate These)

```bash
# Generate secure secrets
openssl rand -base64 32
```

```env
JWT_SECRET=generated_secret_here
JWT_REFRESH_SECRET=different_generated_secret_here
SESSION_SECRET=another_generated_secret_here
```

## 🏃 Quick Commands

```bash
# Setup
cp .env.example .env && nano .env

# Validate
node scripts/validate-env.js

# Run
npm install && npm run dev

# Deploy
docker-compose up -d
```

## 📍 Service Ports

| Service | Port | Purpose |
|---------|------|---------|
| CRM App | 3001 | Main application |
| Unified API | 5000 | Backend API |
| User Service | 3010 | Authentication |
| Notification | 3002 | Emails/SMS |
| Support | 4001 | Tickets |
| Media | 5015 | File uploads |

## 🆘 Quick Troubleshooting

```bash
# Can't connect to API?
curl http://139.59.165.92:5000/

# Auth not working?
curl http://139.59.165.92:3010/

# Check your config
node scripts/validate-env.js

# View logs
docker logs biovision-crm-service
```

## 📚 Full Documentation

- **Setup Guide:** [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md)
- **Full Docs:** [ENV_DOCUMENTATION.md](ENV_DOCUMENTATION.md)
- **All Variables:** [.env.example](.env.example)

---

**Need Help?** Run `node scripts/validate-env.js` for detailed validation.
