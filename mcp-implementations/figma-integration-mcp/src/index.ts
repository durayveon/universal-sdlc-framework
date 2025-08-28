#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import * as Figma from 'figma-api'
import axios from 'axios'
import sharp from 'sharp'
import { optimize } from 'svgo'
import * as colorConvert from 'color-convert'
import fs from 'fs/promises'
import path from 'path'

/**
 * Figma Integration MCP Server
 * Design system extraction, component analysis, and asset management from Figma
 */
class FigmaIntegrationMCPServer {
  private server: Server
  private figmaClient: Figma.Api | null = null
  private accessToken: string | null = null

  constructor() {
    this.server = new Server(
      {
        name: 'figma-integration-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    )

    this.accessToken = process.env.FIGMA_ACCESS_TOKEN || null
    if (this.accessToken) {
      this.figmaClient = new Figma.Api({ personalAccessToken: this.accessToken })
    }

    this.setupTools()
    this.setupResources()
  }

  /**
   * Extract file key from Figma URL
   */
  private extractFileKey(url: string): string {
    const match = url.match(/\/file\/([a-zA-Z0-9]+)/)
    if (!match) {
      throw new Error('Invalid Figma URL format')
    }
    return match[1]
  }

  /**
   * Convert Figma color to hex
   */
  private figmaColorToHex(color: any): string {
    if (!color) return '#000000'
    
    const r = Math.round((color.r || 0) * 255)
    const g = Math.round((color.g || 0) * 255) 
    const b = Math.round((color.b || 0) * 255)
    
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
  }

  /**
   * Setup MCP tools
   */
  private setupTools(): void {
    this.server.setRequestHandler('tools/call', async (request) => {
      const { name, arguments: args } = request.params

      if (!this.figmaClient) {
        return {
          content: [{
            type: 'text',
            text: 'Figma access token not configured. Set FIGMA_ACCESS_TOKEN environment variable.'
          }],
          isError: true
        }
      }

      switch (name) {
        case 'extract_design_tokens': {
          const { figma_url, output_dir } = z.object({
            figma_url: z.string().url().describe('Figma file URL'),
            output_dir: z.string().describe('Directory to save design tokens')
          }).parse(args)

          try {
            const fileKey = this.extractFileKey(figma_url)
            const fileData = await this.figmaClient.getFile(fileKey)
            
            await fs.mkdir(output_dir, { recursive: true })

            // Extract color tokens
            const colorTokens = new Map()
            const typographyTokens = new Map()
            const spacingTokens = new Set()
            const shadowTokens = new Map()

            const extractFromNode = (node: any, path = '') => {
              // Extract colors from fills
              if (node.fills && Array.isArray(node.fills)) {
                node.fills.forEach((fill: any, index: number) => {
                  if (fill.type === 'SOLID' && fill.color) {
                    const colorName = `${path || node.name || 'color'}-${index}`
                    const hexColor = this.figmaColorToHex(fill.color)
                    colorTokens.set(colorName, {
                      value: hexColor,
                      type: 'color',
                      opacity: fill.opacity || 1
                    })
                  }
                })
              }

              // Extract typography from text styles
              if (node.style && node.type === 'TEXT') {
                const fontName = `${node.name || 'text'}-${node.style.fontFamily || 'default'}`
                typographyTokens.set(fontName, {
                  fontFamily: node.style.fontFamily || 'inherit',
                  fontSize: node.style.fontSize || 16,
                  fontWeight: node.style.fontWeight || 400,
                  lineHeight: node.style.lineHeightPx || 'normal',
                  letterSpacing: node.style.letterSpacing || 0,
                  type: 'typography'
                })
              }

              // Extract spacing from layout constraints
              if (node.constraints || node.layoutMode) {
                if (node.paddingLeft) spacingTokens.add(node.paddingLeft)
                if (node.paddingRight) spacingTokens.add(node.paddingRight)
                if (node.paddingTop) spacingTokens.add(node.paddingTop)
                if (node.paddingBottom) spacingTokens.add(node.paddingBottom)
                if (node.itemSpacing) spacingTokens.add(node.itemSpacing)
              }

              // Extract shadow effects
              if (node.effects && Array.isArray(node.effects)) {
                node.effects.forEach((effect: any, index: number) => {
                  if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
                    const shadowName = `${node.name || 'shadow'}-${index}`
                    shadowTokens.set(shadowName, {
                      type: 'boxShadow',
                      x: effect.offset?.x || 0,
                      y: effect.offset?.y || 0,
                      blur: effect.radius || 0,
                      spread: effect.spread || 0,
                      color: this.figmaColorToHex(effect.color),
                      inset: effect.type === 'INNER_SHADOW'
                    })
                  }
                })
              }

              // Recursively process child nodes
              if (node.children && Array.isArray(node.children)) {
                node.children.forEach((child: any) => {
                  extractFromNode(child, path ? `${path}-${child.name}` : child.name)
                })
              }
            }

            // Process all pages and frames
            fileData.document.children.forEach((page: any) => {
              extractFromNode(page, page.name)
            })

            // Create design tokens JSON
            const designTokens = {
              colors: Object.fromEntries(colorTokens),
              typography: Object.fromEntries(typographyTokens),
              spacing: Array.from(spacingTokens).sort((a, b) => a - b).reduce((acc: any, value, index) => {
                acc[`spacing-${index + 1}`] = {
                  value: `${value}px`,
                  type: 'spacing'
                }
                return acc
              }, {}),
              shadows: Object.fromEntries(shadowTokens)
            }

            // Save design tokens
            const tokensPath = path.join(output_dir, 'design-tokens.json')
            await fs.writeFile(tokensPath, JSON.stringify(designTokens, null, 2))

            // Create CSS custom properties
            let cssOutput = ':root {\\n'
            
            // Colors
            Object.entries(designTokens.colors).forEach(([name, token]: [string, any]) => {
              cssOutput += `  --color-${name}: ${token.value};\\n`
            })
            
            // Typography
            Object.entries(designTokens.typography).forEach(([name, token]: [string, any]) => {
              cssOutput += `  --font-${name}-family: ${token.fontFamily};\\n`
              cssOutput += `  --font-${name}-size: ${token.fontSize}px;\\n`
              cssOutput += `  --font-${name}-weight: ${token.fontWeight};\\n`
            })

            // Spacing
            Object.entries(designTokens.spacing).forEach(([name, token]: [string, any]) => {
              cssOutput += `  --${name}: ${token.value};\\n`
            })

            cssOutput += '}\\n'

            const cssPath = path.join(output_dir, 'design-tokens.css')
            await fs.writeFile(cssPath, cssOutput)

            return {
              content: [{
                type: 'text',
                text: `Design tokens extracted successfully:\\n` +
                     `- Figma file: ${figma_url}\\n` +
                     `- Colors: ${colorTokens.size}\\n` +
                     `- Typography: ${typographyTokens.size}\\n` +
                     `- Spacing values: ${spacingTokens.size}\\n` +
                     `- Shadows: ${shadowTokens.size}\\n` +
                     `- JSON output: ${tokensPath}\\n` +
                     `- CSS output: ${cssPath}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Design tokens extraction error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'export_components': {
          const { figma_url, output_dir, format = 'svg' } = z.object({
            figma_url: z.string().url().describe('Figma file URL'),
            output_dir: z.string().describe('Directory to save components'),
            format: z.enum(['svg', 'png', 'jpg']).optional().describe('Export format')
          }).parse(args)

          try {
            const fileKey = this.extractFileKey(figma_url)
            const fileData = await this.figmaClient.getFile(fileKey)
            
            await fs.mkdir(output_dir, { recursive: true })

            // Find all components (nodes with type 'COMPONENT')
            const components: any[] = []
            
            const findComponents = (node: any) => {
              if (node.type === 'COMPONENT') {
                components.push({
                  id: node.id,
                  name: node.name,
                  description: node.description || '',
                  width: node.absoluteBoundingBox?.width || 0,
                  height: node.absoluteBoundingBox?.height || 0
                })
              }
              
              if (node.children && Array.isArray(node.children)) {
                node.children.forEach(findComponents)
              }
            }

            fileData.document.children.forEach(findComponents)

            if (components.length === 0) {
              return {
                content: [{
                  type: 'text',
                  text: 'No components found in the Figma file'
                }]
              }
            }

            // Get export URLs for components
            const componentIds = components.map(c => c.id)
            const imagesResponse = await this.figmaClient.getImage(fileKey, {
              ids: componentIds,
              format: format,
              scale: 2
            })

            // Download and save components
            const exportedComponents = []
            for (const component of components) {
              const imageUrl = imagesResponse.images[component.id]
              if (!imageUrl) continue

              try {
                const response = await axios.get(imageUrl, { responseType: 'arraybuffer' })
                const buffer = Buffer.from(response.data)

                // Process based on format
                let processedBuffer = buffer
                let filename = `${component.name.replace(/[^a-zA-Z0-9]/g, '-')}.${format}`

                if (format === 'svg') {
                  // Optimize SVG
                  const svgString = buffer.toString('utf-8')
                  const result = optimize(svgString, {
                    plugins: [
                      'preset-default',
                      'removeDimensions',
                      'removeViewBox'
                    ]
                  })
                  processedBuffer = Buffer.from(result.data)
                } else {
                  // Process images with Sharp
                  processedBuffer = await sharp(buffer)
                    .resize(null, null, { withoutEnlargement: true })
                    .png({ quality: 90 })
                    .toBuffer()
                  
                  if (format === 'jpg') {
                    processedBuffer = await sharp(buffer).jpeg({ quality: 90 }).toBuffer()
                  }
                }

                const filePath = path.join(output_dir, filename)
                await fs.writeFile(filePath, processedBuffer)

                exportedComponents.push({
                  ...component,
                  filename,
                  filePath,
                  fileSize: processedBuffer.length
                })
              } catch (exportError) {
                console.error(`Failed to export component ${component.name}:`, exportError)
              }
            }

            // Create component manifest
            const manifest = {
              figmaFile: figma_url,
              exportedAt: new Date().toISOString(),
              format,
              components: exportedComponents
            }

            const manifestPath = path.join(output_dir, 'components-manifest.json')
            await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Components exported successfully:\\n` +
                     `- Total components found: ${components.length}\\n` +
                     `- Successfully exported: ${exportedComponents.length}\\n` +
                     `- Format: ${format}\\n` +
                     `- Output directory: ${output_dir}\\n` +
                     `- Manifest: ${manifestPath}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Component export error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'analyze_design_system': {
          const { figma_url, output_path } = z.object({
            figma_url: z.string().url().describe('Figma file URL'),
            output_path: z.string().describe('Path to save design system analysis')
          }).parse(args)

          try {
            const fileKey = this.extractFileKey(figma_url)
            const fileData = await this.figmaClient.getFile(fileKey)

            const analysis = {
              file: {
                name: fileData.name,
                url: figma_url,
                lastModified: fileData.lastModified,
                version: fileData.version
              },
              components: {
                total: 0,
                byType: {},
                reusable: 0
              },
              styles: {
                colors: new Set(),
                fonts: new Set(),
                fontSizes: new Set(),
                effectStyles: 0
              },
              layout: {
                autoLayoutFrames: 0,
                constrainedElements: 0,
                responsiveElements: 0
              },
              consistency: {
                colorVariance: 0,
                fontVariance: 0,
                spacingVariance: 0
              }
            }

            const analyzeNode = (node: any) => {
              // Count components
              if (node.type === 'COMPONENT') {
                analysis.components.total++
                analysis.components.byType[node.name] = (analysis.components.byType[node.name] || 0) + 1
              }

              // Analyze styles
              if (node.fills && Array.isArray(node.fills)) {
                node.fills.forEach((fill: any) => {
                  if (fill.type === 'SOLID' && fill.color) {
                    analysis.styles.colors.add(this.figmaColorToHex(fill.color))
                  }
                })
              }

              if (node.style && node.type === 'TEXT') {
                if (node.style.fontFamily) analysis.styles.fonts.add(node.style.fontFamily)
                if (node.style.fontSize) analysis.styles.fontSizes.add(node.style.fontSize)
              }

              // Analyze layout
              if (node.layoutMode === 'HORIZONTAL' || node.layoutMode === 'VERTICAL') {
                analysis.layout.autoLayoutFrames++
              }

              if (node.constraints) {
                analysis.layout.constrainedElements++
              }

              // Check for responsive behavior
              if (node.layoutGrow || node.layoutAlign) {
                analysis.layout.responsiveElements++
              }

              // Recursively analyze children
              if (node.children && Array.isArray(node.children)) {
                node.children.forEach(analyzeNode)
              }
            }

            // Analyze all pages
            fileData.document.children.forEach(analyzeNode)

            // Calculate consistency metrics
            analysis.consistency.colorVariance = analysis.styles.colors.size
            analysis.consistency.fontVariance = analysis.styles.fonts.size
            analysis.consistency.spacingVariance = analysis.styles.fontSizes.size

            // Convert Sets to Arrays for JSON serialization
            const finalAnalysis = {
              ...analysis,
              styles: {
                ...analysis.styles,
                colors: Array.from(analysis.styles.colors),
                fonts: Array.from(analysis.styles.fonts),
                fontSizes: Array.from(analysis.styles.fontSizes).sort((a, b) => a - b)
              }
            }

            // Ensure output directory exists
            await fs.mkdir(path.dirname(output_path), { recursive: true })
            await fs.writeFile(output_path, JSON.stringify(finalAnalysis, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Design system analysis completed:\\n` +
                     `- File: ${fileData.name}\\n` +
                     `- Components: ${analysis.components.total}\\n` +
                     `- Unique colors: ${analysis.styles.colors.size}\\n` +
                     `- Font families: ${analysis.styles.fonts.size}\\n` +
                     `- Font sizes: ${analysis.styles.fontSizes.size}\\n` +
                     `- Auto-layout frames: ${analysis.layout.autoLayoutFrames}\\n` +
                     `- Responsive elements: ${analysis.layout.responsiveElements}\\n` +
                     `- Analysis saved: ${output_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Design system analysis error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'get_file_info': {
          const { figma_url } = z.object({
            figma_url: z.string().url().describe('Figma file URL')
          }).parse(args)

          try {
            const fileKey = this.extractFileKey(figma_url)
            const fileData = await this.figmaClient.getFile(fileKey)

            const info = {
              name: fileData.name,
              key: fileKey,
              lastModified: fileData.lastModified,
              thumbnailUrl: fileData.thumbnailUrl,
              version: fileData.version,
              pages: fileData.document.children.map((page: any) => ({
                id: page.id,
                name: page.name,
                childCount: page.children ? page.children.length : 0
              }))
            }

            return {
              content: [{
                type: 'text',
                text: `Figma file information:\\n` +
                     `- Name: ${info.name}\\n` +
                     `- Key: ${info.key}\\n` +
                     `- Last modified: ${info.lastModified}\\n` +
                     `- Version: ${info.version}\\n` +
                     `- Pages: ${info.pages.length}\\n` +
                     `${info.pages.map(p => `  - ${p.name} (${p.childCount} children)`).join('\\n')}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `File info error: ${error instanceof Error ? error.message : 'Unknown error'}`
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
            name: 'extract_design_tokens',
            description: 'Extract design tokens (colors, typography, spacing, shadows) from Figma file',
            inputSchema: {
              type: 'object',
              properties: {
                figma_url: {
                  type: 'string',
                  format: 'uri',
                  description: 'Figma file URL'
                },
                output_dir: {
                  type: 'string',
                  description: 'Directory to save design tokens'
                }
              },
              required: ['figma_url', 'output_dir']
            }
          },
          {
            name: 'export_components',
            description: 'Export all components from Figma file as images or SVG',
            inputSchema: {
              type: 'object',
              properties: {
                figma_url: {
                  type: 'string',
                  format: 'uri',
                  description: 'Figma file URL'
                },
                output_dir: {
                  type: 'string',
                  description: 'Directory to save components'
                },
                format: {
                  type: 'string',
                  enum: ['svg', 'png', 'jpg'],
                  description: 'Export format',
                  default: 'svg'
                }
              },
              required: ['figma_url', 'output_dir']
            }
          },
          {
            name: 'analyze_design_system',
            description: 'Analyze design system consistency and extract metrics',
            inputSchema: {
              type: 'object',
              properties: {
                figma_url: {
                  type: 'string',
                  format: 'uri',
                  description: 'Figma file URL'
                },
                output_path: {
                  type: 'string',
                  description: 'Path to save design system analysis'
                }
              },
              required: ['figma_url', 'output_path']
            }
          },
          {
            name: 'get_file_info',
            description: 'Get basic information about a Figma file',
            inputSchema: {
              type: 'object',
              properties: {
                figma_url: {
                  type: 'string',
                  format: 'uri',
                  description: 'Figma file URL'
                }
              },
              required: ['figma_url']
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
            uri: 'figma://configuration',
            name: 'Figma Configuration',
            description: 'Current Figma API configuration and status'
          },
          {
            uri: 'figma://design-token-formats',
            name: 'Design Token Formats',
            description: 'Supported design token output formats and specifications'
          }
        ]
      }
    })

    this.server.setRequestHandler('resources/read', async (request) => {
      const { uri } = request.params

      if (uri === 'figma://configuration') {
        const config = {
          hasAccessToken: !!this.accessToken,
          tokenConfigured: !!this.figmaClient,
          apiEndpoint: 'https://api.figma.com/v1/',
          supportedFormats: ['svg', 'png', 'jpg'],
          rateLimit: '100 requests per minute'
        }

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(config, null, 2)
          }]
        }
      }

      if (uri === 'figma://design-token-formats') {
        const formats = {
          json: {
            description: 'Standard JSON format for design tokens',
            structure: {
              colors: 'Object with color name as key, hex value and metadata as value',
              typography: 'Font family, size, weight, line height specifications',
              spacing: 'Numerical spacing values with units',
              shadows: 'Box shadow specifications with offset, blur, spread, color'
            }
          },
          css: {
            description: 'CSS custom properties format',
            structure: {
              colors: '--color-{name}: {value}',
              typography: '--font-{name}-{property}: {value}',
              spacing: '--spacing-{name}: {value}',
              shadows: '--shadow-{name}: {value}'
            }
          },
          scss: {
            description: 'SCSS variables format',
            planned: true
          },
          'style-dictionary': {
            description: 'Style Dictionary JSON format',
            planned: true
          }
        }

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(formats, null, 2)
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
    
    console.error(`Figma Integration MCP Server started`)
    console.error(`Access token configured: ${!!this.accessToken}`)
  }
}

// Start the server
const server = new FigmaIntegrationMCPServer()

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down Figma Integration MCP Server...')
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.error('Shutting down Figma Integration MCP Server...')
  process.exit(0)
})

// Start the server
server.start().catch((error) => {
  console.error('Failed to start Figma Integration MCP Server:', error)
  process.exit(1)
})