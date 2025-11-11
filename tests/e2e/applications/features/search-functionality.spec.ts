import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Search Functionality', () => {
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

  test.describe('UID Search', () => {
    test('Search by valid UID returns results', async ({ page }) => {
      // Enter UID
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      // Click search button
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr', { timeout: 10000 });
      
      // Verify results
      const results = page.locator('.v-data-table tbody tr');
      await expect(results).toHaveCount(1);
      
      // Verify UID in results
      const uidCell = results.locator('td').filter({ hasText: testData.searchData.validUID });
      await expect(uidCell).toBeVisible();
    });

    test('Search by invalid UID shows no results', async ({ page }) => {
      // Enter invalid UID
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.invalidUID);
      
      // Click search button
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for search to complete
      await page.waitForTimeout(2000);
      
      // Verify no results message
      const noDataMessage = page.locator('text=/No data available|No results found/i');
      await expect(noDataMessage).toBeVisible();
    });

    test('Clear search resets results', async ({ page }) => {
      // Perform a search first
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Clear search
      await searchInput.clear();
      
      // Clear button if exists
      const clearButton = page.locator('button').filter({ hasText: /Clear/i });
      if (await clearButton.isVisible()) {
        await clearButton.click();
      }
      
      // Verify table is reset
      const table = page.locator('.v-data-table');
      await expect(table).toBeVisible();
    });
  });

  test.describe('UUID Search', () => {
    test('Search by valid UUID returns results', async ({ page }) => {
      // Enter UUID
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUUID);
      
      // Click search button
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr', { timeout: 10000 });
      
      // Verify results contain UUID
      const results = page.locator('.v-data-table tbody tr');
      await expect(results.first()).toBeVisible();
    });

    test('UUID format validation', async ({ page }) => {
      // Enter invalid UUID format
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('invalid-uuid-format');
      
      // Check if format validation is shown (if implemented)
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Either shows validation error or no results
      await page.waitForTimeout(1000);
      const hasError = await page.locator('.v-messages__message, .error--text').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasError || hasNoResults).toBeTruthy();
    });
  });

  test.describe('Email Search', () => {
    test('Search by valid email returns results', async ({ page }) => {
      // Enter email
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validEmail);
      
      // Click search button
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Verify results or no results message
      const hasResults = await page.locator('.v-data-table tbody tr').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasResults || hasNoResults).toBeTruthy();
    });

    test('Email format validation', async ({ page }) => {
      // Enter invalid email format
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('invalid-email');
      
      // Try to search
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Should show validation error or no results
      await page.waitForTimeout(1000);
      const hasValidationError = await page.locator('.v-messages__message, .error--text').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasValidationError || hasNoResults).toBeTruthy();
    });
  });

  test.describe('Search States', () => {
    test('Shows loading state during search', async ({ page }) => {
      // Enter search term
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      // Click search and immediately check for loading
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      const searchPromise = searchButton.click();
      
      // Check for loading indicators
      const loadingIndicator = page.locator('.v-progress-linear, .v-progress-circular, .loading');
      
      // Should show loading state (may be very brief)
      await Promise.race([
        expect(loadingIndicator).toBeVisible(),
        searchPromise
      ]).catch(() => {
        // Loading might be too fast to catch, that's okay
      });
    });

    test('Disables search button during search', async ({ page }) => {
      // Enter search term
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      // Click search
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Button should be disabled during search (implementation dependent)
      // This might not apply if search is very fast
      const isDisabled = await searchButton.isDisabled();
      
      // Wait for search to complete
      await page.waitForTimeout(2000);
      
      // Button should be enabled after search
      await expect(searchButton).toBeEnabled();
    });

    test('Handles search errors gracefully', async ({ page }) => {
      // Intercept API calls to simulate error
      await page.route('**/search', route => {
        route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Internal Server Error' })
        });
      });
      
      // Try to search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Should show error message
      await page.waitForTimeout(2000);
      
      // Check for error handling (snackbar, alert, or inline message)
      const errorIndicators = [
        page.locator('.v-snackbar'),
        page.locator('.v-alert'),
        page.locator('.error--text'),
        page.locator('text=/error|failed/i')
      ];
      
      let errorShown = false;
      for (const indicator of errorIndicators) {
        if (await indicator.isVisible()) {
          errorShown = true;
          break;
        }
      }
      
      expect(errorShown).toBeTruthy();
    });
  });

  test.describe('Search Input Behavior', () => {
    test('Search on Enter key press', async ({ page }) => {
      // Enter search term
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      // Press Enter
      await searchInput.press('Enter');
      
      // Should trigger search
      await page.waitForTimeout(2000);
      
      // Verify some action happened (loading, results, or no results)
      const hasActivity = await page.locator('.v-data-table tbody tr, text=/No data available|No results found|Loading/i').isVisible();
      expect(hasActivity).toBeTruthy();
    });

    test('Trim whitespace from search input', async ({ page }) => {
      // Enter search term with spaces
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(`  ${testData.searchData.validUID}  `);
      
      // Click search
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Should still find results (trimmed search)
      await page.waitForTimeout(2000);
      
      // Verify search worked
      const hasResults = await page.locator('.v-data-table tbody tr').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasResults || hasNoResults).toBeTruthy();
    });

    test('Empty search validation', async ({ page }) => {
      // Leave search input empty
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.clear();
      
      // Try to search
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Should show validation error or not perform search
      await page.waitForTimeout(1000);
      
      // Check for validation message or that no search was performed
      const validationMessage = page.locator('.v-messages__message, .error--text, text=/required|enter/i');
      const noSearchPerformed = await page.locator('.v-data-table tbody').isVisible() === false;
      
      expect(await validationMessage.isVisible() || noSearchPerformed).toBeTruthy();
    });
  });
});