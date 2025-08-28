#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { chromium, Browser, Page } from 'playwright'
import sharp from 'sharp'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
import Jimp from 'jimp'
import * as cv from 'opencv4nodejs'
import { ColorThief } from 'color-thief-node'
import fs from 'fs/promises'
import path from 'path'

/**
 * Visual Analysis MCP Server
 * Advanced screenshot comparison, layout analysis, and visual diffing for website cloning
 */
class VisualAnalysisMCPServer {
  private server: Server
  private browser: Browser | null = null
  private colorThief: ColorThief

  constructor() {
    this.server = new Server(
      {
        name: 'visual-analysis-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    )

    this.colorThief = new ColorThief()
    this.setupTools()
    this.setupResources()
  }

  /**
   * Get or create browser instance
   */
  private async getBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await chromium.launch({ 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      })
    }
    return this.browser
  }

  /**
   * Setup MCP tools
   */
  private setupTools(): void {
    this.server.setRequestHandler('tools/call', async (request) => {
      const { name, arguments: args } = request.params

      switch (name) {
        case 'capture_screenshot': {
          const { 
            url, 
            width = 1280, 
            height = 720, 
            full_page = false, 
            output_path,
            wait_for_selector,
            device_type = 'desktop'
          } = z.object({
            url: z.string().url().describe('URL to capture'),
            width: z.number().optional().describe('Viewport width'),
            height: z.number().optional().describe('Viewport height'),
            full_page: z.boolean().optional().describe('Capture full page'),
            output_path: z.string().describe('Path to save screenshot'),
            wait_for_selector: z.string().optional().describe('CSS selector to wait for'),
            device_type: z.enum(['desktop', 'mobile', 'tablet']).optional().describe('Device type for responsive capture')
          }).parse(args)

          try {
            const browser = await this.getBrowser()
            const page = await browser.newPage()

            // Set viewport based on device type
            let viewport = { width, height }
            if (device_type === 'mobile') {
              viewport = { width: 375, height: 812 }
            } else if (device_type === 'tablet') {
              viewport = { width: 768, height: 1024 }
            }

            await page.setViewportSize(viewport)
            await page.goto(url, { waitUntil: 'networkidle' })

            if (wait_for_selector) {
              await page.waitForSelector(wait_for_selector, { timeout: 30000 })
            }

            // Ensure output directory exists
            await fs.mkdir(path.dirname(output_path), { recursive: true })

            const screenshot = await page.screenshot({
              path: output_path,
              fullPage: full_page,
              type: 'png'
            })

            await page.close()

            // Get image dimensions
            const image = await sharp(screenshot)
            const metadata = await image.metadata()

            return {
              content: [{
                type: 'text',
                text: `Screenshot captured successfully:\\n` +
                     `- URL: ${url}\\n` +
                     `- Device: ${device_type}\\n` +
                     `- Dimensions: ${metadata.width}x${metadata.height}\\n` +
                     `- File: ${output_path}\\n` +
                     `- Size: ${screenshot.length} bytes`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Screenshot capture error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'compare_screenshots': {
          const { image1_path, image2_path, diff_output_path, threshold = 0.1 } = z.object({
            image1_path: z.string().describe('Path to first image'),
            image2_path: z.string().describe('Path to second image'),
            diff_output_path: z.string().describe('Path to save diff image'),
            threshold: z.number().optional().describe('Difference threshold (0-1)')
          }).parse(args)

          try {
            // Read images using Sharp for consistency
            const img1Buffer = await fs.readFile(image1_path)
            const img2Buffer = await fs.readFile(image2_path)

            const img1 = sharp(img1Buffer)
            const img2 = sharp(img2Buffer)

            const img1Meta = await img1.metadata()
            const img2Meta = await img2.metadata()

            // Resize images to match if different sizes
            let processedImg1 = img1
            let processedImg2 = img2

            if (img1Meta.width !== img2Meta.width || img1Meta.height !== img2Meta.height) {
              const maxWidth = Math.max(img1Meta.width || 0, img2Meta.width || 0)
              const maxHeight = Math.max(img1Meta.height || 0, img2Meta.height || 0)
              
              processedImg1 = img1.resize(maxWidth, maxHeight, { fit: 'contain', background: '#ffffff' })
              processedImg2 = img2.resize(maxWidth, maxHeight, { fit: 'contain', background: '#ffffff' })
            }

            // Convert to raw pixel data
            const img1Data = await processedImg1.raw().toBuffer()
            const img2Data = await processedImg2.raw().toBuffer()
            
            const { width = 0, height = 0 } = await processedImg1.metadata()

            // Create diff image
            const diffImg = new Uint8Array(width * height * 4) // RGBA
            
            // Use pixelmatch for comparison
            const pixelDifferences = pixelmatch(
              new Uint8Array(img1Data), 
              new Uint8Array(img2Data),
              diffImg,
              width,
              height,
              { threshold }
            )

            // Save diff image
            await sharp(Buffer.from(diffImg), {
              raw: {
                width,
                height,
                channels: 4
              }
            })
            .png()
            .toFile(diff_output_path)

            const totalPixels = width * height
            const differencePercentage = (pixelDifferences / totalPixels) * 100
            const similarity = 100 - differencePercentage

            return {
              content: [{
                type: 'text',
                text: `Screenshot comparison completed:\\n` +
                     `- Image 1: ${image1_path}\\n` +
                     `- Image 2: ${image2_path}\\n` +
                     `- Diff image: ${diff_output_path}\\n` +
                     `- Pixel differences: ${pixelDifferences}\\n` +
                     `- Total pixels: ${totalPixels}\\n` +
                     `- Difference: ${differencePercentage.toFixed(2)}%\\n` +
                     `- Similarity: ${similarity.toFixed(2)}%`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Screenshot comparison error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'analyze_layout': {
          const { url, output_json_path } = z.object({
            url: z.string().url().describe('URL to analyze'),
            output_json_path: z.string().describe('Path to save layout analysis JSON')
          }).parse(args)

          try {
            const browser = await this.getBrowser()
            const page = await browser.newPage()
            await page.goto(url, { waitUntil: 'networkidle' })

            // Extract layout information
            const layoutData = await page.evaluate(() => {
              const elements = Array.from(document.querySelectorAll('*'))
              const layoutInfo = {
                viewport: {
                  width: window.innerWidth,
                  height: window.innerHeight
                },
                elements: [],
                typography: new Set(),
                colors: new Set(),
                spacing: new Set()
              }

              elements.forEach((element, index) => {
                if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') return

                const rect = element.getBoundingClientRect()
                const computedStyle = window.getComputedStyle(element)
                
                if (rect.width > 0 && rect.height > 0) {
                  const elementInfo = {
                    id: index,
                    tagName: element.tagName,
                    className: element.className,
                    position: {
                      x: Math.round(rect.x),
                      y: Math.round(rect.y),
                      width: Math.round(rect.width),
                      height: Math.round(rect.height)
                    },
                    styles: {
                      fontSize: computedStyle.fontSize,
                      fontFamily: computedStyle.fontFamily,
                      fontWeight: computedStyle.fontWeight,
                      color: computedStyle.color,
                      backgroundColor: computedStyle.backgroundColor,
                      padding: computedStyle.padding,
                      margin: computedStyle.margin,
                      border: computedStyle.border,
                      display: computedStyle.display,
                      position: computedStyle.position,
                      zIndex: computedStyle.zIndex
                    }
                  }

                  // Collect unique typography, colors, spacing
                  if (computedStyle.fontSize !== '16px') {
                    layoutInfo.typography.add(computedStyle.fontSize)
                  }
                  if (computedStyle.fontFamily) {
                    layoutInfo.typography.add(computedStyle.fontFamily)
                  }
                  if (computedStyle.color && computedStyle.color !== 'rgba(0, 0, 0, 0)') {
                    layoutInfo.colors.add(computedStyle.color)
                  }
                  if (computedStyle.backgroundColor && computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
                    layoutInfo.colors.add(computedStyle.backgroundColor)
                  }

                  layoutInfo.elements.push(elementInfo)
                }
              })

              // Convert Sets to Arrays for JSON serialization
              return {
                ...layoutInfo,
                typography: Array.from(layoutInfo.typography),
                colors: Array.from(layoutInfo.colors),
                spacing: Array.from(layoutInfo.spacing)
              }
            })

            await page.close()

            // Save layout data
            await fs.writeFile(output_json_path, JSON.stringify(layoutData, null, 2))

            const stats = {
              totalElements: layoutData.elements.length,
              uniqueTypography: layoutData.typography.length,
              uniqueColors: layoutData.colors.length,
              viewport: layoutData.viewport
            }

            return {
              content: [{
                type: 'text',
                text: `Layout analysis completed:\\n` +
                     `- URL: ${url}\\n` +
                     `- Output: ${output_json_path}\\n` +
                     `- Elements analyzed: ${stats.totalElements}\\n` +
                     `- Unique typography: ${stats.uniqueTypography}\\n` +
                     `- Unique colors: ${stats.uniqueColors}\\n` +
                     `- Viewport: ${stats.viewport.width}x${stats.viewport.height}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Layout analysis error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'extract_color_palette': {
          const { image_path, color_count = 8 } = z.object({
            image_path: z.string().describe('Path to image file'),
            color_count: z.number().optional().describe('Number of dominant colors to extract')
          }).parse(args)

          try {
            // Extract color palette using color-thief-node
            const dominantColors = await this.colorThief.getPalette(image_path, color_count)
            
            // Convert RGB arrays to hex colors
            const hexColors = dominantColors.map(([r, g, b]: number[]) => {
              return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
            })

            // Analyze color distribution
            const image = await Jimp.read(image_path)
            const colorFrequency = new Map()
            
            // Sample pixels to estimate color usage
            const sampleSize = Math.min(10000, image.bitmap.width * image.bitmap.height)
            const stepX = Math.max(1, Math.floor(image.bitmap.width / Math.sqrt(sampleSize)))
            const stepY = Math.max(1, Math.floor(image.bitmap.height / Math.sqrt(sampleSize)))

            for (let x = 0; x < image.bitmap.width; x += stepX) {
              for (let y = 0; y < image.bitmap.height; y += stepY) {
                const color = image.getPixelColor(x, y)
                const hex = Jimp.intToRGBA(color)
                const hexColor = '#' + 
                  hex.r.toString(16).padStart(2, '0') +
                  hex.g.toString(16).padStart(2, '0') +
                  hex.b.toString(16).padStart(2, '0')
                
                colorFrequency.set(hexColor, (colorFrequency.get(hexColor) || 0) + 1)
              }
            }

            const sortedColors = Array.from(colorFrequency.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, color_count * 2)

            return {
              content: [{
                type: 'text',
                text: `Color palette extracted:\\n` +
                     `- Image: ${image_path}\\n` +
                     `- Dominant colors: ${hexColors.join(', ')}\\n` +
                     `- Most frequent colors: ${sortedColors.slice(0, 5).map(([color]) => color).join(', ')}\\n` +
                     `- Image dimensions: ${image.bitmap.width}x${image.bitmap.height}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Color palette extraction error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'detect_components': {
          const { image_path, layout_json_path, output_components_path } = z.object({
            image_path: z.string().describe('Path to screenshot image'),
            layout_json_path: z.string().describe('Path to layout analysis JSON'),
            output_components_path: z.string().describe('Path to save detected components JSON')
          }).parse(args)

          try {
            // Load layout data
            const layoutData = JSON.parse(await fs.readFile(layout_json_path, 'utf-8'))
            
            // Use OpenCV for component detection
            const image = await cv.imreadAsync(image_path)
            const gray = image.cvtColor(cv.COLOR_BGR2GRAY)
            
            // Detect edges using Canny edge detector
            const edges = gray.canny(50, 150)
            
            // Find contours (component boundaries)
            const contours = edges.findContours(cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
            
            // Filter and classify components
            const components = []
            for (const contour of contours) {
              const boundingRect = contour.boundingRect()
              
              // Filter small components
              if (boundingRect.width < 50 || boundingRect.height < 50) continue
              
              // Classify component type based on aspect ratio and size
              const aspectRatio = boundingRect.width / boundingRect.height
              let componentType = 'unknown'
              
              if (aspectRatio > 3 && boundingRect.height < 100) {
                componentType = 'navigation'
              } else if (aspectRatio < 0.5 && boundingRect.width < 300) {
                componentType = 'sidebar'
              } else if (boundingRect.width > image.cols * 0.8 && boundingRect.height < 200) {
                componentType = 'header'
              } else if (boundingRect.y > image.rows * 0.8) {
                componentType = 'footer'
              } else if (boundingRect.width > 200 && boundingRect.height > 200) {
                componentType = 'content-area'
              } else if (aspectRatio > 1 && aspectRatio < 2) {
                componentType = 'card'
              } else {
                componentType = 'component'
              }

              components.push({
                type: componentType,
                bounds: {
                  x: boundingRect.x,
                  y: boundingRect.y,
                  width: boundingRect.width,
                  height: boundingRect.height
                },
                aspectRatio: parseFloat(aspectRatio.toFixed(2)),
                area: boundingRect.width * boundingRect.height
              })
            }

            // Sort components by area (largest first)
            components.sort((a, b) => b.area - a.area)

            // Save component data
            const componentData = {
              image: image_path,
              layout: layout_json_path,
              totalComponents: components.length,
              componentTypes: [...new Set(components.map(c => c.type))],
              components: components.slice(0, 50) // Limit to top 50 components
            }

            await fs.writeFile(output_components_path, JSON.stringify(componentData, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Component detection completed:\\n` +
                     `- Image: ${image_path}\\n` +
                     `- Output: ${output_components_path}\\n` +
                     `- Components detected: ${componentData.totalComponents}\\n` +
                     `- Component types: ${componentData.componentTypes.join(', ')}\\n` +
                     `- Largest component: ${components[0]?.type || 'none'} (${components[0]?.bounds.width}x${components[0]?.bounds.height})`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Component detection error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'responsive_comparison': {
          const { url, output_dir } = z.object({
            url: z.string().url().describe('URL to analyze'),
            output_dir: z.string().describe('Directory to save responsive screenshots and analysis')
          }).parse(args)

          try {
            await fs.mkdir(output_dir, { recursive: true })
            
            const browser = await this.getBrowser()
            const devices = [
              { name: 'mobile', width: 375, height: 812 },
              { name: 'tablet', width: 768, height: 1024 },
              { name: 'desktop', width: 1280, height: 720 },
              { name: 'desktop-large', width: 1920, height: 1080 }
            ]

            const responsiveData = {
              url,
              devices: [],
              breakpoints: [],
              layoutChanges: []
            }

            for (const device of devices) {
              const page = await browser.newPage()
              await page.setViewportSize({ width: device.width, height: device.height })
              await page.goto(url, { waitUntil: 'networkidle' })

              const screenshotPath = path.join(output_dir, `${device.name}.png`)
              await page.screenshot({ path: screenshotPath, fullPage: true })

              // Extract layout data for this device
              const layoutData = await page.evaluate((deviceInfo) => {
                return {
                  device: deviceInfo,
                  viewport: {
                    width: window.innerWidth,
                    height: window.innerHeight
                  },
                  elements: Array.from(document.querySelectorAll('*')).slice(0, 100).map(el => {
                    const rect = el.getBoundingClientRect()
                    const style = window.getComputedStyle(el)
                    return {
                      tagName: el.tagName,
                      className: el.className,
                      bounds: {
                        x: Math.round(rect.x),
                        y: Math.round(rect.y),
                        width: Math.round(rect.width),
                        height: Math.round(rect.height)
                      },
                      display: style.display,
                      position: style.position
                    }
                  }).filter(el => el.bounds.width > 0 && el.bounds.height > 0)
                }
              }, device)

              responsiveData.devices.push({
                ...device,
                screenshot: screenshotPath,
                elementCount: layoutData.elements.length,
                layout: layoutData
              })

              await page.close()
            }

            // Analyze breakpoints and layout changes
            for (let i = 1; i < responsiveData.devices.length; i++) {
              const prev = responsiveData.devices[i - 1]
              const curr = responsiveData.devices[i]
              
              const changes = {
                fromDevice: prev.name,
                toDevice: curr.name,
                elementCountChange: curr.elementCount - prev.elementCount,
                layoutShifts: 0,
                hiddenElements: 0,
                repositionedElements: 0
              }

              // Compare layouts (simplified)
              const prevElements = prev.layout.elements
              const currElements = curr.layout.elements
              
              for (let j = 0; j < Math.min(prevElements.length, currElements.length); j++) {
                const prevEl = prevElements[j]
                const currEl = currElements[j]
                
                if (prevEl.tagName === currEl.tagName && prevEl.className === currEl.className) {
                  // Check for position changes
                  const xDiff = Math.abs(prevEl.bounds.x - currEl.bounds.x)
                  const yDiff = Math.abs(prevEl.bounds.y - currEl.bounds.y)
                  
                  if (xDiff > 50 || yDiff > 50) {
                    changes.repositionedElements++
                  }
                  
                  if (prevEl.display !== 'none' && currEl.display === 'none') {
                    changes.hiddenElements++
                  }
                }
              }

              responsiveData.layoutChanges.push(changes)
            }

            // Save analysis
            const analysisPath = path.join(output_dir, 'responsive-analysis.json')
            await fs.writeFile(analysisPath, JSON.stringify(responsiveData, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Responsive comparison completed:\\n` +
                     `- URL: ${url}\\n` +
                     `- Output directory: ${output_dir}\\n` +
                     `- Devices analyzed: ${devices.map(d => d.name).join(', ')}\\n` +
                     `- Screenshots saved: ${devices.length}\\n` +
                     `- Layout changes detected: ${responsiveData.layoutChanges.length}\\n` +
                     `- Analysis saved: ${analysisPath}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Responsive comparison error: ${error instanceof Error ? error.message : 'Unknown error'}`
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
            name: 'capture_screenshot',
            description: 'Capture high-quality screenshots with device-specific viewports',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to capture'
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
                output_path: {
                  type: 'string',
                  description: 'Path to save screenshot'
                },
                wait_for_selector: {
                  type: 'string',
                  description: 'CSS selector to wait for'
                },
                device_type: {
                  type: 'string',
                  enum: ['desktop', 'mobile', 'tablet'],
                  description: 'Device type for responsive capture',
                  default: 'desktop'
                }
              },
              required: ['url', 'output_path']
            }
          },
          {
            name: 'compare_screenshots',
            description: 'Compare two screenshots and generate a visual diff with similarity score',
            inputSchema: {
              type: 'object',
              properties: {
                image1_path: {
                  type: 'string',
                  description: 'Path to first image'
                },
                image2_path: {
                  type: 'string',
                  description: 'Path to second image'
                },
                diff_output_path: {
                  type: 'string',
                  description: 'Path to save diff image'
                },
                threshold: {
                  type: 'number',
                  description: 'Difference threshold (0-1)',
                  default: 0.1
                }
              },
              required: ['image1_path', 'image2_path', 'diff_output_path']
            }
          },
          {
            name: 'analyze_layout',
            description: 'Extract detailed layout information, element positions, and styling',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to analyze'
                },
                output_json_path: {
                  type: 'string',
                  description: 'Path to save layout analysis JSON'
                }
              },
              required: ['url', 'output_json_path']
            }
          },
          {
            name: 'extract_color_palette',
            description: 'Extract dominant color palette and analyze color distribution',
            inputSchema: {
              type: 'object',
              properties: {
                image_path: {
                  type: 'string',
                  description: 'Path to image file'
                },
                color_count: {
                  type: 'number',
                  description: 'Number of dominant colors to extract',
                  default: 8
                }
              },
              required: ['image_path']
            }
          },
          {
            name: 'detect_components',
            description: 'Use computer vision to detect UI components and classify them',
            inputSchema: {
              type: 'object',
              properties: {
                image_path: {
                  type: 'string',
                  description: 'Path to screenshot image'
                },
                layout_json_path: {
                  type: 'string',
                  description: 'Path to layout analysis JSON'
                },
                output_components_path: {
                  type: 'string',
                  description: 'Path to save detected components JSON'
                }
              },
              required: ['image_path', 'layout_json_path', 'output_components_path']
            }
          },
          {
            name: 'responsive_comparison',
            description: 'Compare website across multiple device sizes and detect layout changes',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to analyze'
                },
                output_dir: {
                  type: 'string',
                  description: 'Directory to save responsive screenshots and analysis'
                }
              },
              required: ['url', 'output_dir']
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
            uri: 'visual-analysis://templates',
            name: 'Analysis Templates',
            description: 'Pre-configured analysis templates for common use cases'
          },
          {
            uri: 'visual-analysis://best-practices',
            name: 'Best Practices Guide',
            description: 'Guidelines for optimal visual analysis and comparison'
          }
        ]
      }
    })

    this.server.setRequestHandler('resources/read', async (request) => {
      const { uri } = request.params

      if (uri === 'visual-analysis://templates') {
        const templates = {
          website_cloning: {
            description: 'Complete workflow for website cloning analysis',
            steps: [
              'capture_screenshot with full_page=true',
              'analyze_layout to extract structure',
              'extract_color_palette for design system',
              'detect_components for UI mapping',
              'responsive_comparison for breakpoints'
            ]
          },
          visual_regression: {
            description: 'Compare before/after screenshots for regression testing',
            steps: [
              'capture_screenshot for baseline',
              'capture_screenshot for comparison',
              'compare_screenshots with low threshold'
            ]
          },
          design_system_extraction: {
            description: 'Extract design tokens and components',
            steps: [
              'capture_screenshot with device variations',
              'extract_color_palette for colors',
              'analyze_layout for typography and spacing',
              'detect_components for component library'
            ]
          }
        }

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(templates, null, 2)
          }]
        }
      }

      if (uri === 'visual-analysis://best-practices') {
        const bestPractices = `# Visual Analysis Best Practices

## Screenshot Capture
- Use consistent viewport sizes for comparisons
- Wait for dynamic content to load completely
- Capture both full page and above-the-fold views
- Test across multiple device types

## Layout Analysis
- Focus on semantic HTML elements
- Extract computed styles, not inline styles
- Identify reusable component patterns
- Map responsive breakpoint behaviors

## Color Extraction
- Sample sufficient pixels for accurate palette
- Consider color accessibility and contrast
- Extract both dominant and accent colors
- Account for transparency and overlays

## Component Detection
- Use edge detection for visual boundaries
- Classify based on size and position patterns
- Account for nested component structures
- Validate against DOM structure

## Comparison Accuracy
- Set appropriate difference thresholds
- Account for anti-aliasing differences
- Use structural similarity for layouts
- Combine pixel and semantic comparisons
`

        return {
          contents: [{
            uri,
            mimeType: 'text/markdown',
            text: bestPractices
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
    
    console.error(`Visual Analysis MCP Server started`)
    console.error(`Capabilities: Screenshot capture, visual comparison, layout analysis, component detection`)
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
const server = new VisualAnalysisMCPServer()

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down Visual Analysis MCP Server...')
  await server.cleanup()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.error('Shutting down Visual Analysis MCP Server...')
  await server.cleanup()
  process.exit(0)
})

// Start the server
server.start().catch((error) => {
  console.error('Failed to start Visual Analysis MCP Server:', error)
  process.exit(1)
})