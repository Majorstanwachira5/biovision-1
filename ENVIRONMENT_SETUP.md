# BioVision CRM - Environment Setup Guide

Quick guide to get your environment variables configured properly.

## 🚀 Quick Start

### 1. Copy the Example File

```bash
cp .env.example .env
```

### 2. Edit Your Configuration

Open `.env` in your editor and update the values:

```bash
nano .env
# or
code .env
# or
vim .env
```

### 3. Validate Your Configuration

```bash
node scripts/validate-env.js
```

---

## 📋 Minimum Required Configuration

For the application to run, you **must** configure these variables:

```env
# Main API
NEXT_PUBLIC_API_URL=http://139.59.165.92:5000

# User Service (Authentication)
USER_SERVICE_BASE_URL=http://139.59.165.92:3010
USER_SERVICE_URL=http://139.59.165.92:3010
USER_SERVICE_API_KEY=your_actual_api_key_here

# Public User Service
NEXT_PUBLIC_USER_SERVICE_URL=http://139.59.165.92:3010
NEXT_PUBLIC_USER_SERVICE_API_KEY=your_actual_api_key_here
```

---

## 🔑 Getting API Keys

### User Service API Key
Contact your backend administrator or check your service documentation.

### Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Maps JavaScript API"
4. Create credentials → API Key
5. Restrict the key to your domain

### Social Login (Optional)

**Google OAuth:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add authorized redirect URIs

**Facebook OAuth:**
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add Facebook Login product
4. Configure OAuth redirect URIs

---

## 🏗️ Environment-Specific Configurations

### Development Environment

```env
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:5000
DEBUG=true
NEXT_PUBLIC_ENABLE_PROTECTION=false
```

### Staging Environment

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://staging-api.yourdomain.com
DEBUG=false
NEXT_PUBLIC_ENABLE_PROTECTION=true
```

### Production Environment

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
DEBUG=false
NEXT_PUBLIC_ENABLE_PROTECTION=true
LOG_LEVEL=error
```

---

## 🔒 Security Best Practices

### 1. Generate Strong Secrets

```bash
# Generate a secure random secret
openssl rand -base64 32

# Generate multiple secrets at once
for i in {1..3}; do echo "Secret $i: $(openssl rand -base64 32)"; done
```

### 2. Never Commit Secrets

The `.gitignore` file already excludes `.env` files, but double-check:

```bash
# Verify .env is ignored
git status
```

### 3. Use Different Keys Per Environment

- Development: Use test/development keys
- Staging: Use staging-specific keys
- Production: Use production keys with strict access control

### 4. Rotate Secrets Regularly

Set a reminder to rotate:
- API keys: Every 90 days
- JWT secrets: Every 180 days
- Database passwords: Every 90 days

---

## 🐳 Docker Deployment

### Using Docker Compose

The `docker-compose.yml` automatically loads your `.env` file:

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Using Dockerfile Only

```bash
# Build with environment variables
docker build -t biovision-crm .

# Run with env file
docker run -p 3001:3001 --env-file .env biovision-crm

# Or pass variables individually
docker run -p 3001:3001 \
  -e NEXT_PUBLIC_API_URL=http://139.59.165.92:5000 \
  -e USER_SERVICE_BASE_URL=http://139.59.165.92:3010 \
  biovision-crm
```

---

## ✅ Verification Steps

### 1. Validate Environment Variables

```bash
node scripts/validate-env.js
```

### 2. Start the Application

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

### 3. Test API Connectivity

```bash
# Health check
curl http://localhost:3001/api/health

# Diagnose API connections
curl http://localhost:3001/api/diagnose
```

### 4. Test Authentication

```bash
# Try logging in through the UI
open http://localhost:3001/login
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to API"

**Check:**
```bash
# Verify API URL is accessible
curl http://139.59.165.92:5000/

# Check if service is running
ping 139.59.165.92

# Verify environment variable is loaded
echo $NEXT_PUBLIC_API_URL
```

**Solution:**
- Ensure API service is running
- Check firewall/network settings
- Verify URL in `.env` is correct

### Issue: "Authentication failed"

**Check:**
```bash
# Verify User Service is accessible
curl http://139.59.165.92:3010/

# Check API key format
cat .env | grep USER_SERVICE_API_KEY
```

**Solution:**
- Verify API key is correct
- Check if key has expired
- Ensure no extra spaces in `.env` file

### Issue: "Maps not loading"

**Check:**
```bash
# Verify Google Maps API key
cat .env | grep GOOGLE_MAPS_API_KEY
```

**Solution:**
- Ensure API key is valid
- Check if Maps JavaScript API is enabled
- Verify billing is enabled in Google Cloud
- Check API key restrictions

### Issue: "File upload fails"

**Check:**
```bash
# Verify Media Service is accessible
curl http://139.59.165.92:5015/

# Check upload directory permissions
ls -la public/uploads
```

**Solution:**
- Ensure Media Service is running
- Check file size limits
- Verify allowed file types
- Check directory permissions

---

## 📚 Additional Resources

- **Full Documentation:** See `ENV_DOCUMENTATION.md`
- **Example File:** See `.env.example`
- **Validation Script:** Run `node scripts/validate-env.js`

---

## 🆘 Getting Help

If you encounter issues:

1. Check the logs:
   ```bash
   # Docker logs
   docker logs biovision-crm-service

   # Application logs
   tail -f crm-app.log
   ```

2. Run diagnostics:
   ```bash
   node scripts/validate-env.js
   curl http://localhost:3001/api/diagnose
   ```

3. Contact your system administrator with:
   - Error messages
   - Environment (dev/staging/prod)
   - Steps to reproduce
   - Relevant log excerpts

---

## 📝 Checklist

Before deploying, ensure:

- [ ] `.env` file created from `.env.example`
- [ ] All required variables configured
- [ ] API keys are valid and active
- [ ] URLs are accessible from your environment
- [ ] Secrets are strong and unique
- [ ] Environment-specific values are set
- [ ] Validation script passes
- [ ] Application starts successfully
- [ ] Authentication works
- [ ] API connections are successful

---

**Last Updated:** December 2024
