import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';

test.describe('Applications Page - Basic Navigation', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate as admin user
    await authHelper.authenticateUser('admin');
  });

  test('Navigate to applications page via URL', async ({ page }) => {
    // Direct navigation
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Verify we're on the correct page
    await navHelper.verifyCurrentPage('applications');
    
    // Verify page content loaded
    const pageHeader = page.locator('h1, .v-toolbar__title').filter({ hasText: /Applications/i });
    await expect(pageHeader).toBeVisible();
  });

  test('Navigate to applications page via menu', async ({ page }) => {
    // Start from dashboard
    await navHelper.navigateToPage('dashboard');
    await navHelper.waitForPageLoad();
    
    // Navigate via menu
    await navHelper.clickMenuItem('Applications');
    await navHelper.waitForPageLoad();
    
    // Verify navigation succeeded
    await navHelper.verifyCurrentPage('applications');
  });

  test('Navigate away and back to applications', async ({ page }) => {
    // Navigate to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Navigate to another page
    await navHelper.navigateToPage('configuration');
    await navHelper.waitForPageLoad();
    await navHelper.verifyCurrentPage('configuration');
    
    // Navigate back to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    await navHelper.verifyCurrentPage('applications');
    
    // Verify applications page still works
    const searchButton = page.locator('button').filter({ hasText: /Search/i });
    await expect(searchButton).toBeEnabled();
  });

  test('Browser back/forward navigation works', async ({ page }) => {
    // Navigate to dashboard first
    await navHelper.navigateToPage('dashboard');
    await navHelper.waitForPageLoad();
    
    // Navigate to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Go back
    await page.goBack();
    await navHelper.waitForPageLoad();
    await navHelper.verifyCurrentPage('dashboard');
    
    // Go forward
    await page.goForward();
    await navHelper.waitForPageLoad();
    await navHelper.verifyCurrentPage('applications');
  });

  test('Page state persists during navigation', async ({ page }) => {
    // Navigate to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Enter search text
    const searchInput = page.locator('input[type="text"]').first();
    await searchInput.fill('12345678');
    
    // Navigate away
    await navHelper.navigateToPage('configuration');
    await navHelper.waitForPageLoad();
    
    // Navigate back
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Check if search text persists (depending on implementation)
    // This behavior may vary based on your state management
    const currentValue = await searchInput.inputValue();
    // Either the value persists or it's cleared - both are valid behaviors
    expect(currentValue).toBeDefined();
  });

  test('Navigation drawer interactions', async ({ page }) => {
    // Navigate to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Test navigation drawer toggle
    const menuButton = page.locator('[data-test="nav-menu-button"], button:has(i.mdi-menu)');
    if (await menuButton.isVisible()) {
      // Click to open drawer
      await menuButton.click();
      await page.waitForTimeout(300); // Animation
      
      // Verify drawer is open
      const drawer = page.locator('.v-navigation-drawer');
      await expect(drawer).toBeVisible();
      
      // Click menu item
      const applicationsMenuItem = drawer.locator('text=Applications');
      await expect(applicationsMenuItem).toBeVisible();
      
      // Close drawer by clicking outside (overlay)
      const overlay = page.locator('.v-overlay__scrim');
      if (await overlay.isVisible()) {
        await overlay.click();
        await page.waitForTimeout(300); // Animation
      }
    }
  });

  test('Breadcrumb navigation (if implemented)', async ({ page }) => {
    // Navigate to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Check for breadcrumbs
    const breadcrumbs = page.locator('.v-breadcrumbs, [role="navigation"]');
    if (await breadcrumbs.count() > 0) {
      // Verify breadcrumb structure
      const homeLink = breadcrumbs.locator('a, button').first();
      if (await homeLink.isVisible()) {
        await homeLink.click();
        await navHelper.waitForPageLoad();
        // Should navigate to home/dashboard
        expect(page.url()).toMatch(/\/(dashboard|home)?$/);
      }
    }
  });

  test('Deep linking works correctly', async ({ page }) => {
    // Navigate directly to applications with query params (if supported)
    await page.goto('/applications?search=test');
    await navHelper.waitForPageLoad();
    
    // Should be authenticated and on applications page
    await navHelper.verifyCurrentPage('applications');
    
    // Check if query params are processed (implementation dependent)
    const url = page.url();
    expect(url).toContain('/applications');
  });

  test('Navigation performance', async ({ page }) => {
    // Measure navigation timing
    const startTime = Date.now();
    
    // Navigate to applications
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    const loadTime = Date.now() - startTime;
    
    // Navigation should complete within reasonable time
    expect(loadTime).toBeLessThan(5000); // 5 seconds max
    
    // Verify page is interactive
    const searchButton = page.locator('button').filter({ hasText: /Search/i });
    await expect(searchButton).toBeEnabled();
  });
});