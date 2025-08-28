# Web Scraping MCP Server

A Model Context Protocol (MCP) server that provides comprehensive web scraping capabilities for Airi.

## Features

- **HTML Fetching**: Fetch raw HTML with optional JavaScript rendering via Playwright
- **Content Extraction**: Extract readable content using Mozilla Readability, CSS selectors, or full text
- **Screenshot Capture**: Take screenshots of web pages with customizable options
- **Link Extraction**: Extract and categorize internal/external links
- **Image Extraction**: Extract all images with metadata
- **Metadata Extraction**: Extract page metadata, Open Graph, Twitter Cards, and structured data
- **Rate Limiting**: Configurable rate limiting per domain
- **Robots.txt Compliance**: Automatic robots.txt checking
- **Domain Filtering**: Configurable domain allowlist for security

## Security Features

- **Domain Allowlist**: Restrict scraping to approved domains only
- **Robots.txt Respect**: Automatically checks and respects robots.txt files
- **Rate Limiting**: Prevents overwhelming target servers
- **User Agent**: Configurable, respectful user agent string
- **Timeout Protection**: Configurable timeouts prevent hanging requests

## Configuration

### Environment Variables

- `WEB_SCRAPING_ALLOWED_DOMAINS`: Comma-separated list of allowed domains (optional, defaults to all domains)
- `WEB_SCRAPING_RATE_LIMIT_MS`: Minimum milliseconds between requests per domain (default: 1000)
- `WEB_SCRAPING_USER_AGENT`: Custom user agent string (default: Airi-WebScraper)

Example:
```bash
export WEB_SCRAPING_ALLOWED_DOMAINS="example.com,news.example.com,api.example.com"
export WEB_SCRAPING_RATE_LIMIT_MS="2000"
export WEB_SCRAPING_USER_AGENT="Mozilla/5.0 (compatible; MyBot/1.0)"
```

## Available Tools

### Content Fetching
- `fetch_html` - Fetch raw HTML content (with optional JS rendering)
- `extract_content` - Extract readable content using various methods
- `screenshot` - Take page screenshots

### Data Extraction
- `extract_links` - Extract all links from a page
- `extract_images` - Extract all images with metadata
- `extract_metadata` - Extract page metadata, Open Graph, Twitter Cards, structured data

## Available Resources

- `web-scraping://config` - Current server configuration
- `web-scraping://rate-limits` - Rate limiting status for domains

## Content Extraction Methods

### 1. Readability (Default)
Uses Mozilla's Readability algorithm to extract clean, readable content:
```json
{
  "method": "readability"
}
```
- Best for articles and blog posts
- Automatically removes navigation, ads, and clutter
- Returns title and clean markdown content

### 2. CSS Selectors
Extract specific elements using CSS selectors:
```json
{
  "method": "css_selectors",
  "selectors": ["h1", ".content", "#main-article"]
}
```
- Precise control over extracted content
- Useful for structured data extraction
- Can extract multiple elements

### 3. Full Text
Extract all visible text content:
```json
{
  "method": "full_text"
}
```
- Gets all text content from the page
- Removes scripts, styles, and navigation
- Good for comprehensive content analysis

## Installation & Usage

### Dependencies Installation
```bash
# Install Node.js dependencies
npm install

# Install Playwright browsers
npx playwright install
```

### As Standalone Server
```bash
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
    "web-scraping": {
      "command": "node",
      "args": ["/path/to/airi-main/services/web-scraping-mcp/dist/index.js"],
      "env": {
        "WEB_SCRAPING_ALLOWED_DOMAINS": "example.com,github.com",
        "WEB_SCRAPING_RATE_LIMIT_MS": "2000"
      }
    }
  }
}
```

## Example Usage

```typescript
// Connect to the web scraping MCP server
await connectServer('node', ['/path/to/web-scraping-mcp/dist/index.js'])

// Extract readable content from an article
const article = await callTool('extract_content', {
  url: 'https://example.com/article',
  method: 'readability'
})

// Extract specific data using CSS selectors
const data = await callTool('extract_content', {
  url: 'https://example.com/products',
  method: 'css_selectors',
  selectors: ['.product-name', '.price', '.rating']
})

// Take a screenshot
await callTool('screenshot', {
  url: 'https://example.com',
  width: 1920,
  height: 1080,
  full_page: true
})

// Extract all links
const links = await callTool('extract_links', {
  url: 'https://example.com',
  filter_internal: true
})

// Get page metadata
const metadata = await callTool('extract_metadata', {
  url: 'https://example.com'
})
```

## Advanced Features

### JavaScript Rendering
For pages that require JavaScript execution:
```typescript
await callTool('fetch_html', {
  url: 'https://spa-example.com',
  wait_for_selector: '.dynamic-content',
  timeout: 30000
})
```

### Image Extraction
Extract all images with metadata:
```typescript
await callTool('extract_images', {
  url: 'https://gallery.example.com'
})
```
Returns image URLs, alt text, and title attributes.

### Metadata Extraction
Comprehensive metadata extraction:
```typescript
await callTool('extract_metadata', {
  url: 'https://example.com'
})
```
Extracts:
- Basic HTML metadata (title, description, keywords)
- Open Graph tags
- Twitter Card tags
- JSON-LD structured data

## Rate Limiting & Ethics

The server implements several ethical web scraping practices:

1. **Rate Limiting**: Configurable delays between requests to the same domain
2. **Robots.txt Compliance**: Automatically checks and respects robots.txt
3. **Respectful User Agent**: Identifies itself clearly with contact information
4. **Timeout Protection**: Prevents long-running requests that could impact servers
5. **Domain Filtering**: Allows restricting scraping to approved domains only

## Error Handling

The server provides detailed error messages for common issues:
- Domain not allowed
- Rate limit exceeded  
- Robots.txt denied access
- Network timeouts
- Invalid URLs
- CSS selector not found
- JavaScript rendering failures

## Browser Management

- Uses Playwright for JavaScript-heavy pages
- Automatically launches headless Chromium browser when needed
- Properly closes browser instances on shutdown
- Reuses browser instance across requests for efficiency

## Integration Notes

This MCP server is designed to work with the existing Airi MCP infrastructure:

1. **Tauri Integration**: Can be connected via the `tauri-plugin-mcp`
2. **UI Tools**: Compatible with the existing MCP tools in `packages/stage-ui/src/tools/mcp.ts`
3. **State Management**: Works with the MCP store in `packages/stage-ui/src/stores/mcp.ts`

## Use Cases

- **Content Analysis**: Extract and analyze web content
- **Research**: Gather information from multiple sources
- **Monitoring**: Track changes on web pages
- **Data Extraction**: Extract structured data from websites
- **SEO Analysis**: Extract metadata and structured data
- **Link Building**: Find relevant external links
- **Content Curation**: Extract readable articles for processing

## Legal & Ethical Considerations

- Always respect robots.txt files
- Implement appropriate rate limiting
- Don't overwhelm servers with requests
- Respect website terms of service
- Consider copyright and fair use policies
- Be transparent about your scraping activities