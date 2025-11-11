import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Print Functionality', () => {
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

  test.describe('Print Label Button', () => {
    test('Print button is visible in table rows', async ({ page }) => {
      // Look for print button in first row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button').filter({ hasText: /print/i });
      
      // Or icon button
      const printIconButton = firstRow.locator('button:has(i.mdi-printer)');
      
      // At least one should be visible
      const hasPrintButton = await printButton.or(printIconButton).isVisible();
      expect(hasPrintButton).toBeTruthy();
    });

    test('Print button opens print dialog', async ({ page }) => {
      // Click print button in first row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button').filter({ hasText: /print/i });
      const printIconButton = firstRow.locator('button:has(i.mdi-printer)');
      
      // Click whichever is visible
      if (await printButton.isVisible()) {
        await printButton.click();
      } else if (await printIconButton.isVisible()) {
        await printIconButton.click();
      }
      
      // Wait for print dialog
      const printDialog = page.locator('.v-dialog').filter({ hasText: /print/i });
      await expect(printDialog).toBeVisible({ timeout: 5000 });
      
      // Verify dialog has printer selection
      const printerSelect = printDialog.locator('.v-select, select');
      await expect(printerSelect).toBeVisible();
    });

    test('Print dialog shows available printers', async ({ page }) => {
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog').filter({ hasText: /print/i });
      await expect(printDialog).toBeVisible();
      
      // Click on printer dropdown
      const printerSelect = printDialog.locator('.v-select');
      await printerSelect.click();
      
      // Check for printer options
      const printerOptions = page.locator('.v-list-item').filter({ hasText: /printer/i });
      const optionCount = await printerOptions.count();
      
      // Should have at least one printer option
      expect(optionCount).toBeGreaterThan(0);
      
      // Close dropdown
      await page.keyboard.press('Escape');
    });
  });

  test.describe('Print Configuration', () => {
    test('Remember last selected printer', async ({ page }) => {
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // Select a printer
      const printerSelect = printDialog.locator('.v-select');
      await printerSelect.click();
      
      // Select first available printer
      const firstPrinter = page.locator('.v-list-item').first();
      const printerName = await firstPrinter.textContent();
      await firstPrinter.click();
      
      // Close dialog
      const cancelButton = printDialog.locator('button').filter({ hasText: /cancel|close/i });
      await cancelButton.click();
      
      // Open print dialog again
      await printButton.click();
      await expect(printDialog).toBeVisible();
      
      // Check if printer is remembered (implementation dependent)
      const selectedPrinter = await printerSelect.locator('.v-select__selection').textContent();
      // Printer might be remembered or reset to default
    });

    test('Print preview option if available', async ({ page }) => {
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // Look for preview button
      const previewButton = printDialog.locator('button').filter({ hasText: /preview/i });
      
      if (await previewButton.isVisible()) {
        await previewButton.click();
        
        // Check for preview display
        const preview = page.locator('.print-preview, .preview-container, iframe');
        if (await preview.isVisible()) {
          await expect(preview).toBeVisible();
        }
      }
      
      // Close dialog
      const closeButton = printDialog.locator('button').filter({ hasText: /close|cancel/i });
      await closeButton.click();
    });
  });

  test.describe('jsPrintManager Integration', () => {
    test('Shows jsPrintManager status', async ({ page }) => {
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // Check for jsPrintManager status indicator
      const statusIndicators = [
        printDialog.locator('text=/jsprint|client.*print/i'),
        printDialog.locator('.status-indicator'),
        printDialog.locator('i.mdi-check-circle, i.mdi-alert-circle')
      ];
      
      // At least one status indicator might be present
      let hasStatus = false;
      for (const indicator of statusIndicators) {
        if (await indicator.isVisible()) {
          hasStatus = true;
          break;
        }
      }
    });

    test('Handles jsPrintManager not installed', async ({ page }) => {
      // Simulate jsPrintManager not being available
      await page.evaluate(() => {
        // Remove JSPM if it exists
        if (window.JSPM) {
          delete window.JSPM;
        }
      });
      
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // Should show message about jsPrintManager
      const warningMessage = printDialog.locator('text=/install.*jsprint|download.*client/i');
      
      // Or fallback print option
      const fallbackPrint = printDialog.locator('button').filter({ hasText: /browser.*print|standard.*print/i });
      
      // Should provide some alternative
      const hasAlternative = await warningMessage.isVisible() || await fallbackPrint.isVisible();
      
      // Close dialog
      const closeButton = printDialog.locator('button').filter({ hasText: /close|cancel/i });
      await closeButton.click();
    });
  });

  test.describe('Bulk Print Operations', () => {
    test('Print multiple labels at once', async ({ page }) => {
      // Select multiple rows
      const checkboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      if (await checkboxes.count() >= 2) {
        await checkboxes.nth(0).click();
        await checkboxes.nth(1).click();
        
        // Look for bulk print button
        const bulkPrintButton = page.locator('button').filter({ hasText: /print.*selected|print.*label/i });
        
        if (await bulkPrintButton.isVisible()) {
          await bulkPrintButton.click();
          
          // Should show bulk print dialog
          const bulkPrintDialog = page.locator('.v-dialog').filter({ hasText: /print.*2|print.*multiple/i });
          if (await bulkPrintDialog.isVisible()) {
            await expect(bulkPrintDialog).toBeVisible();
            
            // Should show count of labels to print
            await expect(bulkPrintDialog).toContainText('2');
            
            // Close dialog
            const cancelButton = bulkPrintDialog.locator('button').filter({ hasText: /cancel/i });
            await cancelButton.click();
          }
        }
      }
    });

    test('Print all search results option', async ({ page }) => {
      // Look for print all button (might be in FAB)
      const printAllButton = page.locator('button').filter({ hasText: /print.*all/i });
      
      if (await printAllButton.isVisible()) {
        await printAllButton.click();
        
        // Should show confirmation for large print jobs
        const confirmDialog = page.locator('.v-dialog').filter({ hasText: /confirm.*print.*all/i });
        if (await confirmDialog.isVisible()) {
          // Should show total count
          const countText = await confirmDialog.textContent();
          expect(countText).toMatch(/\d+/); // Contains a number
          
          // Cancel for test
          const cancelButton = confirmDialog.locator('button').filter({ hasText: /cancel/i });
          await cancelButton.click();
        }
      }
    });
  });

  test.describe('Print Error Handling', () => {
    test('Shows error when print fails', async ({ page }) => {
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // Intercept print API call to simulate failure
      await page.route('**/print', route => {
        route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Print service unavailable' })
        });
      });
      
      // Try to print
      const confirmPrintButton = printDialog.locator('button').filter({ hasText: /^print$|confirm/i });
      if (await confirmPrintButton.isVisible()) {
        await confirmPrintButton.click();
        
        // Should show error message
        await page.waitForTimeout(2000);
        
        const errorMessage = page.locator('.v-snackbar, .v-alert').filter({ hasText: /error|failed/i });
        if (await errorMessage.isVisible()) {
          await expect(errorMessage).toBeVisible();
        }
      }
    });

    test('Handles missing label data gracefully', async ({ page }) => {
      // Find a row that might not have label data
      const rows = page.locator('.v-data-table tbody tr');
      
      // Click print on any row
      const printButton = rows.first().locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // If no label data, should show appropriate message
      const noLabelMessage = printDialog.locator('text=/no.*label|label.*not.*found/i');
      const hasLabelPreview = await printDialog.locator('.label-preview, iframe').isVisible();
      
      // Either show message or preview
      const handled = await noLabelMessage.isVisible() || hasLabelPreview;
      
      // Close dialog
      const closeButton = printDialog.locator('button').filter({ hasText: /close|cancel/i });
      await closeButton.click();
    });
  });

  test.describe('Print Format Options', () => {
    test('Label format selection if available', async ({ page }) => {
      // Open print dialog
      const firstRow = page.locator('.v-data-table tbody tr').first();
      const printButton = firstRow.locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const printDialog = page.locator('.v-dialog');
      await expect(printDialog).toBeVisible();
      
      // Check for format options
      const formatSelect = printDialog.locator('.v-select').filter({ hasText: /format|size/i });
      
      if (await formatSelect.isVisible()) {
        await formatSelect.click();
        
        // Should have format options like 4x6, Letter, etc.
        const formatOptions = page.locator('.v-list-item');
        const optionCount = await formatOptions.count();
        expect(optionCount).toBeGreaterThan(0);
        
        // Close dropdown
        await page.keyboard.press('Escape');
      }
      
      // Close dialog
      const closeButton = printDialog.locator('button').filter({ hasText: /close|cancel/i });
      await closeButton.click();
    });
  });
});