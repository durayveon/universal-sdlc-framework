#!/usr/bin/env python3
"""
Project Initialization Tool for SDLC Framework
Automatically sets up a new project with the SDLC framework structure
"""

import os
import sys
import json
import argparse
from datetime import datetime
from pathlib import Path

def create_project_structure(project_name, project_type):
    """Create the standard project structure"""
    
    # Create main directories
    directories = [
        f"{project_name}/docs",
        f"{project_name}/src", 
        f"{project_name}/tests/unit",
        f"{project_name}/tests/integration", 
        f"{project_name}/tests/security",
        f"{project_name}/tests/performance",
        f"{project_name}/deployment",
        f"{project_name}/scripts",
        f"{project_name}/.github/workflows"
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"✅ Created directory: {directory}")
    
    return directories

def create_initial_files(project_name, project_type):
    """Create initial project files"""
    
    # PROJECT_STATUS.md
    status_content = f"""# {project_name} - SDLC Status

**Project Type:** {project_type}  
**Created:** {datetime.now().strftime('%Y-%m-%d')}  
**Framework Version:** 2.0

## Current SDLC Scores

| Phase | Current Score | Target Score | Status |
|-------|---------------|--------------|---------|
| 1. Requirements Analysis | 0/100 | 85/100 | 🔄 Not Started |
| 2. Design & Architecture | 0/100 | 85/100 | ⏳ Pending |
| 3. Development | 0/100 | 85/100 | ⏳ Pending |
| 4. Testing & QA | 0/100 | 85/100 | ⏳ Pending |
| 5. Deployment & CI/CD | 0/100 | 85/100 | ⏳ Pending |
| 6. Monitoring & Maintenance | 0/100 | 85/100 | ⏳ Pending |

**Overall Score:** 0/100  
**Target:** 80/100 (Production Ready)

## Next Steps

1. [ ] Complete Phase 1: Requirements Analysis
   - Use Claude prompt: `Task("Requirements analysis", "...")`
   - Create REQUIREMENTS.md
   - Define user stories and acceptance criteria

2. [ ] Review and update scores after each phase
3. [ ] Track progress in this document

## Notes

- Framework copied from: my-development-framework/
- Using proven SDLC methodology
- Target: Production deployment within 4-6 weeks
"""

    with open(f"{project_name}/PROJECT_STATUS.md", 'w') as f:
        f.write(status_content)
    
    # SDLC_SCORES.json
    scores_data = {
        "project_name": project_name,
        "project_type": project_type,
        "created_date": datetime.now().isoformat(),
        "framework_version": "2.0",
        "current_scores": {
            "phase_1_requirements": 0,
            "phase_2_architecture": 0,
            "phase_3_development": 0,
            "phase_4_testing": 0,
            "phase_5_deployment": 0,
            "phase_6_monitoring": 0,
            "overall_score": 0
        },
        "target_scores": {
            "phase_1_requirements": 85,
            "phase_2_architecture": 85,
            "phase_3_development": 85,
            "phase_4_testing": 85,
            "phase_5_deployment": 85,
            "phase_6_monitoring": 85,
            "overall_score": 80
        },
        "milestones": {
            "mvp_ready": {"target_score": 60, "achieved": False},
            "beta_ready": {"target_score": 75, "achieved": False},
            "production_ready": {"target_score": 80, "achieved": False}
        },
        "history": []
    }
    
    with open(f"{project_name}/SDLC_SCORES.json", 'w') as f:
        json.dump(scores_data, f, indent=2)
    
    # README.md
    readme_content = f"""# {project_name}

**Project Type:** {project_type}  
**Status:** 🚀 Development Started  
**SDLC Framework:** v2.0  

## Quick Start

This project uses a proven SDLC framework for systematic development.

### Development Workflow

1. **Requirements:** See `docs/REQUIREMENTS.md`
2. **Architecture:** See `docs/ARCHITECTURE.md`  
3. **Development:** See `src/`
4. **Testing:** Run `python scripts/run_tests.py`
5. **Deployment:** See `deployment/`
6. **Monitoring:** See monitoring configuration

### Current Status

Check `PROJECT_STATUS.md` for current SDLC scores and progress.

### Framework Usage

This project follows the 6-phase SDLC methodology:

- **Phase 1:** Requirements Analysis (Target: 85/100)
- **Phase 2:** Design & Architecture (Target: 85/100)
- **Phase 3:** Development/Implementation (Target: 85/100)
- **Phase 4:** Testing & QA (Target: 85/100)
- **Phase 5:** Deployment & CI/CD (Target: 85/100)
- **Phase 6:** Monitoring & Maintenance (Target: 85/100)

### Getting Started

1. Review `PROJECT_STATUS.md` for current progress
2. Start with Phase 1 using the Claude prompts in the framework
3. Update scores as you complete each phase

## Documentation

- `docs/` - All project documentation
- `PROJECT_STATUS.md` - Current SDLC progress
- `SDLC_SCORES.json` - Machine-readable progress tracking
"""

    with open(f"{project_name}/README.md", 'w') as f:
        f.write(readme_content)
    
    # Basic test configuration
    pytest_ini = """[tool:pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*

addopts = 
    -v
    --tb=short
    --cov=src
    --cov-report=html
    --cov-report=term-missing

markers =
    unit: Unit tests
    integration: Integration tests
    security: Security tests
    performance: Performance tests
"""
    
    with open(f"{project_name}/pytest.ini", 'w') as f:
        f.write(pytest_ini)
    
    # .gitignore
    gitignore_content = """# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg

# Virtual Environment
venv/
env/
ENV/

# IDE
.vscode/
.idea/
*.swp
*.swo

# Testing
.coverage
htmlcov/
.pytest_cache/
.tox/

# Environment Variables
.env
.env.local
.env.production

# Database
*.db
*.sqlite

# Logs
*.log
logs/

# OS
.DS_Store
Thumbs.db

# Project Specific
instance/
config/local.py
"""
    
    with open(f"{project_name}/.gitignore", 'w') as f:
        f.write(gitignore_content)
    
    print(f"✅ Created initial project files for {project_name}")
    
    return [
        f"{project_name}/PROJECT_STATUS.md",
        f"{project_name}/SDLC_SCORES.json", 
        f"{project_name}/README.md",
        f"{project_name}/pytest.ini",
        f"{project_name}/.gitignore"
    ]

def copy_framework_tools(project_name):
    """Copy framework tools to the new project"""
    
    # Copy test runner template
    test_runner_content = """#!/usr/bin/env python3
'''
Test Runner for """ + project_name + """
Runs comprehensive test suite with SDLC scoring
'''

import subprocess
import sys
import json
import os
from datetime import datetime

def run_tests():
    '''Run all test suites'''
    print(f"🧪 Running test suite for """ + project_name + """...")
    
    # Run pytest with coverage
    result = subprocess.run([
        'pytest', 'tests/', '-v', '--cov=src', 
        '--cov-report=html', '--cov-report=term-missing'
    ], capture_output=True, text=True)
    
    if result.returncode == 0:
        print("✅ All tests passed!")
        return True
    else:
        print("❌ Some tests failed:")
        print(result.stdout)
        print(result.stderr)
        return False

def update_test_score(passed):
    '''Update Phase 4 score based on test results'''
    try:
        with open('SDLC_SCORES.json', 'r') as f:
            scores = json.load(f)
        
        # Update Phase 4 score based on test results
        if passed:
            scores['current_scores']['phase_4_testing'] = min(85, scores['current_scores']['phase_4_testing'] + 20)
        
        # Recalculate overall score
        phase_scores = [
            scores['current_scores']['phase_1_requirements'],
            scores['current_scores']['phase_2_architecture'],
            scores['current_scores']['phase_3_development'],
            scores['current_scores']['phase_4_testing'],
            scores['current_scores']['phase_5_deployment'],
            scores['current_scores']['phase_6_monitoring']
        ]
        
        scores['current_scores']['overall_score'] = sum(phase_scores) // 6
        
        # Add history entry
        scores['history'].append({
            'date': datetime.now().isoformat(),
            'phase': 'testing',
            'action': 'test_run',
            'success': passed,
            'overall_score': scores['current_scores']['overall_score']
        })
        
        with open('SDLC_SCORES.json', 'w') as f:
            json.dump(scores, f, indent=2)
            
        print(f"📊 Updated SDLC scores - Overall: {scores['current_scores']['overall_score']}/100")
        
    except Exception as e:
        print(f"⚠️ Could not update scores: {e}")

if __name__ == '__main__':
    success = run_tests()
    update_test_score(success)
    sys.exit(0 if success else 1)
"""
    
    with open(f"{project_name}/scripts/run_tests.py", 'w') as f:
        f.write(test_runner_content)
    
    os.chmod(f"{project_name}/scripts/run_tests.py", 0o755)
    
    print(f"✅ Created test runner: {project_name}/scripts/run_tests.py")

def create_claude_prompts(project_name, project_type):
    """Create file with ready-to-use Claude prompts"""
    
    prompts_content = f"""# Claude Prompts for {project_name}

Use these prompts with Claude Code to systematically develop your project.

## Phase 1: Requirements Analysis

```
Task("Requirements analysis", "
Analyze requirements for {project_name}:
- Project type: {project_type}
- Target users: [DEFINE YOUR USERS]
- Core functionality: [LIST KEY FEATURES]  
- Technical constraints: [TECH STACK/TIMELINE/BUDGET]

Create comprehensive requirements document with user stories, acceptance criteria, technical specs, and risk analysis.
", "general-purpose")
```

## Phase 2: Design & Architecture  

```
Task("System design", "
Design architecture for {project_name}:
- System type: [MONOLITH/MICROSERVICES/SERVERLESS]
- Expected load: [USERS/REQUESTS_PER_SECOND]
- Database: [POSTGRES/MYSQL/MONGODB]
- Integrations: [EXTERNAL_APIS/SERVICES]

Create complete architecture documentation with diagrams, API specs, database design, and technical guidelines.
", "general-purpose")
```

## Phase 3: Development

```
Task("Code implementation", "
Implement core functionality for {project_name}:
- Framework: [REACT/FLASK/FASTAPI/etc]
- Security: Authentication, input validation, CSRF protection
- Performance: Response time < 500ms, proper caching
- Code quality: SOLID principles, comprehensive error handling

Write production-ready code with security framework, proper logging, and comprehensive tests.
", "general-purpose")
```

## Phase 4: Testing

```
Task("Comprehensive testing", "
Create test suite for {project_name}:
- Test types: Unit, integration, security, performance
- Coverage target: >90%
- Security testing: CSRF, XSS, input validation, authentication
- Performance: Load testing, concurrency testing

Implement automated test suites with pytest, coverage reporting, and CI integration.
", "general-purpose")
```

## Phase 5: Deployment

```
Task("Deployment setup", "
Set up deployment pipeline for {project_name}:
- Platform: [AWS/GCP/VERCEL/RAILWAY]
- Environments: dev, staging, production
- Database: Production database setup and migrations
- Monitoring: Logging, metrics, alerting

Create complete CI/CD pipeline with automated testing, security scans, and deployment.
", "general-purpose")
```

## Phase 6: Monitoring

```
Task("System maintenance", "
Set up monitoring for {project_name}:
- Metrics: Response time, error rate, uptime
- Alerting: Performance degradation, errors, security events  
- Logging: Application logs, access logs, error logs
- Maintenance: Backup procedures, update processes

Implement comprehensive monitoring, logging, alerting, and maintenance procedures.
", "general-purpose")
```

## Progress Tracking

After each phase, ask Claude:

```
"Update my SDLC scores based on what we completed for {project_name}. 
Review the work and provide updated scores for each phase."
```

## Code Review

When you have significant code changes:

```
Task("Code review", "Review the code I just implemented for {project_name} focusing on security, performance, and best practices", "code-reviewer")
```
"""

    with open(f"{project_name}/docs/CLAUDE_PROMPTS.md", 'w') as f:
        f.write(prompts_content)
    
    print(f"✅ Created Claude prompts: {project_name}/docs/CLAUDE_PROMPTS.md")

def main():
    parser = argparse.ArgumentParser(description='Initialize new project with SDLC framework')
    parser.add_argument('--project-name', required=True, help='Name of the new project')
    parser.add_argument('--project-type', 
                       choices=['web-app', 'api', 'mobile-app', 'desktop-app', 'cli-tool'],
                       default='web-app',
                       help='Type of project')
    parser.add_argument('--framework-path', 
                       default='.',
                       help='Path to the SDLC framework directory')
    
    args = parser.parse_args()
    
    print(f"🚀 Initializing new project: {args.project_name}")
    print(f"📁 Project type: {args.project_type}")
    print("=" * 60)
    
    # Create project structure
    directories = create_project_structure(args.project_name, args.project_type)
    
    # Create initial files
    files = create_initial_files(args.project_name, args.project_type)
    
    # Copy framework tools
    copy_framework_tools(args.project_name)
    
    # Create Claude prompts
    create_claude_prompts(args.project_name, args.project_type)
    
    print("\n" + "=" * 60)
    print(f"✅ Project {args.project_name} initialized successfully!")
    print("\n📋 Next Steps:")
    print(f"1. cd {args.project_name}")
    print("2. Review PROJECT_STATUS.md")  
    print("3. Use prompts in docs/CLAUDE_PROMPTS.md with Claude Code")
    print("4. Start with Phase 1: Requirements Analysis")
    print("5. Update scores after each phase completion")
    
    print(f"\n📊 Track Progress:")
    print(f"- PROJECT_STATUS.md - Human-readable status")
    print(f"- SDLC_SCORES.json - Machine-readable scores") 
    print(f"- python scripts/run_tests.py - Run tests and update scores")
    
    print(f"\n🎯 Target: Achieve 80/100 overall score for production readiness")
    
if __name__ == '__main__':
    main()