# Quick Migration Commands

## 🚀 Execute These Commands to Migrate to GitHub

### Option 1: Automated Migration (Recommended)

```bash
# Make the script executable
chmod +x scripts/migrate-to-github.sh

# Run the migration script
./scripts/migrate-to-github.sh
```

### Option 2: Manual Migration

```bash
# 1. Check current remote
git remote -v

# 2. Remove GitLab remote
git remote remove origin

# 3. Add GitHub remote
git remote add origin https://github.com/web-masters-ke/biovision-crm-service.git

# 4. Verify new remote
git remote -v

# 5. Push all branches
git push -u origin --all

# 6. Push all tags
git push -u origin --tags

# 7. Verify migration
git branch -r
```

---

## ✅ Post-Migration Verification

```bash
# Check repository status
git status

# View remote branches
git branch -r

# Check latest commits
git log --oneline -5

# Visit GitHub repository
open https://github.com/web-masters-ke/biovision-crm-service
# or
gh repo view web-masters-ke/biovision-crm-service --web
```

---

## 🔐 Configure GitHub Secrets (Optional)

If you need deployment automation:

```bash
# Using GitHub CLI
gh secret set STAGING_HOST -b"your-staging-server.com"
gh secret set STAGING_USER -b"deploy-user"
gh secret set PROD_HOST -b"your-production-server.com"
gh secret set PROD_USER -b"deploy-user"

# Or via Web UI:
# https://github.com/web-masters-ke/biovision-crm-service/settings/secrets/actions
```

---

## 🐳 Update Docker Deployment

### Pull from GitHub Container Registry

```bash
# Login to GitHub Container Registry
echo $GITHUB_TOKEN | docker login ghcr.io -u YOUR_USERNAME --password-stdin

# Pull latest image
docker pull ghcr.io/web-masters-ke/biovision-crm-service:latest

# Run container
docker-compose up -d
```

---

## 👥 Invite Team Members

```bash
# Using GitHub CLI
gh api repos/web-masters-ke/biovision-crm-service/collaborators/USERNAME -X PUT

# Or via Web UI:
# https://github.com/web-masters-ke/biovision-crm-service/settings/access
```

---

## 🔄 Keep GitLab as Backup (Optional)

```bash
# Add GitLab as secondary remote
git remote add gitlab https://gitlab.webmasters.co.ke/biovision/frontend/crm-service.git

# Push to both remotes
git push origin main
git push gitlab main
```

---

## 🎯 Test CI/CD Pipeline

```bash
# Make a small change
echo "# GitHub Migration Complete" >> MIGRATION_COMPLETE.md
git add MIGRATION_COMPLETE.md
git commit -m "test: verify GitHub Actions pipeline"
git push origin main

# Watch the pipeline
gh run watch

# Or view in browser
open https://github.com/web-masters-ke/biovision-crm-service/actions
```

---

## 📊 View GitHub Actions Status

```bash
# List recent workflow runs
gh run list

# View specific run
gh run view

# View logs
gh run view --log
```

---

## 🆘 Troubleshooting

### Authentication Issues

```bash
# Login with GitHub CLI
gh auth login

# Or use Personal Access Token
# Generate at: https://github.com/settings/tokens
# Use token as password when pushing
```

### Push Rejected

```bash
# Pull latest changes first
git pull origin main --rebase

# Then push
git push origin main
```

### Large Files

```bash
# Install Git LFS
git lfs install

# Track large files
git lfs track "*.zip"
git lfs track "*.tar.gz"

# Commit and push
git add .gitattributes
git commit -m "Add Git LFS tracking"
git push origin main
```

---

## 📝 Quick Checklist

- [ ] Git remote updated to GitHub
- [ ] All branches pushed
- [ ] All tags pushed
- [ ] GitHub Actions running successfully
- [ ] Team members invited
- [ ] Secrets configured (if needed)
- [ ] Documentation updated
- [ ] Docker images building
- [ ] Deployment tested

---

## 🎉 Success!

Your repository is now on GitHub:
**https://github.com/web-masters-ke/biovision-crm-service**

Next steps:
1. ⭐ Star the repository
2. 👀 Watch for updates
3. 🔔 Enable notifications
4. 📖 Read the documentation
5. 🚀 Start contributing!
