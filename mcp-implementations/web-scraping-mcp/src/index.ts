#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import axios from 'axios'
import * as cheerio from 'cheerio'
import { JSDOM } from 'jsdom'
import { Readability } from '@mozilla/readability'
import TurndownService from 'turndown'
import robotsParser from 'robots-parser'
import { Browser, chromium, firefox, webkit } from 'playwright'

/**
 * Web Scraping MCP Server
 * Provides comprehensive web scraping capabilities through MCP protocol
 */
class WebScrapingMCPServer {
  private server: Server
  private browser: Browser | null = null
  private turndownService: TurndownService
  private allowedDomains: Set<string> = new Set()
  private rateLimitMap: Map<string, number> = new Map()
  private userAgent: string

  constructor() {
    this.server = new Server(
      {
        name: 'web-scraping-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    )

    // Configure markdown converter
    this.turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced'
    })

    // Configure allowed domains (can be set via environment)
    const allowedDomainsEnv = process.env.WEB_SCRAPING_ALLOWED_DOMAINS
    if (allowedDomainsEnv) {
      allowedDomainsEnv.split(',').forEach(domain => {
        this.allowedDomains.add(domain.trim().toLowerCase())
      })
    }

    this.userAgent = process.env.WEB_SCRAPING_USER_AGENT || 
      'Mozilla/5.0 (compatible; Airi-WebScraper/1.0; +https://github.com/moeru-ai/airi)'

    this.setupTools()
    this.setupResources()
  }

  /**
   * Check if a domain is allowed for scraping
   */
  private isDomainAllowed(url: string): boolean {
    if (this.allowedDomains.size === 0) return true // No restrictions if not configured
    
    try {
      const domain = new URL(url).hostname.toLowerCase()
      return this.allowedDomains.has(domain) || 
             Array.from(this.allowedDomains).some(allowed => domain.endsWith(`.${allowed}`))
    } catch {
      return false
    }
  }

  /**
   * Rate limiting check
   */
  private checkRateLimit(domain: string): boolean {
    const now = Date.now()
    const lastRequest = this.rateLimitMap.get(domain) || 0
    const minInterval = parseInt(process.env.WEB_SCRAPING_RATE_LIMIT_MS || '1000')
    
    if (now - lastRequest < minInterval) {
      return false
    }
    
    this.rateLimitMap.set(domain, now)
    return true
  }

  /**
   * Check robots.txt compliance
   */
  private async checkRobotsTxt(url: string): Promise<boolean> {
    try {
      const baseUrl = new URL(url)
      const robotsUrl = `${baseUrl.protocol}//${baseUrl.host}/robots.txt`
      
      const response = await axios.get(robotsUrl, {
        timeout: 5000,
        headers: { 'User-Agent': this.userAgent }
      })
      
      const robots = robotsParser(robotsUrl, response.data)
      return robots.isAllowed(url, this.userAgent)
    } catch {
      // If robots.txt is not accessible, assume allowed
      return true
    }
  }

  /**
   * Setup MCP tools
   */
  private setupTools(): void {
    this.server.setRequestHandler('tools/call', async (request) => {
      const { name, arguments: args } = request.params

      switch (name) {
        case 'fetch_html': {
          const { url, wait_for_selector, timeout = 30000 } = z.object({
            url: z.string().url().describe('URL to fetch'),
            wait_for_selector: z.string().optional().describe('CSS selector to wait for before returning'),
            timeout: z.number().optional().describe('Timeout in milliseconds')
          }).parse(args)

          if (!this.isDomainAllowed(url)) {
            return {
              content: [{
                type: 'text',
                text: `Domain not allowed: ${new URL(url).hostname}`
              }],
              isError: true
            }
          }

          const domain = new URL(url).hostname
          if (!this.checkRateLimit(domain)) {
            return {
              content: [{
                type: 'text',
                text: `Rate limit exceeded for domain: ${domain}`
              }],
              isError: true
            }
          }

          if (!(await this.checkRobotsTxt(url))) {
            return {
              content: [{
                type: 'text',
                text: `Access denied by robots.txt: ${url}`
              }],
              isError: true
            }
          }

          try {
            let html: string

            if (wait_for_selector) {
              // Use Playwright for dynamic content
              if (!this.browser) {
                this.browser = await chromium.launch({ headless: true })
              }
              
              const page = await this.browser.newPage({
                userAgent: this.userAgent
              })
              
              await page.goto(url, { waitUntil: 'networkidle', timeout })
              
              if (wait_for_selector) {
                await page.waitForSelector(wait_for_selector, { timeout })
              }
              
              html = await page.content()
              await page.close()
            } else {
              // Use axios for static content
              const response = await axios.get(url, {
                timeout,
                headers: {
                  'User-Agent': this.userAgent,
                  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
                }
              })
              html = response.data
            }

            return {
              content: [{
                type: 'text',
                text: html
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error fetching HTML: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'extract_content': {
          const { url, method = 'readability', selectors, timeout = 30000 } = z.object({
            url: z.string().url().describe('URL to extract content from'),
            method: z.enum(['readability', 'css_selectors', 'full_text']).optional().describe('Extraction method'),
            selectors: z.array(z.string()).optional().describe('CSS selectors for extraction'),
            timeout: z.number().optional().describe('Timeout in milliseconds')
          }).parse(args)

          if (!this.isDomainAllowed(url)) {
            return {
              content: [{
                type: 'text',
                text: `Domain not allowed: ${new URL(url).hostname}`
              }],
              isError: true
            }
          }

          const domain = new URL(url).hostname
          if (!this.checkRateLimit(domain)) {
            return {
              content: [{
                type: 'text',
                text: `Rate limit exceeded for domain: ${domain}`
              }],
              isError: true
            }
          }

          try {
            // Fetch HTML
            const response = await axios.get(url, {
              timeout,
              headers: {
                'User-Agent': this.userAgent,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
              }
            })

            let extractedContent: string

            switch (method) {
              case 'readability': {
                const dom = new JSDOM(response.data, { url })
                const reader = new Readability(dom.window.document)
                const article = reader.parse()
                
                if (!article) {
                  extractedContent = 'No readable content found'
                } else {
                  extractedContent = `Title: ${article.title}\\n\\n${this.turndownService.turndown(article.content)}`
                }
                break
              }

              case 'css_selectors': {
                if (!selectors || selectors.length === 0) {
                  return {
                    content: [{
                      type: 'text',
                      text: 'CSS selectors required for css_selectors method'
                    }],
                    isError: true
                  }
                }

                const $ = cheerio.load(response.data)
                const results: string[] = []

                for (const selector of selectors) {
                  const elements = $(selector)
                  if (elements.length > 0) {
                    elements.each((_, element) => {
                      const text = $(element).text().trim()
                      if (text) {
                        results.push(`[${selector}] ${text}`)
                      }
                    })
                  } else {
                    results.push(`[${selector}] No elements found`)
                  }
                }

                extractedContent = results.join('\\n\\n')
                break
              }

              case 'full_text': {
                const $ = cheerio.load(response.data)
                $('script, style, nav, header, footer').remove()
                extractedContent = $('body').text().replace(/\\s+/g, ' ').trim()
                break
              }

              default:
                extractedContent = 'Unknown extraction method'
            }

            return {
              content: [{
                type: 'text',
                text: extractedContent
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error extracting content: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'screenshot': {
          const { url, width = 1280, height = 720, full_page = false, wait_for_selector, timeout = 30000 } = z.object({
            url: z.string().url().describe('URL to screenshot'),
            width: z.number().optional().describe('Viewport width'),
            height: z.number().optional().describe('Viewport height'),
            full_page: z.boolean().optional().describe('Capture full page'),
            wait_for_selector: z.string().optional().describe('CSS selector to wait for'),
            timeout: z.number().optional().describe('Timeout in milliseconds')
          }).parse(args)

          if (!this.isDomainAllowed(url)) {
            return {
              content: [{
                type: 'text',
                text: `Domain not allowed: ${new URL(url).hostname}`
              }],
              isError: true
            }
          }

          try {
            if (!this.browser) {
              this.browser = await chromium.launch({ headless: true })
            }

            const page = await this.browser.newPage({
              viewport: { width, height },
              userAgent: this.userAgent
            })

            await page.goto(url, { waitUntil: 'networkidle', timeout })

            if (wait_for_selector) {
              await page.waitForSelector(wait_for_selector, { timeout: 10000 })
            }

            const screenshot = await page.screenshot({
              fullPage: full_page,
              type: 'png'
            })

            await page.close()

            return {
              content: [{
                type: 'text',
                text: `Screenshot captured successfully (${screenshot.length} bytes)`
              }],
              // Note: In a real implementation, you'd want to return the image data
              // This would require extending the MCP protocol to handle binary data
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error taking screenshot: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'extract_links': {
          const { url, filter_internal = false, timeout = 30000 } = z.object({
            url: z.string().url().describe('URL to extract links from'),
            filter_internal: z.boolean().optional().describe('Only return internal links'),
            timeout: z.number().optional().describe('Timeout in milliseconds')
          }).parse(args)

          if (!this.isDomainAllowed(url)) {
            return {
              content: [{
                type: 'text',
                text: `Domain not allowed: ${new URL(url).hostname}`
              }],
              isError: true
            }
          }

          try {
            const response = await axios.get(url, {
              timeout,
              headers: {
                'User-Agent': this.userAgent,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
              }
            })

            const $ = cheerio.load(response.data)
            const links: Array<{ url: string, text: string, internal: boolean }> = []
            const baseUrl = new URL(url)

            $('a[href]').each((_, element) => {
              const href = $(element).attr('href')
              const text = $(element).text().trim()
              
              if (!href) return

              try {
                const absoluteUrl = new URL(href, url).href
                const linkUrl = new URL(absoluteUrl)
                const isInternal = linkUrl.hostname === baseUrl.hostname

                if (!filter_internal || isInternal) {
                  links.push({
                    url: absoluteUrl,
                    text: text || href,
                    internal: isInternal
                  })
                }
              } catch {
                // Invalid URL, skip
              }
            })

            const linkText = links.map(link => 
              `${link.internal ? '[INTERNAL]' : '[EXTERNAL]'} ${link.url} - "${link.text}"`
            ).join('\\n')

            return {
              content: [{
                type: 'text',
                text: `Found ${links.length} links:\\n\\n${linkText}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error extracting links: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'extract_images': {
          const { url, timeout = 30000 } = z.object({
            url: z.string().url().describe('URL to extract images from'),
            timeout: z.number().optional().describe('Timeout in milliseconds')
          }).parse(args)

          if (!this.isDomainAllowed(url)) {
            return {
              content: [{
                type: 'text',
                text: `Domain not allowed: ${new URL(url).hostname}`
              }],
              isError: true
            }
          }

          try {
            const response = await axios.get(url, {
              timeout,
              headers: {
                'User-Agent': this.userAgent,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
              }
            })

            const $ = cheerio.load(response.data)
            const images: Array<{ src: string, alt: string, title: string }> = []

            $('img[src]').each((_, element) => {
              const src = $(element).attr('src')
              const alt = $(element).attr('alt') || ''
              const title = $(element).attr('title') || ''
              
              if (!src) return

              try {
                const absoluteUrl = new URL(src, url).href
                images.push({ src: absoluteUrl, alt, title })
              } catch {
                // Invalid URL, skip
              }
            })

            const imageText = images.map(img => 
              `${img.src}${img.alt ? ` - Alt: "${img.alt}"` : ''}${img.title ? ` - Title: "${img.title}"` : ''}`
            ).join('\\n')

            return {
              content: [{
                type: 'text',
                text: `Found ${images.length} images:\\n\\n${imageText}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error extracting images: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'extract_metadata': {
          const { url, timeout = 30000 } = z.object({
            url: z.string().url().describe('URL to extract metadata from'),
            timeout: z.number().optional().describe('Timeout in milliseconds')
          }).parse(args)

          if (!this.isDomainAllowed(url)) {
            return {
              content: [{
                type: 'text',
                text: `Domain not allowed: ${new URL(url).hostname}`
              }],
              isError: true
            }
          }

          try {
            const response = await axios.get(url, {
              timeout,
              headers: {
                'User-Agent': this.userAgent,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
              }
            })

            const $ = cheerio.load(response.data)
            const metadata: Record<string, string> = {}

            // Basic metadata
            metadata.title = $('title').text().trim()
            metadata.description = $('meta[name="description"]').attr('content') || ''
            metadata.keywords = $('meta[name="keywords"]').attr('content') || ''
            metadata.author = $('meta[name="author"]').attr('content') || ''

            // Open Graph
            $('meta[property^="og:"]').each((_, element) => {
              const property = $(element).attr('property')
              const content = $(element).attr('content')
              if (property && content) {
                metadata[property] = content
              }
            })

            // Twitter Cards
            $('meta[name^="twitter:"]').each((_, element) => {
              const name = $(element).attr('name')
              const content = $(element).attr('content')
              if (name && content) {
                metadata[name] = content
              }
            })

            // Schema.org structured data
            const structuredData: any[] = []
            $('script[type="application/ld+json"]').each((_, element) => {
              try {
                const data = JSON.parse($(element).html() || '')
                structuredData.push(data)
              } catch {
                // Invalid JSON, skip
              }
            })

            const metadataText = Object.entries(metadata)
              .map(([key, value]) => `${key}: ${value}`)
              .join('\\n')

            const structuredDataText = structuredData.length > 0 
              ? `\\n\\nStructured Data:\\n${JSON.stringify(structuredData, null, 2)}`
              : ''

            return {
              content: [{
                type: 'text',
                text: `Metadata for ${url}:\\n\\n${metadataText}${structuredDataText}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Error extracting metadata: ${error instanceof Error ? error.message : 'Unknown error'}`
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
            name: 'fetch_html',
            description: 'Fetch raw HTML content from a URL',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to fetch'
                },
                wait_for_selector: {
                  type: 'string',
                  description: 'CSS selector to wait for before returning (uses Playwright)'
                },
                timeout: {
                  type: 'number',
                  description: 'Timeout in milliseconds',
                  default: 30000
                }
              },
              required: ['url']
            }
          },
          {
            name: 'extract_content',
            description: 'Extract readable content from a webpage using various methods',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to extract content from'
                },
                method: {
                  type: 'string',
                  enum: ['readability', 'css_selectors', 'full_text'],
                  description: 'Extraction method',
                  default: 'readability'
                },
                selectors: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'CSS selectors for extraction (required for css_selectors method)'
                },
                timeout: {
                  type: 'number',
                  description: 'Timeout in milliseconds',
                  default: 30000
                }
              },
              required: ['url']
            }
          },
          {
            name: 'screenshot',
            description: 'Take a screenshot of a webpage',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to screenshot'
                },
                width: {
                  type: 'number',
                  description: 'Viewport width',
                  default: 1280
                },
                height: {
                  type: 'number',
                  description: 'Viewport height',
                  default: 720
                },
                full_page: {
                  type: 'boolean',
                  description: 'Capture full page',
                  default: false
                },
                wait_for_selector: {
                  type: 'string',
                  description: 'CSS selector to wait for'
                },
                timeout: {
                  type: 'number',
                  description: 'Timeout in milliseconds',
                  default: 30000
                }
              },
              required: ['url']
            }
          },
          {
            name: 'extract_links',
            description: 'Extract all links from a webpage',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to extract links from'
                },
                filter_internal: {
                  type: 'boolean',
                  description: 'Only return internal links',
                  default: false
                },
                timeout: {
                  type: 'number',
                  description: 'Timeout in milliseconds',
                  default: 30000
                }
              },
              required: ['url']
            }
          },
          {
            name: 'extract_images',
            description: 'Extract all images from a webpage',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to extract images from'
                },
                timeout: {
                  type: 'number',
                  description: 'Timeout in milliseconds',
                  default: 30000
                }
              },
              required: ['url']
            }
          },
          {
            name: 'extract_metadata',
            description: 'Extract metadata, Open Graph, Twitter Cards, and structured data from a webpage',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to extract metadata from'
                },
                timeout: {
                  type: 'number',
                  description: 'Timeout in milliseconds',
                  default: 30000
                }
              },
              required: ['url']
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
            uri: 'web-scraping://config',
            name: 'Web Scraping Configuration',
            description: 'Current configuration and allowed domains'
          },
          {
            uri: 'web-scraping://rate-limits',
            name: 'Rate Limit Status',
            description: 'Current rate limiting status for domains'
          }
        ]
      }
    })

    this.server.setRequestHandler('resources/read', async (request) => {
      const { uri } = request.params

      if (uri === 'web-scraping://config') {
        const config = {
          allowedDomains: Array.from(this.allowedDomains),
          userAgent: this.userAgent,
          rateLimitMs: process.env.WEB_SCRAPING_RATE_LIMIT_MS || '1000',
          browserLaunched: !!this.browser
        }

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(config, null, 2)
          }]
        }
      }

      if (uri === 'web-scraping://rate-limits') {
        const rateLimits = Array.from(this.rateLimitMap.entries()).map(([domain, lastRequest]) => ({
          domain,
          lastRequest: new Date(lastRequest).toISOString(),
          timeSinceLastRequest: Date.now() - lastRequest
        }))

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(rateLimits, null, 2)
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
    
    console.error(`Web Scraping MCP Server started`)
    console.error(`Allowed domains: ${this.allowedDomains.size > 0 ? Array.from(this.allowedDomains).join(', ') : 'All domains'}`)
    console.error(`User Agent: ${this.userAgent}`)
  }

  /**
   * Cleanup browser on exit
   */
  async cleanup(): Promise<void> {
    if (this.browser) {
      await this.browser.close()
      console.error('Browser closed')
    }
  }
}

// Start the server
const server = new WebScrapingMCPServer()

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down Web Scraping MCP Server...')
  await server.cleanup()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.error('Shutting down Web Scraping MCP Server...')
  await server.cleanup()
  process.exit(0)
})

// Start the server
server.start().catch((error) => {
  console.error('Failed to start Web Scraping MCP Server:', error)
  process.exit(1)
})