# 🤖 Phase 1: Specialized Claude Code Prompts

**Version:** 1.0  
**Last Updated:** 2025-08-28  
**Phase Target:** 90/100 (Enhanced Requirements Analysis)

This document provides specialized Claude Code prompts designed for each Phase 1 deliverable, enabling systematic and comprehensive requirements analysis with consistent quality outcomes.

---

## 🎯 Master Requirements Analysis Prompt

### **Comprehensive Requirements Analysis Framework**

```
Task("Enhanced requirements analysis", "
Conduct comprehensive Phase 1 requirements analysis for [PROJECT_NAME]:

PROJECT CONTEXT:
- Project type: [WEB_APP/MOBILE_APP/API/DESKTOP/ENTERPRISE]
- Industry domain: [HEALTHCARE/FINTECH/ECOMMERCE/EDUCATION/OTHER]
- Organization size: [STARTUP/SMB/ENTERPRISE]
- Target users: [USER_PERSONAS_AND_COUNT]
- Core functionality: [PRIMARY_FEATURES_AND_OBJECTIVES]
- Technical constraints: [TECH_STACK/LEGACY_SYSTEMS/COMPLIANCE]
- Timeline: [PROJECT_DURATION]
- Budget: [BUDGET_CONSTRAINTS]

DELIVERABLES REQUIRED:
1. Stakeholder analysis with RACI matrix
2. Complete functional requirements documentation
3. Comprehensive non-functional requirements
4. User stories with advanced acceptance criteria (Given-When-Then format)
5. User journey maps for key personas
6. Risk analysis with mitigation strategies
7. Requirements traceability matrix
8. Change management framework setup
9. Sign-off process with approval workflows

QUALITY STANDARDS:
- Target Phase 1 score: 90/100
- All requirements must be testable and measurable
- Include security, performance, and accessibility requirements
- Ensure regulatory compliance considerations
- Provide clear business value justification

OUTPUT FORMAT:
Provide structured documentation using provided templates, with clear sections, numbered requirements, and actionable recommendations for Phase 2 architecture design.
", "general-purpose")
```

---

## 🤝 Stakeholder Management Prompts

### **1. Stakeholder Identification and Analysis**

```
Task("Stakeholder identification", "
Identify and analyze all stakeholders for [PROJECT_NAME]:

PROJECT DETAILS:
- Organization structure: [STRUCTURE_DESCRIPTION]
- Project scope: [SCOPE_OVERVIEW]
- Affected business areas: [DEPARTMENTS/FUNCTIONS]
- Geographic distribution: [LOCATIONS]
- Regulatory environment: [COMPLIANCE_REQUIREMENTS]

ANALYSIS REQUIREMENTS:
1. Categorize stakeholders by type (Business, Technical, Quality, External)
2. Define roles, responsibilities, and authority levels
3. Assess influence, interest, and decision-making power
4. Identify communication preferences and constraints
5. Create comprehensive RACI matrix for requirements activities
6. Define escalation paths and conflict resolution procedures
7. Establish sign-off requirements and approval hierarchies

DELIVERABLES:
- Stakeholder register with detailed profiles
- RACI matrix for all requirements activities
- Communication plan with frequency and channels
- Sign-off workflow with deadlines and responsibilities

Ensure comprehensive coverage of all affected parties and clear accountability structures.
", "general-purpose")
```

### **2. Sign-off Process Design**

```
Task("Requirements sign-off process", "
Design comprehensive sign-off process for [PROJECT_NAME]:

STAKEHOLDER CONTEXT:
- Number of approvers: [COUNT]
- Decision complexity: [SIMPLE/COMPLEX/DISTRIBUTED]
- Approval hierarchy: [ORGANIZATIONAL_STRUCTURE]
- Geographic distribution: [LOCATIONS]
- Timeline constraints: [APPROVAL_DEADLINES]

PROCESS REQUIREMENTS:
1. Define review periods and deadlines
2. Create structured feedback collection mechanisms
3. Design conflict resolution procedures
4. Establish digital sign-off workflows
5. Define escalation triggers and procedures
6. Create approval tracking and reporting
7. Ensure audit trail and documentation

COMPLIANCE CONSIDERATIONS:
- Regulatory sign-off requirements
- Legal approval processes
- Security review procedures
- Quality assurance checkpoints

Provide detailed templates, workflows, and communication scripts for seamless sign-off execution.
", "general-purpose")
```

### **3. Communication Strategy Development**

```
Task("Stakeholder communication strategy", "
Develop comprehensive communication strategy for [PROJECT_NAME]:

STAKEHOLDER PROFILE:
- Primary stakeholders: [KEY_DECISION_MAKERS]
- Secondary stakeholders: [INFLUENCERS_AND_AFFECTED_PARTIES]
- External stakeholders: [CUSTOMERS/VENDORS/REGULATORS]
- Communication preferences: [EMAIL/MEETINGS/COLLABORATION_TOOLS]
- Time zones: [GEOGRAPHIC_DISTRIBUTION]

COMMUNICATION OBJECTIVES:
1. Ensure clear understanding of requirements
2. Facilitate effective feedback collection
3. Maintain stakeholder engagement throughout process
4. Enable timely decision-making
5. Build consensus on requirements priorities

STRATEGY COMPONENTS:
- Communication matrix (who, what, when, how)
- Meeting cadence and formats
- Documentation standards and distribution
- Feedback collection mechanisms
- Status reporting and dashboards
- Crisis communication procedures

Create templates for all communication types and establish clear protocols for information sharing.
", "general-purpose")
```

---

## 🔄 Change Management Prompts

### **1. Change Management Framework Setup**

```
Task("Requirements change management framework", "
Establish comprehensive change management framework for [PROJECT_NAME]:

PROJECT CHARACTERISTICS:
- Project complexity: [SIMPLE/MODERATE/COMPLEX/ENTERPRISE]
- Expected change frequency: [LOW/MEDIUM/HIGH]
- Stakeholder count: [NUMBER]
- Timeline sensitivity: [FLEXIBLE/MODERATE/RIGID]
- Budget constraints: [BUDGET_FLEXIBILITY]

FRAMEWORK COMPONENTS:
1. Change request process and workflows
2. Impact assessment methodologies
3. Approval matrices and authority levels
4. Version control for requirements documents
5. Traceability matrix maintenance procedures
6. Change cost estimation models
7. Risk assessment for requirement changes

QUALITY CONTROLS:
- Change categorization and prioritization
- Impact analysis templates and checklists
- Stakeholder approval workflows
- Change implementation tracking
- Post-change effectiveness measurement

DELIVERABLES:
- Change management policy document
- Change request templates and forms
- Impact assessment tools and calculators
- Approval workflow diagrams
- Change tracking dashboards

Ensure the framework balances flexibility with control, enabling necessary changes while protecting project objectives.
", "general-purpose")
```

### **2. Change Impact Analysis**

```
Task("Change impact analysis methodology", "
Develop systematic change impact analysis methodology for [PROJECT_NAME]:

PROJECT PARAMETERS:
- System complexity: [ARCHITECTURE_COMPLEXITY]
- Integration points: [INTERNAL/EXTERNAL_SYSTEMS]
- Team structure: [TEAM_SIZE_AND_DISTRIBUTION]
- Technology stack: [TECH_STACK_DETAILS]
- Deployment model: [CLOUD/ON_PREMISE/HYBRID]

IMPACT DIMENSIONS:
1. Technical impact assessment
   - Architecture and design changes
   - Development effort estimation
   - Testing impact analysis
   - Integration complexity assessment

2. Business impact assessment
   - Timeline and milestone effects
   - Resource allocation changes
   - Budget and cost implications
   - Stakeholder and user impacts

3. Risk impact assessment
   - New risks introduced by changes
   - Risk mitigation strategy updates
   - Quality and compliance impacts
   - Security consideration changes

METHODOLOGY COMPONENTS:
- Impact assessment templates and checklists
- Quantitative impact calculation models
- Risk scoring and prioritization matrices
- Alternative solution analysis frameworks
- Cost-benefit analysis templates

Provide practical tools and templates for consistent, thorough impact analysis that supports informed decision-making.
", "general-purpose")
```

### **3. Requirements Version Control**

```
Task("Requirements version control system", "
Design requirements version control and traceability system for [PROJECT_NAME]:

DOCUMENT SCOPE:
- Requirements documents: [FUNCTIONAL/NON_FUNCTIONAL/TECHNICAL]
- User stories and acceptance criteria
- Test cases and scenarios
- Architecture and design specifications
- Change requests and approvals

VERSION CONTROL REQUIREMENTS:
1. Versioning scheme and numbering strategy
2. Change tracking and audit trails
3. Document branching and merging procedures
4. Approval and publication workflows
5. Archive and retrieval processes
6. Access control and permissions

TRACEABILITY COMPONENTS:
- Business need to requirement mapping
- Requirement to user story relationships
- User story to acceptance criteria links
- Acceptance criteria to test case connections
- Change request to requirement impacts

TOOLS AND PROCESSES:
- Version control tool recommendations
- Document naming conventions
- Change log formats and maintenance
- Traceability matrix templates
- Automated tracking mechanisms

Create a system that ensures requirements integrity throughout the project lifecycle while enabling efficient change management.
", "general-purpose")
```

---

## 🎯 Advanced Requirements Technique Prompts

### **1. User Journey Mapping**

```
Task("Comprehensive user journey mapping", "
Create detailed user journey maps for [PROJECT_NAME]:

USER CONTEXT:
- Primary personas: [USER_TYPES_AND_CHARACTERISTICS]
- User goals and motivations: [PRIMARY_OBJECTIVES]
- Current pain points: [EXISTING_PROBLEMS]
- Environmental constraints: [USAGE_CONTEXT]
- Technical proficiency: [SKILL_LEVELS]

JOURNEY SCOPE:
- Journey stages: [AWARENESS/CONSIDERATION/ONBOARDING/USAGE/MASTERY]
- System touchpoints: [INTERACTION_POINTS]
- Channel interactions: [WEB/MOBILE/EMAIL/SUPPORT]
- Cross-functional touchpoints: [DEPARTMENTS_INVOLVED]
- Time horizon: [SHORT_TERM/LONG_TERM_USAGE_PATTERNS]

MAPPING REQUIREMENTS:
1. Define detailed user personas with demographics and motivations
2. Map complete user journeys across all stages
3. Identify user actions, thoughts, and emotions at each touchpoint
4. Analyze pain points and opportunity areas
5. Define system requirements derived from journey insights
6. Create service blueprints showing backend processes
7. Establish success metrics and KPIs for each journey stage

DELIVERABLES:
- Detailed persona profiles
- Visual journey maps with emotional curves
- Pain point and opportunity analysis
- System requirements derived from journey insights
- Service blueprint showing supporting processes
- Success metrics and measurement frameworks

Ensure journey maps provide actionable insights that directly inform functional and non-functional requirements.
", "general-purpose")
```

### **2. Advanced Acceptance Criteria Development**

```
Task("Advanced acceptance criteria development", "
Create comprehensive acceptance criteria using Given-When-Then format for [PROJECT_NAME]:

STORY CONTEXT:
- User stories: [EPIC_OR_STORY_LIST]
- System type: [WEB/MOBILE/API/DESKTOP/ENTERPRISE]
- Complexity level: [SIMPLE/MODERATE/COMPLEX]
- Integration requirements: [THIRD_PARTY_SYSTEMS]
- Compliance needs: [REGULATORY_REQUIREMENTS]

CRITERIA REQUIREMENTS:
1. Happy path scenarios with complete workflows
2. Error handling and validation scenarios
3. Edge cases and boundary conditions
4. Security and authorization requirements
5. Performance and usability criteria
6. Accessibility compliance scenarios
7. Cross-platform compatibility requirements

QUALITY STANDARDS:
- Use structured Given-When-Then format
- Ensure objective testability
- Include non-functional requirements
- Cover all user roles and permissions
- Address data validation and error states
- Include integration and API scenarios

SPECIAL CONSIDERATIONS:
- Multi-device and responsive requirements
- Offline functionality scenarios
- Real-time update and synchronization
- Internationalization and localization
- Data migration and import/export

DELIVERABLES:
- Comprehensive acceptance criteria for all stories
- Test scenario derivation from criteria
- Validation checklists for quality assurance
- Cross-reference matrix to requirements

Create acceptance criteria that serve as the foundation for development and testing while ensuring complete requirement coverage.
", "general-purpose")
```

### **3. Non-Functional Requirements Analysis**

```
Task("Comprehensive non-functional requirements analysis", "
Define detailed non-functional requirements for [PROJECT_NAME]:

SYSTEM CONTEXT:
- Expected user volume: [CONCURRENT/DAILY/MONTHLY_USERS]
- Data volume: [STORAGE/TRANSACTION_REQUIREMENTS]
- Geographic distribution: [USER_LOCATIONS]
- Usage patterns: [PEAK_TIMES/SEASONAL_VARIATIONS]
- Business criticality: [MISSION_CRITICAL/BUSINESS_CRITICAL/SUPPORTIVE]

REQUIREMENT CATEGORIES:
1. Performance Requirements
   - Response time targets for all operations
   - Throughput and scalability requirements
   - Resource utilization constraints
   - Load and stress testing criteria

2. Security Requirements
   - Authentication and authorization models
   - Data protection and encryption standards
   - Compliance requirements (GDPR, HIPAA, SOX)
   - Security testing and audit requirements

3. Usability Requirements
   - User experience standards and guidelines
   - Accessibility compliance (WCAG 2.1)
   - Cross-browser and device compatibility
   - User training and support requirements

4. Reliability and Availability
   - Uptime and availability targets
   - Disaster recovery requirements
   - Backup and restore procedures
   - Monitoring and alerting specifications

QUANTITATIVE TARGETS:
- Specific, measurable criteria for all requirements
- Testing methodologies and success criteria
- Service level agreements and penalties
- Performance benchmarks and baselines

DELIVERABLES:
- Detailed NFR specifications with measurable criteria
- Testing strategies for each requirement category
- Compliance mapping and audit requirements
- Performance benchmarking and monitoring plans

Ensure all non-functional requirements are testable, measurable, and aligned with business objectives.
", "general-purpose")
```

---

## 🚨 Risk Analysis Prompts

### **1. Comprehensive Risk Assessment**

```
Task("Project risk assessment and analysis", "
Conduct comprehensive risk analysis for [PROJECT_NAME]:

PROJECT CHARACTERISTICS:
- Project size and complexity: [SCOPE_AND_COMPLEXITY]
- Technology choices: [ESTABLISHED/EMERGING/BLEEDING_EDGE]
- Team experience: [EXPERT/EXPERIENCED/LEARNING]
- Timeline pressure: [AGGRESSIVE/MODERATE/COMFORTABLE]
- Budget constraints: [TIGHT/MODERATE/FLEXIBLE]
- Stakeholder complexity: [SINGLE/MULTIPLE/DISTRIBUTED]

RISK CATEGORIES TO ANALYZE:
1. Technical Risks
   - Technology maturity and stability
   - Architecture complexity and scalability
   - Integration challenges and dependencies
   - Performance and security concerns

2. Business Risks
   - Requirement changes and scope creep
   - Resource availability and skill gaps
   - Timeline and budget pressures
   - Stakeholder alignment and support

3. External Risks
   - Regulatory and compliance changes
   - Market conditions and competition
   - Vendor dependencies and reliability
   - Infrastructure and security threats

RISK ANALYSIS METHODOLOGY:
- Probability assessment (Low/Medium/High)
- Impact evaluation (Low/Medium/High/Critical)
- Risk scoring and prioritization
- Interdependency analysis
- Timeline and cost impact modeling

MITIGATION STRATEGIES:
- Primary mitigation approaches
- Alternative strategies and contingencies
- Risk monitoring and early warning systems
- Escalation procedures and decision points

DELIVERABLES:
- Comprehensive risk register with assessments
- Risk mitigation plans with timelines and owners
- Monitoring and reporting frameworks
- Contingency plans for high-impact risks

Ensure risk analysis covers all project dimensions and provides actionable mitigation strategies.
", "general-purpose")
```

### **2. Risk Mitigation Planning**

```
Task("Risk mitigation strategy development", "
Develop detailed risk mitigation strategies for [PROJECT_NAME]:

HIGH-PRIORITY RISKS:
- [RISK_1]: [DESCRIPTION_AND_IMPACT]
- [RISK_2]: [DESCRIPTION_AND_IMPACT]
- [RISK_3]: [DESCRIPTION_AND_IMPACT]

MITIGATION PLANNING REQUIREMENTS:
1. Primary mitigation strategies
   - Preventive measures to reduce probability
   - Impact reduction techniques
   - Early detection and warning systems
   - Response procedures and protocols

2. Alternative approaches
   - Backup strategies if primary fails
   - Workaround solutions
   - Technology alternatives
   - Resource reallocation options

3. Contingency planning
   - Emergency response procedures
   - Escalation triggers and thresholds
   - Decision-making authorities
   - Recovery and continuation plans

IMPLEMENTATION FRAMEWORK:
- Timeline and milestone integration
- Resource allocation and budgeting
- Responsibility assignment and accountability
- Progress monitoring and reporting
- Success criteria and measurement

CONTINGENCY CONSIDERATIONS:
- Point of no return identification
- Emergency decision-making procedures
- Stakeholder communication protocols
- Budget and timeline impact management

DELIVERABLES:
- Detailed mitigation plans for each high-priority risk
- Implementation timelines and resource requirements
- Monitoring dashboards and reporting procedures
- Contingency playbooks for emergency scenarios

Create practical, actionable mitigation strategies that can be implemented proactively and reactively.
", "general-purpose")
```

---

## 📋 Requirements Documentation Prompts

### **1. Comprehensive Requirements Documentation**

```
Task("Requirements documentation compilation", "
Compile comprehensive requirements documentation for [PROJECT_NAME]:

DOCUMENTATION SCOPE:
- Functional requirements with detailed specifications
- Non-functional requirements with measurable criteria
- User stories with acceptance criteria
- Use cases and workflow descriptions
- Data requirements and business rules
- Integration specifications and constraints

DOCUMENT STRUCTURE:
1. Executive Summary
   - Project overview and business objectives
   - Key stakeholders and success criteria
   - High-level requirements summary
   - Timeline and milestone overview

2. Functional Requirements
   - Feature specifications with detailed descriptions
   - User interaction flows and workflows
   - Business logic and rule definitions
   - Data input/output specifications

3. Non-Functional Requirements
   - Performance, security, and usability standards
   - Compliance and regulatory requirements
   - Technical constraints and considerations
   - Quality attributes and measurement criteria

4. User Experience Requirements
   - User personas and journey maps
   - Interface design principles and guidelines
   - Accessibility and internationalization needs
   - User training and support requirements

5. Technical Specifications
   - System architecture overview
   - Integration requirements and APIs
   - Data models and database requirements
   - Security and infrastructure specifications

QUALITY STANDARDS:
- Clear, unambiguous language
- Numbered and traceable requirements
- Consistent terminology and formatting
- Cross-referenced and validated content
- Stakeholder review and approval records

DELIVERABLES:
- Master requirements document (REQUIREMENTS.md)
- User stories document (USER_STORIES.md)
- Technical specifications (TECHNICAL_SPECS.md)
- Requirements traceability matrix
- Sign-off forms and approval records

Ensure documentation is comprehensive, clear, and serves as definitive reference for all project phases.
", "general-purpose")
```

### **2. Requirements Traceability Matrix**

```
Task("Requirements traceability matrix creation", "
Create comprehensive requirements traceability matrix for [PROJECT_NAME]:

TRACEABILITY SCOPE:
- Business needs and objectives
- Functional and non-functional requirements
- User stories and acceptance criteria
- Use cases and test scenarios
- Architecture and design decisions
- Implementation and validation artifacts

TRACEABILITY RELATIONSHIPS:
1. Forward Traceability
   - Business need → Requirements
   - Requirements → User stories
   - User stories → Acceptance criteria
   - Acceptance criteria → Test cases
   - Test cases → Implementation

2. Backward Traceability
   - Implementation → Test cases
   - Test cases → Acceptance criteria
   - Acceptance criteria → User stories
   - User stories → Requirements
   - Requirements → Business needs

3. Bidirectional Traceability
   - Change impact analysis
   - Coverage verification
   - Orphaned requirement identification
   - Missing implementation detection

MATRIX COMPONENTS:
- Unique identifiers for all artifacts
- Relationship types and dependencies
- Change history and version tracking
- Status tracking and validation
- Ownership and responsibility assignment

MAINTENANCE PROCEDURES:
- Regular matrix updates and validation
- Change impact assessment processes
- Coverage analysis and gap identification
- Quality assurance and audit procedures

DELIVERABLES:
- Complete traceability matrix spreadsheet
- Traceability relationship diagrams
- Maintenance procedures and schedules
- Quality metrics and reporting dashboards

Ensure complete bidirectional traceability that supports change management and quality assurance throughout project lifecycle.
", "general-purpose")
```

---

## 📏 Quality Assurance and Validation Prompts

### **1. Requirements Quality Assessment**

```
Task("Requirements quality assessment and validation", "
Conduct comprehensive quality assessment of requirements for [PROJECT_NAME]:

QUALITY DIMENSIONS:
1. Completeness Assessment
   - All functional areas covered
   - Non-functional requirements included
   - Edge cases and error scenarios addressed
   - Integration requirements specified

2. Clarity and Precision
   - Unambiguous language and terminology
   - Specific and measurable criteria
   - Clear success and failure conditions
   - Consistent formatting and structure

3. Testability and Verifiability
   - Objective testing criteria
   - Measurable acceptance conditions
   - Validation methodologies identified
   - Test data requirements specified

4. Feasibility and Realism
   - Technical feasibility confirmed
   - Resource requirements realistic
   - Timeline expectations achievable
   - Budget constraints considered

VALIDATION METHODS:
- Stakeholder review sessions
- Technical feasibility assessments
- Prototype and proof-of-concept validation
- Cross-functional team reviews
- External expert consultations

QUALITY METRICS:
- Requirements completeness percentage
- Ambiguity and clarity scores
- Testability assessment ratings
- Stakeholder satisfaction measures
- Change request frequency analysis

VALIDATION ACTIVITIES:
1. Requirements walkthrough sessions
2. Prototype development and testing
3. Technical architecture validation
4. User experience testing and feedback
5. Compliance and regulatory review

DELIVERABLES:
- Quality assessment report with scores
- Validation results and recommendations
- Requirements improvement action plan
- Stakeholder sign-off documentation

Ensure requirements meet highest quality standards and provide solid foundation for successful project execution.
", "general-purpose")
```

### **2. Phase 1 Completion Assessment**

```
Task("Phase 1 completion assessment", "
Conduct final Phase 1 completion assessment for [PROJECT_NAME]:

COMPLETION CRITERIA:
1. Deliverable Quality Assessment
   - Requirements documentation completeness
   - Stakeholder management effectiveness
   - Change management framework establishment
   - Risk analysis comprehensiveness
   - User journey mapping completeness

2. Process Quality Assessment
   - Stakeholder engagement levels
   - Sign-off completion rates
   - Quality of feedback incorporation
   - Timeline adherence
   - Budget compliance

3. Readiness for Phase 2
   - Architecture design prerequisites met
   - Technical constraints documented
   - Non-functional requirements specified
   - Integration requirements clarified
   - Team skills and resources confirmed

ASSESSMENT METHODOLOGY:
- SDLC quality scoring framework (target: 90/100)
- Stakeholder satisfaction surveys
- Deliverable completeness checklists
- Process adherence audits
- Risk and readiness assessments

QUALITY GATES:
- All critical requirements signed off
- Risk mitigation plans approved
- Technical feasibility confirmed
- Resource availability secured
- Phase 2 readiness validated

IMPROVEMENT AREAS:
- Identified gaps and deficiencies
- Lessons learned documentation
- Process improvement recommendations
- Template and tool enhancements
- Team capability development needs

DELIVERABLES:
- Phase 1 completion report with scores
- Phase 2 readiness assessment
- Lessons learned documentation
- Process improvement recommendations
- Enhanced templates and tools

Ensure Phase 1 meets quality standards and provides strong foundation for Phase 2 architecture and design activities.
", "general-purpose")
```

---

## 📈 Success Metrics and KPIs

### **Prompt Usage Effectiveness Metrics:**
- **Requirements Quality Score:** Target >90/100 using SDLC framework
- **Stakeholder Satisfaction:** >4.5/5.0 rating for requirements process
- **Requirements Stability:** <10% post-approval changes
- **Time to Complete Phase 1:** Within planned timeline (typically 2-4 weeks)
- **Phase 2 Readiness Score:** >85/100 architecture readiness assessment

### **Process Efficiency Metrics:**
- **Prompt Response Quality:** First-pass acceptance rate >80%
- **Iterative Improvement:** <3 iterations per deliverable
- **Template Utilization:** >90% of templates used effectively
- **Cross-Reference Accuracy:** 100% traceability maintained
- **Documentation Completeness:** All required sections completed

### **Business Value Metrics:**
- **Requirement Defect Rate:** <5% in subsequent phases
- **Change Request Frequency:** <15% of requirements changed
- **Development Efficiency:** <20% rework due to requirement issues
- **Stakeholder Alignment:** >95% approval rate on final requirements
- **Project Success Contribution:** Requirements quality correlation with project success

---

These specialized Claude Code prompts provide systematic approaches to each aspect of enhanced Phase 1 requirements analysis, ensuring comprehensive coverage and consistent quality outcomes while leveraging Claude's analytical and documentation capabilities effectively.