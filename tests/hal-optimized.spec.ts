import { test, expect } from '@playwright/test'

// Test configuration
const TEST_URL = 'http://localhost:3002'
const TEST_CITY = 'TestCity'
const JWT_TOKEN = 'YOUR_JWT_TOKEN_HERE' // Replace with valid JWT token

test.describe('HAL Optimized Component Tests', () => {
  // Setup: Navigate and authenticate before each test
  test.beforeEach(async ({ page }) => {
    // Navigate to the application
    await page.goto(TEST_URL)
    
    // Inject JWT token to bypass login
    await page.evaluate((token) => {
      sessionStorage.setItem('idToken', token)
      
      // Parse token and set up auth state
      const payload = JSON.parse(atob(token.split('.')[1]))
      const authState = {
        isLoggedIn: true,
        user: {
          username: payload['cognito:username'],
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
      
      // Store in localStorage for Pinia persistence
      localStorage.setItem('pinia-auth', JSON.stringify(authState))
    }, JWT_TOKEN)
    
    // Reload to trigger auth
    await page.reload()
    
    // Navigate to HAL page
    await page.goto(`${TEST_URL}/hal-optimized`)
    
    // Wait for page to load
    await page.waitForSelector('.magic-header', { timeout: 10000 })
  })

  test.describe('Search Functionality', () => {
    test('should filter items when searching', async ({ page }) => {
      // Wait for city selection
      await page.waitForSelector('.city-autocomplete')
      
      // Select a city (if available)
      const cityInput = page.locator('.city-autocomplete input')
      await cityInput.click()
      await page.waitForTimeout(500)
      
      // Look for city options
      const cityOption = page.locator('.v-list-item').first()
      if (await cityOption.isVisible()) {
        await cityOption.click()
        await page.waitForTimeout(1000)
      }
      
      // Type in search box
      const searchInput = page.locator('input[placeholder*="Search"]').first()
      await searchInput.fill('TEST123')
      
      // Wait for search to execute (300ms debounce)
      await page.waitForTimeout(400)
      
      // Verify items are filtered (or no results message appears)
      const noResultsMessage = page.locator('text=No HAL documents found')
      const halCards = page.locator('.hal-card')
      
      // Either we have filtered results or no results message
      const hasResults = await halCards.count() > 0
      const hasNoResults = await noResultsMessage.isVisible()
      
      expect(hasResults || hasNoResults).toBeTruthy()
    })

    test('should clear search when input is emptied', async ({ page }) => {
      // Setup: Add search term first
      const searchInput = page.locator('input[placeholder*="Search"]').first()
      await searchInput.fill('TEST')
      await page.waitForTimeout(400)
      
      // Clear search
      await searchInput.clear()
      await page.waitForTimeout(400)
      
      // Verify search is cleared (prefix should be empty)
      const searchValue = await searchInput.inputValue()
      expect(searchValue).toBe('')
    })
  })

  test.describe('Reserved Filter', () => {
    test('should show/hide reserved toggle only when reserved items exist', async ({ page }) => {
      // Look for the Show/Hide Reserved button
      const reservedButton = page.locator('button:has-text("Reserved")')
      
      // The button should only be visible if there are reserved items
      const isVisible = await reservedButton.isVisible()
      
      if (isVisible) {
        // Click to show only reserved items
        await reservedButton.click()
        await page.waitForTimeout(500)
        
        // Button text should change
        const buttonText = await reservedButton.textContent()
        expect(buttonText).toContain('Hide')
        
        // Click again to show all items
        await reservedButton.click()
        await page.waitForTimeout(500)
        
        const buttonTextAfter = await reservedButton.textContent()
        expect(buttonTextAfter).toContain('Show')
      }
    })
  })

  test.describe('FAB Speed Dial', () => {
    test('should open speed dial menu on FAB click', async ({ page }) => {
      // Click the main FAB button
      const fabButton = page.locator('.fab-main')
      await fabButton.click()
      
      // Verify speed dial items appear
      const speedDialItems = page.locator('.speed-dial-item')
      await expect(speedDialItems).toHaveCount(4, { timeout: 5000 })
      
      // Verify the items have correct tooltips
      const metricsButton = page.locator('.speed-dial-item:has-text("Daily Returns")')
      const returnsButton = page.locator('.speed-dial-item:has-text("Returns without Appointments")')
      
      await expect(metricsButton).toBeVisible()
      // Returns button only visible for admin
      const isAdmin = await returnsButton.isVisible()
      
      // Click FAB again to close
      await fabButton.click()
      await expect(speedDialItems.first()).not.toBeVisible()
    })
  })

  test.describe('Metrics Dialog', () => {
    test('should open metrics dialog and load data', async ({ page }) => {
      // Open FAB menu
      await page.locator('.fab-main').click()
      
      // Click Daily Returns button
      const metricsButton = page.locator('.speed-dial-item').filter({ hasText: 'Daily Returns' })
      await metricsButton.click()
      
      // Wait for dialog to open
      const metricsDialog = page.locator('.v-dialog:has-text("Daily Document Counts")')
      await expect(metricsDialog).toBeVisible()
      
      // Verify date pickers are present
      const startDateInput = page.locator('input[label="Start Date"]')
      const endDateInput = page.locator('input[label="End Date"]')
      
      await expect(startDateInput).toBeVisible()
      await expect(endDateInput).toBeVisible()
      
      // Verify detailed metrics toggle
      const detailedToggle = page.locator('.v-switch:has-text("Show Detailed Metrics")')
      await expect(detailedToggle).toBeVisible()
      
      // Click refresh to load data
      const refreshButton = page.locator('button:has-text("Refresh")')
      await refreshButton.click()
      
      // Wait for potential data load or no data message
      await page.waitForTimeout(2000)
      
      // Close dialog
      const closeButton = page.locator('.v-dialog button:has-text("Close")')
      await closeButton.click()
      await expect(metricsDialog).not.toBeVisible()
    })
  })

  test.describe('Returns Dialog', () => {
    test('should open returns dialog with date range selection', async ({ page }) => {
      // This test requires admin permissions
      // Open FAB menu
      await page.locator('.fab-main').click()
      
      // Look for Returns without Appointments button (admin only)
      const returnsButton = page.locator('.speed-dial-item').filter({ hasText: 'Returns without Appointments' })
      
      if (await returnsButton.isVisible()) {
        await returnsButton.click()
        
        // Wait for dialog to open
        const returnsDialog = page.locator('.v-dialog:has-text("Returns Without Appointments")')
        await expect(returnsDialog).toBeVisible()
        
        // Verify date range inputs
        const startDate = page.locator('.v-dialog input[label="Start Date"]')
        const endDate = page.locator('.v-dialog input[label="End Date"]')
        
        await expect(startDate).toBeVisible()
        await expect(endDate).toBeVisible()
        
        // Verify search button
        const searchButton = page.locator('.v-dialog button:has-text("Search")')
        await expect(searchButton).toBeVisible()
        
        // Verify export buttons
        const copyButton = page.locator('.v-dialog button:has-text("Copy")')
        const exportButton = page.locator('.v-dialog button:has-text("Export CSV")')
        
        await expect(copyButton).toBeVisible()
        await expect(exportButton).toBeVisible()
        
        // Close dialog
        const closeButton = page.locator('.v-dialog button:has-text("Close")').last()
        await closeButton.click()
        await expect(returnsDialog).not.toBeVisible()
      }
    })
  })

  test.describe('Data Export', () => {
    test('should have export functionality in main view', async ({ page }) => {
      // Look for export button
      const exportButton = page.locator('button:has-text("Export")')
      
      if (await exportButton.isVisible()) {
        // Verify button is enabled when there's data
        const isDisabled = await exportButton.isDisabled()
        
        // If not disabled, we have data to export
        if (!isDisabled) {
          // We can't actually test the download without mocking
          // but we can verify the button exists and is clickable
          await expect(exportButton).toBeEnabled()
        }
      }
    })
  })

  test.describe('Theme Compliance', () => {
    test('should have proper HALO theme styling', async ({ page }) => {
      // Check for magic header
      const magicHeader = page.locator('.magic-header')
      await expect(magicHeader).toBeVisible()
      
      // Check for compact density
      const compactInputs = page.locator('.v-input--density-compact')
      const inputCount = await compactInputs.count()
      expect(inputCount).toBeGreaterThan(0)
      
      // Check for professional button styling
      const actionButtons = page.locator('.action-btn')
      const buttonCount = await actionButtons.count()
      expect(buttonCount).toBeGreaterThan(0)
      
      // Verify FAB exists
      const fab = page.locator('.floating-actions')
      await expect(fab).toBeVisible()
    })
  })

  test.describe('Responsive Design', () => {
    test('should be responsive on mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })
      
      // Verify header is still visible
      const header = page.locator('.magic-header')
      await expect(header).toBeVisible()
      
      // Verify search is still accessible
      const searchInput = page.locator('input[placeholder*="Search"]')
      await expect(searchInput).toBeVisible()
      
      // Verify FAB is visible
      const fab = page.locator('.fab-main')
      await expect(fab).toBeVisible()
    })
  })

  test.describe('Performance', () => {
    test('should load page within acceptable time', async ({ page }) => {
      const startTime = Date.now()
      
      // Navigate to page
      await page.goto(`${TEST_URL}/hal-optimized`)
      
      // Wait for main content
      await page.waitForSelector('.magic-header', { timeout: 5000 })
      
      const loadTime = Date.now() - startTime
      
      // Page should load within 5 seconds
      expect(loadTime).toBeLessThan(5000)
    })
  })
})

// API Integration Tests (requires mock or test API)
test.describe('API Integration', () => {
  test('should handle API errors gracefully', async ({ page }) => {
    // This would require either:
    // 1. A test API that can return errors
    // 2. Network interception to mock errors
    // 3. Or manual testing with network throttling
    
    // Example with network interception:
    /*
    await page.route('**/api/util/doLoadHal', (route) => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' })
      })
    })
    
    await page.goto(`${TEST_URL}/hal-optimized`)
    
    // Should see error toast or error state
    const errorMessage = page.locator('.v-snackbar')
    await expect(errorMessage).toBeVisible()
    */
  })
})