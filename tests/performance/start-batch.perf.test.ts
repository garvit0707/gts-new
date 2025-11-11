/**
 * Start Batch Performance Tests
 * 
 * Tests performance characteristics including load times,
 * large dataset handling, and memory usage.
 */

import { test, expect, Page } from '@playwright/test'

// Performance thresholds
const PERFORMANCE_THRESHOLDS = {
  PAGE_LOAD_TIME: 3000,        // 3 seconds
  INTERACTION_RESPONSE: 100,    // 100ms
  LARGE_DATASET_RENDER: 2000,   // 2 seconds for 1000+ items
  MEMORY_USAGE_MB: 50,          // 50MB max memory usage
  BUNDLE_SIZE_KB: 500           // 500KB max initial bundle
}

async function measurePageLoad(page: Page, url: string): Promise<number> {
  const startTime = Date.now()
  await page.goto(url)
  await page.waitForSelector('.magic-header', { timeout: 10000 })
  return Date.now() - startTime
}

async function measureInteractionTime(page: Page, action: () => Promise<void>): Promise<number> {
  const startTime = Date.now()
  await action()
  return Date.now() - startTime
}

async function measureMemoryUsage(page: Page): Promise<number> {
  const metrics = await page.evaluate(() => {
    // @ts-ignore
    return performance.memory ? {
      // @ts-ignore
      usedJSHeapSize: performance.memory.usedJSHeapSize,
      // @ts-ignore
      totalJSHeapSize: performance.memory.totalJSHeapSize
    } : null
  })
  
  return metrics ? metrics.usedJSHeapSize / (1024 * 1024) : 0 // Convert to MB
}

test.describe('Start Batch Performance Tests', () => {
  test.describe('Page Load Performance', () => {
    test('should load within performance threshold', async ({ page }) => {
      const loadTime = await measurePageLoad(
        page, 
        'http://localhost:3000/start-batch?country=USA&consulate=TEST&batch_id=PERF-001'
      )

      expect(loadTime).toBeLessThan(PERFORMANCE_THRESHOLDS.PAGE_LOAD_TIME)
      console.log(`Page load time: ${loadTime}ms`)
    })

    test('should load efficiently on slow network', async ({ page, context }) => {
      // Simulate slow 3G network
      await context.route('**/*', async route => {
        await new Promise(resolve => setTimeout(resolve, 100)) // Add 100ms delay
        await route.continue()
      })

      const loadTime = await measurePageLoad(
        page,
        'http://localhost:3000/start-batch?country=USA&consulate=TEST&batch_id=PERF-001'
      )

      // Should still load within 5 seconds even on slow network
      expect(loadTime).toBeLessThan(5000)
      console.log(`Slow network load time: ${loadTime}ms`)
    })

    test('should have acceptable memory usage on load', async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      const memoryUsage = await measureMemoryUsage(page)
      expect(memoryUsage).toBeLessThan(PERFORMANCE_THRESHOLDS.MEMORY_USAGE_MB)
      console.log(`Initial memory usage: ${memoryUsage.toFixed(2)}MB`)
    })
  })

  test.describe('Interactive Performance', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')
    })

    test('should respond quickly to button clicks', async ({ page }) => {
      // Test refresh button response time
      const responseTime = await measureInteractionTime(page, async () => {
        await page.click('button[aria-label*="Refresh"], button:has-text("Refresh")')
        await page.waitForTimeout(50) // Small delay to measure response
      })

      expect(responseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.INTERACTION_RESPONSE)
      console.log(`Button response time: ${responseTime}ms`)
    })

    test('should handle search input efficiently', async ({ page }) => {
      // Setup test data
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicants = Array(100).fill(null).map((_, i) => ({
            surname: `SURNAME${i}`,
            givenname: `GIVENNAME${i}`,
            passport: `PASS${i}`,
            uid: `UID-${i}`,
            category: 'test'
          }))
        }
      })

      const searchTime = await measureInteractionTime(page, async () => {
        await page.fill('.table-search input', 'SURNAME1')
        await page.waitForTimeout(100) // Allow for debounce
      })

      expect(searchTime).toBeLessThan(200) // 200ms for search
      console.log(`Search response time: ${searchTime}ms`)
    })

    test('should handle FAB speed dial smoothly', async ({ page }) => {
      const fabResponseTime = await measureInteractionTime(page, async () => {
        await page.click('.fab-main')
        await page.waitForSelector('.speed-dial-actions', { state: 'visible' })
      })

      expect(fabResponseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.INTERACTION_RESPONSE)
      console.log(`FAB response time: ${fabResponseTime}ms`)
    })
  })

  test.describe('Large Dataset Performance', () => {
    test('should handle 1000+ applicants efficiently', async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      // Create large dataset
      const startTime = Date.now()
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          const largeDataset = []
          for (let i = 0; i < 1000; i++) {
            largeDataset.push({
              surname: `SURNAME${i}`,
              givenname: `GIVENNAME${i}`,
              passport: `PASS${i.toString().padStart(7, '0')}`,
              uid: `UID-${i}`,
              isBatched: false,
              uids: [],
              category: 'test',
              applicants: [],
              index: i
            })
          }
          component.vm.applicants = largeDataset
          component.vm.fileSelected = true
        }
      })

      // Wait for rendering
      await page.waitForSelector('.data-table-card')
      await page.waitForSelector('text=1000')
      
      const renderTime = Date.now() - startTime
      expect(renderTime).toBeLessThan(PERFORMANCE_THRESHOLDS.LARGE_DATASET_RENDER)
      console.log(`Large dataset render time: ${renderTime}ms`)

      // Check memory usage with large dataset
      const memoryUsage = await measureMemoryUsage(page)
      expect(memoryUsage).toBeLessThan(PERFORMANCE_THRESHOLDS.MEMORY_USAGE_MB * 2) // Allow 2x for large dataset
      console.log(`Large dataset memory usage: ${memoryUsage.toFixed(2)}MB`)
    })

    test('should search through large dataset quickly', async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      // Setup large dataset
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          const largeDataset = []
          for (let i = 0; i < 5000; i++) {
            largeDataset.push({
              surname: `SURNAME${i}`,
              givenname: `GIVENNAME${i}`,
              passport: `PASS${i}`,
              uid: `UID-${i}`,
              category: 'test'
            })
          }
          component.vm.applicants = largeDataset
          component.vm.fileSelected = true
        }
      })

      // Test search performance
      const searchTime = await measureInteractionTime(page, async () => {
        await page.fill('.table-search input', 'SURNAME999')
        await page.waitForTimeout(200) // Allow for filtering
      })

      expect(searchTime).toBeLessThan(300) // 300ms for large dataset search
      console.log(`Large dataset search time: ${searchTime}ms`)
    })

    test('should handle batch operations on large dataset', async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      // Setup dataset for batching
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          const dataset = []
          for (let i = 0; i < 100; i++) {
            dataset.push({
              surname: `SURNAME${i}`,
              givenname: `GIVENNAME${i}`,
              passport: `PASS${i}`,
              uid: `UID-${i}`,
              applicant: { Id: `APP-${i}`, UID__c: `UID-${i}` },
              isBatched: false,
              index: i
            })
          }
          component.vm.applicants = dataset
          component.vm.fileSelected = true
          component.vm.applicantsLookedUp = true
        }
      })

      // Measure batch operation time
      const batchTime = await measureInteractionTime(page, async () => {
        await page.click('button:has-text("Create Batch")')
        await page.waitForTimeout(1000) // Allow for batch processing
      })

      // Batch operations can take longer due to API calls
      expect(batchTime).toBeLessThan(10000) // 10 seconds for 100 items
      console.log(`Batch operation time: ${batchTime}ms`)
    })
  })

  test.describe('Resource Usage', () => {
    test('should not have memory leaks during operations', async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      const initialMemory = await measureMemoryUsage(page)

      // Perform multiple operations
      for (let i = 0; i < 10; i++) {
        await page.evaluate((index) => {
          const component = window as any
          if (component.vm) {
            // Create and clear data multiple times
            component.vm.applicants = Array(50).fill(null).map((_, j) => ({
              surname: `TEST${index}-${j}`,
              givenname: `NAME${index}-${j}`,
              passport: `PASS${index}-${j}`
            }))
            component.vm.fileSelected = true
          }
        }, i)
        
        await page.waitForTimeout(100)
        
        // Clear data
        await page.evaluate(() => {
          const component = window as any
          if (component.vm) {
            component.vm.clearData()
          }
        })
        
        await page.waitForTimeout(100)
      }

      const finalMemory = await measureMemoryUsage(page)
      const memoryIncrease = finalMemory - initialMemory

      // Memory shouldn't increase significantly after operations
      expect(memoryIncrease).toBeLessThan(10) // 10MB max increase
      console.log(`Memory increase after operations: ${memoryIncrease.toFixed(2)}MB`)
    })

    test('should handle rapid user interactions gracefully', async ({ page }) => {
      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      // Setup test data
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicants = Array(20).fill(null).map((_, i) => ({
            surname: `SURNAME${i}`,
            givenname: `GIVENNAME${i}`,
            passport: `PASS${i}`,
            uid: `UID-${i}`
          }))
        }
      })

      // Rapid interactions
      const startTime = Date.now()
      
      for (let i = 0; i < 10; i++) {
        await page.click('.fab-main')
        await page.waitForTimeout(50)
        await page.click('.fab-main')
        await page.waitForTimeout(50)
      }

      const interactionTime = Date.now() - startTime
      
      // Should handle rapid interactions within reasonable time
      expect(interactionTime).toBeLessThan(2000)
      console.log(`Rapid interactions time: ${interactionTime}ms`)
    })
  })

  test.describe('Network Performance', () => {
    test('should handle API timeouts gracefully', async ({ page, context }) => {
      // Mock slow API responses
      await context.route('**/api/**', async route => {
        await new Promise(resolve => setTimeout(resolve, 2000)) // 2 second delay
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: { success: true } })
        })
      })

      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      // Should still be responsive despite slow API
      const loadTime = Date.now()
      await page.waitForSelector('.magic-header')
      const renderTime = Date.now() - loadTime

      expect(renderTime).toBeLessThan(1000) // UI should render quickly
      console.log(`UI render time with slow API: ${renderTime}ms`)
    })

    test('should handle concurrent API calls efficiently', async ({ page, context }) => {
      let apiCallCount = 0
      
      await context.route('**/api/**', async route => {
        apiCallCount++
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: { success: true, callNumber: apiCallCount } })
        })
      })

      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      // Trigger multiple operations that would make API calls
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          // Simulate concurrent operations
          for (let i = 0; i < 5; i++) {
            setTimeout(() => {
              component.vm.refresh()
            }, i * 100)
          }
        }
      })

      await page.waitForTimeout(2000)
      
      console.log(`Concurrent API calls made: ${apiCallCount}`)
      expect(apiCallCount).toBeGreaterThan(0)
    })
  })

  test.describe('Bundle Size and Loading', () => {
    test('should have reasonable initial bundle size', async ({ page }) => {
      // Monitor network requests to measure bundle size
      const requests: any[] = []
      
      page.on('request', request => {
        if (request.url().includes('.js') || request.url().includes('.css')) {
          requests.push({
            url: request.url(),
            resourceType: request.resourceType()
          })
        }
      })

      await page.goto('http://localhost:3000/start-batch?country=USA')
      await page.waitForSelector('.magic-header')

      console.log(`JavaScript/CSS requests: ${requests.length}`)
      
      // This is a basic check - in a real scenario you'd measure actual bundle sizes
      expect(requests.length).toBeLessThan(20) // Reasonable number of assets
    })
  })
})

// Utility function to create performance report
test.afterAll(async () => {
  console.log('\n=== Performance Test Summary ===')
  console.log(`Page Load Threshold: ${PERFORMANCE_THRESHOLDS.PAGE_LOAD_TIME}ms`)
  console.log(`Interaction Threshold: ${PERFORMANCE_THRESHOLDS.INTERACTION_RESPONSE}ms`)
  console.log(`Large Dataset Threshold: ${PERFORMANCE_THRESHOLDS.LARGE_DATASET_RENDER}ms`)
  console.log(`Memory Usage Threshold: ${PERFORMANCE_THRESHOLDS.MEMORY_USAGE_MB}MB`)
  console.log('================================\n')
})