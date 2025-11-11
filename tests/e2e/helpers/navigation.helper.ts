import { Page, expect } from '@playwright/test';

export class NavigationHelper {
  constructor(private page: Page) {}

  /**
   * Navigate to a specific page in the application
   */
  async navigateToPage(pageName: string): Promise<void> {
    const routes: Record<string, string> = {
      'dashboard': '/dashboard',
      'applications': '/applications',
      'configuration': '/configuration',
      'user-admin': '/user-admin',
      'billing': '/billing',
      'scheduling': '/scheduling-management'
    };

    const route = routes[pageName];
    if (!route) {
      throw new Error(`Unknown page: ${pageName}`);
    }

    await this.page.goto(route);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Open the navigation drawer
   */
  async openNavigationDrawer(): Promise<void> {
    const menuButton = this.page.locator('[data-test="nav-menu-button"], button:has(i.mdi-menu)');
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await this.page.waitForTimeout(300); // Wait for animation
    }
  }

  /**
   * Click on a navigation menu item
   */
  async clickMenuItem(menuText: string): Promise<void> {
    await this.openNavigationDrawer();
    
    // Look for the menu item
    const menuItem = this.page.locator(`.v-navigation-drawer >> text="${menuText}"`);
    await menuItem.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify current page by checking URL and page title
   */
  async verifyCurrentPage(expectedPage: string): Promise<void> {
    const expectedUrls: Record<string, RegExp> = {
      'dashboard': /\/dashboard$/,
      'applications': /\/applications$/,
      'configuration': /\/configuration$/,
      'user-admin': /\/user-admin$/,
      'billing': /\/billing$/,
      'scheduling': /\/scheduling-management$/
    };

    const urlPattern = expectedUrls[expectedPage];
    if (urlPattern) {
      await expect(this.page).toHaveURL(urlPattern);
    }
  }

  /**
   * Wait for page to be fully loaded
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    // Wait for any loading indicators to disappear
    await this.page.waitForSelector('.v-progress-linear', { state: 'hidden', timeout: 5000 }).catch(() => {});
    await this.page.waitForSelector('.v-skeleton-loader', { state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  /**
   * Check if there are any console errors
   */
  async checkForConsoleErrors(): Promise<string[]> {
    const errors: string[] = [];
    
    this.page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    return errors;
  }

  /**
   * Change the application theme
   */
  async changeTheme(themeName: 'haloDawn' | 'haloNight' | 'haloNexus' | 'haloLegacy'): Promise<void> {
    // Click on theme selector (usually in app bar)
    const themeButton = this.page.locator('[data-test="theme-selector"], button:has(i.mdi-theme-light-dark)');
    if (await themeButton.isVisible()) {
      await themeButton.click();
      
      // Select the theme from dropdown
      const themeOption = this.page.locator(`[role="menuitem"]:has-text("${themeName}")`);
      await themeOption.click();
      
      // Wait for theme to apply
      await this.page.waitForTimeout(500);
    }
  }

  /**
   * Get current theme
   */
  async getCurrentTheme(): Promise<string> {
    return await this.page.evaluate(() => {
      const app = document.querySelector('#app');
      const classes = app?.className || '';
      const themeMatch = classes.match(/v-theme--(\w+)/);
      return themeMatch ? themeMatch[1] : 'unknown';
    });
  }
}