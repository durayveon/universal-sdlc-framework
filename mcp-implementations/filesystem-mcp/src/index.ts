#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import fs from 'fs-extra'
import path from 'path'
import { fileURLToPath } from 'url'
import { z } from 'zod'
import mime from 'mime-types'
import chokidar from 'chokidar'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * File System MCP Server
 * Provides safe file system operations through MCP protocol
 */
class FileSystemMCPServer {
  private server: Server
  private allowedPaths: string[]
  private watchers: Map<string, chokidar.FSWatcher> = new Map()

  constructor() {
    this.server = new Server(
      {
        name: 'filesystem-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    )

    // Default allowed paths (can be configured via environment)
    this.allowedPaths = process.env.FILESYSTEM_MCP_ALLOWED_PATHS
      ? process.env.FILESYSTEM_MCP_ALLOWED_PATHS.split(',').map(p => path.resolve(p.trim()))
      : [process.cwd()]

    this.setupTools()
    this.setupResources()
  }

  /**
   * Check if a path is allowed for operations
   */
  private isPathAllowed(targetPath: string): boolean {
    const resolvedPath = path.resolve(targetPath)
    return this.allowedPaths.some(allowedPath => 
      resolvedPath.startsWith(allowedPath)
    )
  }

  /**
   * Setup MCP tools
   */
  private setupTools(): void {
    // Read file tool
    this.server.setRequestHandler('tools/call', async (request) => {
      const { name, arguments: args } = request.params

      switch (name) {
        case 'read_file': {
          const { file_path } = z.object({
            file_path: z.string().describe('Path to the file to read')
          }).parse(args)

          if (!this.isPathAllowed(file_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${file_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            const content = await fs.readFile(file_path, 'utf-8')
            const stats = await fs.stat(file_path)
            
            return {
              content: [{
                type: 'text',
                text: `File: ${file_path}\\nSize: ${stats.size} bytes\\nModified: ${stats.mtime}\\n\\n${content}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error reading file: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'write_file': {
          const { file_path, content, create_dirs = true } = z.object({
            file_path: z.string().describe('Path to the file to write'),
            content: z.string().describe('Content to write to the file'),
            create_dirs: z.boolean().optional().describe('Create parent directories if they don\'t exist')
          }).parse(args)

          if (!this.isPathAllowed(file_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${file_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            if (create_dirs) {
              await fs.ensureDir(path.dirname(file_path))
            }
            
            await fs.writeFile(file_path, content, 'utf-8')
            const stats = await fs.stat(file_path)
            
            return {
              content: [{
                type: 'text',
                text: `Successfully wrote ${stats.size} bytes to ${file_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error writing file: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'list_directory': {
          const { dir_path, include_hidden = false, recursive = false } = z.object({
            dir_path: z.string().describe('Path to the directory to list'),
            include_hidden: z.boolean().optional().describe('Include hidden files/directories'),
            recursive: z.boolean().optional().describe('List recursively')
          }).parse(args)

          if (!this.isPathAllowed(dir_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${dir_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            const items = await this.listDirectory(dir_path, include_hidden, recursive)
            
            return {
              content: [{
                type: 'text',
                text: `Directory listing for ${dir_path}:\\n\\n${items.join('\\n')}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error listing directory: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'create_directory': {
          const { dir_path, recursive = true } = z.object({
            dir_path: z.string().describe('Path to the directory to create'),
            recursive: z.boolean().optional().describe('Create parent directories if they don\'t exist')
          }).parse(args)

          if (!this.isPathAllowed(dir_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${dir_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            if (recursive) {
              await fs.ensureDir(dir_path)
            } else {
              await fs.mkdir(dir_path)
            }
            
            return {
              content: [{
                type: 'text',
                text: `Successfully created directory: ${dir_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error creating directory: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'delete_file': {
          const { file_path } = z.object({
            file_path: z.string().describe('Path to the file or directory to delete')
          }).parse(args)

          if (!this.isPathAllowed(file_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${file_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            const stats = await fs.stat(file_path)
            await fs.remove(file_path)
            
            return {
              content: [{
                type: 'text',
                text: `Successfully deleted ${stats.isDirectory() ? 'directory' : 'file'}: ${file_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error deleting: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'copy_file': {
          const { source_path, dest_path, overwrite = false } = z.object({
            source_path: z.string().describe('Source file/directory path'),
            dest_path: z.string().describe('Destination file/directory path'),
            overwrite: z.boolean().optional().describe('Overwrite destination if it exists')
          }).parse(args)

          if (!this.isPathAllowed(source_path) || !this.isPathAllowed(dest_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: Paths outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            await fs.copy(source_path, dest_path, { overwrite })
            
            return {
              content: [{
                type: 'text',
                text: `Successfully copied ${source_path} to ${dest_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error copying: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'move_file': {
          const { source_path, dest_path } = z.object({
            source_path: z.string().describe('Source file/directory path'),
            dest_path: z.string().describe('Destination file/directory path')
          }).parse(args)

          if (!this.isPathAllowed(source_path) || !this.isPathAllowed(dest_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: Paths outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            await fs.move(source_path, dest_path)
            
            return {
              content: [{
                type: 'text',
                text: `Successfully moved ${source_path} to ${dest_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error moving: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'get_file_info': {
          const { file_path } = z.object({
            file_path: z.string().describe('Path to get information about')
          }).parse(args)

          if (!this.isPathAllowed(file_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${file_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            const stats = await fs.stat(file_path)
            const mimeType = mime.lookup(file_path) || 'unknown'
            
            const info = [
              `Path: ${file_path}`,
              `Type: ${stats.isDirectory() ? 'Directory' : 'File'}`,
              `Size: ${stats.size} bytes`,
              `MIME Type: ${mimeType}`,
              `Created: ${stats.birthtime}`,
              `Modified: ${stats.mtime}`,
              `Accessed: ${stats.atime}`,
              `Permissions: ${stats.mode.toString(8)}`
            ]
            
            return {
              content: [{
                type: 'text',
                text: info.join('\\n')
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error getting file info: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'watch_directory': {
          const { dir_path, watch_id } = z.object({
            dir_path: z.string().describe('Directory path to watch'),
            watch_id: z.string().describe('Unique identifier for this watch')
          }).parse(args)

          if (!this.isPathAllowed(dir_path)) {
            return {
              content: [{
                type: 'text',
                text: `Access denied: ${dir_path} is outside allowed directories`
              }],
              isError: true
            }
          }

          try {
            // Stop existing watcher if it exists
            if (this.watchers.has(watch_id)) {
              await this.watchers.get(watch_id)?.close()
            }

            const watcher = chokidar.watch(dir_path, {
              ignoreInitial: true,
              persistent: true
            })

            watcher.on('all', (event, path) => {
              console.log(`[FILESYSTEM_MCP_WATCH] ${watch_id}: ${event} ${path}`)
            })

            this.watchers.set(watch_id, watcher)
            
            return {
              content: [{
                type: 'text',
                text: `Started watching ${dir_path} with ID: ${watch_id}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error starting watch: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'stop_watch': {
          const { watch_id } = z.object({
            watch_id: z.string().describe('Watch ID to stop')
          }).parse(args)

          try {
            const watcher = this.watchers.get(watch_id)
            if (!watcher) {
              return {
                content: [{
                  type: 'text',
                  text: `No active watch found with ID: ${watch_id}`
                }],
                isError: true
              }
            }

            await watcher.close()
            this.watchers.delete(watch_id)
            
            return {
              content: [{
                type: 'text',
                text: `Stopped watching with ID: ${watch_id}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error stopping watch: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        default:
          return {
            content: [{
              type: 'text',
              text: `Unknown tool: ${name}`
            }],
            isError: true
          }
      }
    })

    // List available tools
    this.server.setRequestHandler('tools/list', async () => {
      return {
        tools: [
          {
            name: 'read_file',
            description: 'Read the contents of a file',
            inputSchema: {
              type: 'object',
              properties: {
                file_path: {
                  type: 'string',
                  description: 'Path to the file to read'
                }
              },
              required: ['file_path']
            }
          },
          {
            name: 'write_file',
            description: 'Write content to a file',
            inputSchema: {
              type: 'object',
              properties: {
                file_path: {
                  type: 'string',
                  description: 'Path to the file to write'
                },
                content: {
                  type: 'string',
                  description: 'Content to write to the file'
                },
                create_dirs: {
                  type: 'boolean',
                  description: 'Create parent directories if they don\'t exist',
                  default: true
                }
              },
              required: ['file_path', 'content']
            }
          },
          {
            name: 'list_directory',
            description: 'List contents of a directory',
            inputSchema: {
              type: 'object',
              properties: {
                dir_path: {
                  type: 'string',
                  description: 'Path to the directory to list'
                },
                include_hidden: {
                  type: 'boolean',
                  description: 'Include hidden files/directories',
                  default: false
                },
                recursive: {
                  type: 'boolean',
                  description: 'List recursively',
                  default: false
                }
              },
              required: ['dir_path']
            }
          },
          {
            name: 'create_directory',
            description: 'Create a new directory',
            inputSchema: {
              type: 'object',
              properties: {
                dir_path: {
                  type: 'string',
                  description: 'Path to the directory to create'
                },
                recursive: {
                  type: 'boolean',
                  description: 'Create parent directories if they don\'t exist',
                  default: true
                }
              },
              required: ['dir_path']
            }
          },
          {
            name: 'delete_file',
            description: 'Delete a file or directory',
            inputSchema: {
              type: 'object',
              properties: {
                file_path: {
                  type: 'string',
                  description: 'Path to the file or directory to delete'
                }
              },
              required: ['file_path']
            }
          },
          {
            name: 'copy_file',
            description: 'Copy a file or directory',
            inputSchema: {
              type: 'object',
              properties: {
                source_path: {
                  type: 'string',
                  description: 'Source file/directory path'
                },
                dest_path: {
                  type: 'string',
                  description: 'Destination file/directory path'
                },
                overwrite: {
                  type: 'boolean',
                  description: 'Overwrite destination if it exists',
                  default: false
                }
              },
              required: ['source_path', 'dest_path']
            }
          },
          {
            name: 'move_file',
            description: 'Move/rename a file or directory',
            inputSchema: {
              type: 'object',
              properties: {
                source_path: {
                  type: 'string',
                  description: 'Source file/directory path'
                },
                dest_path: {
                  type: 'string',
                  description: 'Destination file/directory path'
                }
              },
              required: ['source_path', 'dest_path']
            }
          },
          {
            name: 'get_file_info',
            description: 'Get detailed information about a file or directory',
            inputSchema: {
              type: 'object',
              properties: {
                file_path: {
                  type: 'string',
                  description: 'Path to get information about'
                }
              },
              required: ['file_path']
            }
          },
          {
            name: 'watch_directory',
            description: 'Start watching a directory for changes',
            inputSchema: {
              type: 'object',
              properties: {
                dir_path: {
                  type: 'string',
                  description: 'Directory path to watch'
                },
                watch_id: {
                  type: 'string',
                  description: 'Unique identifier for this watch'
                }
              },
              required: ['dir_path', 'watch_id']
            }
          },
          {
            name: 'stop_watch',
            description: 'Stop watching a directory',
            inputSchema: {
              type: 'object',
              properties: {
                watch_id: {
                  type: 'string',
                  description: 'Watch ID to stop'
                }
              },
              required: ['watch_id']
            }
          }
        ]
      }
    })
  }

  /**
   * Setup MCP resources
   */
  private setupResources(): void {
    this.server.setRequestHandler('resources/list', async () => {
      return {
        resources: [
          {
            uri: 'filesystem://directory-tree',
            name: 'Directory Tree',
            description: 'Hierarchical view of allowed directories'
          }
        ]
      }
    })

    this.server.setRequestHandler('resources/read', async (request) => {
      const { uri } = request.params

      if (uri === 'filesystem://directory-tree') {
        try {
          const trees = await Promise.all(
            this.allowedPaths.map(async (allowedPath) => {
              const tree = await this.buildDirectoryTree(allowedPath, 2) // Max depth of 2
              return `${allowedPath}:\\n${tree}`
            })
          )

          return {
            contents: [{
              uri,
              mimeType: 'text/plain',
              text: trees.join('\\n\\n')
            }]
          }
        } catch (error) {
          return {
            contents: [{
              uri,
              mimeType: 'text/plain',
              text: `Error building directory tree: ${error instanceof Error ? error.message : 'Unknown error'}`
            }]
          }
        }
      }

      return {
        contents: [{
          uri,
          mimeType: 'text/plain',
          text: `Unknown resource: ${uri}`
        }]
      }
    })
  }

  /**
   * List directory contents
   */
  private async listDirectory(dirPath: string, includeHidden: boolean, recursive: boolean): Promise<string[]> {
    const items: string[] = []

    const processDirectory = async (currentPath: string, depth: number = 0): Promise<void> => {
      const entries = await fs.readdir(currentPath, { withFileTypes: true })
      const indent = '  '.repeat(depth)

      for (const entry of entries) {
        if (!includeHidden && entry.name.startsWith('.')) {
          continue
        }

        const fullPath = path.join(currentPath, entry.name)
        const relativePath = path.relative(dirPath, fullPath)
        
        if (entry.isDirectory()) {
          items.push(`${indent}📁 ${relativePath}/`)
          if (recursive && depth < 5) { // Limit recursion depth
            await processDirectory(fullPath, depth + 1)
          }
        } else {
          const stats = await fs.stat(fullPath)
          const size = this.formatFileSize(stats.size)
          const mimeType = mime.lookup(fullPath) || 'unknown'
          items.push(`${indent}📄 ${relativePath} (${size}, ${mimeType})`)
        }
      }
    }

    await processDirectory(dirPath)
    return items
  }

  /**
   * Build a directory tree representation
   */
  private async buildDirectoryTree(dirPath: string, maxDepth: number, currentDepth: number = 0): Promise<string> {
    if (currentDepth >= maxDepth) {
      return ''
    }

    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true })
      const items: string[] = []
      const indent = '  '.repeat(currentDepth)

      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue

        const fullPath = path.join(dirPath, entry.name)
        
        if (entry.isDirectory()) {
          items.push(`${indent}📁 ${entry.name}/`)
          if (currentDepth < maxDepth - 1) {
            const subtree = await this.buildDirectoryTree(fullPath, maxDepth, currentDepth + 1)
            if (subtree) {
              items.push(subtree)
            }
          }
        } else {
          items.push(`${indent}📄 ${entry.name}`)
        }
      }

      return items.join('\\n')
    } catch (error) {
      return `${indent}❌ Error reading directory: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }

  /**
   * Format file size in human readable format
   */
  private formatFileSize(bytes: number): string {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return '0 B'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`
  }

  /**
   * Start the MCP server
   */
  async start(): Promise<void> {
    const transport = new StdioServerTransport()
    await this.server.connect(transport)
    
    console.error(`File System MCP Server started`)
    console.error(`Allowed paths: ${this.allowedPaths.join(', ')}`)
  }

  /**
   * Cleanup watchers on exit
   */
  async cleanup(): Promise<void> {
    for (const [id, watcher] of this.watchers) {
      try {
        await watcher.close()
        console.error(`Closed watcher: ${id}`)
      } catch (error) {
        console.error(`Error closing watcher ${id}:`, error)
      }
    }
    this.watchers.clear()
  }
}

// Start the server
const server = new FileSystemMCPServer()

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down File System MCP Server...')
  await server.cleanup()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.error('Shutting down File System MCP Server...')
  await server.cleanup()
  process.exit(0)
})

// Start the server
server.start().catch((error) => {
  console.error('Failed to start File System MCP Server:', error)
  process.exit(1)
})