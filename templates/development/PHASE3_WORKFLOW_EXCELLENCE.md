# ⚡ Phase 3: Development Workflow Excellence

**Version:** 2.0  
**Target Score:** 95/100  
**Focus:** Git workflows, code review processes, CI/CD integration, and development environment standardization

## 🎯 Overview

This framework establishes enterprise-grade development workflows that ensure code quality, team collaboration, and deployment reliability through systematic processes and automation.

## 🌊 Git Workflow Strategies

### **1. Git Flow Strategy (Recommended for Enterprise)**

```
Production Branch Strategy:
main (production) ← release/v1.2.0 ← develop ← feature/user-auth
     ↑                    ↑              ↑           ↑
  Hotfixes           Release prep    Integration   Feature dev
     ↓                    ↓              ↓           ↓
hotfix/critical-fix → release/v1.2.1 → develop → feature/payment
```

#### **Branch Naming Conventions:**
```bash
# Feature branches
feature/JIRA-123-user-authentication
feature/payment-integration
feature/dashboard-redesign

# Bug fix branches  
bugfix/JIRA-456-login-error
bugfix/payment-validation-fix

# Hotfix branches (critical production fixes)
hotfix/JIRA-789-security-vulnerability
hotfix/memory-leak-fix

# Release branches
release/v1.2.0
release/v2.0.0-beta

# Maintenance branches
maintenance/v1.x
maintenance/legacy-support
```

#### **Git Flow Configuration:**
```bash
# Git Flow Setup Script
#!/bin/bash

# Initialize git flow
git flow init

# Set up branch protection rules
gh api repos/:owner/:repo/branches/main/protection \
  --method PUT \
  --field required_status_checks='{"strict":true,"contexts":["ci/tests","ci/security-scan","ci/code-quality"]}' \
  --field enforce_admins=true \
  --field required_pull_request_reviews='{"required_approving_review_count":2,"dismiss_stale_reviews":true,"require_code_owner_reviews":true}' \
  --field restrictions=null

# Configure commit message template
git config commit.template .gitmessage

# Set up hooks
ln -sf ../../scripts/pre-commit .git/hooks/pre-commit
ln -sf ../../scripts/commit-msg .git/hooks/commit-msg
ln -sf ../../scripts/pre-push .git/hooks/pre-push

chmod +x .git/hooks/*
```

### **2. Commit Message Standards**

#### **Conventional Commits Template:**
```
# .gitmessage
# <type>[optional scope]: <description>
#
# [optional body]
#
# [optional footer(s)]

# Types:
# feat: A new feature
# fix: A bug fix
# docs: Documentation only changes
# style: Changes that do not affect the meaning of the code
# refactor: A code change that neither fixes a bug nor adds a feature
# perf: A code change that improves performance
# test: Adding missing tests or correcting existing tests
# build: Changes that affect the build system or external dependencies
# ci: Changes to our CI configuration files and scripts
# chore: Other changes that don't modify src or test files
# revert: Reverts a previous commit

# Examples:
# feat(auth): add OAuth2 authentication
# fix(api): resolve memory leak in user service
# docs(readme): update installation instructions
# refactor(utils): simplify date formatting functions
# test(auth): add unit tests for login flow
```

#### **Commit Message Validation Hook:**
```bash
#!/bin/sh
# .git/hooks/commit-msg

commit_regex='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\(.+\))?: .{1,50}'
security_regex='(password|secret|key|token|api_key|private_key)'

error_msg="Aborting commit. Your commit message is invalid. Please follow conventional commits format:
<type>[optional scope]: <description>

Examples:
feat(auth): add user login functionality
fix(api): resolve memory leak in data processing
docs(readme): update installation guide"

if ! grep -qE "$commit_regex" "$1"; then
    echo "$error_msg" >&2
    exit 1
fi

# Check for potential secrets in commit message
if grep -qiE "$security_regex" "$1"; then
    echo "⚠️  WARNING: Potential secrets detected in commit message!" >&2
    echo "Please review your commit message and remove any sensitive information." >&2
    exit 1
fi

# Check commit message length
if [ $(head -n1 "$1" | wc -c) -gt 72 ]; then
    echo "⚠️  Commit message title too long (>72 characters)" >&2
    echo "Please shorten your commit message title." >&2
    exit 1
fi
```

### **3. Advanced Git Hooks**

#### **Pre-commit Hook (Comprehensive Quality Checks):**
```bash
#!/bin/bash
# .git/hooks/pre-commit

set -e

echo "🔍 Running pre-commit quality checks..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m' 
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
        exit 1
    fi
}

# Function to print warning
print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Check if files are staged
if git diff --cached --quiet; then
    print_warning "No staged files found. Skipping pre-commit checks."
    exit 0
fi

# Get list of staged files
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(js|jsx|ts|tsx|py|java|go|rb|php)$' || true)

if [ -z "$STAGED_FILES" ]; then
    echo "No relevant files to check."
    exit 0
fi

echo "Files to be checked:"
echo "$STAGED_FILES" | sed 's/^/  /'

# 1. Lint check
echo -e "\n📋 Running linter..."
if command -v npm &> /dev/null && [ -f "package.json" ]; then
    npm run lint:staged
    print_status $? "Linting"
elif command -v python &> /dev/null && [ -f "requirements.txt" ]; then
    python -m flake8 $STAGED_FILES
    print_status $? "Python linting"
fi

# 2. Type checking (TypeScript)
if [ -f "tsconfig.json" ]; then
    echo -e "\n🔍 Running TypeScript checks..."
    npx tsc --noEmit
    print_status $? "TypeScript type checking"
fi

# 3. Security scan
echo -e "\n🔒 Running security checks..."
# Check for potential secrets
SECRET_PATTERNS=(
    "password\s*=\s*['\"](?!.*test|.*example)[^'\"]*['\"]"
    "api[_-]?key\s*=\s*['\"][^'\"]*['\"]"
    "secret\s*=\s*['\"][^'\"]*['\"]"
    "token\s*=\s*['\"][^'\"]*['\"]"
    "private[_-]?key"
    "-----BEGIN [A-Z]+ PRIVATE KEY-----"
)

for file in $STAGED_FILES; do
    for pattern in "${SECRET_PATTERNS[@]}"; do
        if grep -qE "$pattern" "$file"; then
            echo -e "${RED}❌ Potential secret found in $file${NC}"
            echo "Pattern: $pattern"
            exit 1
        fi
    done
done
print_status 0 "Security scan"

# 4. Test coverage check
if [ -f "package.json" ] && grep -q "test:coverage" package.json; then
    echo -e "\n🧪 Checking test coverage..."
    npm run test:coverage:check
    print_status $? "Test coverage"
fi

# 5. Code complexity check
echo -e "\n📊 Checking code complexity..."
if command -v npx &> /dev/null; then
    for file in $(echo "$STAGED_FILES" | grep -E '\.(js|ts)$'); do
        complexity=$(npx complexity-report --format json "$file" 2>/dev/null | jq '.reports[0].complexity' 2>/dev/null || echo "0")
        if [ "$complexity" -gt 15 ]; then
            echo -e "${RED}❌ High complexity ($complexity) in $file${NC}"
            exit 1
        fi
    done
fi
print_status 0 "Code complexity"

# 6. File size check
echo -e "\n📏 Checking file sizes..."
for file in $STAGED_FILES; do
    if [ -f "$file" ]; then
        size=$(wc -c < "$file")
        if [ "$size" -gt 500000 ]; then  # 500KB
            echo -e "${RED}❌ File too large: $file ($(($size/1024))KB)${NC}"
            echo "Consider splitting large files or adding to .gitignore"
            exit 1
        fi
    fi
done
print_status 0 "File size check"

# 7. Dependency vulnerability check
if [ -f "package-lock.json" ]; then
    echo -e "\n🛡️  Checking for vulnerable dependencies..."
    if ! npm audit --audit-level=high; then
        echo -e "${RED}❌ High/critical vulnerabilities found in dependencies${NC}"
        echo "Run 'npm audit fix' to resolve issues"
        exit 1
    fi
    print_status 0 "Dependency security"
fi

echo -e "\n${GREEN}🎉 All pre-commit checks passed!${NC}"
```

#### **Pre-push Hook (CI Preparation):**
```bash
#!/bin/bash
# .git/hooks/pre-push

echo "🚀 Running pre-push checks..."

# Get current branch
current_branch=$(git branch --show-current)

# Skip checks for certain branches
if [[ "$current_branch" =~ ^(main|master|develop)$ ]]; then
    echo "⚠️  Direct push to protected branch detected!"
    echo "Please create a pull request instead."
    exit 1
fi

# Run tests
if [ -f "package.json" ]; then
    echo "🧪 Running test suite..."
    npm test
    if [ $? -ne 0 ]; then
        echo "❌ Tests failed. Push aborted."
        exit 1
    fi
fi

# Check if commits follow conventional format
commits=$(git log --oneline origin/$current_branch..$current_branch 2>/dev/null || git log --oneline -10)
while IFS= read -r commit; do
    commit_msg=$(echo "$commit" | cut -d' ' -f2-)
    if ! echo "$commit_msg" | grep -qE '^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\(.+\))?: .+'; then
        echo "❌ Invalid commit message format: $commit_msg"
        echo "Please use conventional commits format"
        exit 1
    fi
done <<< "$commits"

# Check for merge commits in feature branches
if [[ ! "$current_branch" =~ ^(main|master|develop)$ ]]; then
    merge_commits=$(git log --oneline --merges origin/develop..$current_branch 2>/dev/null | wc -l)
    if [ "$merge_commits" -gt 0 ]; then
        echo "⚠️  Merge commits found in feature branch"
        echo "Consider rebasing instead of merging"
        echo "Run: git rebase origin/develop"
    fi
fi

echo "✅ Pre-push checks completed successfully!"
```

## 👥 Code Review Excellence

### **1. Pull Request Template**

```markdown
<!-- .github/pull_request_template.md -->
# 🚀 Pull Request

## 📋 Description
Brief description of the changes and their purpose.

Fixes #(issue_number)

## 🔄 Type of Change
- [ ] 🐛 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📚 Documentation update
- [ ] 🎨 Code style/formatting changes
- [ ] ♻️ Refactoring (no functional changes)
- [ ] ⚡ Performance improvement
- [ ] 🧪 Test changes

## 🧪 Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed
- [ ] All existing tests pass

**Test coverage:** Current: __% | Target: 90%+

### Test Plan
Describe how you tested these changes:
1. 
2. 
3. 

## 📊 Performance Impact
- [ ] No performance impact
- [ ] Performance improved
- [ ] Performance regression (explain below)

**Performance metrics:**
- Response time: Before __ms → After __ms
- Memory usage: Before __MB → After __MB
- Database queries: Before __ → After __

## 🔒 Security Considerations
- [ ] No security implications
- [ ] Security review required
- [ ] Handles sensitive data appropriately
- [ ] Input validation implemented
- [ ] Authorization checks in place

## 📱 Accessibility
- [ ] No accessibility impact
- [ ] Accessibility improvements made
- [ ] WCAG guidelines followed
- [ ] Screen reader tested

## 📖 Documentation
- [ ] Code comments added/updated
- [ ] README updated
- [ ] API documentation updated
- [ ] User documentation updated

## 🔗 Dependencies
- [ ] No new dependencies
- [ ] New dependencies added (list below)
- [ ] Dependencies updated (security/bug fixes)
- [ ] Dependencies removed

**New/Updated Dependencies:**
- Package: version (reason)

## 🖼️ Screenshots/Videos
<!-- Add screenshots or videos demonstrating the changes -->

## ✅ Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Code comments added for complex logic
- [ ] No debugging statements or TODO comments
- [ ] Git commit messages follow conventional format
- [ ] Changes have been manually tested
- [ ] Related documentation updated

## 🤔 Questions for Reviewers
- Are there any architectural concerns?
- Is the error handling approach appropriate?
- Are there any edge cases I missed?

## 📝 Reviewer Notes
<!-- Space for reviewers to add notes -->

---
**Estimated Review Time:** ⏱️ __ minutes
**Priority:** 🔥 High / 🟡 Medium / 🟢 Low
```

### **2. Code Review Checklist**

```markdown
# 🔍 Code Review Checklist

## 📋 Reviewer Guidelines
**Time Allocation:** Schedule 1-2 hours for thorough review
**Response Time:** Provide feedback within 24 hours
**Focus Areas:** Functionality, security, maintainability, performance

## ✅ Functional Review

### Logic & Correctness
- [ ] Code correctly implements the intended functionality
- [ ] Edge cases are handled appropriately
- [ ] Error conditions are properly managed
- [ ] Input validation is comprehensive
- [ ] Business logic is sound and complete

### Testing
- [ ] Adequate test coverage (>90% for new code)
- [ ] Tests cover edge cases and error scenarios
- [ ] Test descriptions are clear and meaningful
- [ ] Tests are deterministic and not flaky
- [ ] Performance tests included where appropriate

## 🔒 Security Review

### Input Validation & Sanitization
- [ ] All user inputs are validated
- [ ] SQL injection prevention implemented
- [ ] XSS protection in place
- [ ] CSRF protection where applicable
- [ ] File upload restrictions enforced

### Authentication & Authorization
- [ ] Proper authentication checks
- [ ] Authorization levels appropriate
- [ ] Session management secure
- [ ] Password handling follows best practices
- [ ] API key/token security maintained

### Data Protection
- [ ] Sensitive data encrypted
- [ ] PII handled appropriately
- [ ] Logging doesn't expose secrets
- [ ] Database queries parameterized
- [ ] HTTPS enforced for sensitive operations

## ⚡ Performance Review

### Efficiency
- [ ] Algorithm complexity is acceptable
- [ ] Database queries optimized
- [ ] Caching implemented where beneficial
- [ ] Memory usage reasonable
- [ ] Network requests minimized

### Scalability
- [ ] Code handles increased load
- [ ] Resource usage scales appropriately
- [ ] Bottlenecks identified and addressed
- [ ] Connection pooling used where appropriate
- [ ] Rate limiting implemented

## 🏗️ Code Quality

### Structure & Organization
- [ ] Code follows SOLID principles
- [ ] Functions/methods have single responsibility
- [ ] Classes have clear, focused purpose
- [ ] Appropriate design patterns used
- [ ] Code is DRY (Don't Repeat Yourself)

### Readability & Maintainability
- [ ] Variable and function names are descriptive
- [ ] Code is self-documenting
- [ ] Complex logic has explanatory comments
- [ ] Consistent formatting and style
- [ ] Magic numbers replaced with constants

### Error Handling
- [ ] Errors are caught and handled gracefully
- [ ] Error messages are helpful for debugging
- [ ] Logging provides appropriate detail
- [ ] Failure scenarios are considered
- [ ] Rollback mechanisms where needed

## 📚 Documentation

### Code Documentation
- [ ] Public APIs have comprehensive documentation
- [ ] Complex algorithms explained
- [ ] Configuration options documented
- [ ] Examples provided for usage
- [ ] Breaking changes highlighted

### External Documentation
- [ ] README updated if needed
- [ ] API documentation updated
- [ ] User guides updated
- [ ] Migration guides provided
- [ ] Changelog updated

## 🔧 Technical Considerations

### Dependencies
- [ ] New dependencies justified
- [ ] Dependency versions pinned appropriately
- [ ] Security vulnerabilities checked
- [ ] License compatibility verified
- [ ] Bundle size impact acceptable

### Configuration
- [ ] Environment-specific configurations handled
- [ ] Secrets managed securely
- [ ] Feature flags used appropriately
- [ ] Default values reasonable
- [ ] Configuration validation implemented

## 📊 Metrics & Monitoring

### Observability
- [ ] Appropriate logging added
- [ ] Metrics/telemetry implemented
- [ ] Error tracking in place
- [ ] Performance monitoring enabled
- [ ] Health checks updated

## 🎯 Review Feedback Guidelines

### Constructive Feedback
- **Specific:** Point to exact lines and suggest improvements
- **Actionable:** Provide clear steps for resolution
- **Educational:** Explain the reasoning behind suggestions
- **Respectful:** Focus on code, not the person
- **Balanced:** Acknowledge good practices alongside issues

### Feedback Categories
- **Must Fix:** 🔴 Critical issues that block merge
- **Should Fix:** 🟡 Important improvements for code quality
- **Consider:** 🟢 Suggestions for future improvement
- **Nitpick:** 🔵 Minor style or preference issues
- **Praise:** ⭐ Recognition of good practices

### Example Feedback
```
🔴 Must Fix: Line 45 - SQL injection vulnerability
The query string concatenation creates a security risk. Please use parameterized queries:
```sql
-- Instead of:
query = "SELECT * FROM users WHERE id = " + userId
-- Use:
query = "SELECT * FROM users WHERE id = ?"
params = [userId]
```

🟡 Should Fix: Line 78 - High cyclomatic complexity
This function has complexity 15. Consider breaking it into smaller functions:
- Extract validation logic
- Separate data processing
- Create helper methods for calculations

⭐ Praise: Excellent test coverage and edge case handling in the authentication module!
```

## ✅ Final Review Checklist
- [ ] All automated checks pass (CI, tests, linting)
- [ ] Performance impact assessed
- [ ] Security implications reviewed
- [ ] Documentation complete and accurate
- [ ] Breaking changes properly communicated
- [ ] Deployment considerations noted
- [ ] Rollback plan exists if needed
```

### **3. Automated Code Review Integration**

```yaml
# .github/workflows/code-review-automation.yml
name: Automated Code Review

on:
  pull_request:
    branches: [main, develop]

jobs:
  code-review-automation:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Code Quality Analysis
        id: quality
        run: |
          npm run lint:report > lint-report.json
          npm run complexity:report > complexity-report.json
          npm run security:scan > security-report.json
          npm run test:coverage:json > coverage-report.json

      - name: SonarCloud Analysis
        uses: SonarSource/sonarcloud-github-action@master
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}

      - name: CodeClimate Analysis
        uses: paambaati/codeclimate-action@v3.2.0
        env:
          CC_TEST_REPORTER_ID: ${{ secrets.CC_TEST_REPORTER_ID }}
        with:
          coverageLocations: coverage/lcov.info:lcov

      - name: AI Code Review
        uses: anc95/ChatGPT-CodeReview@main
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        with:
          OPENAI_API_ENDPOINT: https://api.openai.com/v1
          MODEL: gpt-4
          PROMPT: |
            You are a senior software engineer conducting a code review. Focus on:
            1. Security vulnerabilities and best practices
            2. Performance optimization opportunities
            3. Code maintainability and readability
            4. Architecture and design patterns
            5. Test coverage and quality
            
            Provide constructive feedback with specific line references.

      - name: Generate Review Summary
        uses: actions/github-script@v6
        with:
          script: |
            const fs = require('fs');
            
            // Read analysis reports
            const lintReport = JSON.parse(fs.readFileSync('lint-report.json', 'utf8'));
            const complexityReport = JSON.parse(fs.readFileSync('complexity-report.json', 'utf8'));
            const securityReport = JSON.parse(fs.readFileSync('security-report.json', 'utf8'));
            const coverageReport = JSON.parse(fs.readFileSync('coverage-report.json', 'utf8'));
            
            // Calculate quality score
            const qualityScore = calculateQualityScore({
              lint: lintReport,
              complexity: complexityReport,
              security: securityReport,
              coverage: coverageReport
            });
            
            // Generate summary comment
            const summary = `## 🤖 Automated Code Review Summary
            
            **Overall Quality Score:** ${qualityScore}/100
            
            ### 📊 Analysis Results
            - **Linting Issues:** ${lintReport.errorCount} errors, ${lintReport.warningCount} warnings
            - **Security Issues:** ${securityReport.vulnerabilities.length} vulnerabilities
            - **Test Coverage:** ${coverageReport.total.lines.pct}%
            - **Average Complexity:** ${complexityReport.average}
            
            ### 🎯 Priority Actions
            ${generatePriorityActions(lintReport, securityReport, complexityReport)}
            
            ### 📈 Recommendations
            ${generateRecommendations(qualityScore)}
            `;
            
            // Post comment on PR
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: summary
            });

            function calculateQualityScore(reports) {
              // Quality score calculation logic
              let score = 100;
              score -= reports.lint.errorCount * 5;
              score -= reports.lint.warningCount * 2;
              score -= reports.security.vulnerabilities.length * 10;
              score -= Math.max(0, 90 - reports.coverage.total.lines.pct);
              score -= Math.max(0, reports.complexity.average - 10) * 2;
              return Math.max(0, Math.min(100, score));
            }
```

## 🔄 CI/CD Integration

### **1. Comprehensive CI Pipeline**

```yaml
# .github/workflows/ci-comprehensive.yml
name: Comprehensive CI Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  NODE_VERSION: '18'
  PYTHON_VERSION: '3.11'

jobs:
  # Job 1: Code Quality & Security
  code-quality:
    runs-on: ubuntu-latest
    outputs:
      quality-score: ${{ steps.quality-check.outputs.score }}
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint check
        run: npm run lint:ci

      - name: Type check
        run: npm run typecheck

      - name: Security scan
        run: |
          npm audit --audit-level=high
          npm run security:scan

      - name: Code complexity analysis
        id: quality-check
        run: |
          npm run complexity:analyze
          score=$(npm run quality:score --silent)
          echo "score=$score" >> $GITHUB_OUTPUT

      - name: Upload quality reports
        uses: actions/upload-artifact@v3
        with:
          name: quality-reports
          path: |
            reports/
            coverage/

  # Job 2: Testing Suite
  testing:
    runs-on: ubuntu-latest
    needs: code-quality
    if: needs.code-quality.outputs.quality-score >= 70
    strategy:
      matrix:
        test-suite: [unit, integration, e2e]
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: testpass
          POSTGRES_DB: testdb
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run ${{ matrix.test-suite }} tests
        run: npm run test:${{ matrix.test-suite }}:ci
        env:
          DATABASE_URL: postgresql://postgres:testpass@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379

      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-results-${{ matrix.test-suite }}
          path: |
            test-results/
            coverage/

  # Job 3: Performance Testing
  performance:
    runs-on: ubuntu-latest
    needs: testing
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build application
        run: npm run build

      - name: Start application
        run: |
          npm start &
          npx wait-on http://localhost:3000

      - name: Run performance tests
        run: |
          npm install -g artillery@latest
          artillery run test/performance/load-test.yml --output perf-report.json

      - name: Performance regression check
        run: |
          node scripts/check-performance-regression.js perf-report.json

      - name: Upload performance report
        uses: actions/upload-artifact@v3
        with:
          name: performance-report
          path: perf-report.json

  # Job 4: Security & Compliance
  security:
    runs-on: ubuntu-latest
    needs: code-quality
    steps:
      - uses: actions/checkout@v3

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-results.sarif'

      - name: Upload Trivy scan results
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'

      - name: OWASP ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.7.0
        with:
          target: 'http://localhost:3000'

  # Job 5: Build & Package
  build:
    runs-on: ubuntu-latest
    needs: [testing, performance, security]
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build application
        run: npm run build

      - name: Build Docker image
        run: |
          docker build -t ${{ github.repository }}:${{ github.sha }} .
          docker tag ${{ github.repository }}:${{ github.sha }} ${{ github.repository }}:latest

      - name: Run container security scan
        run: |
          docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
            aquasec/trivy:latest image ${{ github.repository }}:${{ github.sha }}

      - name: Push Docker image (on main)
        if: github.ref == 'refs/heads/main'
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push ${{ github.repository }}:${{ github.sha }}
          docker push ${{ github.repository }}:latest

  # Job 6: Quality Gate
  quality-gate:
    runs-on: ubuntu-latest
    needs: [code-quality, testing, performance, security, build]
    steps:
      - name: Quality gate check
        run: |
          quality_score="${{ needs.code-quality.outputs.quality-score }}"
          echo "Quality Score: $quality_score"
          
          if [ "$quality_score" -lt 80 ]; then
            echo "❌ Quality gate failed: Score $quality_score < 80"
            exit 1
          else
            echo "✅ Quality gate passed: Score $quality_score >= 80"
          fi

      - name: Notify team
        if: failure()
        uses: actions/github-script@v6
        with:
          script: |
            const issue = await github.rest.issues.create({
              owner: context.repo.owner,
              repo: context.repo.repo,
              title: '🚨 Quality Gate Failure',
              body: `Quality gate failed for commit ${context.sha}. 
              
              Please review the CI results and address quality issues before proceeding.`,
              labels: ['quality-gate', 'urgent']
            });
```

## 📝 Claude Code Prompts for Workflow Excellence

### **Prompt 1: Git Workflow Setup**
```
Task("Set up enterprise git workflow", "
Configure comprehensive git workflow for [PROJECT_NAME]:

WORKFLOW REQUIREMENTS:
- Git Flow strategy with feature/release/hotfix branches
- Branch protection rules for main/develop branches
- Conventional commit message standards
- Comprehensive git hooks (pre-commit, commit-msg, pre-push)
- Automated quality checks and security scanning

GIT HOOKS IMPLEMENTATION:
- Pre-commit: Linting, type checking, security scan, test coverage
- Commit-msg: Message format validation, secret detection
- Pre-push: Full test suite, branch validation, push restrictions

BRANCH PROTECTION:
- Require pull request reviews (minimum 2 approvals)
- Require status checks (CI, tests, security scans)
- Enforce conventional commit messages
- Prevent direct pushes to protected branches

DELIVERABLES:
1. Complete git flow configuration scripts
2. Git hooks with comprehensive quality checks
3. Branch protection rules configuration
4. Commit message templates and validation
5. Documentation for team workflow adoption

Target: Enterprise-grade version control with automated quality gates.
", "general-purpose")
```

### **Prompt 2: Code Review Process Enhancement**
```
Task("Create comprehensive code review process", "
Establish enterprise-grade code review process for [PROJECT_NAME]:

CODE REVIEW FRAMEWORK:
- Pull request templates with comprehensive checklists
- Automated code review with AI assistance
- Review assignment and routing strategies
- Quality metrics and performance tracking
- Documentation and knowledge sharing integration

REVIEW QUALITY STANDARDS:
- Functional correctness and business logic validation
- Security vulnerability detection and prevention
- Performance impact assessment and optimization
- Code maintainability and architectural alignment
- Test coverage and quality verification

AUTOMATION INTEGRATION:
- Automated code quality analysis (SonarQube, ESLint)
- Security scanning (SAST, dependency checks)
- Performance regression detection
- Test coverage reporting and enforcement
- Documentation completeness validation

DELIVERABLES:
1. Detailed pull request templates with quality checklists
2. Automated code review workflow with AI integration
3. Review metrics dashboard and tracking system
4. Code review training materials and best practices
5. Integration with CI/CD pipeline for quality gates

Focus: Consistent, thorough reviews that maintain code quality and knowledge sharing.
", "general-purpose")
```

### **Prompt 3: CI/CD Pipeline Excellence**
```
Task("Design comprehensive CI/CD pipeline", "
Create enterprise-grade CI/CD pipeline for [PROJECT_NAME]:

PIPELINE STAGES:
- Code quality and security analysis
- Comprehensive testing (unit, integration, e2e, performance)
- Build and packaging with security scanning
- Deployment automation with rollback capabilities
- Monitoring and alerting integration

QUALITY GATES:
- Code quality score >80/100
- Test coverage >90%
- Zero critical security vulnerabilities
- Performance regression <5%
- All automated checks passing

DEPLOYMENT STRATEGY:
- Blue-green deployments for zero downtime
- Canary releases for gradual rollouts
- Feature flags for controlled feature delivery
- Automated rollback on failure detection
- Environment-specific configurations

DELIVERABLES:
1. Complete CI/CD pipeline configuration (GitHub Actions/Jenkins)
2. Quality gate definitions and enforcement rules
3. Automated testing and security scanning integration
4. Deployment automation with multiple strategies
5. Monitoring, alerting, and rollback procedures

Target: Reliable, secure, and fast deployment pipeline with comprehensive quality assurance.
", "general-purpose")
```

## 📊 Success Metrics & KPIs

### **Workflow Excellence KPIs:**
- **Code Review Cycle Time:** <24 hours average
- **Pull Request Approval Rate:** >95% within SLA
- **CI Pipeline Success Rate:** >98%
- **Deployment Frequency:** Multiple times per day
- **Rollback Rate:** <2% of deployments
- **Mean Time to Recovery:** <30 minutes
- **Developer Satisfaction:** >8/10 in workflow surveys

### **Quality Metrics:**
- **Code Quality Score:** >85/100 consistently
- **Security Issues:** Zero critical, <5 medium per sprint
- **Performance Regression:** <5% per release
- **Test Coverage:** >90% for all new code
- **Technical Debt Ratio:** <5% of development time

---

*This workflow excellence framework ensures smooth, high-quality development processes that scale with team growth while maintaining code quality and deployment reliability.*