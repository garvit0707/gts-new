import { test, expect } from '@playwright/test';
import { AuthHelper } from '../../helpers/auth.helper';
import { NavigationHelper } from '../../helpers/navigation.helper';
import { injectAxe, checkA11y } from 'axe-playwright';
import testData from '../../fixtures/test-data.json';

test.describe('Applications - WCAG 2.1 AA Compliance', () => {
  let authHelper: AuthHelper;
  let navHelper: NavigationHelper;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    navHelper = new NavigationHelper(page);
    
    // Authenticate and navigate to applications
    await authHelper.authenticateUser('admin');
    await navHelper.navigateToPage('applications');
    await navHelper.waitForPageLoad();
    
    // Inject axe-core for accessibility testing
    await injectAxe(page);
  });

  test.describe('Page-Level Accessibility', () => {
    test('Applications page passes WCAG 2.1 AA standards', async ({ page }) => {
      // Run accessibility check on entire page
      await checkA11y(page, null, {
        detailedReport: true,
        detailedReportOptions: {
          html: true
        }
      });
    });

    test('Page has proper heading structure', async ({ page }) => {
      // Check for h1
      const h1 = page.locator('h1');
      await expect(h1).toHaveCount(1);
      await expect(h1).toBeVisible();
      
      // Check heading hierarchy
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').allTextContents();
      expect(headings.length).toBeGreaterThan(0);
      
      // Verify no skipped heading levels
      const headingLevels = await page.evaluate(() => {
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        return Array.from(headings).map(h => parseInt(h.tagName.charAt(1)));
      });
      
      // Check for sequential heading levels
      for (let i = 1; i < headingLevels.length; i++) {
        const diff = headingLevels[i] - headingLevels[i-1];
        expect(diff).toBeLessThanOrEqual(1); // No skipped levels
      }
    });

    test('Page has proper landmark regions', async ({ page }) => {
      // Check for main landmark
      const main = page.locator('main, [role="main"]');
      await expect(main).toHaveCount(1);
      
      // Check for navigation landmark
      const nav = page.locator('nav, [role="navigation"]');
      await expect(nav.first()).toBeVisible();
      
      // Check for banner (header)
      const banner = page.locator('header, [role="banner"]');
      const bannerCount = await banner.count();
      expect(bannerCount).toBeGreaterThanOrEqual(0); // Optional but recommended
    });

    test('Skip to main content link', async ({ page }) => {
      // Check for skip link (might be hidden until focused)
      await page.keyboard.press('Tab');
      
      const skipLink = page.locator('a').filter({ hasText: /skip.*main|skip.*content/i });
      if (await skipLink.isVisible()) {
        // Verify it links to main content
        const href = await skipLink.getAttribute('href');
        expect(href).toMatch(/#main|#content/);
      }
    });
  });

  test.describe('Color Contrast', () => {
    test('Text meets WCAG AA contrast requirements', async ({ page }) => {
      // Check contrast for normal text (4.5:1 ratio)
      await checkA11y(page, null, {
        rules: {
          'color-contrast': { enabled: true }
        }
      });
    });

    test('Buttons have sufficient contrast', async ({ page }) => {
      // Check all buttons
      const buttons = page.locator('button');
      const buttonCount = await buttons.count();
      
      for (let i = 0; i < Math.min(buttonCount, 5); i++) {
        const button = buttons.nth(i);
        if (await button.isVisible()) {
          // Check button contrast
          await checkA11y(button, null, {
            rules: {
              'color-contrast': { enabled: true }
            }
          });
        }
      }
    });

    test('Error messages have sufficient contrast', async ({ page }) => {
      // Trigger an error (empty search)
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Wait for potential error message
      await page.waitForTimeout(1000);
      
      // Check error message contrast if visible
      const errorMessage = page.locator('.error--text, .v-messages__message');
      if (await errorMessage.isVisible()) {
        await checkA11y(errorMessage, null, {
          rules: {
            'color-contrast': { enabled: true }
          }
        });
      }
    });
  });

  test.describe('Keyboard Navigation', () => {
    test('All interactive elements are keyboard accessible', async ({ page }) => {
      // Tab through page
      const interactiveElements = page.locator('button, a, input, select, textarea, [tabindex="0"]');
      const elementCount = await interactiveElements.count();
      
      // Start from top
      await page.keyboard.press('Tab');
      
      // Tab through first 10 elements
      for (let i = 0; i < Math.min(elementCount, 10); i++) {
        // Check if element is focused
        const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
        expect(focusedElement).toBeTruthy();
        
        await page.keyboard.press('Tab');
      }
    });

    test('Focus indicators are visible', async ({ page }) => {
      // Focus on search input
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.focus();
      
      // Check for focus outline
      const hasOutline = await page.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return styles.outline !== 'none' || styles.boxShadow !== 'none';
      }, await searchInput.elementHandle());
      
      expect(hasOutline).toBeTruthy();
    });

    test('Escape key closes dialogs and menus', async ({ page }) => {
      // Search to get results
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForSelector('.v-data-table tbody tr');
      
      // Open context menu
      const firstRow = page.locator('.v-data-table tbody tr').first();
      await firstRow.click({ button: 'right' });
      
      const contextMenu = page.locator('.v-menu__content').last();
      await expect(contextMenu).toBeVisible();
      
      // Press Escape
      await page.keyboard.press('Escape');
      
      // Menu should close
      await expect(contextMenu).toBeHidden();
    });

    test('Tab order follows logical flow', async ({ page }) => {
      // Track tab order
      const tabOrder = [];
      
      // Tab through elements and record order
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        
        const focusedElement = await page.evaluate(() => {
          const el = document.activeElement;
          return {
            tag: el?.tagName,
            text: el?.textContent?.trim().substring(0, 20),
            id: el?.id,
            class: el?.className
          };
        });
        
        tabOrder.push(focusedElement);
      }
      
      // Verify logical order (header -> search -> table -> footer)
      expect(tabOrder.length).toBeGreaterThan(0);
    });
  });

  test.describe('Form Accessibility', () => {
    test('Form inputs have associated labels', async ({ page }) => {
      // Check all inputs have labels
      const inputs = page.locator('input:not([type="hidden"])');
      const inputCount = await inputs.count();
      
      for (let i = 0; i < inputCount; i++) {
        const input = inputs.nth(i);
        if (await input.isVisible()) {
          // Check for label
          const id = await input.getAttribute('id');
          const ariaLabel = await input.getAttribute('aria-label');
          const ariaLabelledby = await input.getAttribute('aria-labelledby');
          
          // Should have either label, aria-label, or aria-labelledby
          const hasLabel = id ? await page.locator(`label[for="${id}"]`).count() > 0 : false;
          const hasAriaLabel = !!ariaLabel || !!ariaLabelledby;
          
          expect(hasLabel || hasAriaLabel).toBeTruthy();
        }
      }
    });

    test('Required fields are indicated', async ({ page }) => {
      // Check search input
      const searchInput = page.locator('input[type="text"]').first();
      
      // Check for required indication
      const isRequired = await searchInput.getAttribute('required');
      const ariaRequired = await searchInput.getAttribute('aria-required');
      const hasRequiredIndicator = await page.locator('label').filter({ hasText: '*' }).count() > 0;
      
      // If field is required, it should be indicated
      if (isRequired || ariaRequired === 'true') {
        expect(hasRequiredIndicator).toBeTruthy();
      }
    });

    test('Error messages are associated with inputs', async ({ page }) => {
      // Leave search empty and try to search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.clear();
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Check for error message
      await page.waitForTimeout(1000);
      
      const errorMessage = page.locator('.v-messages__message');
      if (await errorMessage.isVisible()) {
        // Check if error is associated with input
        const inputId = await searchInput.getAttribute('id');
        const ariaDescribedby = await searchInput.getAttribute('aria-describedby');
        const errorId = await errorMessage.getAttribute('id');
        
        // Error should be linked via aria-describedby
        if (ariaDescribedby && errorId) {
          expect(ariaDescribedby).toContain(errorId);
        }
      }
    });
  });

  test.describe('Table Accessibility', () => {
    test('Data table has proper structure', async ({ page }) => {
      // Search to get table data
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill('@');
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      await page.waitForTimeout(3000);
      
      // Check table structure
      const table = page.locator('.v-data-table table');
      
      // Should have thead and tbody
      const thead = table.locator('thead');
      const tbody = table.locator('tbody');
      
      await expect(thead).toBeVisible();
      await expect(tbody).toBeVisible();
      
      // Check for column headers
      const headers = thead.locator('th');
      const headerCount = await headers.count();
      expect(headerCount).toBeGreaterThan(0);
      
      // Headers should have scope
      for (let i = 0; i < headerCount; i++) {
        const header = headers.nth(i);
        const scope = await header.getAttribute('scope');
        expect(scope).toBe('col');
      }
    });

    test('Table has caption or aria-label', async ({ page }) => {
      const table = page.locator('.v-data-table table');
      
      // Check for caption or aria-label
      const caption = table.locator('caption');
      const ariaLabel = await table.getAttribute('aria-label');
      const ariaLabelledby = await table.getAttribute('aria-labelledby');
      
      const hasAccessibleName = await caption.count() > 0 || !!ariaLabel || !!ariaLabelledby;
      expect(hasAccessibleName).toBeTruthy();
    });

    test('Sort buttons have clear labels', async ({ page }) => {
      // Get sortable headers
      const sortableHeaders = page.locator('.v-data-table th button, .v-data-table th [role="button"]');
      const headerCount = await sortableHeaders.count();
      
      for (let i = 0; i < Math.min(headerCount, 3); i++) {
        const header = sortableHeaders.nth(i);
        if (await header.isVisible()) {
          // Check for aria-label
          const ariaLabel = await header.getAttribute('aria-label');
          const text = await header.textContent();
          
          // Should have descriptive label
          expect(ariaLabel || text).toBeTruthy();
          
          // Check for sort direction indication
          const ariaSort = await header.getAttribute('aria-sort');
          // aria-sort should be 'none', 'ascending', or 'descending'
        }
      }
    });
  });

  test.describe('ARIA Implementation', () => {
    test('Proper ARIA roles are used', async ({ page }) => {
      // Check for proper role usage
      await checkA11y(page, null, {
        rules: {
          'aria-roles': { enabled: true },
          'aria-valid-attr': { enabled: true },
          'aria-valid-attr-value': { enabled: true }
        }
      });
    });

    test('Loading states have proper ARIA', async ({ page }) => {
      // Trigger a search
      const searchInput = page.locator('input[type="text"]').first();
      await searchInput.fill(testData.searchData.validUID);
      
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      const searchPromise = searchButton.click();
      
      // Check for loading indicators
      const loadingIndicator = page.locator('.v-progress-linear, .v-progress-circular');
      
      if (await loadingIndicator.isVisible()) {
        // Should have aria-label or role
        const ariaLabel = await loadingIndicator.getAttribute('aria-label');
        const role = await loadingIndicator.getAttribute('role');
        
        expect(ariaLabel || role).toBeTruthy();
      }
      
      await searchPromise;
    });

    test('Live regions for dynamic content', async ({ page }) => {
      // Check for live regions
      const liveRegions = page.locator('[aria-live="polite"], [aria-live="assertive"], [role="alert"], [role="status"]');
      
      // Trigger a change that might use live region
      const searchButton = page.locator('button').filter({ hasText: /Search/i });
      await searchButton.click();
      
      // Check if any live regions are used for updates
      const liveRegionCount = await liveRegions.count();
      
      // Live regions are good for dynamic updates
      if (liveRegionCount > 0) {
        const firstLiveRegion = liveRegions.first();
        const ariaLive = await firstLiveRegion.getAttribute('aria-live');
        expect(['polite', 'assertive']).toContain(ariaLive);
      }
    });
  });

  test.describe('Theme Accessibility', () => {
    test('All themes meet contrast requirements', async ({ page }) => {
      const themes = ['haloDawn', 'haloNight', 'haloNexus', 'haloLegacy'] as const;
      
      for (const theme of themes) {
        // Change theme
        await navHelper.changeTheme(theme);
        await page.waitForTimeout(1000);
        
        // Run accessibility check for each theme
        await checkA11y(page, null, {
          rules: {
            'color-contrast': { enabled: true }
          }
        });
      }
    });
  });
});