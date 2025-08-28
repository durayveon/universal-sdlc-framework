# 🏗️ Universal SDLC Development Framework

**Version:** 2.0  
**Last Updated:** 2025-08-28  
**Proven Success:** NeuroChat (52→80/100), Airi MCP Suite

This framework provides systematic software development following industry-standard SDLC phases with built-in quality scoring.

## 🎯 Quick Start for New Projects

```bash
# 1. Copy this framework to new project
cp -r /path/to/my-development-framework/ ./project-framework/

# 2. Initialize SDLC tracking
python tools/project_init.py --project-name "MyNewProject"

# 3. Start with Phase 1
# Use the prompts below with Claude Code
```

---

## 📊 SDLC Quality Scoring Framework (1-100 Scale)

### **Scoring Criteria:**
- **90-100**: Production-ready, exceeds senior developer standards
- **80-89**: High quality, meets senior developer standards  
- **70-79**: Good quality, minor improvements needed
- **60-69**: Acceptable quality, moderate improvements needed
- **50-59**: Basic quality, significant improvements needed
- **0-49**: Critical issues, major work required

### **Target Milestones:**
- **Milestone 1:** 60/100 - MVP Ready
- **Milestone 2:** 75/100 - Beta Ready  
- **Milestone 3:** 90/100 - Production Ready

---

## 🚀 Phase 1: Enhanced Requirements Analysis (Target: 90/100)

### **Enhanced Claude Prompt Template:**
```
Task("Enhanced requirements analysis", "
Conduct comprehensive Phase 1 requirements analysis for [PROJECT_NAME]:

PROJECT CONTEXT:
- Project type: [WEB_APP/MOBILE_APP/API/DESKTOP/ENTERPRISE]
- Industry domain: [HEALTHCARE/FINTECH/ECOMMERCE/EDUCATION/OTHER]
- Target users: [USER_PERSONAS_AND_COUNT]
- Core functionality: [PRIMARY_FEATURES_AND_OBJECTIVES]
- Technical constraints: [TECH_STACK/LEGACY_SYSTEMS/COMPLIANCE]
- Timeline: [PROJECT_DURATION]
- Budget: [BUDGET_CONSTRAINTS]

ENHANCED DELIVERABLES:
1. Stakeholder analysis with RACI matrix and sign-off workflows
2. Comprehensive functional and non-functional requirements
3. User journey maps with persona-driven insights
4. Advanced acceptance criteria using Given-When-Then format
5. Risk analysis with detailed mitigation strategies
6. Requirements traceability matrix
7. Change management framework with impact assessment tools

QUALITY STANDARDS: Target 90/100 with measurable, testable requirements
", "general-purpose")
```

### **Enhanced Quality Benchmarks:**
- [ ] **Stakeholder Management (NEW)**
  - [ ] Complete stakeholder analysis and RACI matrix
  - [ ] Formal sign-off process with digital workflows
  - [ ] Communication plan with templates and schedules
- [ ] **Requirements Documentation**
  - [ ] Comprehensive functional requirements with numbering
  - [ ] Detailed non-functional requirements (performance, security, usability)
  - [ ] Requirements traceability matrix maintained
- [ ] **User-Centered Design (ENHANCED)**
  - [ ] User personas with detailed characteristics
  - [ ] Complete user journey maps with pain points and opportunities
  - [ ] User stories with advanced Given-When-Then acceptance criteria
- [ ] **Risk Management (ENHANCED)**
  - [ ] Comprehensive risk analysis across technical, business, and external dimensions
  - [ ] Detailed mitigation strategies with contingency plans
  - [ ] Risk monitoring and escalation procedures
- [ ] **Change Management (NEW)**
  - [ ] Change request process with impact assessment framework
  - [ ] Requirements version control with audit trails
  - [ ] Change approval workflows and tracking dashboards
- [ ] **Quality Assurance (NEW)**
  - [ ] Requirements validation checklists and quality metrics
  - [ ] Stakeholder review and approval documentation
  - [ ] Phase 2 readiness assessment completed

### **Enhanced Deliverables:**
- `REQUIREMENTS.md` - Complete requirements document with numbered, traceable requirements
- `USER_STORIES.md` - User stories with comprehensive Given-When-Then acceptance criteria
- `USER_JOURNEY_MAPS.md` - Detailed user journey analysis with persona insights
- `RISK_ANALYSIS.md` - Risk assessment with detailed mitigation and contingency plans
- `STAKEHOLDER_MANAGEMENT.md` - Stakeholder analysis, RACI matrix, and communication plan
- `CHANGE_MANAGEMENT.md` - Change management framework and process documentation
- `TRACEABILITY_MATRIX.xlsx` - Requirements traceability with change tracking
- `PHASE1_COMPLETION_REPORT.md` - Quality assessment and Phase 2 readiness evaluation

### **Enhanced Templates Available:**
- `templates/project-setup/PHASE1_STAKEHOLDER_MANAGEMENT.md`
- `templates/project-setup/PHASE1_CHANGE_MANAGEMENT.md`
- `templates/project-setup/PHASE1_ADVANCED_TECHNIQUES.md`
- `templates/project-setup/PHASE1_CLAUDE_PROMPTS.md`

### **Quality Gate for Phase 2:**
- Minimum 85/100 Phase 1 score required
- All critical stakeholder sign-offs completed
- Risk mitigation plans approved
- Technical feasibility confirmed
- Requirements traceability established

---

## 🏗️ Phase 2: Design & Architecture (Target: 85/100)

### **Claude Prompt Template:**
```
Task("System design", "
Design architecture for [PROJECT_NAME]:
- System type: [MONOLITH/MICROSERVICES/SERVERLESS]
- Expected load: [USERS/REQUESTS_PER_SECOND]
- Data requirements: [DATABASE_TYPE/DATA_VOLUME]
- Integration needs: [EXTERNAL_APIS/SERVICES]

Create complete architecture documentation with diagrams, API specs, database design, and technical guidelines.
", "general-purpose")
```

### **Quality Benchmarks:**
- [ ] System architecture diagrams (Mermaid/Draw.io)
- [ ] Database schema with relationships
- [ ] API specifications and integration points
- [ ] Security architecture and access controls
- [ ] Performance benchmarks and scalability plan
- [ ] Technology stack selection with rationale
- [ ] Deployment architecture and infrastructure

### **Deliverables:**
- `ARCHITECTURE.md` - Complete system architecture
- `DATABASE_DESIGN.md` - Schema and relationships
- `API_SPECIFICATIONS.md` - Endpoint documentation
- `SECURITY_ARCHITECTURE.md` - Security design patterns

---

## 💻 Phase 3: Enhanced Development Excellence (Target: 95/100)

### **Enhanced Claude Prompt Template:**
```
Task("Execute comprehensive Phase 3 development excellence", "
Implement complete development framework for [PROJECT_NAME]:

COMPREHENSIVE DEVELOPMENT SCOPE:
- Code documentation: Automated generation (JSDoc/Sphinx/OpenAPI), >95% API coverage
- Advanced testing: Unit (>95%), integration, property-based, mutation (>85%), visual regression
- Code quality: Static analysis, complexity <10, SOLID principles >90%, zero critical issues
- Workflow excellence: Git flow, automated code review, CI/CD pipeline, <24hr review cycle
- Security framework: Comprehensive input validation, OWASP compliance, automated scanning

ENHANCED QUALITY STANDARDS:
- Documentation Excellence: Professional README, API docs, inline documentation, examples
- Testing Excellence: Multi-layer testing, edge cases, security tests, performance validation
- Code Quality Excellence: Automated refactoring, technical debt <3%, maintainability >85
- Workflow Excellence: Quality gates, automated deployment, monitoring integration
- Integration Excellence: End-to-end automation, continuous quality monitoring

TARGET SCORE: 95/100 (Enterprise Excellence Standard)
", "general-purpose")
```

### **Enhanced Quality Benchmarks (Excellence Standard):**

#### **Code Documentation Excellence (20%):**
- [ ] **Professional Documentation:** Complete README with examples, installation guides
- [ ] **API Documentation:** OpenAPI/Swagger with interactive explorer, >95% coverage
- [ ] **Inline Documentation:** JSDoc/Sphinx for all functions, comprehensive examples
- [ ] **Architecture Documentation:** System design diagrams, component documentation
- [ ] **Automated Generation:** Documentation CI/CD pipeline, version synchronization

#### **Advanced Testing Framework (25%):**
- [ ] **Comprehensive Coverage:** >95% unit test coverage with meaningful tests
- [ ] **Edge Case Testing:** Boundary values, null/undefined scenarios, security payloads
- [ ] **Property-Based Testing:** Input validation with fast-check/Hypothesis
- [ ] **Mutation Testing:** >85% mutation score for test quality validation
- [ ] **Contract Testing:** API consumer/provider contracts with Pact
- [ ] **Visual Regression:** UI component consistency with Percy/Playwright
- [ ] **Performance Testing:** Load, stress, and endurance testing with SLA validation

#### **Code Quality Excellence (25%):**
- [ ] **Static Analysis:** ESLint/SonarQube with comprehensive rulesets, quality score >90
- [ ] **Complexity Metrics:** Cyclomatic <10, cognitive <15, maintainability >85
- [ ] **SOLID Principles:** Automated compliance checking, design pattern enforcement
- [ ] **Security Framework:** OWASP compliance, automated vulnerability scanning
- [ ] **Technical Debt:** <3% ratio, automated tracking and paydown planning
- [ ] **Refactoring Tools:** Automated suggestions, extract method/class patterns

#### **Workflow Excellence (20%):**
- [ ] **Git Flow Mastery:** Feature/release/hotfix workflows, conventional commits
- [ ] **Code Review Excellence:** Automated review, AI assistance, <24hr cycle time
- [ ] **CI/CD Pipeline:** Multi-stage pipeline, quality gates, automated deployment
- [ ] **Quality Gates:** Automated checks at pre-commit, pre-merge, pre-deploy
- [ ] **Branch Protection:** Comprehensive rules, security scanning, approval requirements

#### **Integration & Automation (10%):**
- [ ] **Quality Gate System:** Automated scoring and reporting, continuous monitoring
- [ ] **Development Environment:** Standardized setup, IDE configuration, debugging tools
- [ ] **Monitoring Integration:** Performance tracking, error monitoring, alerting
- [ ] **Team Collaboration:** Knowledge sharing, coding standards, training materials

### **Security Checklist (Copy to each project):**
```python
# Required Security Implementations:
- [ ] CSRF protection on all state-changing endpoints
- [ ] Input validation using sanitization library
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (output encoding)
- [ ] Authentication and session management
- [ ] Rate limiting implementation
- [ ] Security headers (CSP, HSTS, X-Frame-Options)
- [ ] Secure password hashing (bcrypt/argon2)
- [ ] Environment variable protection
- [ ] Error message sanitization
```

---

## 🧪 Phase 4: Testing & QA (Target: 85/100)

### **Claude Prompt Template:**
```
Task("Comprehensive testing", "
Create test suite for [PROJECT_NAME]:
- Application type: [WEB/API/MOBILE]
- Key functionality: [CORE_FEATURES_TO_TEST]
- Security requirements: [AUTH/INPUT_VALIDATION/CSRF]
- Performance targets: [RESPONSE_TIME/LOAD_CAPACITY]

Implement automated test suites covering unit, integration, security, and performance testing with coverage reporting.
", "general-purpose")
```

### **Quality Benchmarks:**
- [ ] Automated testing framework (pytest/jest/etc)
- [ ] Unit tests with >90% coverage
- [ ] Integration tests for complete workflows  
- [ ] Security tests (CSRF, XSS, injection)
- [ ] Performance tests (load, concurrency)
- [ ] End-to-end browser automation tests
- [ ] Test documentation and CI integration
- [ ] Accessibility testing (WCAG compliance)

### **Test Structure Template:**
```
tests/
├── unit/
│   ├── test_models.py
│   ├── test_services.py
│   └── test_utils.py
├── integration/
│   ├── test_api_workflows.py
│   ├── test_user_journeys.py
│   └── test_third_party_integrations.py
├── security/
│   ├── test_authentication.py
│   ├── test_input_validation.py
│   └── test_authorization.py
├── performance/
│   ├── test_load_testing.py
│   └── test_concurrency.py
├── conftest.py
├── requirements.txt
└── run_tests.py
```

---

## 🚀 Phase 5: Deployment & CI/CD (Target: 85/100)

### **Claude Prompt Template:**
```
Task("Deployment setup", "
Set up deployment pipeline for [PROJECT_NAME]:
- Platform: [AWS/GCP/AZURE/VERCEL/RAILWAY]
- Environment needs: [DEV/STAGING/PROD]
- Database: [POSTGRES/MYSQL/MONGODB]
- Monitoring: [LOGGING/METRICS/ALERTING]

Create complete CI/CD pipeline with automated testing, security scans, and deployment processes.
", "general-purpose")
```

### **Quality Benchmarks:**
- [ ] CI/CD pipeline with automated testing
- [ ] Multi-environment deployment (dev/staging/prod)
- [ ] Infrastructure as Code (Docker/Kubernetes)
- [ ] Automated security scanning
- [ ] Database migration handling
- [ ] Environment variable management
- [ ] SSL certificates and security configuration
- [ ] Rollback and disaster recovery procedures

### **Deployment Checklist:**
```yaml
# CI/CD Pipeline Requirements:
- [ ] Automated testing on every commit
- [ ] Security vulnerability scanning
- [ ] Code quality checks (linting, type checking)
- [ ] Automated deployment to staging
- [ ] Manual approval for production deployment
- [ ] Database migration automation
- [ ] Environment configuration management
- [ ] Post-deployment health checks
```

---

## 📊 Phase 6: Maintenance & Monitoring (Target: 85/100)

### **Claude Prompt Template:**
```
Task("System maintenance", "
Set up monitoring and maintenance for [PROJECT_NAME]:
- Traffic expectations: [DAILY_USERS/REQUESTS]
- Critical metrics: [RESPONSE_TIME/ERROR_RATE/UPTIME]
- Alert thresholds: [PERFORMANCE/ERRORS/SECURITY]
- Backup requirements: [DATA_RETENTION/RECOVERY_TIME]

Implement comprehensive monitoring, logging, alerting, and maintenance procedures.
", "general-purpose")
```

### **Quality Benchmarks:**
- [ ] Application performance monitoring (APM)
- [ ] Comprehensive logging and log aggregation
- [ ] Real-time alerting system
- [ ] Database backup and recovery procedures
- [ ] Performance dashboards and reporting
- [ ] Security monitoring and threat detection
- [ ] Automated maintenance tasks
- [ ] Documentation for troubleshooting

---

## 🎯 How to Use This Framework

### **For Each New Project:**

1. **Copy Framework:** `cp -r my-development-framework/ new-project-framework/`

2. **Initialize Project:** 
   ```bash
   python tools/project_init.py --project-name "NewProject" --type "web-app"
   ```

3. **Work Through Phases:**
   - Use the Claude prompts for each phase
   - Check off quality benchmarks as you complete them
   - Update scores using `python tools/sdlc_scorer.py`

4. **Track Progress:**
   - Update `PROJECT_STATUS.md` after each phase
   - Maintain scores in `SDLC_SCORES.json`
   - Review and improve based on lessons learned

### **Phase Workflow:**
```
Phase 1 (Requirements) → Phase 2 (Architecture) → Phase 3 (Development)
                    ↓                ↓                     ↓
Phase 6 (Monitoring) ← Phase 5 (Deployment) ← Phase 4 (Testing)
```

### **Enhanced Quality Gates:**
- **Phase 1→2:** Requirements excellence (85/100 minimum) - Enhanced stakeholder management
- **Phase 2→3:** Architecture excellence (85/100 minimum) - Comprehensive design review
- **Phase 3→4:** Development excellence (90/100 minimum) - Code quality, testing, documentation
- **Phase 4→5:** Testing excellence (90/100 minimum) - Comprehensive test validation
- **Phase 5→6:** Deployment excellence (85/100 minimum) - Automated CI/CD with monitoring

---

## 📈 Success Metrics

### **Enhanced Framework Effectiveness:**
- **Time to MVP:** <3 weeks with enhanced automation and templates
- **Quality Score:** Consistently achieve 90/100+ for production deployments
- **Security:** Zero critical/high vulnerabilities, comprehensive security framework
- **Maintainability:** <1 hour average time to implement new features with enhanced documentation
- **Team Productivity:** >50% faster development with automated workflows
- **Code Quality:** >95% test coverage, <3% technical debt ratio
- **Deployment Success:** >98% successful deployments with automated rollback

### **Continuous Improvement:**
- Review framework after each project
- Update templates based on lessons learned
- Maintain library of reusable components
- Share best practices across projects

---

This framework has been battle-tested and proven effective. Use it as your foundation for every new project to ensure consistent quality and faster delivery.