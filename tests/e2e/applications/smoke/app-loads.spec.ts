import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';

test.describe('Applications Page - Basic Loading', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate as admin user
    await authHelper.authenticateUser('admin');
  });

  test('Application loads without console errors', async ({ page }) => {
    // Track console errors
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    
    // Wait for page to fully load
    await navHelper.waitForPageLoad();
    
    // Verify no console errors
    expect(consoleErrors).toHaveLength(0);
  });

  test('Page displays expected elements', async ({ page }) => {
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();

    // Verify page title/header
    const pageHeader = page.locator('h1, .v-toolbar__title').filter({ hasText: /Applications/i });
    await expect(pageHeader).toBeVisible();

    // Verify search section exists
    const searchSection = page.locator('.v-card').filter({ hasText: /Search Applications/i });
    await expect(searchSection).toBeVisible();

    // Verify search input exists
    const searchInput = page.locator('input[type="text"]').first();
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toBeEnabled();

    // Verify search button exists
    const searchButton = page.locator('button').filter({ hasText: /Search/i });
    await expect(searchButton).toBeVisible();
    await expect(searchButton).toBeEnabled();

    // Verify data table container exists (may be empty initially)
    const tableContainer = page.locator('.v-data-table, .v-table');
    await expect(tableContainer).toBeVisible();
  });

  test('Page loads in all themes without errors', async ({ page }) => {
    const themes = ['haloDawn', 'haloNight', 'haloNexus', 'haloLegacy'] as const;
    
    for (const theme of themes) {
      // Change theme
      await navHelper.changeTheme(theme);
      
      // Navigate to applications page
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Verify theme is applied
      const currentTheme = await navHelper.getCurrentTheme();
      expect(currentTheme).toBe(theme);
      
      // Verify page still functions
      const searchInput = page.locator('input[type="text"]').first();
      await expect(searchInput).toBeVisible();
    }
  });

  test('Loading states display correctly', async ({ page }) => {
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    
    // Look for any loading indicators during initial load
    const progressIndicators = page.locator('.v-progress-linear, .v-progress-circular');
    
    // If loading indicators exist, they should eventually disappear
    if (await progressIndicators.count() > 0) {
      await expect(progressIndicators).toBeHidden({ timeout: 10000 });
    }
    
    // Verify page is interactive after loading
    const searchButton = page.locator('button').filter({ hasText: /Search/i });
    await expect(searchButton).toBeEnabled();
  });

  test('Page responds to viewport changes', async ({ page }) => {
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500); // Wait for responsive adjustments
    
    // Verify desktop layout
    const desktopTable = page.locator('.v-data-table');
    await expect(desktopTable).toBeVisible();
    
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500); // Wait for responsive adjustments
    
    // Verify mobile-friendly elements
    const mobileElements = page.locator('.v-card');
    expect(await mobileElements.count()).toBeGreaterThan(0);
  });
});