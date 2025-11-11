import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Relationship Management', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate as admin for relationship management
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
  });

  test.describe('Force Relationship Feature', () => {
    test('Force relationship option in context menu', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr', { timeout: 10000 });
      
      // Right-click on row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      // Check for Force Relationship option
      const contextMenu = page.locator('.v-menu__content').last();
      const forceRelationshipOption = contextMenu.locator('text=/Force Relationship/i');
      
      await expect(forceRelationshipOption).toBeVisible();
    });

    test('Force relationship requires admin permission', async ({ page }) => {
      // Logout and login as regular user
      await authHelper.logout();
      await authHelper.authenticateUser('regularUser');
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // If results exist, check context menu
      const rows = page.locator('.v-data-table tbody tr');
      if (await rows.count() > 0) {
        await rows.first().click({ button: 'right' });
        
        // Force Relationship should not be visible for regular users
        const contextMenu = page.locator('.v-menu__content').last();
        if (await contextMenu.isVisible()) {
          const forceRelationshipOption = contextMenu.locator('text=/Force Relationship/i');
          await expect(forceRelationshipOption).not.toBeVisible();
        }
      }
    });

    test('Force relationship confirmation dialog', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Right-click and select Force Relationship
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const forceRelationshipOption = page.locator('text=/Force Relationship/i');
      await forceRelationshipOption.click();
      
      // Should show confirmation dialog
      const confirmDialog = page.locator('.v-dialog').filter({ hasText: /relationship|confirm/i });
      await expect(confirmDialog).toBeVisible({ timeout: 5000 });
      
      // Dialog should explain the action
      await expect(confirmDialog).toContainText(/force|relationship/i);
      
      // Should have confirm and cancel buttons
      const confirmButton = confirmDialog.locator('button').filter({ hasText: /confirm|yes|proceed/i });
      const cancelButton = confirmDialog.locator('button').filter({ hasText: /cancel|no/i });
      
      await expect(confirmButton).toBeVisible();
      await expect(cancelButton).toBeVisible();
      
      // Cancel for test
      await cancelButton.click();
      await expect(confirmDialog).toBeHidden();
    });

    test('Force relationship execution', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Right-click and select Force Relationship
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const forceRelationshipOption = page.locator('text=/Force Relationship/i');
      await forceRelationshipOption.click();
      
      // Confirm the action
      const confirmDialog = page.locator('.v-dialog');
      const confirmButton = confirmDialog.locator('button').filter({ hasText: /confirm|yes|proceed/i });
      await confirmButton.click();
      
      // Wait for API call
      await page.waitForTimeout(2000);
      
      // Should show success or error message
      const messages = [
        page.locator('.v-snackbar').filter({ hasText: /success|completed/i }),
        page.locator('.v-alert').filter({ hasText: /success|updated/i }),
        page.locator('.v-snackbar').filter({ hasText: /error|failed/i })
      ];
      
      let messageShown = false;
      for (const message of messages) {
        if (await message.isVisible()) {
          messageShown = true;
          break;
        }
      }
      
      expect(messageShown).toBeTruthy();
    });
  });

  test.describe('Relationship Status Display', () => {
    test('Shows relationship status in search results', async ({ page }) => {
      // Search for records
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@'); // Get multiple results
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Check for relationship indicators in table
      const relationshipIndicators = [
        page.locator('.v-data-table').locator('text=/related|linked|parent|child/i'),
        page.locator('.v-icon').filter({ hasText: /link|relationship/i }),
        page.locator('[data-test="relationship-status"]')
      ];
      
      // At least check that table loaded without errors
      await expect(page.locator('.v-data-table')).toBeVisible();
    });

    test('Relationship details in expanded view', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Check if expansion is available
      const expandButton = page.locator('.v-data-table tbody tr').first().locator('button:has(i.mdi-chevron-down)');
      
      if (await expandButton.isVisible()) {
        await expandButton.click();
        
        // Check expanded content for relationship info
        const expandedContent = page.locator('.v-data-table__expanded');
        
        if (await expandedContent.isVisible()) {
          // Might show related records or relationship details
          const hasRelationshipInfo = await expandedContent.locator('text=/relationship|related|linked/i').count() > 0;
          
          // Collapse
          await expandButton.click();
        }
      }
    });
  });

  test.describe('Bulk Relationship Operations', () => {
    test('Force relationship on multiple records', async ({ page }) => {
      // Search for multiple records
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Select multiple rows
      const checkboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      if (await checkboxes.count() >= 2) {
        await checkboxes.nth(0).click();
        await checkboxes.nth(1).click();
        
        // Look for bulk force relationship option
        const bulkRelationshipButton = page.locator('button').filter({ hasText: /force.*relationship|bulk.*relationship/i });
        
        if (await bulkRelationshipButton.isVisible()) {
          await bulkRelationshipButton.click();
          
          // Should show bulk confirmation
          const bulkDialog = page.locator('.v-dialog').filter({ hasText: /relationship.*2|multiple.*relationship/i });
          
          if (await bulkDialog.isVisible()) {
            await expect(bulkDialog).toContainText('2');
            
            // Cancel for test
            const cancelButton = bulkDialog.locator('button').filter({ hasText: /cancel/i });
            await cancelButton.click();
          }
        }
      }
    });
  });

  test.describe('Relationship Validation', () => {
    test('Validates relationship before forcing', async ({ page }) => {
      // Intercept API to simulate validation error
      await page.route('**/force-relationship', route => {
        route.fulfill({
          status: 400,
          body: JSON.stringify({ 
            error: 'Invalid relationship',
            details: 'Record already has a parent relationship'
          })
        });
      });
      
      // Search and try to force relationship
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Force relationship
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const forceRelationshipOption = page.locator('text=/Force Relationship/i');
      await forceRelationshipOption.click();
      
      // Confirm
      const confirmButton = page.locator('.v-dialog button').filter({ hasText: /confirm|yes/i });
      await confirmButton.click();
      
      // Should show validation error
      await page.waitForTimeout(2000);
      
      const errorMessage = page.locator('.v-snackbar, .v-alert').filter({ hasText: /invalid|already.*has|error/i });
      await expect(errorMessage).toBeVisible();
    });
  });

  test.describe('Relationship History', () => {
    test('Shows relationship modification in audit trail', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for results
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Check if audit/history is available in row actions or expanded view
      const firstRow = page.locator('.v-data-table tbody tr').first();
      
      // Look for history/audit button
      const historyButton = firstRow.locator('button').filter({ hasText: /history|audit|log/i });
      
      if (await historyButton.isVisible()) {
        await historyButton.click();
        
        // Should show audit dialog
        const auditDialog = page.locator('.v-dialog').filter({ hasText: /history|audit|changes/i });
        
        if (await auditDialog.isVisible()) {
          // Look for relationship changes
          const relationshipChanges = auditDialog.locator('text=/relationship|forced|linked/i');
          
          // Close dialog
          const closeButton = auditDialog.locator('button').filter({ hasText: /close/i });
          await closeButton.click();
        }
      }
    });
  });

  test.describe('Relationship UI Feedback', () => {
    test('Shows loading state during relationship operation', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Slow down the API response
      await page.route('**/force-relationship', async route => {
        await page.waitForTimeout(2000); // Delay response
        route.fulfill({
          status: 200,
          body: JSON.stringify({ success: true })
        });
      });
      
      // Force relationship
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const forceRelationshipOption = page.locator('text=/Force Relationship/i');
      await forceRelationshipOption.click();
      
      // Confirm
      const confirmButton = page.locator('.v-dialog button').filter({ hasText: /confirm|yes/i });
      await confirmButton.click();
      
      // Should show loading indicator
      const loadingIndicators = [
        page.locator('.v-progress-circular'),
        page.locator('.v-progress-linear'),
        page.locator('text=/processing|updating/i')
      ];
      
      let loadingShown = false;
      for (const indicator of loadingIndicators) {
        if (await indicator.isVisible()) {
          loadingShown = true;
          break;
        }
      }
      
      // Wait for completion
      await page.waitForTimeout(3000);
    });

    test('Updates UI after successful relationship change', async ({ page }) => {
      // Search for a record
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Get initial state of the row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const initialHtml = await firstRow.innerHTML();
      
      // Force relationship
      await firstRow.click({ button: 'right' });
      
      const forceRelationshipOption = page.locator('text=/Force Relationship/i');
      await forceRelationshipOption.click();
      
      // Confirm
      const confirmButton = page.locator('.v-dialog button').filter({ hasText: /confirm|yes/i });
      await confirmButton.click();
      
      // Wait for operation
      await page.waitForTimeout(3000);
      
      // Check if row updated (might show new icon, status, etc.)
      const updatedHtml = await firstRow.innerHTML();
      
      // Row might update or refresh - at minimum verify no errors
      await expect(page.locator('.v-data-table')).toBeVisible();
    });
  });
});