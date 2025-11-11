import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Load Time and Responsiveness', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate
    await authHelper.authenticateUser('admin');
  });

  test.describe('Initial Page Load Performance', () => {
    test('Cold load performance', async ({ page, context }) => {
      // Clear cache for cold load test
      await context.clearCookies();
      
      const startTime = Date.now();
      
      await page.goto('/applications', { waitUntil: 'networkidle' });
      
      const loadTime = Date.now() - startTime;
      
      // Cold load should be under 3 seconds
      expect(loadTime).toBeLessThan(3000);
      
      // Verify page is interactive
      const searchInput = page.locator('input[type="text"]').first();
      await expect(searchInput).toBeEnabled();
    });

    test('Warm load performance', async ({ page }) => {
      // First visit to warm cache
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      // Navigate away
      await page.goto('/dashboard');
      
      // Measure warm load
      const startTime = Date.now();
      await page.goto('/applications');
      await page.waitForLoadState('domcontentloaded');
      
      const warmLoadTime = Date.now() - startTime;
      
      // Warm load should be under 1 second
      expect(warmLoadTime).toBeLessThan(1000);
    });

    test('Progressive enhancement', async ({ page }) => {
      const milestones: Record<string, number> = {};
      
      // Track loading milestones
      page.on('domcontentloaded', () => {
        milestones.domContentLoaded = Date.now();
      });
      
      page.on('load', () => {
        milestones.load = Date.now();
      });
      
      milestones.start = Date.now();
      
      await page.goto('/applications');
      
      // Check first paint
      const firstPaint = await page.evaluate(() => {
        const entry = performance.getEntriesByType('paint').find(e => e.name === 'first-paint');
        return entry ? entry.startTime : 0;
      });
      
      // Should show something quickly
      expect(firstPaint).toBeLessThan(1000);
      
      // DOMContentLoaded should be fast
      const domTime = milestones.domContentLoaded - milestones.start;
      expect(domTime).toBeLessThan(1500);
    });
  });

  test.describe('Search Performance', () => {
    test('Search response time', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      // Measure search time
      const searchStart = Date.now();
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr, text=/No data available|No results found/i');
      
      const searchTime = Date.now() - searchStart;
      
      // Search should complete within 2 seconds
      expect(searchTime).toBeLessThan(2000);
    });

    test('Search input debouncing', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      let apiCallCount = 0;
      page.on('request', request => {
        if (request.url().includes('search')) {
          apiCallCount++;
        }
      });
      
      const searchInput = page.locator('input[type="text"]').first();
      
      // Type quickly
      await searchInput.type('test@example.com', { delay: 50 });
      
      // Wait for potential API calls
      await page.waitForTimeout(1000);
      
      // Should not make excessive API calls (debounced)
      expect(apiCallCount).toBeLessThanOrEqual(2);
    });

    test('Large result set performance', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      // Search for many results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@'); // Partial search
      
      const searchStart = Date.now();
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      const searchTime = Date.now() - searchStart;
      
      // Even with many results, should be responsive
      expect(searchTime).toBeLessThan(3000);
      
      // Check if pagination is working
      const pagination = page.locator('.v-pagination');
      if (await pagination.isVisible()) {
        // Navigate pages should be fast
        const nextButton = pagination.locator('button').filter({ hasText: '>' });
        if (await nextButton.isEnabled()) {
          const pageStart = Date.now();
          await nextButton.click();
          await page.waitForTimeout(500);
          const pageTime = Date.now() - pageStart;
          
          expect(pageTime).toBeLessThan(1000);
        }
      }
    });
  });

  test.describe('Interactive Performance', () => {
    test('Button click responsiveness', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Measure button click response
      const measurements = [];
      
      for (let i = 0; i < 5; i++) {
        const button = page.locator('button').first();
        
        const clickStart = Date.now();
        await button.click();
        const clickTime = Date.now() - clickStart;
        
        measurements.push(clickTime);
        await page.waitForTimeout(100);
      }
      
      // Average click response should be fast
      const avgResponse = measurements.reduce((a, b) => a + b, 0) / measurements.length;
      expect(avgResponse).toBeLessThan(100);
    });

    test('Theme switching performance', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      const themes = ['haloDawn', 'haloNight', 'haloNexus', 'haloLegacy'] as const;
      const switchTimes = [];
      
      for (const theme of themes) {
        const switchStart = Date.now();
        await navHelper.changeTheme(theme);
        const switchTime = Date.now() - switchStart;
        
        switchTimes.push(switchTime);
        
        // Verify theme applied
        const currentTheme = await navHelper.getCurrentTheme();
        expect(currentTheme).toBe(theme);
      }
      
      // Theme switches should be instant
      const avgSwitchTime = switchTimes.reduce((a, b) => a + b, 0) / switchTimes.length;
      expect(avgSwitchTime).toBeLessThan(1000);
    });

    test('Dialog open/close performance', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      // Get a result to work with
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Measure dialog performance
      const printButton = page.locator('.v-data-table tbody tr').first().locator('button:has(i.mdi-printer)');
      
      const openStart = Date.now();
      await printButton.click();
      await page.waitForSelector('.v-dialog');
      const openTime = Date.now() - openStart;
      
      // Dialog should open quickly
      expect(openTime).toBeLessThan(500);
      
      // Close dialog
      const closeStart = Date.now();
      await page.keyboard.press('Escape');
      await page.waitForSelector('.v-dialog', { state: 'hidden' });
      const closeTime = Date.now() - closeStart;
      
      // Dialog should close quickly
      expect(closeTime).toBeLessThan(300);
    });
  });

  test.describe('Resource Loading', () => {
    test('Lazy loading effectiveness', async ({ page }) => {
      const loadedResources: string[] = [];
      
      page.on('request', request => {
        loadedResources.push(request.url());
      });
      
      // Initial load
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      const initialResourceCount = loadedResources.length;
      
      // Trigger lazy-loaded content (if any)
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(2000);
      
      const afterSearchCount = loadedResources.length;
      
      // Should lazy load some resources
      expect(afterSearchCount).toBeGreaterThan(initialResourceCount);
    });

    test('Concurrent request optimization', async ({ page }) => {
      const concurrentRequests: Record<number, number> = {};
      let activeRequests = 0;
      let maxConcurrent = 0;
      
      page.on('request', () => {
        activeRequests++;
        maxConcurrent = Math.max(maxConcurrent, activeRequests);
      });
      
      page.on('requestfinished', () => {
        activeRequests--;
      });
      
      page.on('requestfailed', () => {
        activeRequests--;
      });
      
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      // Should use HTTP/2 multiplexing (reasonable concurrent requests)
      expect(maxConcurrent).toBeLessThan(10);
      expect(maxConcurrent).toBeGreaterThan(1);
    });
  });

  test.describe('Mobile Performance', () => {
    test('Mobile viewport performance', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      
      const startTime = Date.now();
      await page.goto('/applications');
      await page.waitForLoadState('networkidle');
      
      const mobileLoadTime = Date.now() - startTime;
      
      // Mobile should still load reasonably fast
      expect(mobileLoadTime).toBeLessThan(4000);
      
      // Test mobile interactions
      const searchInput = page.locator('input[type="text"]').first();
      await expect(searchInput).toBeEnabled();
      
      // Mobile search should work
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      const searchStart = Date.now();
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      const searchTime = Date.now() - searchStart;
      
      // Mobile search should complete in reasonable time
      expect(searchTime).toBeLessThan(4000);
    });

    test('Touch interaction responsiveness', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await navHelper.navigateToPage('applications');
      
      // Simulate touch events
      const button = page.locator('button').first();
      const box = await button.boundingBox();
      
      if (box) {
        const tapStart = Date.now();
        
        // Simulate tap
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        
        const tapTime = Date.now() - tapStart;
        
        // Touch should be responsive
        expect(tapTime).toBeLessThan(300);
      }
    });
  });

  test.describe('Performance Under Load', () => {
    test('Multiple rapid searches', async ({ page }) => {
      await navHelper.navigateToPage('applications');
      
      const searchTimes = [];
      
      // Perform multiple searches rapidly
      for (let i = 0; i < 5; i++) {
        const searchInput = page.locator('input[type="text"]').first();
        await searchInput.clear();
        await searchInput.fill(`test${i}@example.com`);
        
        const searchStart = Date.now();
        const searchButton = page.locator('button').filter({ hasText: /Search/i });
        await searchButton.click();
        
        await page.waitForTimeout(1000);
        const searchTime = Date.now() - searchStart;
        
        searchTimes.push(searchTime);
      }
      
      // All searches should complete quickly
      const avgSearchTime = searchTimes.reduce((a, b) => a + b, 0) / searchTimes.length;
      expect(avgSearchTime).toBeLessThan(1500);
      
      // Performance shouldn't degrade
      const lastSearchTime = searchTimes[searchTimes.length - 1];
      const firstSearchTime = searchTimes[0];
      
      // Last search shouldn't be significantly slower than first
      expect(lastSearchTime).toBeLessThan(firstSearchTime * 2);
    });
  });
});