# Repository Setup & Protection Rules

## Automated Protections

### 1. Pre-commit Hook ✅
**Location:** `.githooks/pre-commit`

**What it does:**
- Scans staged files for incorrect IPs (`139.59.165.92`, `localhost:3000`, `localhost:5000`)
- Checks critical configuration files
- Blocks commits with wrong configuration
- Provides helpful error messages

**Setup (for developers):**
```bash
git config core.hooksPath .githooks
chmod +x .githooks/pre-commit
```

### 2. GitHub Actions Validation ✅
**Location:** `.github/workflows/validate-config.yml`

**What it does:**
- Runs on every push and pull request
- Validates configuration files
- Checks for incorrect server IPs
- Verifies Dockerfile has build args
- Fails CI if issues found

### 3. Code Owners ✅
**Location:** `.github/CODEOWNERS`

**What it does:**
- Requires admin review for critical files:
  - `next.config.ts`
  - `lib/constants/`
  - `lib/api-config.ts`
  - `.env*` files
  - Deployment files (Dockerfile, workflows)

### 4. Pull Request Template ✅
**Location:** `.github/PULL_REQUEST_TEMPLATE.md`

**What it does:**
- Provides configuration checklist
- Reminds developers to verify API URLs
- Ensures testing is done before merge

## GitHub Repository Settings

### Recommended Branch Protection Rules

**For `integration` branch:**
1. Go to Settings → Branches → Add rule
2. Branch name pattern: `integration`
3. Enable:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass (select "validate")
   - ✅ Require conversation resolution before merging
   - ✅ Do not allow bypassing the above settings

**For `main` branch (Backend):**
1. Same as above but for `main` branch

### Environment Secrets

Ensure these secrets are set in GitHub:
- `SERVER_HOST`: 68.183.45.149
- `SERVER_USER`: root
- `SERVER_SSH_KEY`: (SSH private key)
- `SERVER_PORT`: 22

## Developer Workflow

### Initial Setup
```bash
# Clone repository
git clone <repo-url>
cd <repo-name>

# Install git hooks
git config core.hooksPath .githooks
chmod +x .githooks/pre-commit

# Install dependencies
npm install
```

### Making Changes
```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes
# ... edit files ...

# Test locally
npm run dev

# Commit (hook will validate)
git add .
git commit -m "feat: your changes"

# Push and create PR
git push origin feature/your-feature
```

### If Hook Blocks Commit
```bash
# Check what's wrong
git diff --cached | grep -E "(139.59.165.92|localhost:3000)"

# Fix the issues
# ... edit files ...

# Try again
git add .
git commit -m "fix: correct API URLs"
```

## Critical Files to Watch

### CRM
- `next.config.ts` - Contains env, images.domains, rewrites
- `lib/constants/index.ts` - API_BASE_URL fallback
- `lib/api-config.ts` - BASE_URL configuration

### Frontend
- `lib/constants.ts` - API_BASE_URL fallback
- `lib/axios-client.ts` - Axios base URL

### Backend
- Environment variables - CORS_ORIGINS

## Production Configuration

### Correct Values
```bash
# API URL
NEXT_PUBLIC_API_URL=http://68.183.45.149:5000

# Server IP
68.183.45.149

# Ports
Frontend: 8080
Backend: 5000
CRM: 3001
```

### Incorrect Values (Will be blocked)
```bash
# Wrong server
139.59.165.92

# Localhost
localhost:3000
localhost:5000

# Wrong ports
3000 (for frontend)
```

## Bypassing Protections

**Only for emergency fixes:**
```bash
# Skip pre-commit hook
git commit --no-verify -m "emergency: fix"

# Note: GitHub Actions will still validate
```

## Troubleshooting

### Hook not running
```bash
# Verify hook path
git config core.hooksPath

# Should output: .githooks

# If not, set it
git config core.hooksPath .githooks
```

### Hook permission denied
```bash
chmod +x .githooks/pre-commit
```

### CI validation failing
- Check GitHub Actions tab for details
- Review the validation workflow output
- Fix issues and push again

## Maintenance

### Updating Hook
Edit `.githooks/pre-commit` and commit changes.
All developers will get the update on next pull.

### Adding New Checks
1. Edit `.github/workflows/validate-config.yml`
2. Add new validation steps
3. Test in a PR first

## Support

For issues with repository protections:
1. Check this documentation
2. Review GitHub Actions logs
3. Contact repository admins

---

**Last Updated:** December 8, 2025
