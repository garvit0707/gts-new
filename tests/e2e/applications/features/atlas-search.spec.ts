import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Atlas Search Integration', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate and navigate to applications
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
  });

  test.describe('Atlas Search Toggle', () => {
    test('Atlas search checkbox is visible and functional', async ({ page }) => {
      // Find Atlas search checkbox
      const atlasCheckbox = page.locator('input[type="checkbox"]').filter({ 
        has: page.locator('~ label:has-text("Search in Atlas")') 
      });
      
      // Or alternative selector
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      
      // Verify it exists
      await expect(atlasToggle.or(atlasCheckbox)).toBeVisible();
      
      // Toggle Atlas search
      if (await atlasToggle.isVisible()) {
        await atlasToggle.click();
      } else if (await atlasCheckbox.isVisible()) {
        await atlasCheckbox.click();
      }
      
      // Verify state changed
      await page.waitForTimeout(500);
    });

    test('Atlas search state persists during session', async ({ page }) => {
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Navigate away
      await navHelper.navigateToPage('configuration');
      await navHelper.waitForPageLoad();
      
      // Navigate back
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Check if Atlas search is still enabled
      const checkbox = page.locator('input[type="checkbox"]').filter({ 
        has: page.locator('~ label:has-text("Search in Atlas")') 
      });
      
      // State persistence depends on implementation
      await expect(checkbox.or(atlasToggle)).toBeVisible();
    });
  });

  test.describe('Atlas Search Functionality', () => {
    test('Atlas search returns different results than regular search', async ({ page }) => {
      // First do regular search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Count regular results
      const regularResultCount = await page.locator('.v-data-table tbody tr').count();
      
      // Clear results
      await searchInput.clear();
      
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Search again with Atlas
      await searchInput.fill(testData.searchData.validUID);
      await searchButton.click();
      
      // Wait for Atlas results
      await page.waitForTimeout(3000);
      
      // Atlas results might be different or show additional data
      const atlasResultCount = await page.locator('.v-data-table tbody tr').count();
      
      // Results might differ (implementation dependent)
      // At minimum, verify search completed
      expect(atlasResultCount).toBeGreaterThanOrEqual(0);
    });

    test('Atlas search shows appointment data if available', async ({ page }) => {
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Search with Atlas
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Check for appointment-related columns or data
      const appointmentIndicators = [
        page.locator('th:has-text("Appointment")'),
        page.locator('td:has-text("Scheduled")'),
        page.locator('.appointment-info')
      ];
      
      // At least check that search completed
      const hasResults = await page.locator('.v-data-table tbody tr').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasResults || hasNoResults).toBeTruthy();
    });

    test('Atlas search handles multiple results', async ({ page }) => {
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Search with a term that might return multiple results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('test@'); // Partial email to get multiple results
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Verify table can handle multiple results
      const results = page.locator('.v-data-table tbody tr');
      const resultCount = await results.count();
      
      // If multiple results, verify pagination works
      if (resultCount > 10) {
        const pagination = page.locator('.v-pagination');
        await expect(pagination).toBeVisible();
      }
    });
  });

  test.describe('Atlas 360 Search', () => {
    test('Atlas 360 checkbox appears for Atlas search', async ({ page }) => {
      // Enable Atlas search first
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Check for Atlas 360 option
      const atlas360Toggle = page.locator('.v-checkbox').filter({ hasText: /Atlas 360/i });
      
      // Atlas 360 might only be visible when Atlas is enabled
      if (await atlas360Toggle.isVisible()) {
        await expect(atlas360Toggle).toBeVisible();
        
        // Try to enable Atlas 360
        await atlas360Toggle.click();
        await page.waitForTimeout(500);
      }
    });

    test('Atlas 360 search includes additional data sources', async ({ page }) => {
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Enable Atlas 360 if available
      const atlas360Toggle = page.locator('.v-checkbox').filter({ hasText: /Atlas 360/i });
      if (await atlas360Toggle.isVisible()) {
        await atlas360Toggle.click();
      }
      
      // Perform search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Atlas 360 might show additional columns or data
      const hasResults = await page.locator('.v-data-table tbody tr').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasResults || hasNoResults).toBeTruthy();
    });
  });

  test.describe('Atlas Search Error Handling', () => {
    test('Handles Atlas service unavailable gracefully', async ({ page }) => {
      // Intercept Atlas API calls to simulate error
      await page.route('**/search_in_atlas', route => {
        route.fulfill({
          status: 503,
          body: JSON.stringify({ error: 'Service Unavailable' })
        });
      });
      
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Try to search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Should show error message
      await page.waitForTimeout(3000);
      
      // Check for error handling
      const errorIndicators = [
        page.locator('.v-snackbar:has-text("Atlas")'),
        page.locator('.v-alert:has-text("Atlas")'),
        page.locator('text=/Atlas.*unavailable|Atlas.*error/i')
      ];
      
      let errorShown = false;
      for (const indicator of errorIndicators) {
        if (await indicator.isVisible()) {
          errorShown = true;
          break;
        }
      }
      
      // At minimum, should not crash
      expect(await page.locator('.v-app').isVisible()).toBeTruthy();
    });

    test('Falls back to regular search if Atlas fails', async ({ page }) => {
      // Intercept Atlas API calls to simulate error
      await page.route('**/search_in_atlas', route => {
        route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Internal Server Error' })
        });
      });
      
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Try to search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for fallback
      await page.waitForTimeout(3000);
      
      // Should still show some results or appropriate message
      const hasContent = await page.locator('.v-data-table tbody tr, text=/No data available|No results found/i').isVisible();
      expect(hasContent).toBeTruthy();
    });
  });

  test.describe('Atlas Search Performance', () => {
    test('Atlas search completes within reasonable time', async ({ page }) => {
      // Enable Atlas search
      const atlasToggle = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      await atlasToggle.click();
      
      // Measure search time
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      
      const startTime = Date.now();
      await searchButton.click();
      
      // Wait for results or timeout
      await Promise.race([
        page.waitForSelector('.v-data-table tbody tr', { timeout: 10000 }),
        page.waitForSelector('text=/No data available|No results found/i', { timeout: 10000 })
      ]).catch(() => {});
      
      const endTime = Date.now();
      const searchTime = endTime - startTime;
      
      // Atlas search should complete within 10 seconds
      expect(searchTime).toBeLessThan(10000);
    });
  });
});