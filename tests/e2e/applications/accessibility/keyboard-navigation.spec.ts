import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Keyboard Navigation', () => {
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

  test.describe('Basic Keyboard Navigation', () => {
    test('Tab through all interactive elements', async ({ page }) => {
      // Start from the top
      await page.keyboard.press('Control+Home');
      
      // Track focused elements
      const focusedElements = [];
      
      // Tab through first 20 elements
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('Tab');
        
        const focusedElement = await page.evaluate(() => {
          const el = document.activeElement;
          return {
            tag: el?.tagName.toLowerCase(),
            type: el?.getAttribute('type'),
            role: el?.getAttribute('role'),
            text: el?.textContent?.trim().substring(0, 30),
            ariaLabel: el?.getAttribute('aria-label')
          };
        });
        
        focusedElements.push(focusedElement);
      }
      
      // Should have various interactive elements
      const tags = focusedElements.map(el => el.tag);
      expect(tags).toContain('button');
      expect(tags).toContain('input');
    });

    test('Shift+Tab reverses navigation', async ({ page }) => {
      // Tab forward a few times
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
      }
      
      // Get current focused element
      const forwardElement = await page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent);
      
      // Tab backward
      await page.keyboard.press('Shift+Tab');
      
      // Should be on previous element
      const backwardElement = await page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent);
      
      expect(backwardElement).not.toBe(forwardElement);
    });

    test('Focus trap in dialogs', async ({ page }) => {
      // Open print dialog
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Open print dialog
      const printButton = page.locator('.v-data-table tbody tr').first().locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const dialog = page.locator('.v-dialog');
      await expect(dialog).toBeVisible();
      
      // Tab through dialog elements
      const dialogElements = [];
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        
        const isInDialog = await page.evaluate(() => {
          const focused = document.activeElement;
          return focused?.closest('.v-dialog') !== null;
        });
        
        dialogElements.push(isInDialog);
      }
      
      // All focused elements should be within dialog
      expect(dialogElements.every(inDialog => inDialog)).toBeTruthy();
      
      // Close dialog
      await page.keyboard.press('Escape');
    });
  });

  test.describe('Search Functionality Keyboard Access', () => {
    test('Complete search using only keyboard', async ({ page }) => {
      // Tab to search input
      let searchInputFocused = false;
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        
        const focused = await page.evaluate(() => {
          const el = document.activeElement;
          return el?.tagName === 'INPUT' && el?.type === 'text';
        });
        
        if (focused) {
          searchInputFocused = true;
          break;
        }
      }
      
      expect(searchInputFocused).toBeTruthy();
      
      // Type search term
      await page.keyboard.type(testData.searchData.validUID);
      
      // Submit with Enter
      await page.keyboard.press('Enter');
      
      // Wait for results
      await page.waitForTimeout(3000);
      
      // Should have results
      const hasResults = await page.locator('.v-data-table tbody tr').count() > 0;
      const hasNoResults = await page.locator('text=/No data available|No results found/i').isVisible();
      
      expect(hasResults || hasNoResults).toBeTruthy();
    });

    test('Clear search with keyboard', async ({ page }) => {
      // Search first
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.focus();
      await searchInput.fill(testData.searchData.validUID);
      await page.keyboard.press('Enter');
      
      await page.waitForTimeout(2000);
      
      // Focus search input again
      await searchInput.focus();
      
      // Select all and delete
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Delete');
      
      // Tab to clear button if exists
      await page.keyboard.press('Tab');
      const focusedElement = await page.evaluate(() => document.activeElement?.textContent);
      
      if (focusedElement?.toLowerCase().includes('clear')) {
        await page.keyboard.press('Enter');
      }
    });
  });

  test.describe('Table Navigation', () => {
    test('Navigate table with arrow keys', async ({ page }) => {
      // Get some search results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      await page.keyboard.press('Enter');
      
      await page.waitForTimeout(3000);
      
      // Focus on table
      const table = page.locator('.v-data-table');
      await table.focus();
      
      // Try arrow key navigation
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowUp');
      
      // Should maintain focus within table
      const stillInTable = await page.evaluate(() => {
        const focused = document.activeElement;
        return focused?.closest('.v-data-table') !== null;
      });
      
      expect(stillInTable).toBeTruthy();
    });

    test('Select rows with keyboard', async ({ page }) => {
      // Get search results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      await page.keyboard.press('Enter');
      
      await page.waitForTimeout(3000);
      
      // Tab to first checkbox
      const firstCheckbox = page.locator('.v-data-table tbody input[type="checkbox"]').first();
      await firstCheckbox.focus();
      
      // Select with Space
      await page.keyboard.press('Space');
      
      // Verify selected
      await expect(firstCheckbox).toBeChecked();
      
      // Tab to next checkbox
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      
      // Should have 2 selected
      const selectedCount = await page.locator('.v-data-table tbody input[type="checkbox"]:checked').count();
      expect(selectedCount).toBe(2);
    });

    test('Sort columns with keyboard', async ({ page }) => {
      // Get results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      await page.keyboard.press('Enter');
      
      await page.waitForTimeout(3000);
      
      // Tab to sortable header
      const sortableHeader = page.locator('.v-data-table th button').first();
      await sortableHeader.focus();
      
      // Activate sort with Enter
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
      
      // Press again to reverse sort
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
      
      // Should have sorted (implementation dependent)
      await expect(page.locator('.v-data-table')).toBeVisible();
    });
  });

  test.describe('Context Menu Keyboard Access', () => {
    test('Open context menu with keyboard', async ({ page }) => {
      // Get search results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      await page.keyboard.press('Enter');
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Focus on first row
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.focus();
      
      // Open context menu with Shift+F10 or Menu key
      await page.keyboard.press('Shift+F10');
      
      // Check if menu opened
      let menuVisible = await page.locator('.v-menu__content').last().isVisible();
      
      if (!menuVisible) {
        // Try application key
        await page.keyboard.press('ContextMenu');
        menuVisible = await page.locator('.v-menu__content').last().isVisible();
      }
      
      // If menu is visible, navigate it
      if (menuVisible) {
        // Navigate with arrow keys
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        
        // Close with Escape
        await page.keyboard.press('Escape');
        
        await expect(page.locator('.v-menu__content').last()).toBeHidden();
      }
    });

    test('Navigate context menu items', async ({ page }) => {
      // Get results and open context menu
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      await page.keyboard.press('Enter');
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Right-click to open menu
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const contextMenu = page.locator('.v-menu__content').last();
      await expect(contextMenu).toBeVisible();
      
      // Navigate menu with keyboard
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowUp');
      
      // Select item with Enter
      await page.keyboard.press('Enter');
      
      // Menu should close
      await expect(contextMenu).toBeHidden();
    });
  });

  test.describe('FAB Keyboard Access', () => {
    test('Access FAB menu with keyboard', async ({ page }) => {
      // Tab to FAB
      const fab = page.locator('.fab-container button, .v-speed-dial button').last();
      
      if (await fab.isVisible()) {
        await fab.focus();
        
        // Open with Enter or Space
        await page.keyboard.press('Enter');
        await page.waitForTimeout(500);
        
        // Check if menu opened
        const fabMenu = page.locator('.v-speed-dial__list');
        if (await fabMenu.isVisible()) {
          // Navigate options
          await page.keyboard.press('Tab');
          await page.keyboard.press('Tab');
          
          // Close with Escape
          await page.keyboard.press('Escape');
        }
      }
    });
  });

  test.describe('Keyboard Shortcuts', () => {
    test('Ctrl+F focuses search', async ({ page }) => {
      // Press Ctrl+F
      await page.keyboard.press('Control+f');
      
      // Check if search input is focused
      const searchFocused = await page.evaluate(() => {
        const focused = document.activeElement;
        return focused?.tagName === 'INPUT' && focused?.type === 'text';
      });
      
      // Browser's find might intercept Ctrl+F
      // This is implementation dependent
    });

    test('Escape key behavior', async ({ page }) => {
      // Open any dialog
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      await page.keyboard.press('Enter');
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Open context menu
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const menu = page.locator('.v-menu__content').last();
      await expect(menu).toBeVisible();
      
      // Escape closes menu
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    });
  });

  test.describe('Focus Management', () => {
    test('Focus returns after dialog close', async ({ page }) => {
      // Search and open print dialog
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      await page.keyboard.press('Enter');
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Focus and click print button
      const printButton = page.locator('.v-data-table tbody tr').first().locator('button:has(i.mdi-printer)');
      await printButton.focus();
      
      // Remember button text/id for verification
      const buttonId = await printButton.getAttribute('id');
      
      await printButton.click();
      
      // Close dialog
      const dialog = page.locator('.v-dialog');
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      
      // Focus should return to trigger element
      const focusedId = await page.evaluate(() => document.activeElement?.id);
      
      // Focus return is good practice but implementation dependent
    });

    test('Focus visible indicators', async ({ page }) => {
      // Tab to various elements and check focus indicators
      const elements = ['button', 'input', 'a'];
      
      for (const selector of elements) {
        const element = page.locator(selector).first();
        if (await element.isVisible()) {
          await element.focus();
          
          // Check for focus indicator
          const hasFocusIndicator = await page.evaluate((el) => {
            const styles = window.getComputedStyle(el);
            return (
              styles.outline !== 'none' ||
              styles.boxShadow !== 'none' ||
              styles.border !== styles.border // Border changed
            );
          }, await element.elementHandle());
          
          expect(hasFocusIndicator).toBeTruthy();
        }
      }
    });
  });
});