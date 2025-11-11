import { test, expect, type Page, type BrowserContext } from '@playwright/test'
import { AuthHelper } from '../e2e/helpers/auth-helper'
import { DataHelper } from '../e2e/helpers/data-helper'

// Performance thresholds based on requirements
const PERFORMANCE_THRESHOLDS = {
  pageLoad: 3000, // 3 seconds
  apiResponse: 500, // 500ms
  renderTime: 100, // 100ms
  inputLatency: 50, // 50ms
  memoryLimit: 100 * 1024 * 1024, // 100MB
  bundleSize: 500 * 1024, // 500KB initial
  totalSize: 2 * 1024 * 1024 // 2MB total
}

// Core Web Vitals thresholds
const WEB_VITALS_THRESHOLDS = {
  LCP: 2500, // Largest Contentful Paint
  FID: 100,  // First Input Delay
  CLS: 0.1   // Cumulative Layout Shift
}

test.describe('Email Templates Performance Tests', () => {
  let context: BrowserContext
  let page: Page
  let authHelper: AuthHelper
  let dataHelper: DataHelper
  let performanceMetrics: any[] = []

  test.beforeAll(async ({ browser }) => {
    authHelper = new AuthHelper(browser)
    dataHelper = new DataHelper()
    
    // Create context with performance monitoring enabled
    context = await browser.newContext({
      // Enable performance tracking
      recordHar: { path: 'test-results/email-templates.har' },
      recordVideo: { dir: 'test-results/videos/' }
    })
  })

  test.beforeEach(async () => {
    page = await context.newPage()
    
    // Setup performance observers
    await page.evaluateOnNewDocument(() => {
      window.performanceMetrics = {
        marks: {},
        measures: {},
        resources: [],
        memory: []
      }
      
      // Mark navigation start
      performance.mark('navigationStart')
      
      // Observe long tasks
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 50) {
              console.warn(`Long task detected: ${entry.duration}ms`)
            }
          }
        })
        observer.observe({ entryTypes: ['longtask'] })
      }
      
      // Track memory usage
      if (performance.memory) {
        setInterval(() => {
          window.performanceMetrics.memory.push({
            timestamp: Date.now(),
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize
          })
        }, 1000)
      }
    })
    
    // Login
    await authHelper.loginAsAdmin(page)
  })

  test.afterEach(async () => {
    // Collect performance metrics
    const metrics = await page.evaluate(() => window.performanceMetrics)
    performanceMetrics.push(metrics)
    
    await page.close()
  })

  test.afterAll(async () => {
    // Generate performance report
    console.log('Performance Test Results:', JSON.stringify(performanceMetrics, null, 2))
    
    await context.close()
    await dataHelper.cleanupTestTemplates()
  })

  test.describe('Page Load Performance', () => {
    test('should load page within performance budget', async () => {
      const startTime = Date.now()
      
      // Navigate to page
      await page.goto('/email-templates')
      
      // Wait for main content
      await page.waitForSelector('[data-testid="email-templates-header"]')
      await page.waitForLoadState('networkidle')
      
      const loadTime = Date.now() - startTime
      
      // Check load time
      expect(loadTime).toBeLessThan(PERFORMANCE_THRESHOLDS.pageLoad)
      
      // Collect navigation timing
      const navigationTiming = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        return {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          domComplete: navigation.domComplete - navigation.domLoading,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart
        }
      })
      
      console.log('Navigation timing:', navigationTiming)
    })

    test('should achieve good Core Web Vitals scores', async () => {
      await page.goto('/email-templates')
      
      // Wait for LCP
      await page.waitForLoadState('networkidle')
      
      const webVitals = await page.evaluate(() => {
        return new Promise((resolve) => {
          let lcp = 0
          let cls = 0
          let fid = 0
          
          // Observe LCP
          new PerformanceObserver((list) => {
            const entries = list.getEntries()
            lcp = entries[entries.length - 1].startTime
          }).observe({ entryTypes: ['largest-contentful-paint'] })
          
          // Observe CLS
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                cls += entry.value
              }
            }
          }).observe({ entryTypes: ['layout-shift'] })
          
          // Simulate user interaction for FID
          setTimeout(() => {
            const start = performance.now()
            document.addEventListener('click', () => {
              fid = performance.now() - start
            }, { once: true })
            
            // Trigger click
            document.body.click()
            
            // Resolve after measurements
            setTimeout(() => {
              resolve({ lcp, cls, fid })
            }, 100)
          }, 1000)
        })
      })
      
      // Verify Core Web Vitals
      expect(webVitals.lcp).toBeLessThan(WEB_VITALS_THRESHOLDS.LCP)
      expect(webVitals.cls).toBeLessThan(WEB_VITALS_THRESHOLDS.CLS)
      expect(webVitals.fid).toBeLessThan(WEB_VITALS_THRESHOLDS.FID)
    })

    test('should efficiently load resources', async () => {
      await page.goto('/email-templates')
      
      // Get resource timing
      const resources = await page.evaluate(() => {
        return performance.getEntriesByType('resource').map(entry => ({
          name: entry.name,
          duration: entry.duration,
          transferSize: entry.transferSize,
          type: entry.initiatorType
        }))
      })
      
      // Check bundle sizes
      const jsResources = resources.filter(r => r.type === 'script')
      const totalJsSize = jsResources.reduce((sum, r) => sum + r.transferSize, 0)
      
      expect(totalJsSize).toBeLessThan(PERFORMANCE_THRESHOLDS.bundleSize)
      
      // Check for slow resources
      const slowResources = resources.filter(r => r.duration > 500)
      expect(slowResources).toHaveLength(0)
    })
  })

  test.describe('Runtime Performance', () => {
    test('should handle large datasets efficiently', async () => {
      // Create many templates
      await dataHelper.generateBulkTemplates(100)
      
      // Measure render time
      const renderStart = Date.now()
      await page.goto('/email-templates')
      await page.waitForSelector('.v-data-table tbody tr')
      const renderTime = Date.now() - renderStart
      
      expect(renderTime).toBeLessThan(5000) // 5 seconds for 100 items
      
      // Check if virtualization is working
      const visibleRows = await page.locator('.v-data-table tbody tr').count()
      expect(visibleRows).toBeLessThanOrEqual(50) // Should virtualize
    })

    test('should maintain smooth scrolling performance', async () => {
      // Create many templates
      await dataHelper.generateBulkTemplates(50)
      await page.goto('/email-templates')
      
      // Measure scroll performance
      const scrollMetrics = await page.evaluate(async () => {
        const metrics = {
          totalFrames: 0,
          droppedFrames: 0,
          scrollTime: 0
        }
        
        let lastTime = performance.now()
        let frameCount = 0
        
        // Track frames during scroll
        const measureFrame = () => {
          const currentTime = performance.now()
          const frameDuration = currentTime - lastTime
          
          metrics.totalFrames++
          if (frameDuration > 16.67) { // 60fps threshold
            metrics.droppedFrames++
          }
          
          lastTime = currentTime
          frameCount++
          
          if (frameCount < 60) {
            requestAnimationFrame(measureFrame)
          }
        }
        
        // Start measuring
        requestAnimationFrame(measureFrame)
        
        // Perform scroll
        const scrollStart = performance.now()
        const table = document.querySelector('.v-data-table__wrapper')
        
        if (table) {
          table.scrollTop = 0
          await new Promise(resolve => setTimeout(resolve, 100))
          table.scrollTop = table.scrollHeight
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
        
        metrics.scrollTime = performance.now() - scrollStart
        
        return metrics
      })
      
      // Should maintain 60fps (less than 10% dropped frames)
      const droppedFrameRatio = scrollMetrics.droppedFrames / scrollMetrics.totalFrames
      expect(droppedFrameRatio).toBeLessThan(0.1)
    })

    test('should have responsive input handling', async () => {
      await page.goto('/email-templates')
      await page.click('[data-testid="create-template-btn"]')
      
      // Measure input latency
      const inputMetrics = await page.evaluate(async () => {
        const textarea = document.querySelector('[data-testid="template-content-textarea"]') as HTMLTextAreaElement
        
        if (!textarea) return { latency: 0 }
        
        const measurements: number[] = []
        
        for (let i = 0; i < 10; i++) {
          const start = performance.now()
          textarea.value += 'Test input '
          textarea.dispatchEvent(new Event('input'))
          await new Promise(resolve => requestAnimationFrame(resolve))
          measurements.push(performance.now() - start)
        }
        
        return {
          latency: measurements.reduce((a, b) => a + b) / measurements.length,
          max: Math.max(...measurements)
        }
      })
      
      expect(inputMetrics.latency).toBeLessThan(PERFORMANCE_THRESHOLDS.inputLatency)
      expect(inputMetrics.max).toBeLessThan(100) // No spikes over 100ms
    })
  })

  test.describe('Memory Performance', () => {
    test('should not leak memory during operations', async () => {
      await page.goto('/email-templates')
      
      // Get initial memory
      const initialMemory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize
        }
        return 0
      })
      
      // Perform operations that could leak memory
      for (let i = 0; i < 10; i++) {
        // Open/close dialog
        await page.click('[data-testid="create-template-btn"]')
        await page.keyboard.press('Escape')
        
        // Edit different templates
        const rows = await page.locator('.v-data-table tbody tr').all()
        if (rows.length > 0) {
          await rows[0].locator('[data-testid="edit-template-btn"]').click()
          await page.keyboard.press('Escape')
        }
      }
      
      // Force garbage collection
      await page.evaluate(() => {
        if (window.gc) {
          window.gc()
        }
      })
      
      // Check memory after operations
      const finalMemory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize
        }
        return 0
      })
      
      // Memory should not increase significantly (allow 10MB increase)
      const memoryIncrease = finalMemory - initialMemory
      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024)
    })

    test('should handle large template content efficiently', async () => {
      await page.goto('/email-templates')
      await page.click('[data-testid="create-template-btn"]')
      
      // Generate large template (100KB)
      const largeContent = dataHelper.generateLargeTemplate(100)
      
      // Measure memory and performance
      const metrics = await page.evaluate(async (content) => {
        const textarea = document.querySelector('[data-testid="template-content-textarea"]') as HTMLTextAreaElement
        
        const startMemory = performance.memory?.usedJSHeapSize || 0
        const startTime = performance.now()
        
        // Input large content
        textarea.value = content
        textarea.dispatchEvent(new Event('input'))
        
        // Wait for validation
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        return {
          inputTime: performance.now() - startTime,
          memoryUsed: (performance.memory?.usedJSHeapSize || 0) - startMemory
        }
      }, largeContent)
      
      // Should handle large content efficiently
      expect(metrics.inputTime).toBeLessThan(2000) // 2 seconds
      expect(metrics.memoryUsed).toBeLessThan(50 * 1024 * 1024) // 50MB
    })
  })

  test.describe('API Performance', () => {
    test('should load templates quickly', async () => {
      await page.goto('/email-templates')
      
      // Intercept API calls
      const apiCalls: any[] = []
      
      page.on('response', response => {
        if (response.url().includes('/configuration/load')) {
          apiCalls.push({
            url: response.url(),
            status: response.status(),
            timing: response.timing()
          })
        }
      })
      
      // Trigger reload
      await page.reload()
      await page.waitForLoadState('networkidle')
      
      // Check API response times
      for (const call of apiCalls) {
        expect(call.timing.responseEnd - call.timing.requestStart).toBeLessThan(PERFORMANCE_THRESHOLDS.apiResponse)
      }
    })

    test('should handle concurrent operations efficiently', async () => {
      await page.goto('/email-templates')
      
      // Create multiple templates concurrently
      const createPromises = []
      
      for (let i = 0; i < 5; i++) {
        createPromises.push(
          page.evaluate(async (index) => {
            const start = performance.now()
            
            // Simulate API call
            await fetch('/api/configuration/update', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                record: {
                  hkey: 'test__template',
                  rkey: `concurrent_${index}`,
                  subject: `Concurrent Test ${index}`,
                  template: 'Test content',
                  domain: 'US'
                }
              })
            })
            
            return performance.now() - start
          }, i)
        )
      }
      
      const timings = await Promise.all(createPromises)
      
      // All requests should complete quickly
      timings.forEach(timing => {
        expect(timing).toBeLessThan(1000) // 1 second each
      })
      
      // Total time should show parallelization
      const maxTiming = Math.max(...timings)
      expect(maxTiming).toBeLessThan(2000) // Not 5x single request
    })
  })

  test.describe('Bundle Size and Loading', () => {
    test('should have optimized bundle sizes', async () => {
      const response = await page.goto('/email-templates')
      
      // Collect all loaded resources
      const resources = await page.evaluate(() => {
        return performance.getEntriesByType('resource').map(entry => ({
          name: entry.name.split('/').pop(),
          size: entry.transferSize,
          duration: entry.duration,
          type: entry.name.split('.').pop()
        }))
      })
      
      // Check JavaScript bundle sizes
      const jsFiles = resources.filter(r => r.type === 'js')
      const totalJsSize = jsFiles.reduce((sum, file) => sum + file.size, 0)
      
      console.log('JavaScript files:', jsFiles)
      expect(totalJsSize).toBeLessThan(PERFORMANCE_THRESHOLDS.totalSize)
      
      // Check CSS bundle sizes
      const cssFiles = resources.filter(r => r.type === 'css')
      const totalCssSize = cssFiles.reduce((sum, file) => sum + file.size, 0)
      
      expect(totalCssSize).toBeLessThan(200 * 1024) // 200KB CSS
      
      // Check for proper code splitting
      const chunkFiles = jsFiles.filter(f => f.name.includes('chunk'))
      expect(chunkFiles.length).toBeGreaterThan(0) // Should have code splitting
    })

    test('should lazy load non-critical resources', async () => {
      await page.goto('/email-templates')
      
      // Check initial resource count
      const initialResources = await page.evaluate(() => {
        return performance.getEntriesByType('resource').length
      })
      
      // Open dialog (should lazy load editor resources)
      await page.click('[data-testid="create-template-btn"]')
      await page.waitForTimeout(500)
      
      // Check resources after interaction
      const afterInteractionResources = await page.evaluate(() => {
        return performance.getEntriesByType('resource').length
      })
      
      // Should load additional resources lazily
      expect(afterInteractionResources).toBeGreaterThan(initialResources)
    })
  })

  test.describe('Rendering Performance', () => {
    test('should minimize layout shifts', async () => {
      await page.goto('/email-templates')
      
      // Monitor layout shifts
      const layoutShifts = await page.evaluate(() => {
        return new Promise((resolve) => {
          const shifts: any[] = []
          
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                shifts.push({
                  value: entry.value,
                  sources: entry.sources?.map(s => s.node?.nodeName)
                })
              }
            }
          })
          
          observer.observe({ entryTypes: ['layout-shift'] })
          
          // Wait for page to stabilize
          setTimeout(() => {
            observer.disconnect()
            resolve(shifts)
          }, 3000)
        })
      })
      
      // Calculate cumulative layout shift
      const cls = layoutShifts.reduce((sum, shift) => sum + shift.value, 0)
      expect(cls).toBeLessThan(WEB_VITALS_THRESHOLDS.CLS)
    })

    test('should efficiently render large forms', async () => {
      await page.goto('/email-templates')
      
      // Measure dialog open performance
      const openMetrics = await page.evaluate(async () => {
        const start = performance.now()
        
        // Click create button
        const button = document.querySelector('[data-testid="create-template-btn"]') as HTMLElement
        button?.click()
        
        // Wait for dialog
        await new Promise(resolve => {
          const observer = new MutationObserver((mutations) => {
            if (document.querySelector('.v-dialog--active')) {
              observer.disconnect()
              resolve(null)
            }
          })
          observer.observe(document.body, { childList: true, subtree: true })
        })
        
        return {
          openTime: performance.now() - start,
          paintTime: 0 // Will be set below
        }
      })
      
      // Should open quickly
      expect(openMetrics.openTime).toBeLessThan(200)
    })
  })

  test.describe('Search and Filter Performance', () => {
    test('should search efficiently through large datasets', async () => {
      // Create many templates
      await dataHelper.generateBulkTemplates(100)
      await page.goto('/email-templates')
      
      // Measure search performance
      const searchMetrics = await page.evaluate(async () => {
        const searchInput = document.querySelector('[data-testid="search-input"]') as HTMLInputElement
        
        const measurements: number[] = []
        
        // Test multiple search queries
        const queries = ['test', 'bulk', 'template', 'confirmation', '50']
        
        for (const query of queries) {
          const start = performance.now()
          
          searchInput.value = query
          searchInput.dispatchEvent(new Event('input'))
          
          // Wait for table update
          await new Promise(resolve => requestAnimationFrame(resolve))
          
          measurements.push(performance.now() - start)
        }
        
        return {
          average: measurements.reduce((a, b) => a + b) / measurements.length,
          max: Math.max(...measurements)
        }
      })
      
      // Search should be fast
      expect(searchMetrics.average).toBeLessThan(50)
      expect(searchMetrics.max).toBeLessThan(100)
    })
  })

  test.describe('Theme Performance', () => {
    const themes = ['dawn', 'night', 'nexus', 'legacy']
    
    for (const theme of themes) {
      test(`should switch to ${theme} theme efficiently`, async () => {
        await page.goto('/email-templates')
        
        // Measure theme switch performance
        const switchMetrics = await page.evaluate(async (themeName) => {
          const start = performance.now()
          
          // Switch theme
          document.documentElement.setAttribute('data-theme', themeName)
          
          // Wait for repaint
          await new Promise(resolve => requestAnimationFrame(resolve))
          
          return {
            switchTime: performance.now() - start
          }
        }, theme)
        
        // Theme switch should be instant
        expect(switchMetrics.switchTime).toBeLessThan(50)
      })
    }
  })

  test.describe('Performance Monitoring', () => {
    test('should track custom performance metrics', async () => {
      await page.goto('/email-templates')
      
      // Set up custom performance marks
      await page.evaluate(() => {
        performance.mark('page-interactive')
        
        // Mark when data is loaded
        const observer = new MutationObserver(() => {
          if (document.querySelector('.v-data-table tbody tr')) {
            performance.mark('data-loaded')
            performance.measure('time-to-data', 'navigationStart', 'data-loaded')
            observer.disconnect()
          }
        })
        observer.observe(document.body, { childList: true, subtree: true })
      })
      
      await page.waitForSelector('.v-data-table tbody tr')
      
      // Get custom metrics
      const customMetrics = await page.evaluate(() => {
        const measures = performance.getEntriesByType('measure')
        return measures.map(m => ({
          name: m.name,
          duration: m.duration
        }))
      })
      
      // Verify custom metrics are tracked
      const timeToData = customMetrics.find(m => m.name === 'time-to-data')
      expect(timeToData).toBeDefined()
      expect(timeToData!.duration).toBeLessThan(2000)
    })
  })
})