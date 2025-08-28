# 🚀 SDLC Framework Quick Reference

## New Project Setup
```bash
sdlc-new --project-name "MyProject" --project-type "web-app"
cd MyProject
cat docs/CLAUDE_PROMPTS.md
```

## Score Tracking  
```bash
sdlc-score show                    # Current scores
sdlc-score update --phase 1 --score 85 --notes "Requirements done"
sdlc-score history                 # Recent changes  
sdlc-score report                  # Generate report
```

## Claude Code Integration
1. Copy prompts from `docs/CLAUDE_PROMPTS.md`
2. Use with Claude Code for each phase
3. Update scores after completing work
4. Framework context is automatically remembered

## MCP Servers Available
- filesystem-mcp - File operations
- web-scraping-mcp - Web content extraction  
- database-mcp - Multi-database operations
- visual-analysis-mcp - Screenshot analysis
- figma-integration-mcp - Design extraction
- chrome-devtools-mcp - DOM inspection
- website-cloning-orchestrator - Complete cloning

## Target Scores
- MVP Ready: 60/100
- Beta Ready: 75/100  
- Production Ready: 90/100
