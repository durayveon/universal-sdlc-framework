# File System MCP Server

A Model Context Protocol (MCP) server that provides safe file system operations for Airi.

## Features

- **Read/Write Files**: Read file contents and write new files with automatic directory creation
- **Directory Operations**: List, create, and manage directories with recursive support
- **File Management**: Copy, move, delete files and directories
- **File Information**: Get detailed file metadata including MIME types, sizes, and timestamps
- **Directory Watching**: Monitor directories for changes with custom watch IDs
- **Security**: Path-based access control to prevent unauthorized file access
- **Resources**: Provides directory tree views as MCP resources

## Security

The server implements path-based security by restricting operations to allowed directories only. By default, it allows access to the current working directory, but this can be configured via environment variables.

## Configuration

### Environment Variables

- `FILESYSTEM_MCP_ALLOWED_PATHS`: Comma-separated list of allowed paths (default: current working directory)

Example:
```bash
export FILESYSTEM_MCP_ALLOWED_PATHS="/home/user/projects,/tmp/workspace"
```

## Available Tools

### File Operations
- `read_file` - Read file contents
- `write_file` - Write content to a file
- `delete_file` - Delete files or directories
- `copy_file` - Copy files or directories
- `move_file` - Move/rename files or directories
- `get_file_info` - Get detailed file information

### Directory Operations
- `list_directory` - List directory contents (with recursive option)
- `create_directory` - Create new directories

### Monitoring
- `watch_directory` - Start watching a directory for changes
- `stop_watch` - Stop watching a directory

## Available Resources

- `filesystem://directory-tree` - Hierarchical view of allowed directories

## Installation & Usage

### As Standalone Server
```bash
# Install dependencies
npm install

# Build
npm run build

# Run
npm start
```

### Development
```bash
npm run dev
```

### Integration with Airi

Add to your MCP client configuration:
```json
{
  "mcpServers": {
    "filesystem": {
      "command": "node",
      "args": ["/path/to/airi-main/services/filesystem-mcp/dist/index.js"],
      "env": {
        "FILESYSTEM_MCP_ALLOWED_PATHS": "/your/allowed/paths"
      }
    }
  }
}
```

## Example Usage

```typescript
// Connect to the filesystem MCP server
await connectServer('node', ['/path/to/filesystem-mcp/dist/index.js'])

// List available tools
const tools = await listTools()

// Read a file
const result = await callTool('read_file', { file_path: '/path/to/file.txt' })

// Write a file
await callTool('write_file', {
  file_path: '/path/to/output.txt',
  content: 'Hello, World!',
  create_dirs: true
})

// List directory contents
await callTool('list_directory', {
  dir_path: '/path/to/directory',
  recursive: true,
  include_hidden: false
})

// Watch directory for changes
await callTool('watch_directory', {
  dir_path: '/path/to/watch',
  watch_id: 'my-watch-1'
})
```

## File Operations Examples

### Reading Files
- Supports text files with UTF-8 encoding
- Returns file content along with metadata (size, modification time)
- Handles errors gracefully for non-existent or inaccessible files

### Writing Files
- Creates parent directories automatically (configurable)
- Overwrites existing files
- Returns confirmation with file size

### Directory Listing
- Optional recursive listing with depth control
- Shows file types with emoji indicators (📁 for directories, 📄 for files)
- Includes file sizes and MIME types
- Optional inclusion of hidden files

### File Watching
- Uses chokidar for efficient file system monitoring
- Supports multiple concurrent watches with unique IDs
- Logs changes to stderr for debugging
- Automatic cleanup on server shutdown

## Integration Notes

This MCP server is designed to work with the existing Airi MCP infrastructure:

1. **Tauri Integration**: Can be connected via the `tauri-plugin-mcp` 
2. **UI Tools**: Compatible with the existing MCP tools in `packages/stage-ui/src/tools/mcp.ts`
3. **State Management**: Works with the MCP store in `packages/stage-ui/src/stores/mcp.ts`

## Security Considerations

- All file operations are restricted to configured allowed paths
- Path traversal attacks are prevented by resolving absolute paths
- File operations include proper error handling
- No execution of files or system commands
- Read-only operations are safe by default
- Write operations require explicit paths within allowed directories