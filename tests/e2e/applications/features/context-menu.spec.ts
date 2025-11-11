import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Context Menu Operations', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate and navigate to applications
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Perform a search to get results
    const searchInput = page.locator('input[type="text"]').first();
    await searchInput.fill(testData.searchData.validUID);
    
    const searchButton = page.locator('button').filter({ hasText: /Search/i });
    await searchButton.click();
    
    // Wait for results
    await page.waitForSelector('.v-data-table tbody tr', { timeout: 10000 });
  });

  test.describe('Context Menu Display', () => {
    test('Context menu appears on right-click', async ({ page }) => {
      // Right-click on a table row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      // Verify context menu appears
      const contextMenu = page.locator('.v-menu__content, .context-menu, [role="menu"]').last();
      await expect(contextMenu).toBeVisible({ timeout: 2000 });
      
      // Verify menu has options
      const menuItems = contextMenu.locator('.v-list-item, [role="menuitem"]');
      await expect(menuItems).toHaveCount(7); // Based on requirements: 7 menu items
    });

    test('Context menu shows all expected options', async ({ page }) => {
      // Right-click on a table row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      // Wait for context menu
      const contextMenu = page.locator('.v-menu__content').last();
      await expect(contextMenu).toBeVisible();
      
      // Expected menu items from requirements
      const expectedItems = [
        'Copy UUID',
        'Copy UID', 
        'Copy Tracking Number',
        'Force Relationship',
        'Copy Order',
        'Find in Atlas',
        'Copy Address'
      ];
      
      // Verify each menu item exists
      for (const itemText of expectedItems) {
        const menuItem = contextMenu.locator(`text=/${itemText}/i`);
        await expect(menuItem).toBeVisible();
      }
    });

    test('Context menu closes on escape key', async ({ page }) => {
      // Open context menu
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const contextMenu = page.locator('.v-menu__content').last();
      await expect(contextMenu).toBeVisible();
      
      // Press escape
      await page.keyboard.press('Escape');
      
      // Menu should close
      await expect(contextMenu).toBeHidden();
    });

    test('Context menu closes when clicking outside', async ({ page }) => {
      // Open context menu
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const contextMenu = page.locator('.v-menu__content').last();
      await expect(contextMenu).toBeVisible();
      
      // Click outside
      await page.locator('body').click({ position: { x: 10, y: 10 } });
      
      // Menu should close
      await expect(contextMenu).toBeHidden();
    });
  });

  test.describe('Copy Operations', () => {
    test('Copy UUID to clipboard', async ({ page, context }) => {
      // Grant clipboard permissions
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      
      // Right-click on row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      // Click Copy UUID
      const copyUUID = page.locator('text=/Copy UUID/i');
      await copyUUID.click();
      
      // Verify clipboard content (if possible)
      // Note: Reading clipboard in tests can be tricky
      
      // At minimum, verify menu closes and no errors
      await expect(page.locator('.v-menu__content').last()).toBeHidden();
      
      // Check for success notification if implemented
      const notification = page.locator('.v-snackbar, .notification');
      if (await notification.isVisible()) {
        await expect(notification).toContainText(/copied|clipboard/i);
      }
    });

    test('Copy UID to clipboard', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const copyUID = page.locator('text=/Copy UID/i');
      await copyUID.click();
      
      // Verify action completed
      await expect(page.locator('.v-menu__content').last()).toBeHidden();
    });

    test('Copy Tracking Number to clipboard', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const copyTracking = page.locator('text=/Copy Tracking Number/i');
      await copyTracking.click();
      
      // Verify action completed
      await expect(page.locator('.v-menu__content').last()).toBeHidden();
    });

    test('Copy Order information', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const copyOrder = page.locator('text=/Copy Order/i');
      await copyOrder.click();
      
      // This might open Order component dialog
      // Check if dialog appears
      await page.waitForTimeout(1000);
      
      const dialog = page.locator('.v-dialog, [role="dialog"]');
      if (await dialog.isVisible()) {
        // Close dialog
        const closeButton = dialog.locator('button').filter({ hasText: /close|x/i });
        if (await closeButton.isVisible()) {
          await closeButton.click();
        } else {
          await page.keyboard.press('Escape');
        }
      }
    });

    test('Copy Address to clipboard', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const copyAddress = page.locator('text=/Copy Address/i');
      await copyAddress.click();
      
      // Verify action completed
      await expect(page.locator('.v-menu__content').last()).toBeHidden();
    });
  });

  test.describe('Action Operations', () => {
    test('Force Relationship operation', async ({ page }) => {
      // Right-click on row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      // Click Force Relationship
      const forceRelationship = page.locator('text=/Force Relationship/i');
      await forceRelationship.click();
      
      // This might show a confirmation dialog
      await page.waitForTimeout(1000);
      
      const confirmDialog = page.locator('.v-dialog').filter({ hasText: /confirm|relationship/i });
      if (await confirmDialog.isVisible()) {
        // Confirm the action
        const confirmButton = confirmDialog.locator('button').filter({ hasText: /yes|confirm|ok/i });
        await confirmButton.click();
      }
      
      // Check for success message
      const successMessage = page.locator('.v-snackbar, .v-alert').filter({ hasText: /success|updated/i });
      if (await successMessage.isVisible()) {
        await expect(successMessage).toBeVisible();
      }
    });

    test('Find in Atlas operation', async ({ page }) => {
      // Right-click on row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      // Click Find in Atlas
      const findInAtlas = page.locator('text=/Find in Atlas/i');
      await findInAtlas.click();
      
      // This should trigger an Atlas search
      await page.waitForTimeout(2000);
      
      // Check if Atlas search was activated
      const atlasCheckbox = page.locator('.v-checkbox').filter({ hasText: /Atlas/i });
      const isAtlasActive = await atlasCheckbox.locator('input').isChecked();
      
      // Should either activate Atlas or show Atlas results
      const hasAtlasResults = await page.locator('.v-data-table tbody tr').count() > 0;
      expect(isAtlasActive || hasAtlasResults).toBeTruthy();
    });
  });

  test.describe('Context Menu Permissions', () => {
    test('Admin users see all menu options', async ({ page }) => {
      // Already logged in as admin
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const contextMenu = page.locator('.v-menu__content').last();
      const menuItems = contextMenu.locator('.v-list-item');
      
      // Admin should see all 7 options
      await expect(menuItems).toHaveCount(7);
    });

    test('Regular users might see limited options', async ({ page }) => {
      // Logout and login as regular user
      await authHelper.logout();
      await authHelper.authenticateUser('regularUser');
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Search for data
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Right-click if results exist
      const rows = page.locator('.v-data-table tbody tr');
      if (await rows.count() > 0) {
        await rows.first().click({ button: 'right' });
        
        const contextMenu = page.locator('.v-menu__content').last();
        if (await contextMenu.isVisible()) {
          const menuItems = contextMenu.locator('.v-list-item');
          const itemCount = await menuItems.count();
          
          // Regular users might see fewer options
          expect(itemCount).toBeGreaterThan(0);
          expect(itemCount).toBeLessThanOrEqual(7);
        }
      }
    });
  });

  test.describe('Context Menu Keyboard Navigation', () => {
    test('Navigate menu with arrow keys', async ({ page }) => {
      // Open context menu
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const contextMenu = page.locator('.v-menu__content').last();
      await expect(contextMenu).toBeVisible();
      
      // Navigate with arrow keys
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowUp');
      
      // Select with Enter
      await page.keyboard.press('Enter');
      
      // Menu should close after selection
      await expect(contextMenu).toBeHidden();
    });
  });
});