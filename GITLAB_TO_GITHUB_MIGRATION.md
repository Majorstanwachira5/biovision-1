# GitLab to GitHub Migration Guide

This guide will help you migrate the BioVision CRM Service from GitLab to GitHub.

## 📋 Pre-Migration Checklist

- [ ] Backup your current GitLab repository
- [ ] Ensure all team members are aware of the migration
- [ ] Document any GitLab-specific integrations
- [ ] Review and update access permissions
- [ ] Notify stakeholders about the change

---

## 🚀 Migration Steps

### Step 1: Update Git Remote

```bash
# Check current remote
git remote -v

# Remove old GitLab remote
git remote remove origin

# Add new GitHub remote
git remote add origin https://github.com/web-masters-ke/biovision-crm-service.git

# Verify new remote
git remote -v
```

### Step 2: Push to GitHub

```bash
# Push all branches
git push -u origin --all

# Push all tags
git push -u origin --tags
```

### Step 3: Verify Migration

```bash
# Check that all branches are pushed
git branch -r

# Verify latest commit
git log --oneline -5
```

---

## 🔄 CI/CD Migration

### GitLab CI → GitHub Actions

We've migrated from `.gitlab-ci.yml` to GitHub Actions workflows:

| GitLab CI | GitHub Actions | Location |
|-----------|----------------|----------|
| `.gitlab-ci.yml` | `ci-cd.yml` | `.github/workflows/ci-cd.yml` |
| N/A | `docker-publish.yml` | `.github/workflows/docker-publish.yml` |

### Key Differences

**GitLab CI:**
```yaml
stages:
  - build
  - test
  - deploy

build:
  stage: build
  script:
    - docker build -t app .
```

**GitHub Actions:**
```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t app .
```

### New Features in GitHub Actions

1. **Container Registry:** Images are now pushed to GitHub Container Registry (ghcr.io)
2. **Security Scanning:** Automatic vulnerability scanning with Trivy
3. **Code Linting:** Automated linting on every push
4. **Better Caching:** Improved build caching with GitHub Actions cache

---

## 🔐 Secrets Configuration

### Required Secrets

Configure these in GitHub: **Settings → Secrets and variables → Actions**

#### For Deployment (Optional)

```
STAGING_HOST=your-staging-server.com
STAGING_USER=deploy-user
STAGING_SSH_KEY=<your-ssh-private-key>

PROD_HOST=your-production-server.com
PROD_USER=deploy-user
PROD_SSH_KEY=<your-ssh-private-key>
```

#### For Docker Registry (Automatic)

- `GITHUB_TOKEN` - Automatically provided by GitHub

### Setting Secrets

```bash
# Using GitHub CLI
gh secret set STAGING_HOST -b"staging.example.com"
gh secret set STAGING_USER -b"deploy"

# Or via GitHub Web UI:
# Repository → Settings → Secrets and variables → Actions → New repository secret
```

---

## 📦 Container Registry Migration

### Old (GitLab Container Registry)

```bash
docker pull registry.gitlab.webmasters.co.ke/biovision/frontend/crm-service:latest
```

### New (GitHub Container Registry)

```bash
# Login to GitHub Container Registry
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Pull image
docker pull ghcr.io/web-masters-ke/biovision-crm-service:latest
```

### Update docker-compose.yml

```yaml
services:
  biovision-crm:
    # Old
    # image: registry.gitlab.webmasters.co.ke/biovision/frontend/crm-service:latest

    # New
    image: ghcr.io/web-masters-ke/biovision-crm-service:latest
```

---

## 🔧 Deployment Updates

### Update Deployment Scripts

If you have deployment scripts that reference GitLab, update them:

**Old:**
```bash
docker pull registry.gitlab.webmasters.co.ke/biovision/frontend/crm-service:latest
```

**New:**
```bash
docker pull ghcr.io/web-masters-ke/biovision-crm-service:latest
```

### Update CI/CD Variables

Update any hardcoded URLs in your deployment scripts:

- GitLab URLs → GitHub URLs
- GitLab Container Registry → GitHub Container Registry
- GitLab CI variables → GitHub Actions secrets

---

## 👥 Team Access

### Migrate Team Members

1. **Invite team members to GitHub repository:**
   ```
   Repository → Settings → Collaborators → Add people
   ```

2. **Set appropriate permissions:**
   - **Admin:** Full access
   - **Write:** Push access
   - **Read:** Read-only access

3. **Create teams (for organizations):**
   ```
   Organization → Teams → New team
   ```

### Access Levels Mapping

| GitLab Role | GitHub Role |
|-------------|-------------|
| Owner | Admin |
| Maintainer | Write |
| Developer | Write |
| Reporter | Read |
| Guest | Read |

---

## 🔗 Update Documentation

### Files to Update

1. **README.md** ✅ (Already updated)
2. **CONTRIBUTING.md** (If exists)
3. **Documentation links** (Update any GitLab references)
4. **CI/CD badges** (Update status badges)

### Update CI/CD Badges

**Old (GitLab):**
```markdown
[![pipeline status](https://gitlab.webmasters.co.ke/biovision/frontend/crm-service/badges/main/pipeline.svg)](https://gitlab.webmasters.co.ke/biovision/frontend/crm-service/-/commits/main)
```

**New (GitHub):**
```markdown
[![CI/CD Pipeline](https://github.com/web-masters-ke/biovision-crm-service/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/web-masters-ke/biovision-crm-service/actions/workflows/ci-cd.yml)
```

---

## 🐛 Troubleshooting

### Issue: Push Rejected

```bash
# Error: failed to push some refs
git pull origin main --rebase
git push origin main
```

### Issue: Authentication Failed

```bash
# Use Personal Access Token (PAT)
# Generate at: GitHub → Settings → Developer settings → Personal access tokens

# Use token as password when prompted
git push origin main
```

### Issue: Large Files

```bash
# If you have large files, use Git LFS
git lfs install
git lfs track "*.psd"
git add .gitattributes
git commit -m "Add Git LFS"
git push
```

### Issue: GitHub Actions Not Running

1. Check workflow syntax: `.github/workflows/ci-cd.yml`
2. Verify branch names match triggers
3. Check repository permissions: Settings → Actions → General
4. Review Actions logs: Actions tab → Select workflow run

---

## ✅ Post-Migration Checklist

- [ ] All branches pushed to GitHub
- [ ] All tags pushed to GitHub
- [ ] Team members have access
- [ ] Secrets configured
- [ ] GitHub Actions workflows running
- [ ] Docker images building successfully
- [ ] Documentation updated
- [ ] Old GitLab repository archived (optional)
- [ ] Webhooks updated (if any)
- [ ] External integrations updated

---

## 📊 Comparison: GitLab vs GitHub

| Feature | GitLab | GitHub |
|---------|--------|--------|
| CI/CD | GitLab CI | GitHub Actions |
| Container Registry | Built-in | GitHub Container Registry |
| Issue Tracking | ✅ | ✅ |
| Wiki | ✅ | ✅ |
| Projects | ✅ | ✅ (Projects Beta) |
| Security Scanning | Premium | Free (Dependabot) |
| Code Review | ✅ | ✅ |
| Marketplace | Limited | Extensive |

---

## 🎯 GitHub-Specific Features

### 1. GitHub Actions Marketplace

Explore pre-built actions: https://github.com/marketplace?type=actions

### 2. Dependabot

Automatic dependency updates (already enabled):
- Security updates
- Version updates
- Pull requests for outdated dependencies

### 3. GitHub Projects

Project management: https://github.com/web-masters-ke/biovision-crm-service/projects

### 4. GitHub Discussions

Community discussions: Enable in Settings → Features → Discussions

### 5. GitHub Pages

Host documentation: Settings → Pages

---

## 🔄 Rollback Plan

If you need to rollback to GitLab:

```bash
# Add GitLab remote back
git remote add gitlab https://gitlab.webmasters.co.ke/biovision/frontend/crm-service.git

# Push to GitLab
git push gitlab --all
git push gitlab --tags

# Switch back to GitLab as origin
git remote remove origin
git remote rename gitlab origin
```

---

## 📞 Support

### GitHub Resources

- **Documentation:** https://docs.github.com
- **GitHub Actions:** https://docs.github.com/en/actions
- **GitHub Support:** https://support.github.com

### Team Contacts

- **Repository Owner:** web-masters-ke
- **Repository:** https://github.com/web-masters-ke/biovision-crm-service

---

## 📝 Migration Timeline

1. **Day 1:** Update git remote and push code
2. **Day 2:** Configure GitHub Actions and secrets
3. **Day 3:** Test CI/CD pipelines
4. **Day 4:** Migrate team members and permissions
5. **Day 5:** Update documentation and notify stakeholders
6. **Day 6:** Archive GitLab repository (optional)

---

## 🎉 Migration Complete!

Once all steps are completed:

1. ✅ Code is on GitHub
2. ✅ CI/CD is working
3. ✅ Team has access
4. ✅ Documentation is updated
5. ✅ Deployments are successful

**New Repository URL:** https://github.com/web-masters-ke/biovision-crm-service

---

**Migration Date:** December 3, 2024
**Migrated By:** DevOps Team
**Status:** ✅ Complete
