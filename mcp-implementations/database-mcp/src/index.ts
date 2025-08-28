#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import sqlite3 from 'sqlite3'
import pkg from 'pg'
import mysql from 'mysql2/promise'
import { MongoClient, Db } from 'mongodb'
import { createClient as createRedisClient } from 'redis'
import { format as formatSQL } from 'sql-formatter'
import createCsvWriter from 'csv-writer'
import * as csv from 'fast-csv'
import fs from 'fs'
import path from 'path'

const { Client: PgClient } = pkg

/**
 * Database connection configuration
 */
interface DatabaseConfig {
  type: 'sqlite' | 'postgresql' | 'mysql' | 'mongodb' | 'redis'
  name: string
  connection: any
  readOnly?: boolean
  allowedOperations?: string[]
}

/**
 * Database MCP Server
 * Provides secure database operations through MCP protocol
 */
class DatabaseMCPServer {
  private server: Server
  private databases: Map<string, DatabaseConfig> = new Map()
  private connections: Map<string, any> = new Map()

  constructor() {
    this.server = new Server(
      {
        name: 'database-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    )

    this.loadDatabaseConfigs()
    this.setupTools()
    this.setupResources()
  }

  /**
   * Load database configurations from environment variables
   */
  private loadDatabaseConfigs(): void {
    const configJson = process.env.DATABASE_MCP_CONFIGS
    if (!configJson) {
      console.error('No database configurations found. Set DATABASE_MCP_CONFIGS environment variable.')
      return
    }

    try {
      const configs = JSON.parse(configJson)
      for (const [name, config] of Object.entries(configs as Record<string, any>)) {
        this.databases.set(name, {
          type: config.type,
          name,
          connection: config.connection,
          readOnly: config.readOnly || false,
          allowedOperations: config.allowedOperations || ['SELECT', 'INSERT', 'UPDATE', 'DELETE']
        })
      }
      console.error(`Loaded ${this.databases.size} database configurations`)
    } catch (error) {
      console.error('Error parsing database configurations:', error)
    }
  }

  /**
   * Get database connection
   */
  private async getConnection(dbName: string): Promise<any> {
    if (this.connections.has(dbName)) {
      return this.connections.get(dbName)
    }

    const config = this.databases.get(dbName)
    if (!config) {
      throw new Error(`Database '${dbName}' not found`)
    }

    let connection: any

    switch (config.type) {
      case 'sqlite': {
        connection = new sqlite3.Database(config.connection.path)
        break
      }

      case 'postgresql': {
        connection = new PgClient(config.connection)
        await connection.connect()
        break
      }

      case 'mysql': {
        connection = await mysql.createConnection(config.connection)
        break
      }

      case 'mongodb': {
        const client = new MongoClient(config.connection.uri)
        await client.connect()
        connection = client.db(config.connection.database)
        break
      }

      case 'redis': {
        connection = createRedisClient(config.connection)
        await connection.connect()
        break
      }

      default:
        throw new Error(`Unsupported database type: ${config.type}`)
    }

    this.connections.set(dbName, connection)
    return connection
  }

  /**
   * Check if operation is allowed
   */
  private isOperationAllowed(dbName: string, operation: string): boolean {
    const config = this.databases.get(dbName)
    if (!config) return false
    
    // Extract operation from SQL query
    const sqlOperation = operation.trim().split(' ')[0].toUpperCase()
    
    if (config.readOnly && !['SELECT', 'SHOW', 'DESCRIBE', 'EXPLAIN'].includes(sqlOperation)) {
      return false
    }

    return config.allowedOperations?.includes(sqlOperation) || false
  }

  /**
   * Setup MCP tools
   */
  private setupTools(): void {
    this.server.setRequestHandler('tools/call', async (request) => {
      const { name, arguments: args } = request.params

      switch (name) {
        case 'list_databases': {
          const databases = Array.from(this.databases.entries()).map(([name, config]) => ({
            name,
            type: config.type,
            readOnly: config.readOnly,
            allowedOperations: config.allowedOperations
          }))

          return {
            content: [{
              type: 'text',
              text: `Available databases:\\n\\n${JSON.stringify(databases, null, 2)}`
            }]
          }
        }

        case 'execute_sql': {
          const { database, query, params = [] } = z.object({
            database: z.string().describe('Database name to execute query against'),
            query: z.string().describe('SQL query to execute'),
            params: z.array(z.any()).optional().describe('Query parameters')
          }).parse(args)

          if (!this.isOperationAllowed(database, query)) {
            return {
              content: [{
                type: 'text',
                text: `Operation not allowed for database '${database}'`
              }],
              isError: true
            }
          }

          try {
            const connection = await this.getConnection(database)
            const config = this.databases.get(database)!
            let result: any

            switch (config.type) {
              case 'sqlite': {
                result = await this.executeSQLite(connection, query, params)
                break
              }

              case 'postgresql': {
                const queryResult = await connection.query(query, params)
                result = {
                  rows: queryResult.rows,
                  rowCount: queryResult.rowCount
                }
                break
              }

              case 'mysql': {
                const [rows, fields] = await connection.execute(query, params)
                result = {
                  rows: Array.isArray(rows) ? rows : [rows],
                  rowCount: Array.isArray(rows) ? rows.length : 1,
                  fields: fields?.map((f: any) => f.name)
                }
                break
              }

              default:
                throw new Error(`SQL execution not supported for ${config.type}`)
            }

            // Format results
            const formattedQuery = formatSQL(query, {
              language: 'sql',
              tabWidth: 2,
              keywordCase: 'upper'
            })

            let resultText = `Query executed successfully:\\n\\n${formattedQuery}\\n\\n`
            resultText += `Rows affected/returned: ${result.rowCount || result.rows?.length || 0}\\n\\n`

            if (result.rows && result.rows.length > 0) {
              // Show first few rows as preview
              const preview = result.rows.slice(0, 10)
              resultText += `Results (showing first ${preview.length} rows):\\n`
              resultText += JSON.stringify(preview, null, 2)
              
              if (result.rows.length > 10) {
                resultText += `\\n\\n... and ${result.rows.length - 10} more rows`
              }
            }

            return {
              content: [{
                type: 'text',
                text: resultText
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `SQL execution error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'list_tables': {
          const { database } = z.object({
            database: z.string().describe('Database name to list tables from')
          }).parse(args)

          try {
            const connection = await this.getConnection(database)
            const config = this.databases.get(database)!
            let tables: string[]

            switch (config.type) {
              case 'sqlite': {
                const result = await this.executeSQLite(connection, 
                  "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'", [])
                tables = result.rows.map((row: any) => row.name)
                break
              }

              case 'postgresql': {
                const result = await connection.query(
                  "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
                )
                tables = result.rows.map((row: any) => row.table_name)
                break
              }

              case 'mysql': {
                const [rows] = await connection.execute('SHOW TABLES')
                tables = (rows as any[]).map(row => Object.values(row)[0] as string)
                break
              }

              case 'mongodb': {
                tables = await connection.listCollections().toArray().then((collections: any[]) =>
                  collections.map(c => c.name)
                )
                break
              }

              default:
                throw new Error(`List tables not supported for ${config.type}`)
            }

            return {
              content: [{
                type: 'text',
                text: `Tables in '${database}':\\n\\n${tables.map(t => `• ${t}`).join('\\n')}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error listing tables: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'describe_table': {
          const { database, table } = z.object({
            database: z.string().describe('Database name'),
            table: z.string().describe('Table name to describe')
          }).parse(args)

          try {
            const connection = await this.getConnection(database)
            const config = this.databases.get(database)!
            let schema: any

            switch (config.type) {
              case 'sqlite': {
                schema = await this.executeSQLite(connection, `PRAGMA table_info(${table})`, [])
                break
              }

              case 'postgresql': {
                const result = await connection.query(`
                  SELECT column_name, data_type, is_nullable, column_default 
                  FROM information_schema.columns 
                  WHERE table_name = $1 ORDER BY ordinal_position
                `, [table])
                schema = { rows: result.rows }
                break
              }

              case 'mysql': {
                const [rows] = await connection.execute(`DESCRIBE ${table}`)
                schema = { rows }
                break
              }

              case 'mongodb': {
                // Get sample documents to infer schema
                const sample = await connection.collection(table).findOne()
                schema = { sample }
                break
              }

              default:
                throw new Error(`Describe table not supported for ${config.type}`)
            }

            return {
              content: [{
                type: 'text',
                text: `Schema for table '${table}' in '${database}':\\n\\n${JSON.stringify(schema, null, 2)}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error describing table: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'export_to_csv': {
          const { database, query, filename, params = [] } = z.object({
            database: z.string().describe('Database name'),
            query: z.string().describe('SELECT query to export'),
            filename: z.string().describe('CSV filename to create'),
            params: z.array(z.any()).optional().describe('Query parameters')
          }).parse(args)

          if (!query.trim().toUpperCase().startsWith('SELECT')) {
            return {
              content: [{
                type: 'text',
                text: 'Only SELECT queries are allowed for CSV export'
              }],
              isError: true
            }
          }

          try {
            const connection = await this.getConnection(database)
            const config = this.databases.get(database)!
            let result: any

            switch (config.type) {
              case 'sqlite': {
                result = await this.executeSQLite(connection, query, params)
                break
              }

              case 'postgresql': {
                const queryResult = await connection.query(query, params)
                result = { rows: queryResult.rows }
                break
              }

              case 'mysql': {
                const [rows] = await connection.execute(query, params)
                result = { rows: Array.isArray(rows) ? rows : [rows] }
                break
              }

              default:
                throw new Error(`CSV export not supported for ${config.type}`)
            }

            if (!result.rows || result.rows.length === 0) {
              return {
                content: [{
                  type: 'text',
                  text: 'No data to export'
                }]
              }
            }

            // Write to CSV
            const headers = Object.keys(result.rows[0])
            const csvWriter = createCsvWriter.createObjectCsvWriter({
              path: filename,
              header: headers.map(h => ({ id: h, title: h }))
            })

            await csvWriter.writeRecords(result.rows)

            return {
              content: [{
                type: 'text',
                text: `Successfully exported ${result.rows.length} rows to '${filename}'`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `CSV export error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'import_from_csv': {
          const { database, table, filename, create_table = true, truncate = false } = z.object({
            database: z.string().describe('Database name'),
            table: z.string().describe('Target table name'),
            filename: z.string().describe('CSV filename to import'),
            create_table: z.boolean().optional().describe('Create table if it doesn\'t exist'),
            truncate: z.boolean().optional().describe('Truncate table before import')
          }).parse(args)

          if (!this.isOperationAllowed(database, 'INSERT')) {
            return {
              content: [{
                type: 'text',
                text: `INSERT operation not allowed for database '${database}'`
              }],
              isError: true
            }
          }

          try {
            if (!fs.existsSync(filename)) {
              throw new Error(`File '${filename}' does not exist`)
            }

            const connection = await this.getConnection(database)
            const config = this.databases.get(database)!

            // Read CSV file
            const records: any[] = []
            await new Promise((resolve, reject) => {
              fs.createReadStream(filename)
                .pipe(csv.parse({ headers: true }))
                .on('data', (data: any) => records.push(data))
                .on('end', resolve)
                .on('error', reject)
            })

            if (records.length === 0) {
              return {
                content: [{
                  type: 'text',
                  text: 'No data found in CSV file'
                }]
              }
            }

            // Get headers from first record
            const headers = Object.keys(records[0])
            let importCount = 0

            switch (config.type) {
              case 'sqlite': {
                if (create_table) {
                  const createTableSQL = `CREATE TABLE IF NOT EXISTS ${table} (${headers.map(h => `${h} TEXT`).join(', ')})`
                  await this.executeSQLite(connection, createTableSQL, [])
                }

                if (truncate) {
                  await this.executeSQLite(connection, `DELETE FROM ${table}`, [])
                }

                // Insert records
                const insertSQL = `INSERT INTO ${table} (${headers.join(', ')}) VALUES (${headers.map(() => '?').join(', ')})`
                
                for (const record of records) {
                  const values = headers.map(h => record[h])
                  await this.executeSQLite(connection, insertSQL, values)
                  importCount++
                }
                break
              }

              case 'postgresql': {
                if (create_table) {
                  const createTableSQL = `CREATE TABLE IF NOT EXISTS ${table} (${headers.map(h => `${h} TEXT`).join(', ')})`
                  await connection.query(createTableSQL)
                }

                if (truncate) {
                  await connection.query(`DELETE FROM ${table}`)
                }

                // Insert records
                for (const record of records) {
                  const values = headers.map(h => record[h])
                  const placeholders = headers.map((_, i) => `$${i + 1}`).join(', ')
                  const insertSQL = `INSERT INTO ${table} (${headers.join(', ')}) VALUES (${placeholders})`
                  await connection.query(insertSQL, values)
                  importCount++
                }
                break
              }

              case 'mysql': {
                if (create_table) {
                  const createTableSQL = `CREATE TABLE IF NOT EXISTS ${table} (${headers.map(h => `${h} TEXT`).join(', ')})`
                  await connection.execute(createTableSQL)
                }

                if (truncate) {
                  await connection.execute(`DELETE FROM ${table}`)
                }

                // Insert records
                const insertSQL = `INSERT INTO ${table} (${headers.join(', ')}) VALUES (${headers.map(() => '?').join(', ')})`
                
                for (const record of records) {
                  const values = headers.map(h => record[h])
                  await connection.execute(insertSQL, values)
                  importCount++
                }
                break
              }

              default:
                throw new Error(`CSV import not supported for ${config.type}`)
            }

            return {
              content: [{
                type: 'text',
                text: `Successfully imported ${importCount} records from '${filename}' into table '${table}'`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `CSV import error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'backup_database': {
          const { database, filename } = z.object({
            database: z.string().describe('Database name to backup'),
            filename: z.string().describe('Backup filename')
          }).parse(args)

          try {
            const connection = await this.getConnection(database)
            const config = this.databases.get(database)!

            switch (config.type) {
              case 'sqlite': {
                // For SQLite, copy the database file
                if (config.connection.path !== ':memory:') {
                  fs.copyFileSync(config.connection.path, filename)
                  return {
                    content: [{
                      type: 'text',
                      text: `SQLite database backed up to '${filename}'`
                    }]
                  }
                } else {
                  throw new Error('Cannot backup in-memory SQLite database')
                }
              }

              default:
                throw new Error(`Backup not implemented for ${config.type}`)
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Backup error: ${error instanceof Error ? error.message : 'Unknown error'}`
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
            name: 'list_databases',
            description: 'List all configured databases',
            inputSchema: {
              type: 'object',
              properties: {},
              required: []
            }
          },
          {
            name: 'execute_sql',
            description: 'Execute a SQL query against a database',
            inputSchema: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  description: 'Database name to execute query against'
                },
                query: {
                  type: 'string',
                  description: 'SQL query to execute'
                },
                params: {
                  type: 'array',
                  items: {},
                  description: 'Query parameters for prepared statements'
                }
              },
              required: ['database', 'query']
            }
          },
          {
            name: 'list_tables',
            description: 'List all tables in a database',
            inputSchema: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  description: 'Database name to list tables from'
                }
              },
              required: ['database']
            }
          },
          {
            name: 'describe_table',
            description: 'Get schema information for a table',
            inputSchema: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  description: 'Database name'
                },
                table: {
                  type: 'string',
                  description: 'Table name to describe'
                }
              },
              required: ['database', 'table']
            }
          },
          {
            name: 'export_to_csv',
            description: 'Export query results to CSV file',
            inputSchema: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  description: 'Database name'
                },
                query: {
                  type: 'string',
                  description: 'SELECT query to export'
                },
                filename: {
                  type: 'string',
                  description: 'CSV filename to create'
                },
                params: {
                  type: 'array',
                  items: {},
                  description: 'Query parameters'
                }
              },
              required: ['database', 'query', 'filename']
            }
          },
          {
            name: 'import_from_csv',
            description: 'Import CSV data into a table',
            inputSchema: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  description: 'Database name'
                },
                table: {
                  type: 'string',
                  description: 'Target table name'
                },
                filename: {
                  type: 'string',
                  description: 'CSV filename to import'
                },
                create_table: {
                  type: 'boolean',
                  description: 'Create table if it doesn\'t exist',
                  default: true
                },
                truncate: {
                  type: 'boolean',
                  description: 'Truncate table before import',
                  default: false
                }
              },
              required: ['database', 'table', 'filename']
            }
          },
          {
            name: 'backup_database',
            description: 'Create a backup of the database',
            inputSchema: {
              type: 'object',
              properties: {
                database: {
                  type: 'string',
                  description: 'Database name to backup'
                },
                filename: {
                  type: 'string',
                  description: 'Backup filename'
                }
              },
              required: ['database', 'filename']
            }
          }
        ]
      }
    })
  }

  /**
   * Execute SQLite query with Promise wrapper
   */
  private async executeSQLite(db: sqlite3.Database, query: string, params: any[]): Promise<{ rows: any[], rowCount: number }> {
    return new Promise((resolve, reject) => {
      const isSelect = query.trim().toUpperCase().startsWith('SELECT')
      
      if (isSelect) {
        db.all(query, params, (err, rows) => {
          if (err) reject(err)
          else resolve({ rows, rowCount: rows.length })
        })
      } else {
        db.run(query, params, function(err) {
          if (err) reject(err)
          else resolve({ rows: [], rowCount: this.changes })
        })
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
            uri: 'database://configuration',
            name: 'Database Configuration',
            description: 'List of all configured databases and their settings'
          },
          {
            uri: 'database://connections',
            name: 'Active Connections',
            description: 'Current database connection status'
          }
        ]
      }
    })

    this.server.setRequestHandler('resources/read', async (request) => {
      const { uri } = request.params

      if (uri === 'database://configuration') {
        const configs = Array.from(this.databases.entries()).map(([name, config]) => ({
          name,
          type: config.type,
          readOnly: config.readOnly,
          allowedOperations: config.allowedOperations,
          connected: this.connections.has(name)
        }))

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(configs, null, 2)
          }]
        }
      }

      if (uri === 'database://connections') {
        const connections = Array.from(this.connections.keys()).map(name => ({
          name,
          type: this.databases.get(name)?.type,
          connected: true
        }))

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(connections, null, 2)
          }]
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
   * Start the MCP server
   */
  async start(): Promise<void> {
    const transport = new StdioServerTransport()
    await this.server.connect(transport)
    
    console.error(`Database MCP Server started`)
    console.error(`Configured databases: ${Array.from(this.databases.keys()).join(', ')}`)
  }

  /**
   * Cleanup connections on exit
   */
  async cleanup(): Promise<void> {
    for (const [name, connection] of this.connections) {
      try {
        const config = this.databases.get(name)!
        
        switch (config.type) {
          case 'sqlite':
            connection.close()
            break
          case 'postgresql':
            await connection.end()
            break
          case 'mysql':
            await connection.end()
            break
          case 'mongodb':
            await connection.client.close()
            break
          case 'redis':
            await connection.quit()
            break
        }
        
        console.error(`Closed connection: ${name}`)
      } catch (error) {
        console.error(`Error closing connection ${name}:`, error)
      }
    }
    this.connections.clear()
  }
}

// Start the server
const server = new DatabaseMCPServer()

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down Database MCP Server...')
  await server.cleanup()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.error('Shutting down Database MCP Server...')
  await server.cleanup()
  process.exit(0)
})

// Start the server
server.start().catch((error) => {
  console.error('Failed to start Database MCP Server:', error)
  process.exit(1)
})