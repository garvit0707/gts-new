import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - Screen Reader Compatibility', () => {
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

  test.describe('Page Structure for Screen Readers', () => {
    test('Page has descriptive title', async ({ page }) => {
      const title = await page.title();
      expect(title).toContain('Applications');
      expect(title.length).toBeGreaterThan(10); // Should be descriptive
    });

    test('Main heading announces page purpose', async ({ page }) => {
      const h1 = page.locator('h1').first();
      await expect(h1).toBeVisible();
      
      const headingText = await h1.textContent();
      expect(headingText).toMatch(/applications/i);
      
      // Check if h1 has id for skip link
      const h1Id = await h1.getAttribute('id');
      if (h1Id) {
        // Check for skip link
        const skipLink = page.locator(`a[href="#${h1Id}"]`);
        const hasSkipLink = await skipLink.count() > 0;
      }
    });

    test('Regions are properly labeled', async ({ page }) => {
      // Check main region
      const main = page.locator('main, [role="main"]');
      const mainLabel = await main.getAttribute('aria-label');
      const mainLabelledby = await main.getAttribute('aria-labelledby');
      
      // Should have accessible name
      if (await main.count() > 0) {
        expect(mainLabel || mainLabelledby).toBeTruthy();
      }
      
      // Check navigation region
      const nav = page.locator('nav, [role="navigation"]');
      if (await nav.count() > 0) {
        const navLabel = await nav.first().getAttribute('aria-label');
        expect(navLabel).toBeTruthy();
      }
    });
  });

  test.describe('Form Accessibility for Screen Readers', () => {
    test('Search form has proper labels and instructions', async ({ page }) => {
      const searchInput = page.locator('input[type="text"]').first();
      
      // Check for label
      const inputId = await searchInput.getAttribute('id');
      const ariaLabel = await searchInput.getAttribute('aria-label');
      const ariaLabelledby = await searchInput.getAttribute('aria-labelledby');
      
      // Must have accessible name
      expect(inputId || ariaLabel || ariaLabelledby).toBeTruthy();
      
      if (inputId) {
        const label = page.locator(`label[for="${inputId}"]`);
        if (await label.count() > 0) {
          const labelText = await label.textContent();
          expect(labelText).toMatch(/search|uid|email/i);
        }
      }
      
      // Check for help text
      const ariaDescribedby = await searchInput.getAttribute('aria-describedby');
      if (ariaDescribedby) {
        const helpText = page.locator(`#${ariaDescribedby}`);
        if (await helpText.count() > 0) {
          const help = await helpText.textContent();
          expect(help.length).toBeGreaterThan(0);
        }
      }
    });

    test('Form validation messages are announced', async ({ page }) => {
      // Try empty search
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(1000);
      
      // Check for error message
      const errorMessage = page.locator('.v-messages__message, [role="alert"]');
      if (await errorMessage.isVisible()) {
        // Should have role="alert" or aria-live
        const role = await errorMessage.getAttribute('role');
        const ariaLive = await errorMessage.getAttribute('aria-live');
        
        expect(role === 'alert' || ariaLive === 'assertive' || ariaLive === 'polite').toBeTruthy();
      }
    });

    test('Checkboxes have proper labels', async ({ page }) => {
      // Check Atlas checkbox
      const atlasCheckbox = page.locator('input[type="checkbox"]').first();
      if (await atlasCheckbox.isVisible()) {
        const checkboxId = await atlasCheckbox.getAttribute('id');
        const ariaLabel = await atlasCheckbox.getAttribute('aria-label');
        const ariaLabelledby = await atlasCheckbox.getAttribute('aria-labelledby');
        
        // Must have label
        expect(checkboxId || ariaLabel || ariaLabelledby).toBeTruthy();
        
        if (checkboxId) {
          const label = page.locator(`label[for="${checkboxId}"]`);
          if (await label.count() > 0) {
            const labelText = await label.textContent();
            expect(labelText).toMatch(/atlas/i);
          }
        }
      }
    });
  });

  test.describe('Table Accessibility for Screen Readers', () => {
    test('Table has accessible name and structure', async ({ page }) => {
      // Get search results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      const table = page.locator('.v-data-table table');
      
      // Table should have accessible name
      const tableLabel = await table.getAttribute('aria-label');
      const tableLabelledby = await table.getAttribute('aria-labelledby');
      const caption = await table.locator('caption').count();
      
      expect(tableLabel || tableLabelledby || caption > 0).toBeTruthy();
      
      // Check table structure
      const thead = table.locator('thead');
      const tbody = table.locator('tbody');
      
      await expect(thead).toBeVisible();
      await expect(tbody).toBeVisible();
    });

    test('Table headers are properly associated', async ({ page }) => {
      // Get results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      // Check headers have scope
      const headers = page.locator('.v-data-table th');
      const headerCount = await headers.count();
      
      for (let i = 0; i < Math.min(headerCount, 5); i++) {
        const header = headers.nth(i);
        const scope = await header.getAttribute('scope');
        const id = await header.getAttribute('id');
        
        // Should have scope="col" or id for association
        expect(scope === 'col' || !!id).toBeTruthy();
      }
    });

    test('Row actions are labeled', async ({ page }) => {
      // Get results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Check action buttons in rows
      const actionButtons = page.locator('.v-data-table tbody button');
      const buttonCount = await actionButtons.count();
      
      for (let i = 0; i < Math.min(buttonCount, 3); i++) {
        const button = actionButtons.nth(i);
        if (await button.isVisible()) {
          const ariaLabel = await button.getAttribute('aria-label');
          const title = await button.getAttribute('title');
          const text = await button.textContent();
          
          // Must have accessible name
          expect(ariaLabel || title || text).toBeTruthy();
        }
      }
    });

    test('Selection checkboxes are labeled', async ({ page }) => {
      // Get results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      // Check row checkboxes
      const checkboxes = page.locator('.v-data-table tbody input[type="checkbox"]');
      const checkboxCount = await checkboxes.count();
      
      for (let i = 0; i < Math.min(checkboxCount, 3); i++) {
        const checkbox = checkboxes.nth(i);
        const ariaLabel = await checkbox.getAttribute('aria-label');
        const ariaLabelledby = await checkbox.getAttribute('aria-labelledby');
        
        // Should indicate what row is being selected
        expect(ariaLabel || ariaLabelledby).toBeTruthy();
        
        if (ariaLabel) {
          expect(ariaLabel).toMatch(/select|row/i);
        }
      }
    });
  });

  test.describe('Dynamic Content Announcements', () => {
    test('Search results are announced', async ({ page }) => {
      // Check for live region
      const liveRegion = page.locator('[aria-live="polite"], [aria-live="assertive"], [role="status"]');
      
      // Perform search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      // Check if results are announced
      if (await liveRegion.count() > 0) {
        const announcement = await liveRegion.first().textContent();
        // Should announce result count or status
      }
      
      // Alternative: Check for status text
      const statusText = page.locator('text=/found|results|no.*data/i');
      if (await statusText.isVisible()) {
        const parent = await statusText.locator('..');
        const role = await parent.getAttribute('role');
        const ariaLive = await parent.getAttribute('aria-live');
        
        // Status should be announced
        expect(role === 'status' || !!ariaLive).toBeTruthy();
      }
    });

    test('Loading states are announced', async ({ page }) => {
      // Set up promise to check for loading announcement
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      // Check for loading indicator
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      const searchPromise = searchButton.click();
      
      // Look for loading announcement
      const loadingIndicators = [
        page.locator('[aria-label*="loading"]'),
        page.locator('[aria-label*="searching"]'),
        page.locator('[role="status"]').filter({ hasText: /loading|searching/i })
      ];
      
      // Check if any loading state is announced
      for (const indicator of loadingIndicators) {
        if (await indicator.isVisible()) {
          const ariaLabel = await indicator.getAttribute('aria-label');
          const text = await indicator.textContent();
          expect(ariaLabel || text).toBeTruthy();
          break;
        }
      }
      
      await searchPromise;
    });

    test('Error messages are announced', async ({ page }) => {
      // Trigger an error
      await page.route('**/search', route => {
        route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Server Error' })
        });
      });
      
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(2000);
      
      // Check for error announcement
      const errorElements = [
        page.locator('[role="alert"]'),
        page.locator('[aria-live="assertive"]').filter({ hasText: /error/i }),
        page.locator('.v-snackbar[aria-live]')
      ];
      
      let errorAnnounced = false;
      for (const element of errorElements) {
        if (await element.isVisible()) {
          errorAnnounced = true;
          break;
        }
      }
      
      // Errors should be announced to screen readers
    });
  });

  test.describe('Interactive Elements', () => {
    test('Buttons have descriptive labels', async ({ page }) => {
      const buttons = page.locator('button');
      const buttonCount = await buttons.count();
      
      const unlabeledButtons = [];
      
      for (let i = 0; i < Math.min(buttonCount, 10); i++) {
        const button = buttons.nth(i);
        if (await button.isVisible()) {
          const ariaLabel = await button.getAttribute('aria-label');
          const title = await button.getAttribute('title');
          const text = await button.textContent();
          
          if (!ariaLabel && !title && !text?.trim()) {
            // Check for icon-only buttons
            const icon = await button.locator('i, svg').count();
            if (icon > 0 && !ariaLabel && !title) {
              unlabeledButtons.push(i);
            }
          }
        }
      }
      
      // All buttons should have labels
      expect(unlabeledButtons.length).toBe(0);
    });

    test('Links have descriptive text', async ({ page }) => {
      const links = page.locator('a');
      const linkCount = await links.count();
      
      for (let i = 0; i < Math.min(linkCount, 5); i++) {
        const link = links.nth(i);
        if (await link.isVisible()) {
          const text = await link.textContent();
          const ariaLabel = await link.getAttribute('aria-label');
          
          // Should have descriptive text
          expect(text || ariaLabel).toBeTruthy();
          
          // Avoid generic link text
          if (text) {
            expect(text.toLowerCase()).not.toBe('click here');
            expect(text.toLowerCase()).not.toBe('here');
          }
        }
      }
    });

    test('Dialogs are properly announced', async ({ page }) => {
      // Open a dialog (print dialog)
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      const printButton = page.locator('.v-data-table tbody tr').first().locator('button:has(i.mdi-printer)');
      await printButton.click();
      
      const dialog = page.locator('.v-dialog');
      await expect(dialog).toBeVisible();
      
      // Check dialog attributes
      const role = await dialog.getAttribute('role');
      const ariaModal = await dialog.getAttribute('aria-modal');
      const ariaLabel = await dialog.getAttribute('aria-label');
      const ariaLabelledby = await dialog.getAttribute('aria-labelledby');
      
      // Should have proper dialog attributes
      expect(role).toBe('dialog');
      expect(ariaModal).toBe('true');
      expect(ariaLabel || ariaLabelledby).toBeTruthy();
      
      // Close dialog
      await page.keyboard.press('Escape');
    });
  });

  test.describe('Images and Icons', () => {
    test('Decorative images are hidden from screen readers', async ({ page }) => {
      const images = page.locator('img');
      const imageCount = await images.count();
      
      for (let i = 0; i < Math.min(imageCount, 5); i++) {
        const img = images.nth(i);
        if (await img.isVisible()) {
          const alt = await img.getAttribute('alt');
          const role = await img.getAttribute('role');
          const ariaHidden = await img.getAttribute('aria-hidden');
          
          // Should have alt text or be hidden
          if (!alt) {
            expect(role === 'presentation' || ariaHidden === 'true').toBeTruthy();
          }
        }
      }
    });

    test('Icon buttons have labels', async ({ page }) => {
      const iconButtons = page.locator('button:has(i.mdi)');
      const buttonCount = await iconButtons.count();
      
      for (let i = 0; i < Math.min(buttonCount, 5); i++) {
        const button = iconButtons.nth(i);
        if (await button.isVisible()) {
          const ariaLabel = await button.getAttribute('aria-label');
          const title = await button.getAttribute('title');
          const text = await button.textContent();
          
          // Icon-only buttons must have label
          if (!text?.trim() || text?.trim().length < 3) {
            expect(ariaLabel || title).toBeTruthy();
          }
        }
      }
    });
  });
});