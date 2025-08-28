# Database MCP Server

A Model Context Protocol (MCP) server that provides secure database operations for Airi across multiple database types.

## Features

- **Multi-Database Support**: SQLite, PostgreSQL, MySQL, MongoDB, Redis
- **SQL Operations**: Execute SELECT, INSERT, UPDATE, DELETE queries with parameterization
- **Schema Exploration**: List tables, describe table schemas
- **Data Import/Export**: CSV import and export functionality
- **Database Backup**: Backup database files (SQLite)
- **Security**: Read-only mode, operation allowlists, parameterized queries
- **Connection Management**: Automatic connection pooling and cleanup

## Supported Databases

### SQLite
- File-based and in-memory databases
- Full CRUD operations
- Schema introspection
- Database backups

### PostgreSQL
- Full SQL support with parameterized queries
- Schema introspection via information_schema
- Transaction support
- Connection pooling

### MySQL/MariaDB
- Full SQL support with prepared statements
- SHOW and DESCRIBE commands
- Schema introspection
- Connection pooling

### MongoDB
- Collection listing and document operations
- Schema inference from sample documents
- Flexible document queries
- Aggregation pipeline support

### Redis
- Key-value operations
- Data structure commands
- Connection management
- Pub/Sub support

## Security Features

- **Read-Only Mode**: Restrict databases to SELECT operations only
- **Operation Allowlists**: Configure which SQL operations are permitted
- **Parameterized Queries**: Prevent SQL injection attacks
- **Connection Isolation**: Separate connections per database
- **Schema Validation**: Validate operations against database schema

## Configuration

### Environment Variables

- `DATABASE_MCP_CONFIGS`: JSON configuration for all databases

Example configuration:
```json
{
  "main_db": {
    "type": "sqlite",
    "connection": {
      "path": "/path/to/database.db"
    },
    "readOnly": false,
    "allowedOperations": ["SELECT", "INSERT", "UPDATE", "DELETE"]
  },
  "analytics": {
    "type": "postgresql",
    "connection": {
      "host": "localhost",
      "port": 5432,
      "database": "analytics",
      "user": "username",
      "password": "password"
    },
    "readOnly": true,
    "allowedOperations": ["SELECT"]
  },
  "cache": {
    "type": "redis",
    "connection": {
      "host": "localhost",
      "port": 6379,
      "password": "password"
    }
  },
  "logs": {
    "type": "mongodb",
    "connection": {
      "uri": "mongodb://localhost:27017",
      "database": "logs"
    }
  }
}
```

Set the environment variable:
```bash
export DATABASE_MCP_CONFIGS='{"main_db":{"type":"sqlite","connection":{"path":"./data.db"}}}'
```

## Available Tools

### Database Management
- `list_databases` - List all configured databases
- `list_tables` - List tables in a database
- `describe_table` - Get table schema information
- `backup_database` - Create database backups (SQLite)

### Data Operations
- `execute_sql` - Execute SQL queries with parameters
- `export_to_csv` - Export query results to CSV
- `import_from_csv` - Import CSV data into tables

## Available Resources

- `database://configuration` - Database configurations and status
- `database://connections` - Active database connections

## Installation & Usage

### Dependencies Installation
```bash
npm install
```

### As Standalone Server
```bash
# Build
npm run build

# Set configuration
export DATABASE_MCP_CONFIGS='{"mydb":{"type":"sqlite","connection":{"path":"./test.db"}}}'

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
    "database": {
      "command": "node",
      "args": ["/path/to/airi-main/services/database-mcp/dist/index.js"],
      "env": {
        "DATABASE_MCP_CONFIGS": "{\"mydb\":{\"type\":\"sqlite\",\"connection\":{\"path\":\"./data.db\"}}}"
      }
    }
  }
}
```

## Example Usage

```typescript
// Connect to the database MCP server
await connectServer('node', ['/path/to/database-mcp/dist/index.js'])

// List available databases
const databases = await callTool('list_databases', {})

// Execute a query
const result = await callTool('execute_sql', {
  database: 'main_db',
  query: 'SELECT * FROM users WHERE age > ?',
  params: [18]
})

// List tables
const tables = await callTool('list_tables', {
  database: 'main_db'
})

// Get table schema
const schema = await callTool('describe_table', {
  database: 'main_db',
  table: 'users'
})

// Export data to CSV
await callTool('export_to_csv', {
  database: 'main_db',
  query: 'SELECT * FROM users',
  filename: 'users_export.csv'
})

// Import data from CSV
await callTool('import_from_csv', {
  database: 'main_db',
  table: 'new_users',
  filename: 'users_import.csv',
  create_table: true
})
```

## Database-Specific Examples

### SQLite Operations
```typescript
// Create a table
await callTool('execute_sql', {
  database: 'sqlite_db',
  query: 'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, email TEXT)'
})

// Insert data
await callTool('execute_sql', {
  database: 'sqlite_db',
  query: 'INSERT INTO users (name, email) VALUES (?, ?)',
  params: ['John Doe', 'john@example.com']
})
```

### PostgreSQL Operations
```typescript
// Complex query with joins
await callTool('execute_sql', {
  database: 'postgres_db',
  query: `
    SELECT u.name, COUNT(o.id) as order_count 
    FROM users u 
    LEFT JOIN orders o ON u.id = o.user_id 
    WHERE u.created_at > $1 
    GROUP BY u.id, u.name
  `,
  params: ['2024-01-01']
})
```

### MongoDB Operations
```typescript
// Note: MongoDB operations would require custom implementation
// as it doesn't use SQL. This would be a future enhancement.
```

### MySQL Operations
```typescript
// Show table status
await callTool('execute_sql', {
  database: 'mysql_db',
  query: 'SHOW TABLE STATUS LIKE ?',
  params: ['users']
})
```

## Data Import/Export

### CSV Export
Export query results to CSV with headers:
```typescript
await callTool('export_to_csv', {
  database: 'main_db',
  query: 'SELECT id, name, email, created_at FROM users ORDER BY created_at DESC',
  filename: 'user_report.csv'
})
```

### CSV Import
Import CSV data with automatic table creation:
```typescript
await callTool('import_from_csv', {
  database: 'main_db',
  table: 'imported_users',
  filename: 'users.csv',
  create_table: true,
  truncate: false
})
```

## Security Best Practices

### Read-Only Databases
Configure sensitive databases as read-only:
```json
{
  "production_db": {
    "type": "postgresql",
    "connection": {...},
    "readOnly": true,
    "allowedOperations": ["SELECT"]
  }
}
```

### Operation Restrictions
Limit available operations per database:
```json
{
  "reporting_db": {
    "type": "mysql",
    "connection": {...},
    "allowedOperations": ["SELECT", "SHOW", "DESCRIBE"]
  }
}
```

### Parameterized Queries
Always use parameterized queries to prevent SQL injection:
```typescript
// Good
await callTool('execute_sql', {
  database: 'main_db',
  query: 'SELECT * FROM users WHERE id = ?',
  params: [userId]
})

// Bad - vulnerable to SQL injection
// query: `SELECT * FROM users WHERE id = ${userId}`
```

## Error Handling

The server provides detailed error messages for common issues:
- Database connection failures
- Invalid SQL syntax
- Permission denied operations
- Table/column not found
- Type conversion errors
- File I/O errors during import/export

## Connection Management

- **Automatic Reconnection**: Connections are established on first use
- **Connection Pooling**: Reuses connections across requests
- **Graceful Shutdown**: Properly closes all connections on exit
- **Error Recovery**: Handles connection drops and timeouts

## Performance Considerations

- **Connection Reuse**: Connections are cached and reused
- **Query Preparation**: Uses prepared statements where possible
- **Result Streaming**: Large result sets are handled efficiently
- **Memory Management**: Proper cleanup of resources

## Integration Notes

This MCP server is designed to work with the existing Airi MCP infrastructure:

1. **Tauri Integration**: Can be connected via the `tauri-plugin-mcp`
2. **UI Tools**: Compatible with the existing MCP tools in `packages/stage-ui/src/tools/mcp.ts`
3. **State Management**: Works with the MCP store in `packages/stage-ui/src/stores/mcp.ts`

## Use Cases

- **Data Analysis**: Query databases for insights and reports
- **Data Migration**: Move data between different database systems
- **Backup & Recovery**: Create and restore database backups
- **ETL Operations**: Extract, transform, and load data
- **Schema Management**: Explore and document database schemas
- **Reporting**: Generate CSV reports from database queries
- **Data Validation**: Verify data integrity and consistency

## Future Enhancements

- **MongoDB Query Builder**: Visual query builder for MongoDB
- **Database Migrations**: Schema migration tools
- **Query Performance Analysis**: EXPLAIN plan analysis
- **Connection Health Monitoring**: Connection status and metrics
- **Bulk Operations**: Optimized bulk insert/update operations
- **Transaction Management**: Explicit transaction control
- **Database Replication**: Support for read replicas