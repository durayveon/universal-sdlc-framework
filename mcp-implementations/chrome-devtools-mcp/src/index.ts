#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import CDP from 'chrome-remote-interface'
import { launch } from 'chrome-launcher'
import { chromium } from 'playwright'
import fs from 'fs/promises'

/**
 * Chrome DevTools MCP Server
 * Live DOM inspection, computed styles, performance monitoring, and debugging
 */
class ChromeDevToolsMCPServer {
  private server: Server
  private chromeInstance: any = null
  private cdpClient: any = null
  private activePage: string | null = null

  constructor() {
    this.server = new Server(
      {
        name: 'chrome-devtools-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    )

    this.setupTools()
    this.setupResources()
  }

  /**
   * Launch Chrome instance and connect CDP
   */
  private async ensureChromeConnection(): Promise<any> {
    if (!this.chromeInstance || !this.cdpClient) {
      // Launch Chrome with debugging enabled
      this.chromeInstance = await launch({
        chromeFlags: [
          '--headless',
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--remote-debugging-port=9222'
        ]
      })

      // Connect to Chrome DevTools Protocol
      this.cdpClient = await CDP({ port: 9222 })
      
      // Enable necessary domains
      await this.cdpClient.Page.enable()
      await this.cdpClient.DOM.enable()
      await this.cdpClient.CSS.enable()
      await this.cdpClient.Runtime.enable()
      await this.cdpClient.Performance.enable()
      await this.cdpClient.Network.enable()
    }

    return this.cdpClient
  }

  /**
   * Setup MCP tools
   */
  private setupTools(): void {
    this.server.setRequestHandler('tools/call', async (request) => {
      const { name, arguments: args } = request.params

      switch (name) {
        case 'navigate_to_url': {
          const { url } = z.object({
            url: z.string().url().describe('URL to navigate to')
          }).parse(args)

          try {
            const client = await this.ensureChromeConnection()
            
            // Navigate to URL and wait for load
            const navigationResult = await client.Page.navigate({ url })
            await client.Page.loadEventFired()
            
            this.activePage = url

            // Get page info
            const document = await client.DOM.getDocument()
            
            return {
              content: [{
                type: 'text',
                text: `Successfully navigated to: ${url}\\n` +
                     `Page loaded with document node ID: ${document.root.nodeId}\\n` +
                     `Frame ID: ${navigationResult.frameId}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Navigation error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'get_computed_styles': {
          const { selector, output_path } = z.object({
            selector: z.string().describe('CSS selector for elements to analyze'),
            output_path: z.string().describe('Path to save computed styles JSON')
          }).parse(args)

          try {
            const client = await this.ensureChromeConnection()
            
            if (!this.activePage) {
              throw new Error('No active page. Use navigate_to_url first.')
            }

            // Get document root
            const document = await client.DOM.getDocument()
            
            // Query selector
            const nodes = await client.DOM.querySelectorAll({
              nodeId: document.root.nodeId,
              selector
            })

            if (nodes.nodeIds.length === 0) {
              throw new Error(`No elements found with selector: ${selector}`)
            }

            const computedStyles = []

            for (const nodeId of nodes.nodeIds.slice(0, 10)) { // Limit to first 10 elements
              // Get computed styles for this node
              const styles = await client.CSS.getComputedStyleForNode({ nodeId })
              
              // Get node info
              const nodeInfo = await client.DOM.describeNode({ nodeId })
              
              const styleData = {
                nodeId,
                nodeName: nodeInfo.node.nodeName,
                nodeValue: nodeInfo.node.nodeValue,
                attributes: nodeInfo.node.attributes || [],
                className: nodeInfo.node.attributes ? 
                  nodeInfo.node.attributes[nodeInfo.node.attributes.indexOf('class') + 1] || '' : '',
                computedStyle: {}
              }

              // Process computed styles
              styles.computedStyle.forEach((style: any) => {
                styleData.computedStyle[style.name] = style.value
              })

              // Get box model
              try {
                const boxModel = await client.DOM.getBoxModel({ nodeId })
                styleData.boxModel = {
                  content: boxModel.model.content,
                  padding: boxModel.model.padding,
                  border: boxModel.model.border,
                  margin: boxModel.model.margin,
                  width: boxModel.model.width,
                  height: boxModel.model.height
                }
              } catch (boxError) {
                // Some elements don't have box models
                styleData.boxModel = null
              }

              computedStyles.push(styleData)
            }

            // Save to file
            await fs.mkdir(require('path').dirname(output_path), { recursive: true })
            await fs.writeFile(output_path, JSON.stringify({
              url: this.activePage,
              selector,
              timestamp: new Date().toISOString(),
              elementCount: computedStyles.length,
              elements: computedStyles
            }, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Computed styles extracted:\\n` +
                     `- Selector: ${selector}\\n` +
                     `- Elements analyzed: ${computedStyles.length}\\n` +
                     `- Output: ${output_path}\\n` +
                     `- Properties per element: ~${Object.keys(computedStyles[0]?.computedStyle || {}).length}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Computed styles error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'inspect_element': {
          const { selector } = z.object({
            selector: z.string().describe('CSS selector for element to inspect')
          }).parse(args)

          try {
            const client = await this.ensureChromeConnection()
            
            if (!this.activePage) {
              throw new Error('No active page. Use navigate_to_url first.')
            }

            const document = await client.DOM.getDocument()
            const nodes = await client.DOM.querySelectorAll({
              nodeId: document.root.nodeId,
              selector
            })

            if (nodes.nodeIds.length === 0) {
              throw new Error(`No elements found with selector: ${selector}`)
            }

            const nodeId = nodes.nodeIds[0] // Inspect first matching element
            
            // Get detailed node info
            const nodeInfo = await client.DOM.describeNode({ 
              nodeId,
              depth: 2 // Include children up to depth 2
            })

            // Get computed styles
            const styles = await client.CSS.getComputedStyleForNode({ nodeId })
            
            // Get matched CSS rules
            const matchedRules = await client.CSS.getMatchedStylesForNode({ nodeId })
            
            // Get box model
            let boxModel = null
            try {
              const boxModelResult = await client.DOM.getBoxModel({ nodeId })
              boxModel = boxModelResult.model
            } catch {
              // Element might not have a box model
            }

            // Extract properties
            const computedStyleObj = {}
            styles.computedStyle.forEach((style: any) => {
              computedStyleObj[style.name] = style.value
            })

            // Extract matched rules
            const appliedRules = []
            if (matchedRules.matchedCSSRules) {
              for (const rule of matchedRules.matchedCSSRules) {
                appliedRules.push({
                  selector: rule.rule.selectorList?.selectors.map(s => s.text).join(', '),
                  source: rule.rule.origin,
                  styleSheetId: rule.rule.styleSheetId,
                  properties: rule.rule.style?.cssProperties || []
                })
              }
            }

            const inspection = {
              selector,
              nodeInfo: {
                nodeName: nodeInfo.node.nodeName,
                nodeType: nodeInfo.node.nodeType,
                nodeValue: nodeInfo.node.nodeValue,
                attributes: nodeInfo.node.attributes || [],
                childNodeCount: nodeInfo.node.childNodeCount
              },
              computedStyles: computedStyleObj,
              appliedRules,
              boxModel,
              position: boxModel ? {
                x: Math.min(...boxModel.border),
                y: Math.min(...boxModel.border.slice(1)),
                width: Math.max(...boxModel.border) - Math.min(...boxModel.border),
                height: Math.max(...boxModel.border.slice(1)) - Math.min(...boxModel.border.slice(1))
              } : null
            }

            return {
              content: [{
                type: 'text',
                text: `Element inspection:\\n` +
                     `- Element: ${nodeInfo.node.nodeName}\\n` +
                     `- Selector: ${selector}\\n` +
                     `- Attributes: ${nodeInfo.node.attributes?.length / 2 || 0}\\n` +
                     `- Computed styles: ${Object.keys(computedStyleObj).length}\\n` +
                     `- Applied rules: ${appliedRules.length}\\n` +
                     `- Position: ${inspection.position ? `${inspection.position.x},${inspection.position.y} (${inspection.position.width}x${inspection.position.height})` : 'N/A'}\\n\\n` +
                     `Key styles:\\n${Object.entries(computedStyleObj).slice(0, 10).map(([k, v]) => `- ${k}: ${v}`).join('\\n')}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Element inspection error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'extract_css_rules': {
          const { output_path, include_computed = false } = z.object({
            output_path: z.string().describe('Path to save CSS rules'),
            include_computed: z.boolean().optional().describe('Include computed styles for all elements')
          }).parse(args)

          try {
            const client = await this.ensureChromeConnection()
            
            if (!this.activePage) {
              throw new Error('No active page. Use navigate_to_url first.')
            }

            // Get all stylesheets
            const stylesheets = await client.CSS.getAllStyleSheets()
            
            const cssData = {
              url: this.activePage,
              timestamp: new Date().toISOString(),
              stylesheets: [],
              rules: [],
              computedStyles: include_computed ? [] : null
            }

            // Process each stylesheet
            for (const stylesheet of stylesheets.headers) {
              try {
                const sheetText = await client.CSS.getStyleSheetText({
                  styleSheetId: stylesheet.styleSheetId
                })

                const rules = await client.CSS.getRulesForStyleSheet({
                  styleSheetId: stylesheet.styleSheetId
                })

                cssData.stylesheets.push({
                  id: stylesheet.styleSheetId,
                  sourceURL: stylesheet.sourceURL,
                  origin: stylesheet.origin,
                  title: stylesheet.title,
                  disabled: stylesheet.disabled,
                  length: sheetText.text.length,
                  ruleCount: rules.rules.length
                })

                // Extract rules
                rules.rules.forEach((rule: any) => {
                  if (rule.type === 'StyleRule') {
                    cssData.rules.push({
                      stylesheetId: stylesheet.styleSheetId,
                      selector: rule.selectorList?.selectors.map(s => s.text).join(', '),
                      properties: rule.style?.cssProperties || [],
                      range: rule.range,
                      origin: rule.origin
                    })
                  }
                })
              } catch (sheetError) {
                console.error(`Error processing stylesheet ${stylesheet.styleSheetId}:`, sheetError)
              }
            }

            // Optionally include computed styles for all elements
            if (include_computed) {
              const document = await client.DOM.getDocument()
              const allNodes = await client.DOM.querySelectorAll({
                nodeId: document.root.nodeId,
                selector: '*'
              })

              // Limit to prevent overwhelming output
              const nodesToProcess = allNodes.nodeIds.slice(0, 100)
              
              for (const nodeId of nodesToProcess) {
                try {
                  const nodeInfo = await client.DOM.describeNode({ nodeId })
                  const styles = await client.CSS.getComputedStyleForNode({ nodeId })
                  
                  const computedStyleObj = {}
                  styles.computedStyle.forEach((style: any) => {
                    computedStyleObj[style.name] = style.value
                  })

                  cssData.computedStyles.push({
                    nodeId,
                    nodeName: nodeInfo.node.nodeName,
                    className: nodeInfo.node.attributes ? 
                      nodeInfo.node.attributes[nodeInfo.node.attributes.indexOf('class') + 1] || '' : '',
                    computedStyles: computedStyleObj
                  })
                } catch (nodeError) {
                  // Skip problematic nodes
                }
              }
            }

            // Save to file
            await fs.mkdir(require('path').dirname(output_path), { recursive: true })
            await fs.writeFile(output_path, JSON.stringify(cssData, null, 2))

            return {
              content: [{
                type: 'text',
                text: `CSS rules extracted:\\n` +
                     `- Stylesheets: ${cssData.stylesheets.length}\\n` +
                     `- Total rules: ${cssData.rules.length}\\n` +
                     `- Computed styles: ${cssData.computedStyles ? cssData.computedStyles.length : 'Not included'}\\n` +
                     `- Output: ${output_path}\\n` +
                     `- File size: ${JSON.stringify(cssData).length} characters`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `CSS rules extraction error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'performance_analysis': {
          const { url, output_path, duration = 5000 } = z.object({
            url: z.string().url().describe('URL to analyze performance'),
            output_path: z.string().describe('Path to save performance analysis'),
            duration: z.number().optional().describe('Recording duration in milliseconds')
          }).parse(args)

          try {
            const client = await this.ensureChromeConnection()
            
            // Start performance monitoring
            await client.Performance.enable()
            await client.Performance.startPreciseCoverage({ callCount: true, detailed: true })
            
            // Start timeline recording
            await client.Performance.start()

            // Navigate to URL
            await client.Page.navigate({ url })
            await client.Page.loadEventFired()

            // Wait for specified duration to collect metrics
            await new Promise(resolve => setTimeout(resolve, duration))

            // Stop recording and collect data
            const performanceMetrics = await client.Performance.getMetrics()
            const timelineData = await client.Performance.stop()
            
            // Get coverage data
            const coverageData = await client.Performance.takePreciseCoverage()
            await client.Performance.stopPreciseCoverage()

            // Process metrics
            const metrics = {}
            performanceMetrics.metrics.forEach((metric: any) => {
              metrics[metric.name] = metric.value
            })

            // Analyze timeline events
            const eventSummary = {
              totalEvents: timelineData.traceEvents ? timelineData.traceEvents.length : 0,
              eventsByCategory: {},
              loadingPhases: {}
            }

            if (timelineData.traceEvents) {
              timelineData.traceEvents.forEach((event: any) => {
                const category = event.cat || 'unknown'
                eventSummary.eventsByCategory[category] = (eventSummary.eventsByCategory[category] || 0) + 1
                
                // Identify key loading phases
                if (event.name === 'firstPaint') {
                  eventSummary.loadingPhases.firstPaint = event.ts
                }
                if (event.name === 'firstContentfulPaint') {
                  eventSummary.loadingPhases.firstContentfulPaint = event.ts
                }
                if (event.name === 'loadEventEnd') {
                  eventSummary.loadingPhases.loadEventEnd = event.ts
                }
              })
            }

            // Analyze coverage
            let totalBytes = 0
            let usedBytes = 0
            
            if (coverageData.result) {
              coverageData.result.forEach((entry: any) => {
                totalBytes += entry.text ? entry.text.length : 0
                entry.ranges.forEach((range: any) => {
                  usedBytes += range.end - range.start
                })
              })
            }

            const analysis = {
              url,
              timestamp: new Date().toISOString(),
              duration,
              metrics,
              timeline: eventSummary,
              coverage: {
                totalBytes,
                usedBytes,
                unusedBytes: totalBytes - usedBytes,
                utilizationPercentage: totalBytes > 0 ? ((usedBytes / totalBytes) * 100).toFixed(2) : 0
              },
              recommendations: []
            }

            // Generate recommendations based on metrics
            if (metrics.LayoutCount > 10) {
              analysis.recommendations.push('High layout count detected. Consider optimizing CSS to reduce layout thrashing.')
            }
            
            if (metrics.RecalcStyleCount > 20) {
              analysis.recommendations.push('Frequent style recalculations. Review CSS selectors and avoid complex calculations.')
            }
            
            if (analysis.coverage.utilizationPercentage < 50) {
              analysis.recommendations.push(`Code utilization is low (${analysis.coverage.utilizationPercentage}%). Consider code splitting or removing unused code.`)
            }

            // Save analysis
            await fs.mkdir(require('path').dirname(output_path), { recursive: true })
            await fs.writeFile(output_path, JSON.stringify(analysis, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Performance analysis completed:\\n` +
                     `- URL: ${url}\\n` +
                     `- Duration: ${duration}ms\\n` +
                     `- Metrics collected: ${Object.keys(metrics).length}\\n` +
                     `- Timeline events: ${eventSummary.totalEvents}\\n` +
                     `- Code utilization: ${analysis.coverage.utilizationPercentage}%\\n` +
                     `- Recommendations: ${analysis.recommendations.length}\\n` +
                     `- Output: ${output_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Performance analysis error: ${error instanceof Error ? error.message : 'Unknown error'}`
              }],
              isError: true
            }
          }
        }

        case 'network_analysis': {
          const { url, output_path } = z.object({
            url: z.string().url().describe('URL to analyze network activity'),
            output_path: z.string().describe('Path to save network analysis')
          }).parse(args)

          try {
            const client = await this.ensureChromeConnection()
            
            const networkRequests = []
            
            // Set up network monitoring
            await client.Network.enable()
            
            // Listen to network events
            client.Network.requestWillBeSent((params: any) => {
              networkRequests.push({
                requestId: params.requestId,
                url: params.request.url,
                method: params.request.method,
                headers: params.request.headers,
                timestamp: params.timestamp,
                type: 'request'
              })
            })

            client.Network.responseReceived((params: any) => {
              const request = networkRequests.find(req => req.requestId === params.requestId)
              if (request) {
                request.response = {
                  status: params.response.status,
                  statusText: params.response.statusText,
                  headers: params.response.headers,
                  mimeType: params.response.mimeType,
                  encodedDataLength: params.response.encodedDataLength,
                  timestamp: params.timestamp
                }
                request.responseTime = params.timestamp - request.timestamp
              }
            })

            client.Network.loadingFinished((params: any) => {
              const request = networkRequests.find(req => req.requestId === params.requestId)
              if (request) {
                request.finished = {
                  encodedDataLength: params.encodedDataLength,
                  timestamp: params.timestamp
                }
                request.totalTime = params.timestamp - request.timestamp
              }
            })

            // Navigate and collect network data
            await client.Page.navigate({ url })
            await client.Page.loadEventFired()
            
            // Wait a bit more for async requests
            await new Promise(resolve => setTimeout(resolve, 3000))

            // Analyze network requests
            const analysis = {
              url,
              timestamp: new Date().toISOString(),
              totalRequests: networkRequests.length,
              requestsByType: {},
              requestsByStatus: {},
              totalBytes: 0,
              averageResponseTime: 0,
              slowestRequests: [],
              largestRequests: [],
              failedRequests: []
            }

            let totalResponseTime = 0
            let responseTimeCount = 0

            networkRequests.forEach(request => {
              // Count by type
              const type = request.response?.mimeType?.split('/')[0] || 'unknown'
              analysis.requestsByType[type] = (analysis.requestsByType[type] || 0) + 1

              // Count by status
              if (request.response) {
                const status = Math.floor(request.response.status / 100) * 100
                analysis.requestsByStatus[status] = (analysis.requestsByStatus[status] || 0) + 1

                // Calculate total bytes
                if (request.finished?.encodedDataLength) {
                  analysis.totalBytes += request.finished.encodedDataLength
                }

                // Track response times
                if (request.responseTime) {
                  totalResponseTime += request.responseTime
                  responseTimeCount++
                }

                // Track failed requests
                if (request.response.status >= 400) {
                  analysis.failedRequests.push({
                    url: request.url,
                    status: request.response.status,
                    statusText: request.response.statusText
                  })
                }
              }
            })

            // Calculate averages and sort for insights
            analysis.averageResponseTime = responseTimeCount > 0 ? totalResponseTime / responseTimeCount : 0

            // Find slowest requests
            analysis.slowestRequests = networkRequests
              .filter(req => req.responseTime)
              .sort((a, b) => b.responseTime - a.responseTime)
              .slice(0, 5)
              .map(req => ({
                url: req.url,
                responseTime: req.responseTime,
                size: req.finished?.encodedDataLength || 0
              }))

            // Find largest requests
            analysis.largestRequests = networkRequests
              .filter(req => req.finished?.encodedDataLength)
              .sort((a, b) => (b.finished?.encodedDataLength || 0) - (a.finished?.encodedDataLength || 0))
              .slice(0, 5)
              .map(req => ({
                url: req.url,
                size: req.finished?.encodedDataLength || 0,
                responseTime: req.responseTime || 0
              }))

            // Save analysis
            await fs.mkdir(require('path').dirname(output_path), { recursive: true })
            await fs.writeFile(output_path, JSON.stringify({
              ...analysis,
              allRequests: networkRequests // Include full data
            }, null, 2))

            return {
              content: [{
                type: 'text',
                text: `Network analysis completed:\\n` +
                     `- URL: ${url}\\n` +
                     `- Total requests: ${analysis.totalRequests}\\n` +
                     `- Total bytes: ${(analysis.totalBytes / 1024 / 1024).toFixed(2)} MB\\n` +
                     `- Average response time: ${analysis.averageResponseTime.toFixed(2)}ms\\n` +
                     `- Failed requests: ${analysis.failedRequests.length}\\n` +
                     `- Request types: ${Object.keys(analysis.requestsByType).join(', ')}\\n` +
                     `- Output: ${output_path}`
              }]
            }
          } catch (error) {
            return {
              content: [{
                type: 'text',
                text: `Network analysis error: ${error instanceof Error ? error.message : 'Unknown error'}`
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
            name: 'navigate_to_url',
            description: 'Navigate to a URL and establish connection for inspection',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to navigate to'
                }
              },
              required: ['url']
            }
          },
          {
            name: 'get_computed_styles',
            description: 'Extract computed styles for elements matching a CSS selector',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS selector for elements to analyze'
                },
                output_path: {
                  type: 'string',
                  description: 'Path to save computed styles JSON'
                }
              },
              required: ['selector', 'output_path']
            }
          },
          {
            name: 'inspect_element',
            description: 'Detailed inspection of a single element including styles and box model',
            inputSchema: {
              type: 'object',
              properties: {
                selector: {
                  type: 'string',
                  description: 'CSS selector for element to inspect'
                }
              },
              required: ['selector']
            }
          },
          {
            name: 'extract_css_rules',
            description: 'Extract all CSS rules from stylesheets and optionally computed styles',
            inputSchema: {
              type: 'object',
              properties: {
                output_path: {
                  type: 'string',
                  description: 'Path to save CSS rules'
                },
                include_computed: {
                  type: 'boolean',
                  description: 'Include computed styles for all elements',
                  default: false
                }
              },
              required: ['output_path']
            }
          },
          {
            name: 'performance_analysis',
            description: 'Analyze page performance metrics and generate recommendations',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to analyze performance'
                },
                output_path: {
                  type: 'string',
                  description: 'Path to save performance analysis'
                },
                duration: {
                  type: 'number',
                  description: 'Recording duration in milliseconds',
                  default: 5000
                }
              },
              required: ['url', 'output_path']
            }
          },
          {
            name: 'network_analysis',
            description: 'Analyze network requests, response times, and resource loading',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  format: 'uri',
                  description: 'URL to analyze network activity'
                },
                output_path: {
                  type: 'string',
                  description: 'Path to save network analysis'
                }
              },
              required: ['url', 'output_path']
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
            uri: 'chrome-devtools://connection-status',
            name: 'Connection Status',
            description: 'Current Chrome DevTools Protocol connection status'
          },
          {
            uri: 'chrome-devtools://capabilities',
            name: 'DevTools Capabilities',
            description: 'Available Chrome DevTools Protocol domains and methods'
          }
        ]
      }
    })

    this.server.setRequestHandler('resources/read', async (request) => {
      const { uri } = request.params

      if (uri === 'chrome-devtools://connection-status') {
        const status = {
          chromeRunning: !!this.chromeInstance,
          cdpConnected: !!this.cdpClient,
          activePage: this.activePage,
          debuggingPort: 9222,
          timestamp: new Date().toISOString()
        }

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(status, null, 2)
          }]
        }
      }

      if (uri === 'chrome-devtools://capabilities') {
        const capabilities = {
          domains: [
            'Page - Page navigation and lifecycle',
            'DOM - Document Object Model inspection',
            'CSS - Stylesheet and computed style analysis', 
            'Runtime - JavaScript execution and evaluation',
            'Network - Network request monitoring',
            'Performance - Performance metrics and timeline',
            'Security - Security state and certificate info',
            'Console - Console message handling'
          ],
          features: [
            'Live DOM inspection',
            'Computed style extraction',
            'CSS rule analysis',
            'Performance profiling',
            'Network monitoring',
            'JavaScript execution',
            'Element highlighting',
            'Accessibility tree analysis'
          ]
        }

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(capabilities, null, 2)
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
    
    console.error(`Chrome DevTools MCP Server started`)
    console.error(`Ready to connect to Chrome instances on port 9222`)
  }

  /**
   * Cleanup Chrome and CDP connections
   */
  async cleanup(): Promise<void> {
    if (this.cdpClient) {
      try {
        await this.cdpClient.close()
        console.error('CDP client closed')
      } catch (error) {
        console.error('Error closing CDP client:', error)
      }
    }

    if (this.chromeInstance) {
      try {
        await this.chromeInstance.kill()
        console.error('Chrome instance terminated')
      } catch (error) {
        console.error('Error killing Chrome instance:', error)
      }
    }
  }
}

// Start the server
const server = new ChromeDevToolsMCPServer()

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down Chrome DevTools MCP Server...')
  await server.cleanup()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.error('Shutting down Chrome DevTools MCP Server...')
  await server.cleanup()
  process.exit(0)
})

// Start the server
server.start().catch((error) => {
  console.error('Failed to start Chrome DevTools MCP Server:', error)
  process.exit(1)
})