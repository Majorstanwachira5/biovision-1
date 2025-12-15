# BioVision CRM Application

[![CI/CD Pipeline](https://github.com/web-masters-ke/biovision-crm-service/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/web-masters-ke/biovision-crm-service/actions/workflows/ci-cd.yml)
[![Docker Image](https://github.com/web-masters-ke/biovision-crm-service/actions/workflows/docker-publish.yml/badge.svg)](https://github.com/web-masters-ke/biovision-crm-service/actions/workflows/docker-publish.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

This is a [Next.js](https://nextjs.org) project for managing BioVision's CRM operations, including user management, content management, projects, indicators, and more.

**Repository:** [https://github.com/web-masters-ke/biovision-crm-service](https://github.com/web-masters-ke/biovision-crm-service)

## 🚀 Quick Start

### 1. Environment Setup

**Important:** Before running the application, you must configure your environment variables.

```bash
# Copy the example environment file
cp .env.example .env

# Edit with your actual values
nano .env
```

See [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md) for detailed setup instructions.

### 2. Install Dependencies

```bash
npm install
```

### 3. Validate Configuration

```bash
node scripts/validate-env.js
```

### 4. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

## 📚 Documentation

- **[ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md)** - Quick setup guide for environment variables
- **[ENV_DOCUMENTATION.md](ENV_DOCUMENTATION.md)** - Detailed documentation for all environment variables
- **[ENV_QUICK_REFERENCE.md](ENV_QUICK_REFERENCE.md)** - Quick reference for environment variables
- **[GITLAB_TO_GITHUB_MIGRATION.md](GITLAB_TO_GITHUB_MIGRATION.md)** - GitLab to GitHub migration guide
- **[FEATURES_LOCATION_MAP.md](FEATURES_LOCATION_MAP.md)** - Feature locations in the codebase
- **[NAVIGATION_GUIDE.md](NAVIGATION_GUIDE.md)** - Application navigation guide

## 🏗️ Architecture

The application connects to multiple microservices:

- **Unified API** (Port 5000) - Main backend API
- **User Service** (Port 3010) - Authentication & user management
- **Media Service** (Port 5015) - File uploads & media management
- **Notification Service** (Port 3002) - Email, SMS, push notifications
- **Audit Service** (Port 5000) - Activity logging
- **Support Service** (Port 4001) - Customer support & tickets

## 🐳 Docker Deployment

```bash
# Build and start with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔒 Security

- Environment variables are excluded from version control
- Use strong, unique secrets for production
- Rotate API keys regularly (every 90 days)
- Enable security features in production: `NEXT_PUBLIC_ENABLE_PROTECTION=true`

## ✅ Validation

Run the validation script to check your environment configuration:

```bash
node scripts/validate-env.js
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## 🚢 Deployment

### Docker (Recommended)

```bash
docker-compose up -d
```

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Vercel

While this app can be deployed to Vercel, it's designed to work with specific backend services. Ensure all environment variables are configured in your Vercel project settings.

## 🐛 Troubleshooting

See [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md#-troubleshooting) for common issues and solutions.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](.github/PULL_REQUEST_TEMPLATE.md) for details.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For issues or questions:
1. **Check Documentation:** Review the documentation files
2. **Validate Environment:** Run `node scripts/validate-env.js`
3. **Review Logs:** Check application logs
4. **Open an Issue:** [Create a GitHub issue](https://github.com/web-masters-ke/biovision-crm-service/issues/new/choose)
5. **Contact Team:** Reach out to the development team

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- **Repository:** [GitHub](https://github.com/web-masters-ke/biovision-crm-service)
- **Issues:** [Issue Tracker](https://github.com/web-masters-ke/biovision-crm-service/issues)
- **Actions:** [CI/CD Pipelines](https://github.com/web-masters-ke/biovision-crm-service/actions)
- **Packages:** [Container Registry](https://github.com/web-masters-ke/biovision-crm-service/pkgs/container/biovision-crm-service)
# Deploy CRM to AWS Mon Dec 15 17:33:20 EAT 2025
# CRM Rebuild for AWS - Mon Dec 15 19:07:50 EAT 2025
