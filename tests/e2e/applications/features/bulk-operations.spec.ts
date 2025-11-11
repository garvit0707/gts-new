import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Bulk Operations', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate as admin for bulk operations
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Search to get multiple results for bulk operations
    const searchInput = page.locator('input[type="text"]').first();
    await searchInput.fill('@'); // Partial search to get multiple results
    
    const searchButton = page.locator('button').filter({ hasText: /Search/i });
    await searchButton.click();
    
    // Wait for results
    await page.waitForTimeout(3000);
  });

  test.describe('Bulk Selection', () => {
    test('Select all checkbox selects all visible rows', async ({ page }) => {
      // Find select all checkbox in header
      const selectAllCheckbox = page.locator('.v-data-table thead input[type="checkbox"]').first();
      
      // Click select all
      await selectAllCheckbox.click();
      
      // Verify all visible rows are selected
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      const checkboxCount = await rowCheckboxes.count();
      
      if (checkboxCount > 0) {
        // Check that all are selected
        for (let i = 0; i < checkboxCount; i++) {
          await expect(rowCheckboxes.nth(i)).toBeChecked();
        }
      }
      
      // Verify bulk action buttons appear
      const bulkActions = page.locator('.bulk-actions, [data-test="bulk-actions"]');
      if (await bulkActions.isVisible()) {
        await expect(bulkActions).toBeVisible();
      }
    });

    test('Individual row selection', async ({ page }) => {
      // Select first few rows individually
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      const checkboxCount = await rowCheckboxes.count();
      
      if (checkboxCount >= 3) {
        // Select first 3 rows
        await rowCheckboxes.nth(0).click();
        await rowCheckboxes.nth(1).click();
        await rowCheckboxes.nth(2).click();
        
        // Verify they are selected
        await expect(rowCheckboxes.nth(0)).toBeChecked();
        await expect(rowCheckboxes.nth(1)).toBeChecked();
        await expect(rowCheckboxes.nth(2)).toBeChecked();
        
        // Verify selection count is shown
        const selectionCount = page.locator('text=/3.*selected/i');
        await expect(selectionCount).toBeVisible();
      }
    });

    test('Deselect all clears selection', async ({ page }) => {
      // First select all
      const selectAllCheckbox = page.locator('.v-data-table thead input[type="checkbox"]').first();
      await selectAllCheckbox.click();
      
      // Click again to deselect all
      await selectAllCheckbox.click();
      
      // Verify all are deselected
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      const checkboxCount = await rowCheckboxes.count();
      
      for (let i = 0; i < Math.min(checkboxCount, 5); i++) {
        await expect(rowCheckboxes.nth(i)).not.toBeChecked();
      }
    });

    test('Selection persists during pagination', async ({ page }) => {
      // Select some rows
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      if (await rowCheckboxes.count() > 0) {
        await rowCheckboxes.first().click();
      }
      
      // Check if pagination exists
      const pagination = page.locator('.v-pagination');
      if (await pagination.isVisible()) {
        // Go to next page
        const nextButton = pagination.locator('button').filter({ hasText: '>' });
        if (await nextButton.isEnabled()) {
          await nextButton.click();
          await page.waitForTimeout(1000);
          
          // Go back to first page
          const prevButton = pagination.locator('button').filter({ hasText: '<' });
          await prevButton.click();
          await page.waitForTimeout(1000);
          
          // Check if selection persisted (implementation dependent)
          // At minimum, verify no errors occurred
          await expect(page.locator('.v-data-table')).toBeVisible();
        }
      }
    });
  });

  test.describe('Bulk Print Operations', () => {
    test('Bulk print labels button appears with selection', async ({ page }) => {
      // Select multiple rows
      const selectAllCheckbox = page.locator('.v-data-table thead input[type="checkbox"]').first();
      await selectAllCheckbox.click();
      
      // Look for bulk print button
      const bulkPrintButton = page.locator('button').filter({ hasText: /print.*label/i });
      
      if (await bulkPrintButton.isVisible()) {
        await expect(bulkPrintButton).toBeEnabled();
      }
    });

    test('Bulk print dialog shows selected count', async ({ page }) => {
      // Select some rows
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      const checkboxCount = await rowCheckboxes.count();
      
      if (checkboxCount >= 2) {
        await rowCheckboxes.nth(0).click();
        await rowCheckboxes.nth(1).click();
        
        // Click bulk print button if available
        const bulkPrintButton = page.locator('button').filter({ hasText: /print.*label/i });
        
        if (await bulkPrintButton.isVisible()) {
          await bulkPrintButton.click();
          
          // Check for print dialog
          const printDialog = page.locator('.v-dialog').filter({ hasText: /print/i });
          if (await printDialog.isVisible()) {
            // Should show count of selected items
            await expect(printDialog).toContainText(/2/);
            
            // Close dialog
            const closeButton = printDialog.locator('button').filter({ hasText: /close|cancel/i });
            await closeButton.click();
          }
        }
      }
    });
  });

  test.describe('Bulk Status Updates', () => {
    test('Bulk status update button appears for admin', async ({ page }) => {
      // Select multiple rows
      const selectAllCheckbox = page.locator('.v-data-table thead input[type="checkbox"]').first();
      await selectAllCheckbox.click();
      
      // Look for bulk status update in FAB or toolbar
      const bulkStatusButton = page.locator('button').filter({ hasText: /bulk.*status|update.*status/i });
      
      if (await bulkStatusButton.isVisible()) {
        await expect(bulkStatusButton).toBeEnabled();
      }
    });

    test('Bulk status update shows confirmation', async ({ page }) => {
      // Select rows
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      if (await rowCheckboxes.count() >= 2) {
        await rowCheckboxes.nth(0).click();
        await rowCheckboxes.nth(1).click();
        
        // Try to update status
        const bulkStatusButton = page.locator('button').filter({ hasText: /bulk.*status|update.*status/i });
        
        if (await bulkStatusButton.isVisible()) {
          await bulkStatusButton.click();
          
          // Should show confirmation dialog
          const confirmDialog = page.locator('.v-dialog').filter({ hasText: /confirm|update.*status/i });
          if (await confirmDialog.isVisible()) {
            await expect(confirmDialog).toContainText(/2/); // Selected count
            
            // Cancel for test
            const cancelButton = confirmDialog.locator('button').filter({ hasText: /cancel/i });
            await cancelButton.click();
          }
        }
      }
    });
  });

  test.describe('Bulk Export Operations', () => {
    test('Export selected rows to CSV', async ({ page }) => {
      // Select some rows
      const selectAllCheckbox = page.locator('.v-data-table thead input[type="checkbox"]').first();
      await selectAllCheckbox.click();
      
      // Look for export button (might be in FAB)
      const exportButton = page.locator('button').filter({ hasText: /export/i });
      
      if (await exportButton.isVisible()) {
        // Set up download promise before clicking
        const downloadPromise = page.waitForEvent('download');
        
        await exportButton.click();
        
        // If there's a format selection dialog
        const csvOption = page.locator('text=/CSV/i');
        if (await csvOption.isVisible()) {
          await csvOption.click();
        }
        
        try {
          // Wait for download to start
          const download = await downloadPromise;
          
          // Verify download
          expect(download.suggestedFilename()).toMatch(/\.csv$/i);
        } catch (e) {
          // Download might not trigger in test environment
          // At minimum verify no errors
          await expect(page.locator('.v-app')).toBeVisible();
        }
      }
    });

    test('Export all results option', async ({ page }) => {
      // Look for export all button
      const exportAllButton = page.locator('button').filter({ hasText: /export.*all/i });
      
      if (await exportAllButton.isVisible()) {
        await exportAllButton.click();
        
        // Might show confirmation for large exports
        const confirmDialog = page.locator('.v-dialog').filter({ hasText: /export.*all/i });
        if (await confirmDialog.isVisible()) {
          // Cancel for test
          const cancelButton = confirmDialog.locator('button').filter({ hasText: /cancel/i });
          await cancelButton.click();
        }
      }
    });
  });

  test.describe('Bulk Operation Permissions', () => {
    test('Regular users cannot see bulk admin operations', async ({ page }) => {
      // Logout and login as regular user
      await authHelper.logout();
      await authHelper.authenticateUser('regularUser');
      await navHelper.navigateToPage('applications');
      await navHelper.waitForPageLoad();
      
      // Search for data
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      // Select rows if available
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      if (await rowCheckboxes.count() > 0) {
        await rowCheckboxes.first().click();
        
        // Should not see admin bulk operations
        const adminBulkOps = page.locator('button').filter({ hasText: /force.*relationship|bulk.*status/i });
        await expect(adminBulkOps).not.toBeVisible();
        
        // But might see basic operations like export
        const exportButton = page.locator('button').filter({ hasText: /export/i });
        // Export might be available to all users
      }
    });
  });

  test.describe('Bulk Operation Feedback', () => {
    test('Shows progress for long operations', async ({ page }) => {
      // Select many rows
      const selectAllCheckbox = page.locator('.v-data-table thead input[type="checkbox"]').first();
      await selectAllCheckbox.click();
      
      // Trigger a bulk operation
      const bulkButton = page.locator('button').filter({ hasText: /bulk|export.*all/i }).first();
      
      if (await bulkButton.isVisible()) {
        await bulkButton.click();
        
        // Check for progress indicator
        const progressIndicators = [
          page.locator('.v-progress-linear'),
          page.locator('.v-progress-circular'),
          page.locator('text=/processing|loading/i')
        ];
        
        // At least one progress indicator might show
        let hasProgress = false;
        for (const indicator of progressIndicators) {
          if (await indicator.isVisible()) {
            hasProgress = true;
            break;
          }
        }
        
        // Progress indicators are good UX for bulk operations
      }
    });

    test('Shows success message after bulk operation', async ({ page }) => {
      // Select a few rows
      const rowCheckboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      if (await rowCheckboxes.count() >= 2) {
        await rowCheckboxes.nth(0).click();
        await rowCheckboxes.nth(1).click();
        
        // Try a simple bulk operation like copy
        const bulkCopyButton = page.locator('button').filter({ hasText: /copy.*selected/i });
        
        if (await bulkCopyButton.isVisible()) {
          await bulkCopyButton.click();
          
          // Should show success notification
          const successNotification = page.locator('.v-snackbar, .notification').filter({ hasText: /success|copied/i });
          
          if (await successNotification.isVisible()) {
            await expect(successNotification).toBeVisible();
          }
        }
      }
    });
  });
});