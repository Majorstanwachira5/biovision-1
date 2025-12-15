# BioVision Security Infrastructure Complete 🔒

## 🛡️ Security Architecture

### Nginx Reverse Proxy
- **Port**: 80 (HTTP) - Public access point
- **Backend Routing**:
  - `/` → Frontend (port 8080)
  - `/api/` → Backend API (port 5000)
  - `/crm/` → CRM Service (port 3001)
  - `/login`, `/auth`, `/signin` → Frontend with strict limits

### Rate Limiting Zones
- **General**: 200 requests/minute
- **API**: 100 requests/minute  
- **Login**: 5 requests/minute (strict)
- **Connection Limit**: 20 concurrent per IP

## 🔥 Firewall Configuration

### Allowed Services
- ✅ **HTTP** (port 80) - Public web access
- ✅ **HTTPS** (port 443) - Secure web access
- ✅ **SSH** (port 22) - Rate limited (3/minute)

### Blocked Access
- ❌ Direct application ports (3001, 5000, 8080)
- ❌ Database ports (5432, 6379)
- ❌ All other services

### Security Rules
```bash
# SSH rate limiting
rule service name="ssh" accept limit value="3/m"

# Only essential services exposed
services: http https ssh
```

## 🛡️ Fail2ban Protection

### Active Jails
1. **sshd** - SSH brute force protection
   - Max retries: 3
   - Ban time: 1 hour
   - Find time: 10 minutes

2. **nginx-http-auth** - HTTP auth failures
   - Max retries: 3
   - Ban time: 30 minutes

3. **nginx-limit-req** - Rate limit violations
   - Max retries: 5
   - Ban time: 10 minutes

4. **nginx-botsearch** - Bot/scanner detection
   - Max retries: 2
   - Ban time: 2 hours

## 🔒 Security Headers

Nginx automatically adds:
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000`

## 🌐 Service Architecture

```
Internet → AWS Security Group → Firewall → Nginx → Applications
                ↓                 ↓         ↓
            HTTP/HTTPS         Rate Limit  Proxy
            SSH (limited)      Fail2ban    Load Balance
```

### Internal Network
```
biovision-network (Docker)
├── postgres:5432 (internal only)
├── redis:6379 (internal only)
├── biovision-backend:5000 (internal only)
├── biovision-crm:3001 (internal only)
└── biovision-frontend:8080 (internal only)
```

## 📊 Updated Service Ports

### Internal (Container Network)
- **Frontend**: 8080 (changed from 3000)
- **CRM**: 3001
- **Backend**: 5000
- **PostgreSQL**: 5432
- **Redis**: 6379

### External Access
- **Public Web**: http://3.8.94.105 (port 80 only)
- **SSH**: ssh -i key.pem ec2-user@3.8.94.105

## 🔄 Updated Workflows

### Frontend Deployment
- Now deploys to port **8080** instead of 3000
- Uses deployment script: `/opt/biovision/deploy.sh`
- Environment file: `.env.frontend` (updated)

### Security Benefits
- ✅ **Zero direct port exposure** for applications
- ✅ **Rate limiting** prevents abuse
- ✅ **Fail2ban** blocks attackers automatically
- ✅ **Firewall** restricts network access
- ✅ **Security headers** protect against common attacks

## 🚨 Attack Protection

### Brute Force Protection
- SSH: Max 3 attempts/minute, 1-hour ban
- Login pages: Max 5 attempts/minute
- API endpoints: Rate limited per IP

### Common Attack Vectors Blocked
- Direct database access
- Application port scanning  
- File system access attempts
- Configuration file exposure
- Bot/scanner traffic

## 📋 Security Monitoring

### Check Security Status
```bash
# Firewall status
sudo firewall-cmd --list-all

# Fail2ban status
sudo fail2ban-client status

# Active bans
sudo fail2ban-client status sshd

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Security Logs
- **Nginx Access**: `/var/log/nginx/access.log`
- **Nginx Errors**: `/var/log/nginx/error.log`
- **SSH Attempts**: `/var/log/secure`
- **Fail2ban**: `/var/log/fail2ban.log`

## ✅ Security Verification

- [x] Nginx reverse proxy active
- [x] Rate limiting configured
- [x] Firewall rules applied
- [x] Fail2ban jails active
- [x] Security headers enabled
- [x] Direct port access blocked
- [x] SSH rate limiting active
- [x] Frontend moved to port 8080
- [x] AWS security group updated

## 🔗 Access Points

### Public Access
- **Website**: http://3.8.94.105
- **Health Check**: http://3.8.94.105/health

### Admin Access
- **SSH**: `ssh -i /tmp/biovision-keypair.pem ec2-user@3.8.94.105`

### Internal Services (via Nginx proxy)
- **Frontend**: `/` 
- **API**: `/api/`
- **CRM**: `/crm/`
- **Auth**: `/login`, `/auth`, `/signin`

**🎯 Infrastructure is now production-ready with enterprise-grade security!**
