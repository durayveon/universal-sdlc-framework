# 🎯 Phase 1: Advanced Requirements Techniques

**Version:** 1.0  
**Last Updated:** 2025-08-28  
**Phase Target:** 90/100 (Enhanced Requirements Analysis)

This document provides advanced requirements gathering and analysis techniques, templates, and frameworks for creating comprehensive, high-quality requirements documentation.

---

## 🗺️ User Journey Mapping Framework

### **1. Journey Mapping Process**

#### **Step 1: User Persona Definition**
```markdown
# User Persona Template

## Primary Persona: [PERSONA_NAME]

### Demographics
- **Age Range:** [AGE_RANGE]
- **Role/Title:** [PROFESSIONAL_ROLE]
- **Experience Level:** [BEGINNER/INTERMEDIATE/EXPERT]
- **Technical Proficiency:** [LOW/MEDIUM/HIGH]
- **Geographic Location:** [LOCATION]

### Goals and Motivations
- **Primary Goal:** [MAIN_OBJECTIVE_USING_SYSTEM]
- **Secondary Goals:** [ADDITIONAL_OBJECTIVES]
- **Success Metrics:** [HOW_THEY_MEASURE_SUCCESS]
- **Pain Points:** [CURRENT_FRUSTRATIONS_AND_CHALLENGES]

### Context and Environment
- **Device Usage:** [DESKTOP/MOBILE/TABLET_PREFERENCES]
- **Network Conditions:** [HIGH_SPEED/LIMITED_BANDWIDTH]
- **Usage Environment:** [OFFICE/HOME/MOBILE/FIELD]
- **Time Constraints:** [USAGE_TIME_PATTERNS]

### Behavioral Patterns
- **Learning Style:** [HANDS_ON/DOCUMENTATION/GUIDANCE_PREFERENCE]
- **Risk Tolerance:** [CONSERVATIVE/MODERATE/AGGRESSIVE]
- **Feature Adoption:** [EARLY_ADOPTER/MAINSTREAM/LATE_ADOPTER]
- **Support Needs:** [SELF_SERVICE/GUIDED/ASSISTED_PREFERENCE]

### Quotes
- **Frustration:** "[QUOTE_EXPRESSING_CURRENT_PAIN_POINT]"
- **Motivation:** "[QUOTE_EXPRESSING_DESIRED_OUTCOME]"
- **Expectation:** "[QUOTE_EXPRESSING_SYSTEM_EXPECTATIONS]"
```

#### **Step 2: Journey Stage Definition**

```markdown
# User Journey Stages

## Stage 1: Awareness
**Description:** User becomes aware of the need or problem
- **Triggers:** [WHAT_INITIATES_THE_NEED]
- **User State:** [EMOTIONAL_AND_MENTAL_STATE]
- **Information Needs:** [WHAT_THEY_NEED_TO_KNOW]
- **Channels:** [WHERE_THEY_LOOK_FOR_INFORMATION]

## Stage 2: Consideration
**Description:** User evaluates options and solutions
- **Activities:** [WHAT_THEY_DO_TO_EVALUATE]
- **Decision Criteria:** [FACTORS_INFLUENCING_DECISION]
- **Information Sources:** [WHERE_THEY_GET_INFORMATION]
- **Concerns:** [WORRIES_OR_OBJECTIONS]

## Stage 3: Onboarding
**Description:** User starts using the system
- **First Impressions:** [INITIAL_SYSTEM_EXPERIENCE]
- **Learning Curve:** [SKILL_ACQUISITION_PROCESS]
- **Setup Requirements:** [CONFIGURATION_NEEDS]
- **Support Needs:** [ASSISTANCE_REQUIREMENTS]

## Stage 4: Active Usage
**Description:** User regularly engages with the system
- **Core Tasks:** [PRIMARY_SYSTEM_INTERACTIONS]
- **Workflow Patterns:** [HOW_THEY_USE_THE_SYSTEM]
- **Efficiency Factors:** [WHAT_MAKES_THEM_PRODUCTIVE]
- **Frustration Points:** [ONGOING_CHALLENGES]

## Stage 5: Mastery/Advocacy
**Description:** User becomes proficient and may advocate for the system
- **Advanced Features:** [SOPHISTICATED_USAGE_PATTERNS]
- **Optimization Behaviors:** [HOW_THEY_MAXIMIZE_VALUE]
- **Sharing Behaviors:** [HOW_THEY_HELP_OTHERS]
- **Feedback Provision:** [HOW_THEY_CONTRIBUTE_TO_IMPROVEMENT]
```

#### **Step 3: Journey Mapping Template**

```markdown
# User Journey Map: [PERSONA_NAME] - [JOURNEY_NAME]

## Journey Overview
- **Journey Goal:** [OVERALL_OBJECTIVE]
- **Success Criteria:** [WHAT_CONSTITUTES_SUCCESS]
- **Journey Duration:** [EXPECTED_TIME_FRAME]
- **Complexity Level:** [SIMPLE/MODERATE/COMPLEX]

## Journey Map

| Stage | Awareness | Consideration | Onboarding | Active Usage | Mastery |
|-------|-----------|---------------|------------|--------------|----------|
| **User Actions** | [WHAT_THEY_DO] | [WHAT_THEY_DO] | [WHAT_THEY_DO] | [WHAT_THEY_DO] | [WHAT_THEY_DO] |
| **Touchpoints** | [SYSTEM_INTERACTIONS] | [SYSTEM_INTERACTIONS] | [SYSTEM_INTERACTIONS] | [SYSTEM_INTERACTIONS] | [SYSTEM_INTERACTIONS] |
| **User Thoughts** | [WHAT_THEY_THINK] | [WHAT_THEY_THINK] | [WHAT_THEY_THINK] | [WHAT_THEY_THINK] | [WHAT_THEY_THINK] |
| **User Emotions** | [HOW_THEY_FEEL] | [HOW_THEY_FEEL] | [HOW_THEY_FEEL] | [HOW_THEY_FEEL] | [HOW_THEY_FEEL] |
| **Pain Points** | [FRUSTRATIONS] | [FRUSTRATIONS] | [FRUSTRATIONS] | [FRUSTRATIONS] | [FRUSTRATIONS] |
| **Opportunities** | [IMPROVEMENT_AREAS] | [IMPROVEMENT_AREAS] | [IMPROVEMENT_AREAS] | [IMPROVEMENT_AREAS] | [IMPROVEMENT_AREAS] |
| **System Requirements** | [FUNCTIONAL_NEEDS] | [FUNCTIONAL_NEEDS] | [FUNCTIONAL_NEEDS] | [FUNCTIONAL_NEEDS] | [FUNCTIONAL_NEEDS] |

## Journey Insights

### Critical Success Factors
1. **[FACTOR_1]:** [DESCRIPTION_AND_REQUIREMENTS]
2. **[FACTOR_2]:** [DESCRIPTION_AND_REQUIREMENTS]
3. **[FACTOR_3]:** [DESCRIPTION_AND_REQUIREMENTS]

### Major Pain Points
1. **[PAIN_POINT_1]:** [DESCRIPTION_AND_IMPACT]
2. **[PAIN_POINT_2]:** [DESCRIPTION_AND_IMPACT]
3. **[PAIN_POINT_3]:** [DESCRIPTION_AND_IMPACT]

### Key Opportunities
1. **[OPPORTUNITY_1]:** [DESCRIPTION_AND_POTENTIAL_VALUE]
2. **[OPPORTUNITY_2]:** [DESCRIPTION_AND_POTENTIAL_VALUE]
3. **[OPPORTUNITY_3]:** [DESCRIPTION_AND_POTENTIAL_VALUE]

## Requirements Derived from Journey

### Functional Requirements
- **REQ-J001:** [REQUIREMENT_DERIVED_FROM_JOURNEY_ANALYSIS]
- **REQ-J002:** [REQUIREMENT_DERIVED_FROM_JOURNEY_ANALYSIS]
- **REQ-J003:** [REQUIREMENT_DERIVED_FROM_JOURNEY_ANALYSIS]

### Non-Functional Requirements
- **NFR-J001:** [PERFORMANCE/USABILITY_REQUIREMENT]
- **NFR-J002:** [PERFORMANCE/USABILITY_REQUIREMENT]
- **NFR-J003:** [PERFORMANCE/USABILITY_REQUIREMENT]
```

---

## ✅ Advanced Acceptance Criteria Framework (Given-When-Then)

### **1. Acceptance Criteria Structure**

#### **Standard Format:**
```
**Given** [initial context or preconditions]
**When** [action or event occurs]
**Then** [expected outcome or result]
**And** [additional conditions or outcomes]
**But** [exceptions or negative conditions]
```

#### **Advanced Template with Examples:**

```markdown
# User Story: As a [ROLE], I want to [ACTION] so that [BENEFIT]

## Acceptance Criteria

### AC-001: Happy Path Scenario
**Given** I am a registered user with valid credentials
**And** I am on the login page
**When** I enter my correct username and password
**And** I click the "Sign In" button
**Then** I should be redirected to my dashboard
**And** I should see a welcome message with my name
**And** the system should log my successful login attempt

### AC-002: Invalid Credentials Scenario
**Given** I am on the login page
**When** I enter an incorrect username or password
**And** I click the "Sign In" button
**Then** I should see an error message "Invalid username or password"
**And** I should remain on the login page
**And** the password field should be cleared
**But** the username field should retain the entered value
**And** the system should log the failed login attempt

### AC-003: Account Lockout Scenario
**Given** I have failed to login 4 times consecutively
**When** I attempt to login with incorrect credentials for the 5th time
**Then** my account should be temporarily locked for 15 minutes
**And** I should see an error message "Account temporarily locked due to multiple failed attempts"
**And** I should not be able to login even with correct credentials
**And** the system should send a security alert email to my registered email

### AC-004: Accessibility Requirements
**Given** I am using a screen reader
**When** I navigate to the login page
**Then** all form fields should have proper labels
**And** error messages should be announced by the screen reader
**And** the tab order should be logical and intuitive

### AC-005: Performance Requirements
**Given** I submit valid login credentials
**When** I click the "Sign In" button
**Then** the authentication should complete within 2 seconds
**And** the page should load within 3 seconds
**And** the system should handle 100 concurrent login attempts without degradation
```

### **2. Acceptance Criteria Quality Checklist**

```markdown
# Acceptance Criteria Quality Checklist

## Completeness
☐ **Happy path scenario covered**
  - Primary use case is clearly defined
  - Expected behavior is specified
  - Success criteria are measurable

☐ **Error scenarios covered**
  - Invalid input handling is defined
  - System error responses are specified
  - Recovery procedures are documented

☐ **Edge cases covered**
  - Boundary conditions are tested
  - Extreme values are considered
  - Unusual but valid scenarios are included

☐ **Non-functional requirements included**
  - Performance expectations are defined
  - Security requirements are specified
  - Accessibility needs are addressed

## Clarity
☐ **Unambiguous language**
  - Terms are clearly defined
  - Actions are specific and measurable
  - Expected outcomes are precise

☐ **Proper Given-When-Then structure**
  - Context is established in "Given"
  - Actions are described in "When"
  - Outcomes are specified in "Then"

☐ **Consistent terminology**
  - Same terms used throughout
  - UI element names match designs
  - Business terms are standardized

## Testability
☐ **Objectively verifiable**
  - Criteria can be tested automatically or manually
  - Pass/fail conditions are clear
  - Results are observable and measurable

☐ **Test data requirements identified**
  - Required test data is specified
  - Data setup procedures are clear
  - Data cleanup requirements are noted

☐ **Environment requirements specified**
  - Test environment needs are documented
  - Dependencies are identified
  - Configuration requirements are clear

## Business Value
☐ **Aligned with user story**
  - Criteria support the story's benefit
  - User needs are addressed
  - Business value is demonstrable

☐ **Stakeholder reviewed**
  - Product owner has approved criteria
  - End users have validated scenarios
  - Technical team has confirmed feasibility
```

### **3. Specialized Acceptance Criteria Templates**

#### **API Acceptance Criteria Template:**
```markdown
# API User Story: As a [API_CLIENT], I want to [API_ACTION] so that [INTEGRATION_BENEFIT]

## Acceptance Criteria

### AC-001: Successful API Response
**Given** I have valid API credentials
**And** I send a well-formed request to [ENDPOINT]
**When** the API processes the request
**Then** I should receive a 200 OK status code
**And** the response should include [REQUIRED_FIELDS]
**And** the response time should be less than [TIME_LIMIT]
**And** the response should follow the documented schema

### AC-002: Authentication Error
**Given** I send a request without valid API credentials
**When** the API attempts to authenticate the request
**Then** I should receive a 401 Unauthorized status code
**And** the response should include an error message "Invalid API credentials"
**And** no sensitive data should be included in the error response

### AC-003: Rate Limiting
**Given** I have made [RATE_LIMIT] requests within [TIME_WINDOW]
**When** I attempt to make another request
**Then** I should receive a 429 Too Many Requests status code
**And** the response should include rate limit headers
**And** the response should indicate when I can retry
```

#### **Mobile App Acceptance Criteria Template:**
```markdown
# Mobile User Story: As a [MOBILE_USER], I want to [MOBILE_ACTION] so that [MOBILE_BENEFIT]

## Acceptance Criteria

### AC-001: Cross-Platform Compatibility
**Given** I am using the app on [iOS/Android]
**When** I perform [ACTION]
**Then** the feature should work consistently across platforms
**And** the UI should adapt to platform conventions
**And** performance should meet platform standards

### AC-002: Offline Functionality
**Given** I am in an area with no network connectivity
**When** I attempt to [ACTION]
**Then** the app should handle the offline state gracefully
**And** I should see an appropriate offline message
**And** data should be synced when connectivity is restored

### AC-003: Responsive Design
**Given** I am using a device with [SCREEN_SIZE]
**When** I navigate to [SCREEN]
**Then** all content should be visible without horizontal scrolling
**And** touch targets should be at least 44px in size
**And** text should be readable without zooming
```

---

## 📝 Non-Functional Requirements Checklist

### **1. Performance Requirements**

```markdown
# Performance Requirements Checklist

## Response Time Requirements
☐ **Page Load Time**
  - Initial page load: < [X] seconds
  - Subsequent page loads: < [X] seconds
  - AJAX requests: < [X] seconds
  - File downloads: [X] MB/second minimum

☐ **Transaction Processing Time**
  - Simple transactions: < [X] seconds
  - Complex calculations: < [X] seconds
  - Database queries: < [X] seconds
  - Third-party API calls: < [X] seconds

☐ **User Interface Responsiveness**
  - Button click response: < 200ms
  - Form submission feedback: < 500ms
  - Search results display: < [X] seconds
  - Navigation responsiveness: < 100ms

## Throughput Requirements
☐ **User Capacity**
  - Concurrent users: [X] users
  - Peak hour capacity: [X] users
  - Transactions per second: [X] TPS
  - API calls per hour: [X] requests

☐ **Data Processing Capacity**
  - Records processed per hour: [X] records
  - File upload capacity: [X] MB/minute
  - Report generation capacity: [X] reports/hour
  - Batch job processing: [X] jobs/hour

## Scalability Requirements
☐ **Horizontal Scaling**
  - Support for load balancing
  - Stateless application design
  - Database connection pooling
  - Distributed caching support

☐ **Growth Accommodation**
  - 2x user growth in 12 months
  - 3x data growth in 24 months
  - Peak load handling (3x normal)
  - Geographic expansion support
```

### **2. Security Requirements**

```markdown
# Security Requirements Checklist

## Authentication & Authorization
☐ **User Authentication**
  - Multi-factor authentication support
  - Password complexity requirements
  - Account lockout after failed attempts
  - Session timeout configuration
  - Single sign-on (SSO) integration

☐ **Authorization Controls**
  - Role-based access control (RBAC)
  - Fine-grained permissions
  - Principle of least privilege
  - Regular access reviews
  - Privileged account management

## Data Protection
☐ **Data Encryption**
  - Data at rest encryption (AES-256)
  - Data in transit encryption (TLS 1.3)
  - Database encryption
  - Key management system
  - Encryption key rotation

☐ **Data Privacy**
  - Personal data identification
  - Data anonymization capabilities
  - Right to be forgotten implementation
  - Data retention policies
  - Cross-border data transfer controls

## Application Security
☐ **Input Validation**
  - All inputs sanitized and validated
  - SQL injection prevention
  - Cross-site scripting (XSS) protection
  - Cross-site request forgery (CSRF) protection
  - File upload security

☐ **Security Headers**
  - Content Security Policy (CSP)
  - HTTP Strict Transport Security (HSTS)
  - X-Frame-Options header
  - X-Content-Type-Options header
  - Referrer Policy header

## Compliance Requirements
☐ **Regulatory Compliance**
  - GDPR compliance (if applicable)
  - HIPAA compliance (if applicable)
  - SOX compliance (if applicable)
  - Industry-specific regulations
  - Data localization requirements

☐ **Security Standards**
  - OWASP Top 10 compliance
  - Security audit requirements
  - Penetration testing schedule
  - Vulnerability scanning
  - Security incident response plan
```

### **3. Usability Requirements**

```markdown
# Usability Requirements Checklist

## User Experience Standards
☐ **Accessibility Compliance**
  - WCAG 2.1 AA compliance
  - Screen reader compatibility
  - Keyboard navigation support
  - Color contrast requirements
  - Alternative text for images

☐ **User Interface Design**
  - Consistent design patterns
  - Intuitive navigation structure
  - Clear error messages
  - Responsive design (mobile-first)
  - Cross-browser compatibility

## User Efficiency
☐ **Task Completion Time**
  - New user onboarding: < [X] minutes
  - Common tasks completion: < [X] clicks
  - Expert user shortcuts available
  - Bulk operations support
  - Undo/redo functionality

☐ **Learning Curve**
  - Self-explanatory interface design
  - Contextual help available
  - Progressive disclosure of features
  - User documentation quality
  - Training material availability

## Error Prevention & Recovery
☐ **Error Prevention**
  - Input validation with clear feedback
  - Confirmation for destructive actions
  - Auto-save functionality
  - Form data persistence
  - Guided workflows for complex tasks

☐ **Error Recovery**
  - Clear error messages with solutions
  - Graceful error handling
  - Data recovery options
  - System state preservation
  - Support contact information
```

---

## 🚨 Risk Assessment and Mitigation Templates

### **1. Risk Identification Framework**

```markdown
# Project Risk Assessment Matrix

## Risk Categories

### Technical Risks
- **Technology Risks:** New/untested technologies, integration complexity
- **Architecture Risks:** Scalability concerns, performance bottlenecks
- **Data Risks:** Data migration, quality, security concerns
- **Integration Risks:** Third-party dependencies, API limitations

### Business Risks
- **Scope Risks:** Requirement changes, scope creep
- **Resource Risks:** Team availability, skill gaps
- **Timeline Risks:** Delivery delays, milestone misses
- **Budget Risks:** Cost overruns, funding constraints

### External Risks
- **Regulatory Risks:** Compliance changes, legal requirements
- **Market Risks:** Competition, user behavior changes
- **Vendor Risks:** Third-party service disruptions
- **Environmental Risks:** Infrastructure failures, security breaches

## Risk Assessment Template

| Risk ID | Risk Description | Category | Probability | Impact | Risk Score | Owner | Status |
|---------|------------------|----------|-------------|---------|------------|-------|--------|
| R-001 | [RISK_DESCRIPTION] | Technical | Medium | High | 15 | [OWNER] | Open |
| R-002 | [RISK_DESCRIPTION] | Business | Low | Medium | 6 | [OWNER] | Mitigated |
| R-003 | [RISK_DESCRIPTION] | External | High | High | 25 | [OWNER] | Monitor |

**Risk Scoring:**
- Probability: Low (1), Medium (3), High (5)
- Impact: Low (1), Medium (3), High (5)
- Risk Score: Probability × Impact
```

### **2. Risk Mitigation Strategy Template**

```markdown
# Risk Mitigation Plan: [RISK_ID] - [RISK_TITLE]

## Risk Details
- **Risk ID:** [UNIQUE_IDENTIFIER]
- **Description:** [DETAILED_RISK_DESCRIPTION]
- **Category:** [TECHNICAL/BUSINESS/EXTERNAL]
- **Identified By:** [PERSON_WHO_IDENTIFIED_RISK]
- **Date Identified:** [DATE]

## Risk Assessment
- **Probability:** [LOW/MEDIUM/HIGH]
- **Impact:** [LOW/MEDIUM/HIGH]
- **Risk Score:** [CALCULATED_SCORE]
- **Risk Level:** [LOW/MEDIUM/HIGH/CRITICAL]

## Impact Analysis
### If Risk Occurs:
- **Timeline Impact:** [DELAY_IN_DAYS/WEEKS]
- **Budget Impact:** [ADDITIONAL_COST]
- **Quality Impact:** [QUALITY_DEGRADATION_DESCRIPTION]
- **Team Impact:** [EFFECT_ON_TEAM_MORALE/PRODUCTIVITY]
- **Business Impact:** [BUSINESS_CONSEQUENCES]

## Mitigation Strategies

### Primary Strategy: [STRATEGY_NAME]
- **Approach:** [DETAILED_MITIGATION_APPROACH]
- **Timeline:** [IMPLEMENTATION_TIMELINE]
- **Cost:** [IMPLEMENTATION_COST]
- **Responsibility:** [WHO_IS_RESPONSIBLE]
- **Success Criteria:** [HOW_TO_MEASURE_SUCCESS]

### Alternative Strategy: [BACKUP_STRATEGY_NAME]
- **Approach:** [ALTERNATIVE_APPROACH]
- **Timeline:** [IMPLEMENTATION_TIMELINE]
- **Cost:** [IMPLEMENTATION_COST]
- **Trigger Conditions:** [WHEN_TO_USE_THIS_STRATEGY]

### Contingency Plan: [CONTINGENCY_NAME]
- **Approach:** [LAST_RESORT_APPROACH]
- **Resources Required:** [EMERGENCY_RESOURCES]
- **Timeline:** [EMERGENCY_TIMELINE]
- **Decision Maker:** [WHO_AUTHORIZES_CONTINGENCY]

## Monitoring and Control
- **Risk Indicators:** [EARLY_WARNING_SIGNS]
- **Monitoring Frequency:** [HOW_OFTEN_TO_CHECK]
- **Reporting:** [WHO_TO_NOTIFY_AND_HOW]
- **Review Schedule:** [WHEN_TO_REASSESS_RISK]

## Action Items
- [ ] [ACTION_ITEM_1] - Due: [DATE] - Owner: [PERSON]
- [ ] [ACTION_ITEM_2] - Due: [DATE] - Owner: [PERSON]
- [ ] [ACTION_ITEM_3] - Due: [DATE] - Owner: [PERSON]

---

**Last Updated:** [DATE]
**Next Review:** [DATE]
**Status:** [OPEN/IN_PROGRESS/MITIGATED/CLOSED]
```

### **3. Risk Monitoring Dashboard**

```markdown
# Project Risk Dashboard

## Risk Summary
- **Total Active Risks:** [NUMBER]
- **Critical Risks:** [NUMBER]
- **High Risks:** [NUMBER]
- **Medium Risks:** [NUMBER]
- **Low Risks:** [NUMBER]

## Risk Trends
- **New Risks This Week:** [NUMBER]
- **Risks Closed This Week:** [NUMBER]
- **Risk Score Trend:** [IMPROVING/STABLE/WORSENING]
- **Overdue Risk Reviews:** [NUMBER]

## Top 5 Risks Requiring Attention

1. **[RISK_ID]:** [RISK_TITLE]
   - **Score:** [SCORE] | **Owner:** [OWNER] | **Due:** [DATE]
   - **Action:** [IMMEDIATE_ACTION_REQUIRED]

2. **[RISK_ID]:** [RISK_TITLE]
   - **Score:** [SCORE] | **Owner:** [OWNER] | **Due:** [DATE]
   - **Action:** [IMMEDIATE_ACTION_REQUIRED]

## Risk by Category
- **Technical Risks:** [COUNT] ([PERCENTAGE]%)
- **Business Risks:** [COUNT] ([PERCENTAGE]%)
- **External Risks:** [COUNT] ([PERCENTAGE]%)

## Mitigation Progress
- **Mitigation Plans Created:** [COUNT]/[TOTAL] ([PERCENTAGE]%)
- **Mitigations In Progress:** [COUNT]
- **Successful Mitigations:** [COUNT]
- **Failed Mitigations:** [COUNT]

---

**Dashboard Updated:** [DATE]
**Next Update:** [DATE]
```

---

## 🎯 Claude Code Prompts for Advanced Techniques

### **1. User Journey Mapping Prompt**
```
Task("User journey mapping", "
Create comprehensive user journey maps for [PROJECT_NAME]:
- User personas: [IDENTIFIED_USER_TYPES]
- Key user goals: [PRIMARY_OBJECTIVES]
- System touchpoints: [INTERACTION_POINTS]
- Business context: [INDUSTRY_AND_DOMAIN]

Develop detailed journey maps showing user actions, emotions, pain points, and opportunities at each stage. Derive specific functional and non-functional requirements from journey analysis.
", "general-purpose")
```

### **2. Advanced Acceptance Criteria Prompt**
```
Task("Acceptance criteria development", "
Develop comprehensive acceptance criteria for [PROJECT_NAME]:
- User stories: [STORY_LIST_OR_EPIC]
- System type: [WEB_APP/MOBILE/API/DESKTOP]
- Complexity level: [SIMPLE/MODERATE/COMPLEX]
- Quality standards: [PERFORMANCE/SECURITY/ACCESSIBILITY_NEEDS]

Create detailed Given-When-Then acceptance criteria covering happy paths, error scenarios, edge cases, and non-functional requirements. Include testability and quality assurance considerations.
", "general-purpose")
```

### **3. Risk Assessment Prompt**
```
Task("Project risk assessment", "
Conduct comprehensive risk analysis for [PROJECT_NAME]:
- Project scope: [SCOPE_AND_COMPLEXITY]
- Technology stack: [TECHNICAL_CHOICES]
- Team composition: [TEAM_SIZE_AND_SKILLS]
- Timeline: [PROJECT_DURATION]
- Business context: [CRITICALITY_AND_CONSTRAINTS]

Identify technical, business, and external risks with probability/impact assessment. Create detailed mitigation strategies and contingency plans for high-priority risks.
", "general-purpose")
```

### **4. Non-Functional Requirements Prompt**
```
Task("Non-functional requirements analysis", "
Define comprehensive non-functional requirements for [PROJECT_NAME]:
- Expected usage: [USER_VOLUME_AND_PATTERNS]
- Performance targets: [RESPONSE_TIME_AND_THROUGHPUT]
- Security needs: [COMPLIANCE_AND_PROTECTION_REQUIREMENTS]
- Quality standards: [USABILITY_AND_ACCESSIBILITY_NEEDS]

Create detailed performance, security, usability, and compliance requirements with measurable criteria and testing approaches.
", "general-purpose")
```

---

## 📈 Advanced Requirements Success Metrics

### **Quality Metrics:**
- **Requirements Completeness:** 100% of identified user needs addressed
- **Acceptance Criteria Coverage:** >95% of scenarios covered with Given-When-Then format
- **Risk Coverage:** 100% of identified risks have mitigation strategies
- **Traceability:** 100% of requirements traceable to business needs

### **Process Metrics:**
- **Stakeholder Engagement:** >95% participation in journey mapping sessions
- **Requirements Stability:** <10% changes post-approval
- **Review Efficiency:** <5 days average review cycle time
- **Quality Score:** >90/100 using framework assessment criteria

### **Business Value Metrics:**
- **User Satisfaction:** >4.5/5.0 rating for requirement clarity
- **Development Efficiency:** <20% rework due to requirement issues
- **Time to Market:** Requirements phase completed within planned timeline
- **ROI Impact:** Clear business value articulation for all requirements

---

These advanced techniques provide sophisticated approaches to requirements analysis that go beyond traditional methods, ensuring comprehensive understanding of user needs and robust foundation for successful project delivery.