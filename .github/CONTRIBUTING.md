# Contributing to BioVision CRM

Thank you for your interest in contributing to BioVision CRM! This document provides guidelines and instructions for contributing.

## 🤝 How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/web-masters-ke/biovision-crm-service/issues)
2. If not, create a new issue using the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md)
3. Provide as much detail as possible:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots (if applicable)
   - Environment details

### Suggesting Features

1. Check if the feature has already been requested
2. Create a new issue using the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md)
3. Clearly describe:
   - The problem you're trying to solve
   - Your proposed solution
   - Alternative solutions considered
   - Use cases and benefits

### Pull Requests

1. **Fork the repository**
   ```bash
   gh repo fork web-masters-ke/biovision-crm-service --clone
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Write clean, maintainable code
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation as needed

4. **Test your changes**
   ```bash
   npm run lint
   npm run build
   node scripts/validate-env.js
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**
   ```bash
   gh pr create --fill
   ```

## 📝 Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements
- `ci`: CI/CD changes

### Examples

```bash
feat(auth): add social login support
fix(api): resolve user service connection issue
docs(readme): update installation instructions
chore(deps): update dependencies
```

## 🎨 Code Style

### TypeScript/JavaScript

- Use TypeScript for type safety
- Follow ESLint rules
- Use meaningful variable names
- Keep functions small and focused
- Add JSDoc comments for public APIs

### React Components

- Use functional components with hooks
- Keep components small and reusable
- Use proper prop types
- Follow React best practices

### File Organization

```
app/              # Next.js app directory
components/       # Reusable components
lib/             # Utility functions and services
types/           # TypeScript type definitions
public/          # Static assets
```

## 🧪 Testing

- Write tests for new features
- Ensure existing tests pass
- Test edge cases
- Test error handling

```bash
# Run tests
npm test

# Run linter
npm run lint

# Validate environment
node scripts/validate-env.js
```

## 📚 Documentation

- Update README.md if needed
- Add JSDoc comments for functions
- Update environment variable documentation
- Include examples in documentation

## 🔍 Code Review Process

1. **Automated Checks**
   - CI/CD pipeline must pass
   - Linting must pass
   - Build must succeed
   - Security scan must pass

2. **Manual Review**
   - Code quality
   - Best practices
   - Documentation
   - Test coverage

3. **Approval**
   - At least one approval required
   - Address review comments
   - Resolve conflicts

## 🚀 Release Process

1. Version bump in `package.json`
2. Update CHANGELOG.md
3. Create release tag
4. GitHub Actions builds and publishes
5. Deploy to staging
6. Test in staging
7. Deploy to production

## 🔐 Security

- Never commit secrets or credentials
- Use environment variables
- Follow security best practices
- Report security issues privately

## 📞 Getting Help

- **Documentation:** Check the docs first
- **Issues:** Search existing issues
- **Discussions:** Ask questions in Discussions
- **Team:** Contact the development team

## 🎯 Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/web-masters-ke/biovision-crm-service.git
   cd biovision-crm-service
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment**
   ```bash
   cp .env.example .env
   nano .env  # Edit with your values
   ```

4. **Validate configuration**
   ```bash
   node scripts/validate-env.js
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Open in browser**
   ```
   http://localhost:3001
   ```

## 🌟 Recognition

Contributors will be recognized in:
- GitHub contributors page
- Release notes
- Project documentation

Thank you for contributing to BioVision CRM! 🎉
