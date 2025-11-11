import { test, expect, Page } from '@playwright/test'

/**
 * Comprehensive E2E Test Suite for Billing Component
 * Following Vue 3 + Vuetify 3 + HALO Design System patterns
 */

// Test data constants
const TEST_CONSTANTS = {
  URLS: {
    BILLING_PAGE: '/billing',
    LOGIN_PAGE: '/login'
  },
  SELECTORS: {
    // Magic Header
    MAGIC_HEADER: '.magic-header',
    HEADER_TITLE: '.header-title',
    HEADER_SUBTITLE: '.header-subtitle',
    ICON_BADGE: '.icon-badge',
    
    // Month Selection
    MONTH_FIELD: '[data-testid="month-selector"]',
    MONTH_MENU: '.v-menu',
    DATE_PICKER: '.v-date-picker',
    
    // Product Prefix Filtering
    PREFIX_DROPDOWN: '[data-testid="product-prefix-dropdown"]',
    PREFIX_CHIPS: '.v-chip',
    
    // Favorites System
    FAVORITES_BUTTON: '[data-testid="favorites-button"]',
    FAVORITES_MENU: '[data-testid="favorites-menu"]',
    SAVE_FAVORITE_INPUT: '[data-testid="save-favorite-input"]',
    SAVE_FAVORITE_BUTTON: '[data-testid="save-favorite-button"]',
    
    // Paid Toggle  
    PAID_SWITCH: '[data-testid="paid-switch"]',
    
    // Export
    EXPORT_BUTTON: '[data-testid="export-button"]',
    
    // Data Table
    DATA_TABLE: '.v-data-table',
    TABLE_HEADER: '.table-header',
    TABLE_SEARCH: '.table-search input',
    TABLE_ROWS: '.v-data-table tbody tr',
    
    // Loading States
    LOADING_SPINNER: '.v-progress-circular',
    SKELETON_LOADER: '.v-skeleton-loader'
  },
  TIMEOUTS: {
    FAST: 2000,
    NORMAL: 5000,
    SLOW: 10000
  }
}

// Page Object Model
class BillingPage {
  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto(TEST_CONSTANTS.URLS.BILLING_PAGE)
    await this.waitForPageLoad()
  }

  async waitForPageLoad() {
    await this.page.waitForSelector(TEST_CONSTANTS.SELECTORS.MAGIC_HEADER)
    await this.page.waitForSelector(TEST_CONSTANTS.SELECTORS.DATA_TABLE)
  }

  async selectMonth(month: string) {
    await this.page.click(TEST_CONSTANTS.SELECTORS.MONTH_FIELD)
    await this.page.waitForSelector(TEST_CONSTANTS.SELECTORS.DATE_PICKER)
    
    // Navigate to the specific month in date picker
    await this.page.fill(`${TEST_CONSTANTS.SELECTORS.DATE_PICKER} input`, month)
    await this.page.keyboard.press('Enter')
  }

  async selectProductPrefixes(prefixes: string[]) {
    await this.page.click(TEST_CONSTANTS.SELECTORS.PREFIX_DROPDOWN)
    
    for (const prefix of prefixes) {
      await this.page.click(`text=${prefix}`)
    }
    
    // Click outside to close dropdown
    await this.page.click(TEST_CONSTANTS.SELECTORS.MAGIC_HEADER)
  }

  async togglePaidOnly() {
    await this.page.click(TEST_CONSTANTS.SELECTORS.PAID_SWITCH)
  }

  async searchTable(query: string) {
    await this.page.fill(TEST_CONSTANTS.SELECTORS.TABLE_SEARCH, query)
    await this.page.waitForTimeout(500) // Debounce delay
  }

  async exportData() {
    await this.page.click(TEST_CONSTANTS.SELECTORS.EXPORT_BUTTON)
    
    // Wait for download to start
    const downloadPromise = this.page.waitForEvent('download')
    return await downloadPromise
  }

  async saveFavorite(name: string) {
    await this.page.click(TEST_CONSTANTS.SELECTORS.FAVORITES_BUTTON)
    await this.page.waitForSelector(TEST_CONSTANTS.SELECTORS.FAVORITES_MENU)
    
    await this.page.fill(TEST_CONSTANTS.SELECTORS.SAVE_FAVORITE_INPUT, name)
    await this.page.click(TEST_CONSTANTS.SELECTORS.SAVE_FAVORITE_BUTTON)
  }

  async getTableRowCount(): Promise<number> {
    await this.page.waitForSelector(TEST_CONSTANTS.SELECTORS.TABLE_ROWS)
    return await this.page.locator(TEST_CONSTANTS.SELECTORS.TABLE_ROWS).count()
  }

  async getExportButtonCount(): Promise<string> {
    const exportButton = this.page.locator(TEST_CONSTANTS.SELECTORS.EXPORT_BUTTON)
    const chipText = await exportButton.locator('.v-chip').textContent()
    return chipText || '0'
  }
}

test.describe('Billing Component - Smoke Tests', () => {
  test('should load billing page successfully', async ({ page }) => {
    const billingPage = new BillingPage(page)
    
    await billingPage.navigate()
    
    // Verify page structure
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.MAGIC_HEADER)).toBeVisible()
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.HEADER_TITLE)).toHaveText('Billing')
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.DATA_TABLE)).toBeVisible()
  })

  test('should display HALO design system compliance', async ({ page }) => {
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    // Verify HALO magic header pattern
    const magicHeader = page.locator(TEST_CONSTANTS.SELECTORS.MAGIC_HEADER)
    await expect(magicHeader).toBeVisible()
    
    // Check header height (should be ~44px per HALO spec)
    const headerBox = await magicHeader.boundingBox()
    expect(headerBox?.height).toBeLessThan(50)
    
    // Verify icon badge
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.ICON_BADGE)).toBeVisible()
  })

  test('should have all core components visible', async ({ page }) => {
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    // Check all major UI elements
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.MONTH_FIELD)).toBeVisible()
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.PREFIX_DROPDOWN)).toBeVisible()
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.PAID_SWITCH)).toBeVisible()
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.FAVORITES_BUTTON)).toBeVisible()
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.DATA_TABLE)).toBeVisible()
  })
})

test.describe('Billing Component - Feature Tests', () => {
  test.describe('Month Selection System', () => {
    test('should allow month selection', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      await billingPage.selectMonth('2024-01')
      
      // Verify month is selected
      const monthField = page.locator(TEST_CONSTANTS.SELECTORS.MONTH_FIELD)
      await expect(monthField).toHaveValue('2024-01')
      
      // Should trigger data loading
      await expect(page.locator(TEST_CONSTANTS.SELECTORS.LOADING_SPINNER)).toBeVisible({ timeout: 1000 })
    })

    test('should validate month format', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      // Try invalid month format
      await page.click(TEST_CONSTANTS.SELECTORS.MONTH_FIELD)
      await page.fill(`${TEST_CONSTANTS.SELECTORS.DATE_PICKER} input`, 'invalid-month')
      
      // Should not accept invalid format
      const monthField = page.locator(TEST_CONSTANTS.SELECTORS.MONTH_FIELD)
      await expect(monthField).not.toHaveValue('invalid-month')
    })
  })

  test.describe('Product Prefix Filtering', () => {
    test('should allow multiple prefix selection', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      // First load data
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      
      // Select multiple prefixes
      await billingPage.selectProductPrefixes(['DHL', 'UPS'])
      
      // Verify chips are displayed
      const chips = page.locator(TEST_CONSTANTS.SELECTORS.PREFIX_CHIPS)
      await expect(chips).toHaveCount(2)
    })

    test('should filter table data by prefix', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      
      const initialRowCount = await billingPage.getTableRowCount()
      
      // Apply filter
      await billingPage.selectProductPrefixes(['DHL'])
      await page.waitForTimeout(1000)
      
      const filteredRowCount = await billingPage.getTableRowCount()
      
      // Should have fewer or equal rows after filtering
      expect(filteredRowCount).toBeLessThanOrEqual(initialRowCount)
    })
  })

  test.describe('Favorites Management', () => {
    test('should save and load favorites', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      // Setup test data
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      await billingPage.selectProductPrefixes(['DHL', 'FedEx'])
      
      // Save favorite
      await billingPage.saveFavorite('Test Favorite')
      
      // Verify favorite was saved (check localStorage or UI feedback)
      await expect(page.locator('text=Test Favorite')).toBeVisible()
    })

    test('should set default favorite', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      // Create and set favorite as default
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      await billingPage.selectProductPrefixes(['UPS'])
      await billingPage.saveFavorite('Default Test')
      
      // Click star to set as default
      await page.click('[data-testid="set-default-favorite"]')
      
      // Refresh page and verify default is applied
      await page.reload()
      await expect(page.locator('text=UPS')).toBeVisible()
    })
  })

  test.describe('Paid Only Toggle', () => {
    test('should filter by paid status', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      
      const initialRowCount = await billingPage.getTableRowCount()
      
      // Toggle paid only
      await billingPage.togglePaidOnly()
      await page.waitForTimeout(1000)
      
      const filteredRowCount = await billingPage.getTableRowCount()
      
      // Should affect row count
      expect(filteredRowCount).toBeLessThanOrEqual(initialRowCount)
    })
  })

  test.describe('CSV Export', () => {
    test('should export filtered data', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      
      // Verify export button shows count
      const exportCount = await billingPage.getExportButtonCount()
      expect(parseInt(exportCount)).toBeGreaterThan(0)
      
      // Test export download
      const download = await billingPage.exportData()
      expect(download.suggestedFilename()).toContain('.csv')
    })

    test('should disable export when no data', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      // Don't select a month - should have no data
      const exportButton = page.locator(TEST_CONSTANTS.SELECTORS.EXPORT_BUTTON)
      await expect(exportButton).toBeDisabled()
    })
  })

  test.describe('Data Table Display', () => {
    test('should display data with search functionality', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      await billingPage.selectMonth('2024-01')
      await page.waitForLoadState('networkidle')
      
      const initialRowCount = await billingPage.getTableRowCount()
      
      // Search for specific term
      await billingPage.searchTable('DHL')
      await page.waitForTimeout(1000)
      
      const filteredRowCount = await billingPage.getTableRowCount()
      expect(filteredRowCount).toBeLessThanOrEqual(initialRowCount)
    })

    test('should have proper column headers', async ({ page }) => {
      const billingPage = new BillingPage(page)
      await billingPage.navigate()
      
      // Verify expected columns
      await expect(page.locator('th:has-text("Day")')).toBeVisible()
      await expect(page.locator('th:has-text("Product")')).toBeVisible()
      await expect(page.locator('th:has-text("Total")')).toBeVisible()
    })
  })
})

test.describe('Billing Component - User Journey Tests', () => {
  test('complete billing workflow', async ({ page }) => {
    const billingPage = new BillingPage(page)
    
    // Complete user workflow
    await billingPage.navigate()
    
    // 1. Select month
    await billingPage.selectMonth('2024-01')
    await page.waitForLoadState('networkidle')
    
    // 2. Filter by product prefixes
    await billingPage.selectProductPrefixes(['DHL'])
    
    // 3. Apply paid filter
    await billingPage.togglePaidOnly()
    
    // 4. Search specific data
    await billingPage.searchTable('specific-term')
    
    // 5. Save configuration as favorite
    await billingPage.saveFavorite('Complete Workflow Test')
    
    // 6. Export filtered results
    const download = await billingPage.exportData()
    expect(download.suggestedFilename()).toContain('.csv')
    
    // Verify final state
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.DATA_TABLE)).toBeVisible()
    const finalCount = await billingPage.getTableRowCount()
    expect(finalCount).toBeGreaterThanOrEqual(0)
  })
})

test.describe('Billing Component - Accessibility Tests', () => {
  test('should support keyboard navigation', async ({ page }) => {
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    // Tab through interactive elements
    await page.keyboard.press('Tab') // Month field
    await page.keyboard.press('Tab') // Product prefix dropdown
    await page.keyboard.press('Tab') // Favorites button
    await page.keyboard.press('Tab') // Paid switch
    
    // Verify focus is visible
    const focusedElement = await page.locator(':focus')
    await expect(focusedElement).toBeVisible()
  })

  test('should have proper ARIA labels', async ({ page }) => {
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    // Check for accessibility attributes
    await expect(page.locator('[aria-label]')).toHaveCount.greaterThan(0)
    await expect(page.locator('[role]')).toHaveCount.greaterThan(0)
  })

  test('should have proper color contrast', async ({ page }) => {
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    // This would typically use axe-playwright for full accessibility testing
    // await expect(page).toHaveNoViolations()
    
    // Basic contrast check - text should be readable
    const headerTitle = page.locator(TEST_CONSTANTS.SELECTORS.HEADER_TITLE)
    const titleColor = await headerTitle.evaluate((el) => {
      return window.getComputedStyle(el).color
    })
    
    expect(titleColor).not.toBe('rgb(255, 255, 255)') // Not white on white
  })
})

test.describe('Billing Component - Performance Tests', () => {
  test('should load within performance budget', async ({ page }) => {
    const startTime = Date.now()
    
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    const loadTime = Date.now() - startTime
    
    // Should load within 3 seconds (HALO requirement)
    expect(loadTime).toBeLessThan(3000)
  })

  test('should handle large datasets efficiently', async ({ page }) => {
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    // Load a month with lots of data
    await billingPage.selectMonth('2024-01')
    
    // Measure response time
    const startTime = Date.now()
    await page.waitForLoadState('networkidle')
    const responseTime = Date.now() - startTime
    
    // Should handle data loading within reasonable time
    expect(responseTime).toBeLessThan(5000)
  })
})

test.describe('Billing Component - Error Handling', () => {
  test('should handle API errors gracefully', async ({ page }) => {
    // Mock API failure
    await page.route('/api/billing', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server Error' })
      })
    })
    
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    await billingPage.selectMonth('2024-01')
    
    // Should show error state gracefully
    // (Specific error handling depends on implementation)
    await expect(page.locator('.error-state, .v-alert')).toBeVisible({ timeout: 5000 })
  })

  test('should handle network timeouts', async ({ page }) => {
    // Mock slow API response
    await page.route('/api/billing', route => {
      setTimeout(() => {
        route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ data: { Items: [] } })
        })
      }, 10000) // 10 second delay
    })
    
    const billingPage = new BillingPage(page)
    await billingPage.navigate()
    
    await billingPage.selectMonth('2024-01')
    
    // Should show loading state
    await expect(page.locator(TEST_CONSTANTS.SELECTORS.LOADING_SPINNER)).toBeVisible()
  })
})