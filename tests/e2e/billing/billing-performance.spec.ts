import { test, expect } from '@playwright/test'

/**
 * Performance Test Suite for Billing Component
 * Following HALO Design System performance requirements
 */

test.describe('Billing Component - Performance Tests', () => {
  
  test('should meet HALO performance budget requirements', async ({ page }) => {
    // Track Core Web Vitals
    await page.addInitScript(() => {
      window.webVitals = {
        lcp: 0,
        fid: 0,
        cls: 0,
        fcp: 0,
        ttfb: 0
      }
      
      // Capture Core Web Vitals
      new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries()
        entries.forEach((entry) => {
          if (entry.entryType === 'largest-contentful-paint') {
            window.webVitals.lcp = entry.startTime
          }
          if (entry.entryType === 'first-input') {
            window.webVitals.fid = entry.processingStart - entry.startTime
          }
          if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) {
            window.webVitals.cls += entry.value
          }
        })
      }).observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] })
      
      // Capture First Contentful Paint
      new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries()
        entries.forEach((entry) => {
          if (entry.name === 'first-contentful-paint') {
            window.webVitals.fcp = entry.startTime
          }
        })
      }).observe({ entryTypes: ['paint'] })
    })

    const startTime = Date.now()
    
    // Navigate to billing page
    await page.goto('/billing')
    
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle')
    await page.waitForSelector('.magic-header')
    await page.waitForSelector('.v-data-table')
    
    const loadTime = Date.now() - startTime
    
    // Get Core Web Vitals
    const webVitals = await page.evaluate(() => window.webVitals)
    
    // HALO Performance Requirements
    console.log('Performance Metrics:')
    console.log(`Page Load Time: ${loadTime}ms`)
    console.log(`LCP: ${webVitals.lcp}ms`)
    console.log(`FCP: ${webVitals.fcp}ms`)
    console.log(`FID: ${webVitals.fid}ms`)
    console.log(`CLS: ${webVitals.cls}`)
    
    // HALO Requirements:
    // - Page load times < 3s (3000ms)
    // - First Contentful Paint < 1.5s (1500ms)
    // - Largest Contentful Paint < 2.5s (2500ms)
    // - First Input Delay < 100ms
    // - Cumulative Layout Shift < 0.1
    
    expect(loadTime).toBeLessThan(3000) // < 3s total load
    expect(webVitals.fcp).toBeLessThan(1500) // < 1.5s FCP
    expect(webVitals.lcp).toBeLessThan(2500) // < 2.5s LCP
    expect(webVitals.fid).toBeLessThan(100) // < 100ms FID
    expect(webVitals.cls).toBeLessThan(0.1) // < 0.1 CLS
  })

  test('should handle large datasets efficiently', async ({ page }) => {
    await page.goto('/billing')
    
    // Mock large dataset response
    await page.route('/api/billing', route => {
      const largeDataset = {
        data: {
          Items: Array.from({ length: 1000 }, (_, i) => ({
            rkey: `2024-01-${String(i + 1).padStart(2, '0')}`,
            by_product: {
              [`PRODUCT_${i}`]: {
                [`AWB_${i}`]: {
                  uid: `user_${i}`,
                  paidAt: i % 2 === 0 ? '2024-01-15' : undefined,
                  credit: true,
                  isRedirect: i % 3 === 0,
                  consulate: 'TEST_CONSULATE',
                  surchargeAmount: Math.random() * 100
                }
              }
            }
          }))
        }
      }
      
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(largeDataset)
      })
    })

    // Select month to trigger data loading
    await page.click('[data-testid="month-selector"]')
    await page.fill('.v-date-picker input', '2024-01')
    await page.keyboard.press('Enter')
    
    const startTime = Date.now()
    
    // Wait for data to load and render
    await page.waitForLoadState('networkidle')
    await page.waitForSelector('.v-data-table tbody tr')
    
    const renderTime = Date.now() - startTime
    
    // Should handle 1000 items within 5 seconds
    expect(renderTime).toBeLessThan(5000)
    
    // Verify table is responsive after loading large dataset
    const tableRows = await page.locator('.v-data-table tbody tr').count()
    expect(tableRows).toBeGreaterThan(0)
    
    // Test search performance with large dataset
    const searchStartTime = Date.now()
    await page.fill('.table-search input', 'PRODUCT_1')
    await page.waitForTimeout(1000) // Allow debounce
    
    const searchTime = Date.now() - searchStartTime
    expect(searchTime).toBeLessThan(2000) // Search should be under 2s
  })

  test('should maintain 60fps during animations', async ({ page }) => {
    await page.goto('/billing')
    
    // Monitor frame rate during hover animations
    await page.addInitScript(() => {
      window.frameRates = []
      let lastFrameTime = performance.now()
      
      function measureFrameRate() {
        const now = performance.now()
        const delta = now - lastFrameTime
        const fps = 1000 / delta
        window.frameRates.push(fps)
        lastFrameTime = now
        requestAnimationFrame(measureFrameRate)
      }
      
      requestAnimationFrame(measureFrameRate)
    })
    
    // Trigger animations by hovering over elements
    await page.hover('.magic-header')
    await page.hover('.action-btn')
    await page.hover('.v-data-table tbody tr')
    
    await page.waitForTimeout(2000) // Let animations complete
    
    const frameRates = await page.evaluate(() => window.frameRates)
    const averageFPS = frameRates.reduce((a, b) => a + b, 0) / frameRates.length
    
    // Should maintain close to 60fps
    expect(averageFPS).toBeGreaterThan(50)
    
    // No frame should drop below 30fps
    const minFPS = Math.min(...frameRates)
    expect(minFPS).toBeGreaterThan(30)
  })

  test('should have efficient memory usage', async ({ page }) => {
    await page.goto('/billing')
    
    // Get initial memory usage
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory ? {
        used: (performance as any).memory.usedJSHeapSize,
        total: (performance as any).memory.totalJSHeapSize,
        limit: (performance as any).memory.jsHeapSizeLimit
      } : null
    })
    
    if (!initialMemory) {
      test.skip('Memory API not available in this browser')
      return
    }
    
    // Perform memory-intensive operations
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="month-selector"]')
      await page.fill('.v-date-picker input', `2024-0${i + 1}`)
      await page.keyboard.press('Enter')
      await page.waitForLoadState('networkidle')
      
      // Apply filters
      await page.click('[data-testid="product-prefix-dropdown"]')
      await page.click('text=DHL')
      await page.click('.magic-header') // Close dropdown
      
      // Clear filters
      await page.click('[data-testid="product-prefix-dropdown"]')
      await page.click('text=Clear All')
      await page.click('.magic-header')
    }
    
    // Force garbage collection if available
    await page.evaluate(() => {
      if ((window as any).gc) {
        (window as any).gc()
      }
    })
    
    const finalMemory = await page.evaluate(() => {
      return {
        used: (performance as any).memory.usedJSHeapSize,
        total: (performance as any).memory.totalJSHeapSize,
        limit: (performance as any).memory.jsHeapSizeLimit
      }
    })
    
    const memoryIncrease = finalMemory.used - initialMemory.used
    const memoryIncreasePercent = (memoryIncrease / initialMemory.used) * 100
    
    // Memory usage should not increase by more than 50%
    expect(memoryIncreasePercent).toBeLessThan(50)
    
    // Should not exceed 100MB total
    expect(finalMemory.used).toBeLessThan(100 * 1024 * 1024)
  })

  test('should optimize bundle size', async ({ page }) => {
    // Intercept network requests to measure resource sizes
    const resourceSizes = new Map()
    
    page.on('response', response => {
      if (response.url().includes('.js') || response.url().includes('.css')) {
        response.body().then(body => {
          const size = Buffer.byteLength(body)
          resourceSizes.set(response.url(), size)
        }).catch(() => {
          // Ignore errors for now
        })
      }
    })
    
    await page.goto('/billing')
    await page.waitForLoadState('networkidle')
    
    // Calculate total bundle size
    let totalSize = 0
    let jsSize = 0
    let cssSize = 0
    
    for (const [url, size] of resourceSizes) {
      totalSize += size
      if (url.includes('.js')) {
        jsSize += size
      } else if (url.includes('.css')) {
        cssSize += size
      }
    }
    
    console.log(`Total Bundle Size: ${(totalSize / 1024).toFixed(2)} KB`)
    console.log(`JavaScript Size: ${(jsSize / 1024).toFixed(2)} KB`)
    console.log(`CSS Size: ${(cssSize / 1024).toFixed(2)} KB`)
    
    // HALO Requirements:
    // - Initial bundle size < 500KB
    // - Total bundle size < 2MB
    expect(jsSize).toBeLessThan(500 * 1024) // < 500KB initial JS
    expect(totalSize).toBeLessThan(2 * 1024 * 1024) // < 2MB total
  })

  test('should handle rapid user interactions', async ({ page }) => {
    await page.goto('/billing')
    
    // Load initial data
    await page.click('[data-testid="month-selector"]')
    await page.fill('.v-date-picker input', '2024-01')
    await page.keyboard.press('Enter')
    await page.waitForLoadState('networkidle')
    
    const startTime = Date.now()
    
    // Perform rapid interactions
    for (let i = 0; i < 10; i++) {
      // Toggle paid switch rapidly
      await page.click('[data-testid="paid-switch"]')
      
      // Search rapidly
      await page.fill('.table-search input', `search${i}`)
      
      // Clear search
      await page.fill('.table-search input', '')
      
      // Don't wait - test system under pressure
    }
    
    // Wait for all operations to settle
    await page.waitForTimeout(2000)
    
    const totalTime = Date.now() - startTime
    
    // Should handle rapid interactions within reasonable time
    expect(totalTime).toBeLessThan(5000)
    
    // Page should still be responsive
    await expect(page.locator('.v-data-table')).toBeVisible()
    await expect(page.locator('.magic-header')).toBeVisible()
  })
})