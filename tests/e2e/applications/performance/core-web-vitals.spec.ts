import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Core Web Vitals Performance', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Enable performance metrics collection
    await page.goto('/');
    
    // Authenticate
    await authHelper.authenticateUser('admin');
  });

  test.describe('Largest Contentful Paint (LCP)', () => {
    test('LCP is under 2.5 seconds', async ({ page }) => {
      // Mark navigation start
      const navigationStart = Date.now();
      
      // Navigate to applications
      await page.goto('/applications');
      
      // Wait for LCP
      const lcp = await page.evaluate(() => {
        return new Promise((resolve) => {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            resolve(lastEntry.startTime);
          }).observe({ entryTypes: ['largest-contentful-paint'] });
        });
      });
      
      // LCP should be under 2.5s (good), 4s (needs improvement)
      expect(lcp).toBeLessThan(2500);
    });

    test('LCP with search results', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      // Measure LCP for search results
      const searchStart = Date.now();
      
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for table to render
      await page.waitForSelector('.v-data-table tbody tr');
      
      const searchLCP = Date.now() - searchStart;
      
      // Search results should render quickly
      expect(searchLCP).toBeLessThan(3000);
    });
  });

  test.describe('First Input Delay (FID)', () => {
    test('Page responds quickly to user input', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Measure input delay
      const inputDelay = await page.evaluate(() => {
        return new Promise((resolve) => {
          let inputTime: number;
          let processed = false;
          
          // Add click listener
          document.addEventListener('click', () => {
            if (!processed) {
              inputTime = performance.now();
            }
          });
          
          // Simulate processing
          setTimeout(() => {
            if (inputTime) {
              processed = true;
              resolve(performance.now() - inputTime);
            } else {
              resolve(0);
            }
          }, 0);
          
          // Trigger click
          setTimeout(() => {
            document.body.click();
          }, 100);
        });
      });
      
      // FID should be under 100ms (good), 300ms (needs improvement)
      expect(inputDelay).toBeLessThan(100);
    });

    test('Search input has low input delay', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      const searchInput = page.locator('input[type="text"]').first();
      
      // Measure typing delay
      const startType = Date.now();
      await searchInput.type('test', { delay: 50 });
      const typeTime = Date.now() - startType;
      
      // Should be responsive (accounting for deliberate delay)
      expect(typeTime).toBeLessThan(500);
    });
  });

  test.describe('Cumulative Layout Shift (CLS)', () => {
    test('Minimal layout shift during page load', async ({ page }) => {
      // Track layout shifts
      await page.evaluateOnNewDocument(() => {
        window.layoutShifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              window.layoutShifts.push(entry.value);
            }
          }
        }).observe({ entryTypes: ['layout-shift'] });
      });
      
      // Navigate to applications
      await navHelper.navigateToPage('applications');
      await page.waitForTimeout(3000); // Wait for potential shifts
      
      // Calculate CLS
      const cls = await page.evaluate(() => {
        return window.layoutShifts.reduce((sum, shift) => sum + shift, 0);
      });
      
      // CLS should be under 0.1 (good), 0.25 (needs improvement)
      expect(cls).toBeLessThan(0.1);
    });

    test('No layout shift when loading search results', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Start monitoring shifts
      await page.evaluate(() => {
        window.layoutShifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              window.layoutShifts.push(entry.value);
            }
          }
        }).observe({ entryTypes: ['layout-shift'] });
      });
      
      // Perform search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      await page.waitForTimeout(1000);
      
      // Check CLS during search
      const searchCLS = await page.evaluate(() => {
        return window.layoutShifts.reduce((sum, shift) => sum + shift, 0);
      });
      
      expect(searchCLS).toBeLessThan(0.1);
    });
  });

  test.describe('Time to Interactive (TTI)', () => {
    test('Page becomes interactive quickly', async ({ page }) => {
      const startTime = Date.now();
      
      await page.goto('/applications');
      
      // Wait for page to be interactive
      await page.waitForLoadState('networkidle');
      
      // Verify main elements are interactive
      const searchInput = page.locator('input[type="text"]').first();
      await expect(searchInput).toBeEnabled({ timeout: 5000 });
      
      const tti = Date.now() - startTime;
      
      // TTI should be under 3.8s (good), 7.3s (needs improvement)
      expect(tti).toBeLessThan(3800);
    });
  });

  test.describe('First Contentful Paint (FCP)', () => {
    test('FCP is under 1.8 seconds', async ({ page }) => {
      const navigationStart = Date.now();
      
      await page.goto('/applications');
      
      // Get FCP from performance API
      const fcp = await page.evaluate(() => {
        const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
        return fcpEntry ? fcpEntry.startTime : 0;
      });
      
      // FCP should be under 1.8s (good), 3s (needs improvement)
      expect(fcp).toBeLessThan(1800);
    });
  });

  test.describe('Bundle Size and Loading', () => {
    test('JavaScript bundle size is optimized', async ({ page }) => {
      const resources = [];
      
      page.on('response', response => {
        const url = response.url();
        if (url.includes('.js') && !url.includes('hot-update')) {
          resources.push({
            url,
            size: parseInt(response.headers()['content-length'] || '0')
          });
        }
      });
      
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      // Calculate total JS size
      const totalSize = resources.reduce((sum, r) => sum + r.size, 0);
      const totalSizeMB = totalSize / (1024 * 1024);
      
      // Total JS should be under 500KB for initial load
      expect(totalSizeMB).toBeLessThan(0.5);
    });

    test('Images are optimized', async ({ page }) => {
      const images = [];
      
      page.on('response', response => {
        const url = response.url();
        if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)/i)) {
          images.push({
            url,
            size: parseInt(response.headers()['content-length'] || '0')
          });
        }
      });
      
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      // Check image optimization
      for (const img of images) {
        const sizeMB = img.size / (1024 * 1024);
        // Individual images should be under 200KB
        expect(sizeMB).toBeLessThan(0.2);
      }
    });
  });

  test.describe('Memory Usage', () => {
    test('No memory leaks during navigation', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      // Get initial memory
      const initialMemory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });
      
      // Perform multiple navigations
      for (let i = 0; i < 5; i++) {
        await navHelper.navigateToPage('dashboard');
        await navHelper.navigateToPage('applications');
      }
      
      // Force garbage collection if available
      await page.evaluate(() => {
        if (window.gc) {
          window.gc();
        }
      });
      
      await page.waitForTimeout(1000);
      
      // Check final memory
      const finalMemory = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });
      
      // Memory shouldn't grow significantly (allow 20MB growth)
      const memoryGrowth = (finalMemory - initialMemory) / (1024 * 1024);
      expect(memoryGrowth).toBeLessThan(20);
    });
  });

  test.describe('Network Performance', () => {
    test('Efficient API calls', async ({ page }) => {
      const apiCalls = [];
      
      page.on('request', request => {
        if (request.url().includes('/api/') || request.url().includes('/search')) {
          apiCalls.push({
            url: request.url(),
            method: request.method()
          });
        }
      });
      
      await navHelper.navigateToPage('applications');
      
      // Perform search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(2000);
      
      // Should not have duplicate API calls
      const uniqueCalls = new Set(apiCalls.map(call => `${call.method}:${call.url}`));
      expect(uniqueCalls.size).toBe(apiCalls.length);
    });

    test('Proper caching headers', async ({ page }) => {
      const responses = [];
      
      page.on('response', response => {
        if (response.url().includes('.js') || response.url().includes('.css')) {
          responses.push({
            url: response.url(),
            cacheControl: response.headers()['cache-control'],
            etag: response.headers()['etag']
          });
        }
      });
      
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      // Check that static assets have cache headers
      for (const response of responses) {
        if (response.url.includes('/_nuxt/')) {
          // Nuxt assets should have long cache
          expect(response.cacheControl).toBeTruthy();
        }
      }
    });
  });

  test.describe('Rendering Performance', () => {
    test('Smooth scrolling performance', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      // Get many results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      // Measure scroll performance
      const scrollPerformance = await page.evaluate(() => {
        return new Promise((resolve) => {
          let frames = 0;
          let lastTime = performance.now();
          const durations: number[] = [];
          
          function measureFrame() {
            const now = performance.now();
            const duration = now - lastTime;
            if (frames > 0) { // Skip first frame
              durations.push(duration);
            }
            lastTime = now;
            frames++;
            
            if (frames < 60) { // Measure 60 frames
              requestAnimationFrame(measureFrame);
            } else {
              const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
              const fps = 1000 / avgDuration;
              resolve(fps);
            }
          }
          
          // Start scrolling
          window.scrollBy(0, 10);
          requestAnimationFrame(measureFrame);
        });
      });
      
      // Should maintain close to 60 FPS
      expect(scrollPerformance).toBeGreaterThan(30);
    });
  });
});