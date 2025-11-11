import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';

test.describe('Applications Page - Authentication', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
  });

  test('Redirects to login when not authenticated', async ({ page }) => {
    // Clear any existing auth
    await authHelper.logout();
    
    // Try to navigate directly to applications page
    await page.goto('/applications');
    
    // Should redirect to login page
    await expect(page).toHaveURL(/\/login|\/$/);
    
    // Should not show applications content
    const applicationsContent = page.locator('text=/Applications/i');
    await expect(applicationsContent).not.toBeVisible();
  });

  test('Allows access when authenticated as admin', async ({ page }) => {
    // Authenticate as admin
    await authHelper.authenticateUser('admin');
    
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Verify we're on the applications page
    await navHelper.verifyCurrentPage('applications');
    
    // Verify user is authenticated
    const isAuthenticated = await authHelper.isAuthenticated();
    expect(isAuthenticated).toBe(true);
    
    // Verify admin groups
    const groups = await authHelper.getUserGroups();
    expect(groups).toContain('admin');
  });

  test('Allows access when authenticated as regular user', async ({ page }) => {
    // Authenticate as regular user
    await authHelper.authenticateUser('regularUser');
    
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Verify we're on the applications page
    await navHelper.verifyCurrentPage('applications');
    
    // Verify user is authenticated
    const isAuthenticated = await authHelper.isAuthenticated();
    expect(isAuthenticated).toBe(true);
    
    // Verify regular user groups
    const groups = await authHelper.getUserGroups();
    expect(groups).toContain('user');
    expect(groups).not.toContain('admin');
  });

  test('Shows different features based on user groups', async ({ page }) => {
    // Test as admin first
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Admin should see FAB speed dial
    const adminFab = page.locator('.fab-container, [data-test="fab-speed-dial"]');
    await expect(adminFab).toBeVisible();
    
    // Logout and login as regular user
    await authHelper.logout();
    await authHelper.authenticateUser('regularUser');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Regular user might not see certain admin features
    // (This depends on your implementation - adjust as needed)
    const regularUserView = page.locator('.v-data-table');
    await expect(regularUserView).toBeVisible();
  });

  test('Maintains authentication across page refreshes', async ({ page }) => {
    // Authenticate
    await authHelper.authenticateUser('admin');
    
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Refresh the page
    await page.reload();
    await navHelper.waitForPageLoad();
    
    // Should still be authenticated
    const isAuthenticated = await authHelper.isAuthenticated();
    expect(isAuthenticated).toBe(true);
    
    // Should still be on applications page
    await navHelper.verifyCurrentPage('applications');
  });

  test('Handles logout correctly', async ({ page }) => {
    // Authenticate
    await authHelper.authenticateUser('admin');
    
    // Navigate to applications page
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Logout
    await authHelper.logout();
    
    // Try to access applications page again
    await page.goto('/applications');
    
    // Should redirect to login
    await expect(page).toHaveURL(/\/login|\/$/);
    
    // Should not be authenticated
    const isAuthenticated = await authHelper.isAuthenticated();
    expect(isAuthenticated).toBe(false);
  });

  test('Preserves authentication state in new tabs', async ({ page, context }) => {
    // Authenticate in first tab
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Open new tab
    const newPage = await context.newPage();
    const newAuthHelper = new AuthHelper(newPage);
    const newNavHelper = new NavigationHelper(newPage);
    
    // Navigate to applications in new tab
    await newNavHelper.navigateToPage('applications');
    await newNavHelper.waitForPageLoad();
    
    // Should be authenticated in new tab
    const isAuthenticated = await newAuthHelper.isAuthenticated();
    expect(isAuthenticated).toBe(true);
    
    // Close new tab
    await newPage.close();
  });
});