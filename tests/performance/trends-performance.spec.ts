import { test, expect } from '@playwright/test'

/**
 * Performance Tests for Billing Trends Page
 * 
 * Tests performance metrics including:
 * - Page load time
 * - First Contentful Paint (FCP)
 * - Largest Contentful Paint (LCP)
 * - Cumulative Layout Shift (CLS)
 * - First Input Delay (FID)
 * - Bundle size analysis
 * - Memory usage
 * - Chart rendering performance
 */

const TEST_CONFIG = {
  baseURL: 'http://localhost:3000',
  mockJWT: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJjb2duaXRvOmdyb3VwcyI6WyJhZG1pbiJdLCJleHAiOjk5OTk5OTk5OTl9.mock-signature',
  performanceBudget: {
    pageLoadTime: 3000,      // 3 seconds
    fcpTime: 1500,           // 1.5 seconds
    lcpTime: 2500,           // 2.5 seconds
    clsScore: 0.1,           // Less than 0.1
    memoryUsage: 50 * 1024 * 1024, // 50MB
    bundleSize: 2 * 1024 * 1024,    // 2MB
    chartRenderTime: 1000    // 1 second
  }
}

// Helper function to authenticate and navigate
async function authenticateAndNavigate(page: any) {
  await page.goto('/')
  
  await page.evaluate((token) => {
    sessionStorage.setItem('idToken', token)
    const payload = JSON.parse(atob(token.split('.')[1]))
    
    const authState = {
      isLoggedIn: true,
      user: {
        username: payload.sub,
        email: payload.email,
        groups: payload['cognito:groups']
      },
      token: token,
      idToken: token,
      loading: false,
      sessionExpired: false
    }
    
    localStorage.setItem('pinia-auth', JSON.stringify(authState))
  }, TEST_CONFIG.mockJWT)
  
  await page.reload()
  await page.goto('/trends')
}

// Helper to get Web Vitals metrics
async function getWebVitals(page: any) {
  return await page.evaluate(() => {
    return new Promise((resolve) => {
      const vitals = {
        fcp: null,
        lcp: null,
        cls: null,
        fid: null,
        ttfb: null
      }

      // First Contentful Paint
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        vitals.fcp = entries[0]?.startTime
      }).observe({ entryTypes: ['paint'] })

      // Largest Contentful Paint
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        vitals.lcp = entries[entries.length - 1]?.startTime
      }).observe({ entryTypes: ['largest-contentful-paint'] })

      // Cumulative Layout Shift
      let clsScore = 0
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsScore += (entry as any).value
          }
        }
        vitals.cls = clsScore
      }).observe({ entryTypes: ['layout-shift'] })

      // First Input Delay
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        vitals.fid = entries[0]?.processingStart - entries[0]?.startTime
      }).observe({ entryTypes: ['first-input'] })

      // Time to First Byte
      const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      vitals.ttfb = navigationEntry?.responseStart - navigationEntry?.requestStart

      setTimeout(() => resolve(vitals), 5000) // Wait 5 seconds for metrics
    })
  })
}

// Helper to measure bundle size
async function getBundleSize(page: any) {
  const responses = []
  
  page.on('response', response => {
    if (response.url().includes('.js') || response.url().includes('.css')) {
      responses.push({
        url: response.url(),
        size: response.headers()['content-length'] || 0
      })
    }
  })
  
  await page.goto('/trends')
  await page.waitForLoadState('networkidle')
  
  return responses.reduce((total, response) => total + parseInt(response.size), 0)
}

// Helper to measure memory usage
async function getMemoryUsage(page: any) {
  return await page.evaluate(() => {
    if ('memory' in performance) {
      return {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
      }
    }
    return null
  })
}

test.describe('Trends Page Performance', () => {
  test.beforeEach(async ({ page }) => {
    // Enable performance monitoring
    await page.addInitScript(() => {
      // Enable performance observer
      window.performance.mark('navigation-start')
    })
  })

  test('should meet Core Web Vitals performance budget', async ({ page }) => {
    const startTime = Date.now()
    
    await authenticateAndNavigate(page)
    await page.waitForLoadState('networkidle')
    
    const loadTime = Date.now() - startTime
    const webVitals = await getWebVitals(page)
    
    // Page Load Time
    expect(loadTime).toBeLessThan(TEST_CONFIG.performanceBudget.pageLoadTime)
    console.log(`Page Load Time: ${loadTime}ms (Budget: ${TEST_CONFIG.performanceBudget.pageLoadTime}ms)`)
    
    // First Contentful Paint
    if (webVitals.fcp) {
      expect(webVitals.fcp).toBeLessThan(TEST_CONFIG.performanceBudget.fcpTime)
      console.log(`FCP: ${webVitals.fcp}ms (Budget: ${TEST_CONFIG.performanceBudget.fcpTime}ms)`)
    }
    
    // Largest Contentful Paint
    if (webVitals.lcp) {
      expect(webVitals.lcp).toBeLessThan(TEST_CONFIG.performanceBudget.lcpTime)
      console.log(`LCP: ${webVitals.lcp}ms (Budget: ${TEST_CONFIG.performanceBudget.lcpTime}ms)`)
    }
    
    // Cumulative Layout Shift
    if (webVitals.cls !== null) {
      expect(webVitals.cls).toBeLessThan(TEST_CONFIG.performanceBudget.clsScore)
      console.log(`CLS: ${webVitals.cls} (Budget: ${TEST_CONFIG.performanceBudget.clsScore})`)
    }
  })

  test('should have acceptable bundle size', async ({ page }) => {
    const bundleSize = await getBundleSize(page)
    
    expect(bundleSize).toBeLessThan(TEST_CONFIG.performanceBudget.bundleSize)
    console.log(`Bundle Size: ${(bundleSize / 1024 / 1024).toFixed(2)}MB (Budget: ${(TEST_CONFIG.performanceBudget.bundleSize / 1024 / 1024).toFixed(2)}MB)`)
  })

  test('should have acceptable memory usage', async ({ page }) => {
    await authenticateAndNavigate(page)
    await page.waitForLoadState('networkidle')
    
    // Force garbage collection if available
    await page.evaluate(() => {
      if (window.gc) {
        window.gc()
      }
    })
    
    const memoryUsage = await getMemoryUsage(page)
    
    if (memoryUsage) {
      expect(memoryUsage.usedJSHeapSize).toBeLessThan(TEST_CONFIG.performanceBudget.memoryUsage)
      console.log(`Memory Usage: ${(memoryUsage.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB (Budget: ${(TEST_CONFIG.performanceBudget.memoryUsage / 1024 / 1024).toFixed(2)}MB)`)
    }
  })

  test('should render charts efficiently', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Mock large dataset for chart performance testing
    await page.route('**/billing', route => {
      const largeData = {
        Items: Array.from({ length: 500 }, (_, i) => ({
          rkey: `2024-01-${String(i + 1).padStart(3, '0')}`,
          by_product: {
            [`product-${i % 10}`]: {
              [`item-${i}`]: {
                paidAt: i % 2 === 0 ? '2024-01-01' : null,
                isRedirect: i % 3 === 0,
                consulate: `consulate-${i % 5}`
              }
            }
          }
        }))
      }
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(largeData)
      })
    })
    
    // Set date range and load data
    await page.evaluate(() => {
      // Simulate date selection (simplified)
      window.dispatchEvent(new Event('date-selected'))
    })
    
    const chartRenderStart = Date.now()
    
    // Click load trends button
    await page.locator('button:has-text("Load Trends")').click()
    
    // Wait for chart to appear
    await page.waitForSelector('canvas', { timeout: 10000 })
    
    const chartRenderTime = Date.now() - chartRenderStart
    
    expect(chartRenderTime).toBeLessThan(TEST_CONFIG.performanceBudget.chartRenderTime)
    console.log(`Chart Render Time: ${chartRenderTime}ms (Budget: ${TEST_CONFIG.performanceBudget.chartRenderTime}ms)`)
  })

  test('should handle rapid filter changes efficiently', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Load initial data
    await page.evaluate(() => {
      window.dispatchEvent(new Event('date-selected'))
    })
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.metric-card')
    
    // Measure filter change performance
    const filterChangeStart = Date.now()
    
    // Rapidly change filters
    await page.locator('.v-expansion-panel-title').click()
    await page.locator('input[type="checkbox"]').check() // Paid only
    await page.locator('input[type="checkbox"]').uncheck()
    await page.locator('input[type="checkbox"]').check()
    
    // Wait for UI to stabilize
    await page.waitForTimeout(500)
    
    const filterChangeTime = Date.now() - filterChangeStart
    
    expect(filterChangeTime).toBeLessThan(2000) // Should be under 2 seconds
    console.log(`Filter Change Time: ${filterChangeTime}ms`)
  })

  test('should scroll smoothly with large datasets', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Mock very large dataset
    await page.route('**/billing', route => {
      const veryLargeData = {
        Items: Array.from({ length: 2000 }, (_, i) => ({
          rkey: `2024-${String(Math.floor(i / 31) + 1).padStart(2, '0')}-${String((i % 31) + 1).padStart(2, '0')}`,
          by_product: {
            [`product-${i % 20}`]: {
              [`item-${i}`]: {
                paidAt: i % 2 === 0 ? '2024-01-01' : null,
                isRedirect: i % 3 === 0,
                consulate: `consulate-${i % 10}`
              }
            }
          }
        }))
      }
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(veryLargeData)
      })
    })
    
    await page.evaluate(() => {
      window.dispatchEvent(new Event('date-selected'))
    })
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.data-table-card')
    
    // Measure scroll performance
    const scrollStart = Date.now()
    
    // Perform scrolling
    await page.evaluate(() => {
      const table = document.querySelector('.trend-table')
      if (table) {
        table.scrollTop = 1000
      }
    })
    
    await page.waitForTimeout(100)
    
    const scrollTime = Date.now() - scrollStart
    
    expect(scrollTime).toBeLessThan(500) // Should be smooth
    console.log(`Scroll Performance: ${scrollTime}ms`)
  })

  test('should handle CSV export efficiently', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Load data first
    await page.evaluate(() => {
      window.dispatchEvent(new Event('date-selected'))
    })
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.metric-card')
    
    // Measure CSV export performance
    const exportStart = Date.now()
    
    // Trigger CSV export
    await page.locator('.fab-main').click()
    
    // Set up download handling
    const downloadPromise = page.waitForEvent('download')
    await page.locator('button').filter({ hasText: 'mdi-file-export' }).click()
    
    await downloadPromise
    
    const exportTime = Date.now() - exportStart
    
    expect(exportTime).toBeLessThan(3000) // Should export within 3 seconds
    console.log(`CSV Export Time: ${exportTime}ms`)
  })

  test('should maintain performance with theme switching', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Load initial data
    await page.evaluate(() => {
      window.dispatchEvent(new Event('date-selected'))
    })
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('canvas')
    
    // Measure theme switch performance
    const themeSwitchStart = Date.now()
    
    // Switch themes multiple times
    for (let i = 0; i < 4; i++) {
      await page.evaluate((themeIndex) => {
        const themes = ['haloDawn', 'haloNight', 'haloNexus', 'haloLegacy']
        // Simulate theme change
        document.body.className = `v-theme--${themes[themeIndex]}`
        window.dispatchEvent(new Event('theme-changed'))
      }, i)
      
      await page.waitForTimeout(100)
    }
    
    const themeSwitchTime = Date.now() - themeSwitchStart
    
    expect(themeSwitchTime).toBeLessThan(2000) // Should be smooth
    console.log(`Theme Switch Time: ${themeSwitchTime}ms`)
  })
})

test.describe('Mobile Performance', () => {
  test('should perform well on mobile devices', async ({ page }) => {
    // Simulate mobile device
    await page.setViewportSize({ width: 375, height: 667 })
    await page.emulate({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
      viewport: { width: 375, height: 667 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    })
    
    const startTime = Date.now()
    
    await authenticateAndNavigate(page)
    await page.waitForLoadState('networkidle')
    
    const mobileLoadTime = Date.now() - startTime
    
    // Mobile should load within 5 seconds (higher budget due to slower CPU)
    expect(mobileLoadTime).toBeLessThan(5000)
    console.log(`Mobile Load Time: ${mobileLoadTime}ms`)
    
    // Check memory usage on mobile
    const mobileMemory = await getMemoryUsage(page)
    if (mobileMemory) {
      expect(mobileMemory.usedJSHeapSize).toBeLessThan(30 * 1024 * 1024) // 30MB budget for mobile
      console.log(`Mobile Memory Usage: ${(mobileMemory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`)
    }
  })

  test('should handle touch interactions smoothly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await authenticateAndNavigate(page)
    
    const touchStart = Date.now()
    
    // Simulate touch interactions
    await page.locator('.fab-main').tap()
    await page.waitForTimeout(100)
    
    const touchTime = Date.now() - touchStart
    
    expect(touchTime).toBeLessThan(300) // Touch response should be under 300ms
    console.log(`Touch Response Time: ${touchTime}ms`)
  })
})

test.describe('Performance Regression Tests', () => {
  test('should not have memory leaks', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    const initialMemory = await getMemoryUsage(page)
    
    // Perform multiple operations that could cause leaks
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => window.dispatchEvent(new Event('date-selected')))
      await page.locator('button:has-text("Load Trends")').click()
      await page.waitForSelector('.metric-card')
      await page.locator('.fab-main').click()
      await page.locator('.fab-main').click() // Close FAB
      
      // Force garbage collection
      await page.evaluate(() => {
        if (window.gc) window.gc()
      })
    }
    
    const finalMemory = await getMemoryUsage(page)
    
    if (initialMemory && finalMemory) {
      const memoryIncrease = finalMemory.usedJSHeapSize - initialMemory.usedJSHeapSize
      const memoryIncreaseRatio = memoryIncrease / initialMemory.usedJSHeapSize
      
      // Memory increase should be less than 50% after operations
      expect(memoryIncreaseRatio).toBeLessThan(0.5)
      console.log(`Memory Increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB (${(memoryIncreaseRatio * 100).toFixed(1)}%)`)
    }
  })

  test('should maintain consistent performance across operations', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    const operationTimes = []
    
    // Measure multiple load operations
    for (let i = 0; i < 3; i++) {
      const operationStart = Date.now()
      
      await page.evaluate(() => window.dispatchEvent(new Event('date-selected')))
      await page.locator('button:has-text("Load Trends")').click()
      await page.waitForSelector('.metric-card')
      
      const operationTime = Date.now() - operationStart
      operationTimes.push(operationTime)
      
      // Reset for next iteration
      await page.reload()
      await page.waitForLoadState('networkidle')
    }
    
    // Check consistency (standard deviation should be reasonable)
    const avgTime = operationTimes.reduce((a, b) => a + b) / operationTimes.length
    const variance = operationTimes.reduce((a, b) => a + Math.pow(b - avgTime, 2), 0) / operationTimes.length
    const standardDeviation = Math.sqrt(variance)
    
    // Standard deviation should be less than 50% of average time
    expect(standardDeviation).toBeLessThan(avgTime * 0.5)
    console.log(`Operation Times: ${operationTimes.join(', ')}ms (Avg: ${avgTime.toFixed(0)}ms, StdDev: ${standardDeviation.toFixed(0)}ms)`)
  })
})