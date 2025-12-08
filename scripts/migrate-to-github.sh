#!/bin/bash

# BioVision CRM - GitLab to GitHub Migration Script
# This script helps automate the migration process

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
GITHUB_REPO="https://github.com/web-masters-ke/biovision-crm-service.git"
GITLAB_REPO="https://gitlab.webmasters.co.ke/biovision/frontend/crm-service.git"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}BioVision CRM - GitHub Migration Script${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if git is installed
if ! command -v git &> /dev/null; then
    print_error "Git is not installed. Please install git first."
    exit 1
fi

print_success "Git is installed"

# Check if we're in a git repository
if ! git rev-parse --git-dir > /dev/null 2>&1; then
    print_error "Not a git repository. Please run this script from the project root."
    exit 1
fi

print_success "In a git repository"

# Show current remote
echo -e "\n${BLUE}Current Git Remote:${NC}"
git remote -v

# Confirm migration
echo -e "\n${YELLOW}This script will:${NC}"
echo "1. Remove the GitLab remote"
echo "2. Add the GitHub remote"
echo "3. Push all branches to GitHub"
echo "4. Push all tags to GitHub"
echo ""
read -p "Do you want to continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    print_warning "Migration cancelled"
    exit 0
fi

# Backup current remote
echo -e "\n${BLUE}Step 1: Backing up current remote...${NC}"
CURRENT_REMOTE=$(git remote get-url origin 2>/dev/null || echo "none")
print_info "Current remote: $CURRENT_REMOTE"

# Remove old remote
echo -e "\n${BLUE}Step 2: Removing GitLab remote...${NC}"
if git remote remove origin 2>/dev/null; then
    print_success "GitLab remote removed"
else
    print_warning "No origin remote to remove"
fi

# Add GitHub remote
echo -e "\n${BLUE}Step 3: Adding GitHub remote...${NC}"
if git remote add origin "$GITHUB_REPO"; then
    print_success "GitHub remote added: $GITHUB_REPO"
else
    print_error "Failed to add GitHub remote"
    exit 1
fi

# Verify new remote
echo -e "\n${BLUE}New Git Remote:${NC}"
git remote -v

# Fetch from GitHub (in case it already has content)
echo -e "\n${BLUE}Step 4: Fetching from GitHub...${NC}"
if git fetch origin 2>/dev/null; then
    print_success "Fetched from GitHub"
else
    print_warning "Could not fetch from GitHub (repository might be empty)"
fi

# Push all branches
echo -e "\n${BLUE}Step 5: Pushing all branches to GitHub...${NC}"
if git push -u origin --all; then
    print_success "All branches pushed to GitHub"
else
    print_error "Failed to push branches. You may need to authenticate."
    print_info "Try: gh auth login"
    exit 1
fi

# Push all tags
echo -e "\n${BLUE}Step 6: Pushing all tags to GitHub...${NC}"
if git push -u origin --tags; then
    print_success "All tags pushed to GitHub"
else
    print_warning "No tags to push or push failed"
fi

# Verify migration
echo -e "\n${BLUE}Step 7: Verifying migration...${NC}"
BRANCH_COUNT=$(git branch -r | grep -c "origin/" || echo "0")
print_info "Branches on GitHub: $BRANCH_COUNT"

# Summary
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Migration Complete! 🎉${NC}"
echo -e "${GREEN}========================================${NC}\n"

echo -e "${BLUE}Next Steps:${NC}"
echo "1. Visit: https://github.com/web-masters-ke/biovision-crm-service"
echo "2. Configure GitHub Actions secrets (if needed)"
echo "3. Invite team members to the repository"
echo "4. Update any external integrations"
echo "5. Test CI/CD pipelines"
echo ""

echo -e "${BLUE}Useful Commands:${NC}"
echo "• View repository: gh repo view web-masters-ke/biovision-crm-service --web"
echo "• Check Actions: gh run list"
echo "• Create PR: gh pr create"
echo ""

print_info "See GITLAB_TO_GITHUB_MIGRATION.md for detailed migration guide"

# Optional: Add GitLab as a backup remote
read -p "Do you want to keep GitLab as a backup remote? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if git remote add gitlab "$GITLAB_REPO" 2>/dev/null; then
        print_success "GitLab added as 'gitlab' remote"
        echo -e "${BLUE}You can now push to GitLab with: git push gitlab${NC}"
    else
        print_warning "Could not add GitLab as backup remote"
    fi
fi

echo -e "\n${GREEN}All done! Happy coding on GitHub! 🚀${NC}\n"
