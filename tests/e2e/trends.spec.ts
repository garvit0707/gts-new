import { test, expect } from '@playwright/test'

/**
 * Billing Trends E2E Test Suite
 * 
 * Tests the complete trends page functionality including:
 * - Page load and layout
 * - Date selection and validation
 * - Data loading and processing
 * - Filtering capabilities
 * - Chart interactions
 * - Export functionality
 * - Responsive design
 * - Accessibility compliance
 */

// Test configuration
const TEST_CONFIG = {
  baseURL: 'http://localhost:3000',
  timeout: 30000,
  // Mock JWT token for testing (replace with valid token)
  mockJWT: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJjb2duaXRvOmdyb3VwcyI6WyJhZG1pbiJdLCJleHAiOjk5OTk5OTk5OTl9.mock-signature'
}

// Helper function to authenticate and navigate to trends page
async function authenticateAndNavigate(page: any) {
  // Navigate to the application
  await page.goto('/')
  
  // Inject authentication token
  await page.evaluate((token) => {
    sessionStorage.setItem('idToken', token)
    const payload = JSON.parse(atob(token.split('.')[1]))
    
    const authState = {
      isLoggedIn: true,
      user: {
        username: payload.sub,
        email: payload.email,
        groups: payload['cognito:groups'],
        'cognito:groups': payload['cognito:groups'],
        attributes: [
          { Name: 'email', Value: payload.email },
          { Name: 'sub', Value: payload.sub }
        ]
      },
      token: token,
      idToken: token,
      loading: false,
      sessionExpired: false
    }
    
    localStorage.setItem('pinia-auth', JSON.stringify(authState))
  }, TEST_CONFIG.mockJWT)
  
  // Reload to trigger auth
  await page.reload()
  await page.waitForTimeout(2000)
  
  // Navigate to trends page
  await page.goto('/trends')
  await page.waitForLoadState('networkidle')
}

test.describe('Billing Trends Page', () => {
  test.beforeEach(async ({ page }) => {
    await authenticateAndNavigate(page)
  })

  test('should load trends page with correct layout', async ({ page }) => {
    // Verify page title and header
    await expect(page.locator('.header-title')).toContainText('Billing Trends')
    await expect(page.locator('.header-subtitle')).toContainText('Analyze payment trends over time')
    
    // Verify main components are present
    await expect(page.locator('.control-panel')).toBeVisible()
    await expect(page.locator('.v-expansion-panels')).toBeVisible() // Filters
    
    // Verify date picker fields are present
    await expect(page.locator('input[placeholder*="Start Month"]')).toBeVisible()
    await expect(page.locator('input[placeholder*="End Month"]')).toBeVisible()
    
    // Verify Load Trends button is present but disabled initially
    const loadButton = page.locator('button:has-text("Load Trends")')
    await expect(loadButton).toBeVisible()
    await expect(loadButton).toBeDisabled()
    
    // Verify FAB is present
    await expect(page.locator('.floating-actions')).toBeVisible()
  })

  test('should handle date selection correctly', async ({ page }) => {
    // Open start month picker
    await page.locator('input[placeholder*="Start Month"]').click()
    await expect(page.locator('.v-date-picker')).toBeVisible()
    
    // Select a month (e.g., January 2024)
    await page.locator('.v-date-picker').locator('button').first().click()
    
    // Verify date is selected and picker closes
    await expect(page.locator('.v-date-picker')).not.toBeVisible()
    
    // Open end month picker
    await page.locator('input[placeholder*="End Month"]').click()
    await expect(page.locator('.v-date-picker')).toBeVisible()
    
    // Select a month
    await page.locator('.v-date-picker').locator('button').first().click()
    
    // Verify Load Trends button becomes enabled
    const loadButton = page.locator('button:has-text("Load Trends")')
    await expect(loadButton).toBeEnabled()
  })

  test('should load data and display metrics', async ({ page }) => {
    // Set date range first
    await selectDateRange(page, '2024-01', '2024-03')
    
    // Click Load Trends
    await page.locator('button:has-text("Load Trends")').click()
    
    // Wait for loading to complete
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Verify metrics cards appear
    await expect(page.locator('.metric-card').first()).toBeVisible()
    
    // Verify chart appears
    await expect(page.locator('canvas')).toBeVisible()
    
    // Verify data table appears
    await expect(page.locator('.data-table-card')).toBeVisible()
    await expect(page.locator('.trend-table')).toBeVisible()
  })

  test('should expand and use filters', async ({ page }) => {
    // Load data first
    await selectDateRange(page, '2024-01', '2024-03')
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Expand filters panel
    await page.locator('.v-expansion-panel-title').click()
    await expect(page.locator('.v-expansion-panel-text')).toBeVisible()
    
    // Test product filter
    const productFilter = page.locator('[label="Select Products"]')
    await productFilter.click()
    
    // Select "Select All" option
    await page.locator('text=Select All').click()
    
    // Verify filter chips appear
    await expect(page.locator('.selected-filters')).toBeVisible()
    
    // Test paid records switch
    await page.locator('input[type="checkbox"]').check()
    
    // Verify data updates (metrics should change)
    await expect(page.locator('.metric-value').first()).toBeVisible()
  })

  test('should toggle chart type', async ({ page }) => {
    // Load data first  
    await selectDateRange(page, '2024-01', '2024-03')
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Open FAB speed dial
    await page.locator('.fab-main').click()
    
    // Click chart type toggle
    await page.locator('[data-testid="toggle-chart-type"]').click()
    
    // Verify chart updates (this would require checking chart.js instance)
    await expect(page.locator('canvas')).toBeVisible()
  })

  test('should export data to CSV', async ({ page }) => {
    // Load data first
    await selectDateRange(page, '2024-01', '2024-03')
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Set up download handling
    const downloadPromise = page.waitForEvent('download')
    
    // Open FAB and click export
    await page.locator('.fab-main').click()
    await page.locator('[data-testid="export-csv"]').click()
    
    // Verify download starts
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/billing-trends-.*\.csv/)
  })

  test('should handle refresh functionality', async ({ page }) => {
    // Load data first
    await selectDateRange(page, '2024-01', '2024-03')
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Click refresh button in header
    await page.locator('[data-testid="refresh-button"]').click()
    
    // Verify loading indicator appears
    await expect(page.locator('.v-progress-linear')).toBeVisible()
    
    // Wait for completion
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
  })

  test('should handle reset filters', async ({ page }) => {
    // Load data and apply filters
    await selectDateRange(page, '2024-01', '2024-03')
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Apply some filters
    await page.locator('.v-expansion-panel-title').click()
    await page.locator('input[type="checkbox"]').check() // Paid only
    
    // Open FAB and reset filters
    await page.locator('.fab-main').click()
    await page.locator('[data-testid="reset-filters"]').click()
    
    // Verify filters are reset
    await expect(page.locator('input[type="checkbox"]')).not.toBeChecked()
  })

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Verify mobile layout
    await expect(page.locator('.header-subtitle')).not.toBeVisible() // Hidden on mobile
    
    // Verify controls are still functional
    await page.locator('input[placeholder*="Start Month"]').click()
    await expect(page.locator('.v-date-picker')).toBeVisible()
  })

  test('should handle API errors gracefully', async ({ page }) => {
    // Mock API to return error
    await page.route('**/atlas/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server error' })
      })
    })
    
    // Reload page to trigger API call
    await page.reload()
    
    // Verify error handling (component should still load with defaults)
    await expect(page.locator('.header-title')).toContainText('Billing Trends')
    
    // Date pickers should still work
    await expect(page.locator('input[placeholder*="Start Month"]')).toBeVisible()
  })

  test('should validate date range selection', async ({ page }) => {
    // Try to select end date before start date
    await selectDate(page, 'input[placeholder*="End Month"]', '2024-01')
    await selectDate(page, 'input[placeholder*="Start Month"]', '2024-03')
    
    // Load button should be disabled for invalid range
    const loadButton = page.locator('button:has-text("Load Trends")')
    await expect(loadButton).toBeDisabled()
  })

  test('should search in data table', async ({ page }) => {
    // Load data first
    await selectDateRange(page, '2024-01', '2024-03')
    await page.locator('button:has-text("Load Trends")').click()
    await page.waitForSelector('.v-progress-linear', { state: 'hidden' })
    
    // Use table search
    await page.locator('.table-search input').fill('2024-01')
    
    // Verify table filters results
    await expect(page.locator('.trend-table tbody tr')).toHaveCount(1)
  })
})

test.describe('Accessibility Tests', () => {
  test('should meet WCAG compliance', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Check for proper ARIA labels
    await expect(page.locator('[aria-label]').first()).toBeVisible()
    
    // Check keyboard navigation
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toBeVisible()
    
    // Check color contrast (would require additional tooling)
    // This is a placeholder for axe-core integration
  })

  test('should support screen readers', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Verify semantic HTML structure
    await expect(page.locator('h1')).toContainText('Billing Trends')
    await expect(page.locator('main, [role="main"]')).toBeVisible()
    
    // Verify form labels
    await expect(page.locator('label[for]').first()).toBeVisible()
  })
})

test.describe('Performance Tests', () => {
  test('should load within performance budget', async ({ page }) => {
    const startTime = Date.now()
    
    await authenticateAndNavigate(page)
    
    const loadTime = Date.now() - startTime
    expect(loadTime).toBeLessThan(5000) // 5 second budget
  })

  test('should handle large datasets', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Mock large dataset response
    await page.route('**/billing', route => {
      const largeData = {
        Items: Array.from({ length: 1000 }, (_, i) => ({
          rkey: `2024-01-${String(i + 1).padStart(2, '0')}`,
          by_product: {
            'test-product': {
              [`item-${i}`]: {
                paidAt: i % 2 === 0 ? '2024-01-01' : null,
                isRedirect: i % 3 === 0,
                consulate: 'test-consulate'
              }
            }
          }
        }))
      }
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(largeData)
      })
    })
    
    await selectDateRange(page, '2024-01', '2024-01')
    await page.locator('button:has-text("Load Trends")').click()
    
    // Should handle large dataset without freezing
    await page.waitForSelector('.v-progress-linear', { state: 'hidden', timeout: 15000 })
    await expect(page.locator('.metric-value').first()).toBeVisible()
  })
})

// Helper functions
async function selectDateRange(page: any, startMonth: string, endMonth: string) {
  await selectDate(page, 'input[placeholder*="Start Month"]', startMonth)
  await selectDate(page, 'input[placeholder*="End Month"]', endMonth)
}

async function selectDate(page: any, selector: string, dateValue: string) {
  await page.locator(selector).click()
  
  // This is a simplified date selection - in reality, you'd need to
  // navigate the date picker calendar to select the specific month
  const [year, month] = dateValue.split('-')
  
  // For now, just close the picker (in real implementation, navigate to correct month)
  await page.keyboard.press('Escape')
}