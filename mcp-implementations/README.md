# Airi MCP Services

This directory contains various Model Context Protocol (MCP) servers that extend Airi's capabilities across different domains.

## Available MCP Servers

### 1. Twitter Services (`twitter-services/`)
**Comprehensive Twitter/X integration**
- Timeline browsing and interaction
- Tweet posting, liking, retweeting
- User profile management
- Search functionality
- Session management with automatic saving
- MCP adapter with HTTP/SSE transport

### 2. File System MCP (`filesystem-mcp/`)
**Safe file system operations**
- Read/write files with automatic directory creation
- Directory listing with recursive support
- File operations: copy, move, delete, info
- Directory watching with custom IDs
- Path-based access control for security
- Directory tree visualization as resources

### 3. Web Scraping MCP (`web-scraping-mcp/`)
**Comprehensive web scraping capabilities**
- HTML fetching with JavaScript rendering (Playwright)
- Content extraction using Mozilla Readability
- CSS selector-based extraction
- Screenshot capture with custom dimensions
- Link and image extraction
- Metadata and structured data extraction
- Robots.txt compliance and rate limiting

### 4. Database MCP (`database-mcp/`)
**Multi-database operations**
- Support for SQLite, PostgreSQL, MySQL, MongoDB, Redis
- SQL query execution with parameterization
- Schema exploration and documentation
- CSV import/export functionality
- Database backup and restore
- Read-only mode and operation allowlists

### 5. Discord Bot (`discord-bot/`)
**Discord integration**
- Voice channel integration
- TTS pipeline
- Audio monitoring and processing
- Bot commands and interactions

### 6. Telegram Bot (`telegram-bot/`)
**Telegram integration**
- Message processing with LLM integration
- Media handling (photos, stickers, animations)
- Memory and context management
- Database integration with Drizzle ORM

### 7. Minecraft Bot (`minecraft/`)
**Minecraft automation**
- Bot control and pathfinding
- Skill system (movement, combat, crafting, etc.)
- LLM-powered decision making
- World interaction and inventory management

## Integration with Airi

All MCP servers are designed to work with Airi's existing MCP infrastructure:

### Core Components
- **Tauri Plugin**: `crates/tauri-plugin-mcp/` - Core MCP client functionality
- **UI Tools**: `packages/stage-ui/src/tools/mcp.ts` - Frontend MCP tool integration
- **Store Management**: `packages/stage-ui/src/stores/mcp.ts` - State management

### Connection Configuration

Add MCP servers to your Airi configuration:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "node",
      "args": ["./services/filesystem-mcp/dist/index.js"],
      "env": {
        "FILESYSTEM_MCP_ALLOWED_PATHS": "/home/user/projects,/tmp/workspace"
      }
    },
    "web-scraping": {
      "command": "node", 
      "args": ["./services/web-scraping-mcp/dist/index.js"],
      "env": {
        "WEB_SCRAPING_ALLOWED_DOMAINS": "github.com,stackoverflow.com",
        "WEB_SCRAPING_RATE_LIMIT_MS": "2000"
      }
    },
    "database": {
      "command": "node",
      "args": ["./services/database-mcp/dist/index.js"],
      "env": {
        "DATABASE_MCP_CONFIGS": "{\"main\":{\"type\":\"sqlite\",\"connection\":{\"path\":\"./data.db\"}}}"
      }
    },
    "twitter": {
      "command": "node",
      "args": ["./services/twitter-services/dist/main.js"],
      "env": {
        "TWITTER_MCP_PORT": "8080"
      }
    }
  }
}
```

## Quick Start

### 1. Install Dependencies
```bash
# Install dependencies for all MCP servers
cd services/
for dir in filesystem-mcp web-scraping-mcp database-mcp; do
  cd $dir && npm install && npm run build && cd ..
done

# Install Playwright browsers for web scraping
cd web-scraping-mcp && npx playwright install && cd ..
```

### 2. Configure Environment Variables
```bash
# File System MCP
export FILESYSTEM_MCP_ALLOWED_PATHS="/home/user/projects"

# Web Scraping MCP  
export WEB_SCRAPING_ALLOWED_DOMAINS="github.com,docs.example.com"
export WEB_SCRAPING_RATE_LIMIT_MS="1500"

# Database MCP
export DATABASE_MCP_CONFIGS='{"dev":{"type":"sqlite","connection":{"path":"./dev.db"}}}'

# Twitter Services
export TWITTER_MCP_PORT="8080"
```

### 3. Connect from Airi UI
```typescript
// Connect to filesystem MCP
await connectServer('node', ['./services/filesystem-mcp/dist/index.js'])

// List available tools
const tools = await listTools()

// Use a tool
const result = await callTool('read_file', { file_path: './README.md' })
```

## Development Workflow

### Adding New MCP Servers

1. **Create Server Directory**
   ```bash
   mkdir services/my-new-mcp
   cd services/my-new-mcp
   ```

2. **Setup Package Structure**
   ```bash
   npm init -y
   mkdir src
   touch src/index.ts tsconfig.json README.md
   ```

3. **Install MCP SDK**
   ```bash
   npm install @modelcontextprotocol/sdk zod
   npm install -D typescript tsx @types/node
   ```

4. **Implement MCP Server**
   - Follow the patterns from existing servers
   - Implement tools and resources handlers
   - Add proper error handling and validation
   - Include comprehensive documentation

5. **Test Integration**
   - Build the server: `npm run build`
   - Test with Airi's MCP client
   - Verify tools and resources work correctly

### Best Practices

#### Security
- Implement path-based access controls
- Use parameterized queries for databases
- Respect robots.txt and rate limits for web scraping
- Validate all user inputs with Zod schemas
- Use read-only modes where appropriate

#### Error Handling
- Provide detailed error messages
- Use appropriate HTTP status codes
- Log errors to stderr for debugging
- Graceful fallbacks for network failures

#### Performance
- Implement connection pooling for databases
- Use caching for repeated operations
- Implement rate limiting to prevent abuse
- Clean up resources properly on shutdown

#### Documentation
- Comprehensive README with examples
- Clear tool and resource descriptions
- Configuration examples
- Integration instructions

## Architecture Overview

```
Airi Application
├── Core MCP Infrastructure
│   ├── tauri-plugin-mcp (Rust)
│   ├── stage-ui tools (TypeScript)
│   └── MCP store management
├── MCP Servers (Node.js)
│   ├── filesystem-mcp
│   ├── web-scraping-mcp  
│   ├── database-mcp
│   └── twitter-services
└── Service Integrations
    ├── discord-bot
    ├── telegram-bot
    └── minecraft
```

## Contributing

When contributing new MCP servers:

1. Follow the existing code patterns and structure
2. Include comprehensive tests
3. Update this README with your server description  
4. Add configuration examples
5. Include security considerations
6. Document all tools and resources

## License

All MCP servers inherit the same license as the main Airi project.

## Support

For issues with specific MCP servers, check their individual README files. For general MCP integration questions, refer to the main Airi documentation.