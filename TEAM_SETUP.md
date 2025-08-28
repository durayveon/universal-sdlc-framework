# 👥 Team Setup Guide for SDLC Framework

## 🚀 For Team Members

### **Installation (One Command)**
```bash
git clone https://github.com/YOUR_ORG/universal-sdlc-framework.git
cd universal-sdlc-framework
./setup.sh
```

### **Starting New Projects**
```bash
# Create new project
sdlc-new --project-name "TeamProject" --project-type "web-app"

# Navigate to project
cd TeamProject

# Review setup
cat PROJECT_STATUS.md
cat docs/CLAUDE_PROMPTS.md
```

### **Using with Claude Code**
1. Copy prompts from `docs/CLAUDE_PROMPTS.md`
2. Use with Claude Code for each phase
3. Update progress: `sdlc-score update --phase 1 --score 85`

## 🎯 Quality Standards

### **Project Quality Gates**
- **Phase 1→2:** Requirements approval (75/100 minimum)
- **Phase 2→3:** Architecture review (75/100 minimum)  
- **Phase 3→4:** Code review and security audit (80/100 minimum)
- **Phase 4→5:** All tests passing (85/100 minimum)
- **Phase 5→6:** Successful deployment (80/100 minimum)

### **Target Milestones**
- **MVP Ready:** 60/100
- **Beta Ready:** 75/100
- **Production Ready:** 90/100

## 📋 Team Workflow

### **1. Project Kickoff**
- Team lead creates project using framework
- Defines requirements using Phase 1 prompts
- Shares `PROJECT_STATUS.md` with team

### **2. Development Cycle**
- Each developer works through SDLC phases
- Regular score updates during standups
- Code reviews use framework quality benchmarks

### **3. Quality Assurance**
- All projects must achieve 80/100+ for production
- Use automated testing framework from Phase 4
- Security requirements from Phase 3 are mandatory

## 🛠️ Available MCP Servers

Team can use these production-ready MCPs:
- **filesystem-mcp** - File operations
- **web-scraping-mcp** - Web content extraction  
- **database-mcp** - Multi-database operations
- **visual-analysis-mcp** - Screenshot analysis
- **figma-integration-mcp** - Design extraction
- **chrome-devtools-mcp** - DOM inspection
- **website-cloning-orchestrator** - Complete cloning

## 🎓 Training Resources

### **New Team Member Checklist**
- [ ] Clone and set up framework
- [ ] Create test project using `sdlc-new`
- [ ] Complete Phase 1 using Claude Code prompts
- [ ] Review security checklist from Phase 3
- [ ] Run test suite from Phase 4
- [ ] Achieve 60/100 on practice project

### **Advanced Usage**
- Customize MCP implementations for team needs
- Add team-specific templates to framework
- Create team coding standards based on Phase 3
- Set up team-wide monitoring using Phase 6

## 📊 Reporting

### **Weekly Team Reports**
```bash
# Generate team-wide progress report
for project in */; do
  cd "$project"
  if [ -f "SDLC_SCORES.json" ]; then
    echo "=== $project ==="
    sdlc-score show
  fi
  cd ..
done
```

### **Quality Metrics Dashboard**
Track team performance:
- Average SDLC scores across projects
- Time to reach production readiness
- Security compliance rates
- Testing coverage achievements

This framework ensures consistent, high-quality deliverables across all team projects! 🚀