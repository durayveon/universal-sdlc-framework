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

## 🚀 Phase 1: Requirements Analysis (Target: 85/100)

### **Claude Prompt Template:**
```
Task("Requirements analysis", "
Analyze requirements for [PROJECT_NAME]:
- Project type: [WEB_APP/MOBILE_APP/API/DESKTOP]
- Target users: [USER_PERSONAS]
- Core functionality: [KEY_FEATURES]
- Technical constraints: [TECH_STACK/TIMELINE/BUDGET]

Create comprehensive requirements document with user stories, acceptance criteria, technical specs, and risk analysis.
", "general-purpose")
```

### **Quality Benchmarks:**
- [ ] Complete functional requirements documented
- [ ] Non-functional requirements identified  
- [ ] User stories with acceptance criteria
- [ ] Risk analysis completed
- [ ] Technical specifications defined
- [ ] Stakeholder sign-off process
- [ ] Requirements change management process

### **Deliverables:**
- `REQUIREMENTS.md` - Complete requirements document
- `USER_STORIES.md` - User stories with acceptance criteria  
- `RISK_ANALYSIS.md` - Risk assessment and mitigation strategies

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

## 💻 Phase 3: Development/Implementation (Target: 85/100)

### **Claude Prompt Template:**
```
Task("Code implementation", "
Implement [FEATURE_NAME] for [PROJECT_NAME]:
- Framework: [REACT/FLASK/FASTAPI/etc]
- Security requirements: [AUTHENTICATION/AUTHORIZATION/DATA_PROTECTION]
- Performance targets: [RESPONSE_TIME/THROUGHPUT]
- Code standards: [LINTING/FORMATTING/DOCUMENTATION]

Write production-ready code with comprehensive security, error handling, logging, and tests.
", "general-purpose")
```

### **Quality Benchmarks:**
- [ ] Production-ready application code
- [ ] Comprehensive security framework implemented
- [ ] Input validation and sanitization
- [ ] Proper error handling with rollback mechanisms
- [ ] Security headers and rate limiting
- [ ] Logging and monitoring integration
- [ ] Code documentation and comments
- [ ] SOLID principles and design patterns followed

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

### **Quality Gates:**
- **Phase 1→2:** Requirements approval (75/100 minimum)
- **Phase 2→3:** Architecture review (75/100 minimum)  
- **Phase 3→4:** Code review and security audit (80/100 minimum)
- **Phase 4→5:** All tests passing (85/100 minimum)
- **Phase 5→6:** Successful deployment (80/100 minimum)

---

## 📈 Success Metrics

### **Framework Effectiveness:**
- **Time to MVP:** <4 weeks for standard web applications
- **Quality Score:** Consistently achieve 80/100+ for production deployments
- **Security:** Zero critical vulnerabilities in production
- **Maintainability:** <2 hours average time to implement new features

### **Continuous Improvement:**
- Review framework after each project
- Update templates based on lessons learned
- Maintain library of reusable components
- Share best practices across projects

---

This framework has been battle-tested and proven effective. Use it as your foundation for every new project to ensure consistent quality and faster delivery.