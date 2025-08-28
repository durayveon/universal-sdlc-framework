#!/bin/bash

# 🚀 SDLC Framework Setup Script
# Sets up the Universal SDLC Development Framework for reuse across projects

echo "🚀 Setting up Universal SDLC Development Framework..."
echo "========================================================="

# Get the framework directory
FRAMEWORK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "📁 Framework location: $FRAMEWORK_DIR"

# Create necessary directories
echo "📁 Creating directory structure..."
mkdir -p "$FRAMEWORK_DIR/templates/project-setup"
mkdir -p "$FRAMEWORK_DIR/templates/testing"
mkdir -p "$FRAMEWORK_DIR/templates/deployment"
mkdir -p "$FRAMEWORK_DIR/docs"
mkdir -p "$FRAMEWORK_DIR/tools"

# Make scripts executable
echo "🔧 Making scripts executable..."
chmod +x "$FRAMEWORK_DIR/tools/project_init.py"
chmod +x "$FRAMEWORK_DIR/tools/sdlc_scorer.py"

# Create a global alias for easy access
echo "🔗 Creating global command aliases..."

# Add to shell profile
SHELL_PROFILE=""
if [ -f ~/.zshrc ]; then
    SHELL_PROFILE="$HOME/.zshrc"
elif [ -f ~/.bashrc ]; then
    SHELL_PROFILE="$HOME/.bashrc"
elif [ -f ~/.bash_profile ]; then
    SHELL_PROFILE="$HOME/.bash_profile"
fi

if [ -n "$SHELL_PROFILE" ]; then
    echo "" >> "$SHELL_PROFILE"
    echo "# SDLC Framework Aliases" >> "$SHELL_PROFILE"
    echo "alias sdlc-new='python \"$FRAMEWORK_DIR/tools/project_init.py\"'" >> "$SHELL_PROFILE"
    echo "alias sdlc-score='python \"$FRAMEWORK_DIR/tools/sdlc_scorer.py\"'" >> "$SHELL_PROFILE"
    echo "alias sdlc-framework='cd \"$FRAMEWORK_DIR\"'" >> "$SHELL_PROFILE"
    echo "export SDLC_FRAMEWORK_PATH=\"$FRAMEWORK_DIR\"" >> "$SHELL_PROFILE"
    
    echo "✅ Added aliases to $SHELL_PROFILE"
    echo "   Run 'source $SHELL_PROFILE' or restart terminal to use:"
    echo "   - sdlc-new --project-name MyProject --project-type web-app"
    echo "   - sdlc-score show"
    echo "   - sdlc-framework (navigate to framework)"
else
    echo "⚠️  Could not detect shell profile. Manual setup required."
fi

# Create a quick reference card
echo "📋 Creating quick reference..."
cat > "$FRAMEWORK_DIR/QUICK_REFERENCE.md" << 'EOF'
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
EOF

# Test the setup
echo "🧪 Testing framework setup..."
if python3 "$FRAMEWORK_DIR/tools/project_init.py" --help > /dev/null 2>&1; then
    echo "✅ Project initializer working"
else
    echo "❌ Project initializer failed"
fi

if python3 "$FRAMEWORK_DIR/tools/sdlc_scorer.py" --help > /dev/null 2>&1; then
    echo "✅ SDLC scorer working"
else
    echo "❌ SDLC scorer failed"
fi

# Count MCP implementations
MCP_COUNT=$(find "$FRAMEWORK_DIR/mcp-implementations" -maxdepth 1 -type d | wc -l)
MCP_COUNT=$((MCP_COUNT - 1)) # Subtract the parent directory
echo "✅ Found $MCP_COUNT MCP implementations"

echo ""
echo "🎉 SDLC Framework setup complete!"
echo "========================================="
echo ""
echo "📚 Next steps:"
echo "1. Restart your terminal or run: source $SHELL_PROFILE"
echo "2. Create a new project: sdlc-new --project-name TestProject --project-type web-app"
echo "3. Use Claude Code with the generated prompts"
echo "4. Track progress with: sdlc-score show"
echo ""
echo "📖 Documentation:"
echo "   - Framework guide: $FRAMEWORK_DIR/SDLC-FRAMEWORK.md"
echo "   - Quick reference: $FRAMEWORK_DIR/QUICK_REFERENCE.md"  
echo "   - README: $FRAMEWORK_DIR/README.md"
echo ""
echo "🎯 This framework will help you achieve 90/100 production-ready applications!"