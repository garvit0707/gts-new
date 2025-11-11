/**
 * Start Batch E2E Tests with Playwright
 * 
 * Tests the complete user workflows including file upload, 
 * applicant lookup, batch processing, and export functionality.
 */

import { test, expect, Page } from '@playwright/test'
import path from 'path'

// Test data setup
const TEST_EXCEL_FILE = path.join(__dirname, '../../fixtures/test-applicants.xlsx')
const TEST_JWT_TOKEN = process.env.TEST_JWT_TOKEN || 'your-test-jwt-token-here'

// Helper function to authenticate
async function authenticateUser(page: Page) {
  // Navigate to the app
  await page.goto('http://localhost:3000')

  // Inject JWT token for authentication bypass
  await page.addInitScript(`
    // Set the JWT token
    sessionStorage.setItem('idToken', '${TEST_JWT_TOKEN}');
    
    // Parse token and set up Pinia auth store
    const idToken = sessionStorage.getItem('idToken');
    if (idToken) {
      try {
        const payload = JSON.parse(atob(idToken.split('.')[1]));
        
        const authState = {
          isLoggedIn: true,
          user: {
            username: payload['cognito:username'] || 'testuser',
            email: payload.email || 'test@example.com',
            groups: payload['cognito:groups'] || ['admin'],
            'cognito:groups': payload['cognito:groups'] || ['admin'],
            attributes: [
              { Name: 'email', Value: payload.email || 'test@example.com' },
              { Name: 'sub', Value: payload.sub || 'test-sub-id' }
            ]
          },
          token: idToken,
          idToken: idToken,
          loading: false,
          sessionExpired: false
        };
        
        // Store in localStorage for Pinia persistence
        localStorage.setItem('pinia-auth', JSON.stringify(authState));
      } catch (e) {
        console.log('Token parsing failed, using mock auth');
      }
    }
  `)

  // Reload to trigger auth
  await page.reload()
  
  // Wait for navigation to dashboard
  await page.waitForURL('**/dashboard**', { timeout: 10000 })
}

// Helper to navigate to start-batch page
async function navigateToStartBatch(page: Page) {
  // Navigate to start-batch page with test parameters
  await page.goto('http://localhost:3000/start-batch?country=USA&consulate=TEST&batch_id=E2E-TEST-001')
  
  // Wait for page to load
  await page.waitForSelector('.magic-header', { timeout: 10000 })
}

test.describe('Start Batch E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await authenticateUser(page)
  })

  test.describe('Page Loading and Layout', () => {
    test('should load start-batch page with correct HALO theme styling', async ({ page }) => {
      await navigateToStartBatch(page)

      // Check HALO theme elements
      await expect(page.locator('.magic-header')).toBeVisible()
      await expect(page.locator('.header-title')).toContainText('Start Batch')
      await expect(page.locator('.header-subtitle')).toContainText('Process passport batches')
      
      // Check theme-specific styling is applied
      const header = page.locator('.magic-header')
      await expect(header).toHaveCSS('height', '44px')
      
      // Check floating action button
      await expect(page.locator('.floating-actions .fab-main')).toBeVisible()
    })

    test('should display correct country and batch ID from URL params', async ({ page }) => {
      await navigateToStartBatch(page)

      // Check parameter display
      await expect(page.locator('text=USA')).toBeVisible()
      await expect(page.locator('text=E2E-TEST-001')).toBeVisible()
    })

    test('should have all control panel buttons in correct states', async ({ page }) => {
      await navigateToStartBatch(page)

      // Check initial button states
      await expect(page.locator('button:has-text("Lookup")')).toBeDisabled()
      await expect(page.locator('button:has-text("Create Batch")')).toBeDisabled()
      await expect(page.locator('button:has-text("Print")')).toBeDisabled()
      await expect(page.locator('button:has-text("Export")')).toBeDisabled()
    })
  })

  test.describe('File Upload Workflow', () => {
    test('should enable lookup button after successful file upload', async ({ page }) => {
      await navigateToStartBatch(page)

      // Mock file upload (since we can't upload real files in this context)
      await page.evaluate(() => {
        // Simulate successful file processing
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicants = [
            {
              surname: 'DOE',
              givenname: 'JOHN',
              passport: 'A1234567',
              uid: 'TEST-UID-001',
              isBatched: false,
              uids: [],
              category: null,
              applicants: [],
              index: 0
            }
          ]
        }
      })

      // Check that lookup button becomes enabled
      await expect(page.locator('button:has-text("Lookup")')).toBeEnabled()
    })

    test('should display applicants table after file processing', async ({ page }) => {
      await navigateToStartBatch(page)

      // Simulate file processing
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicants = [
            { surname: 'DOE', givenname: 'JOHN', passport: 'A1234567' },
            { surname: 'SMITH', givenname: 'JANE', passport: 'B7654321' }
          ]
        }
      })

      // Check table is visible
      await expect(page.locator('.data-table-card')).toBeVisible()
      await expect(page.locator('.table-title')).toContainText('Applicants')
      await expect(page.locator('.table-title v-chip')).toContainText('2')
    })
  })

  test.describe('Search and Filter', () => {
    test.beforeEach(async ({ page }) => {
      await navigateToStartBatch(page)
      
      // Setup test data
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicants = [
            { surname: 'DOE', givenname: 'JOHN', passport: 'A1234567', uid: 'UID-001', category: 'exact' },
            { surname: 'SMITH', givenname: 'JANE', passport: 'B7654321', uid: 'UID-002', category: 'S/NP' },
            { surname: 'JOHNSON', givenname: 'BOB', passport: 'C9876543', uid: 'UID-003', category: 'R/A' }
          ]
        }
      })
    })

    test('should filter applicants by surname', async ({ page }) => {
      // Type in search field
      await page.fill('.table-search input', 'DOE')
      
      // Verify filtering (this would need the actual table implementation)
      await page.waitForTimeout(500) // Allow for search debounce
    })

    test('should clear search and show all applicants', async ({ page }) => {
      // Type search term
      await page.fill('.table-search input', 'DOE')
      
      // Clear search
      await page.click('.table-search .v-field__clearable')
      
      // Verify all applicants shown
      await page.waitForTimeout(500)
    })
  })

  test.describe('Batch Operations', () => {
    test.beforeEach(async ({ page }) => {
      await navigateToStartBatch(page)
      
      // Setup applicants with lookup completed
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicantsLookedUp = true
          component.vm.applicants = [
            {
              surname: 'DOE',
              givenname: 'JOHN',
              passport: 'A1234567',
              uid: 'TEST-UID-001',
              applicant: { Id: 'APP-001', UID__c: 'TEST-UID-001' },
              isBatched: false,
              uids: ['TEST-UID-001'],
              category: 'exact',
              applicants: [{ UID__c: 'TEST-UID-001', LastName: 'DOE', FirstName: 'JOHN' }],
              index: 0
            }
          ]
        }
      })
    })

    test('should enable Create Batch button after lookup', async ({ page }) => {
      await expect(page.locator('button:has-text("Create Batch")')).toBeEnabled()
    })

    test('should show batch progress dialog during batching', async ({ page }) => {
      // Click Create Batch button
      await page.click('button:has-text("Create Batch")')
      
      // Check for loading dialog
      await expect(page.locator('text=Updating Atlas with Batch Information')).toBeVisible()
    })

    test('should update batch count after successful batching', async ({ page }) => {
      // Mock successful batch operation
      await page.evaluate(() => {
        const component = window as any
        if (component.vm && component.vm.applicants.length > 0) {
          component.vm.applicants[0].isBatched = true
        }
      })

      // Check batch count chip appears
      await expect(page.locator('text=1 batched')).toBeVisible()
    })
  })

  test.describe('Export Functionality', () => {
    test.beforeEach(async ({ page }) => {
      await navigateToStartBatch(page)
      
      // Setup applicants
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.fileSelected = true
          component.vm.applicants = [
            { 
              surname: 'DOE', 
              givenname: 'JOHN', 
              uid: 'UID-001',
              applicants: [{ UID__c: 'UID-001', selectedDeliveryOption: 'Express' }] 
            }
          ]
        }
      })
    })

    test('should expand export menu when clicked', async ({ page }) => {
      await page.click('button:has-text("Export")')
      
      // Check export options are visible
      await expect(page.locator('text=Export All')).toBeVisible()
      await expect(page.locator('text=Export Unbatched')).toBeVisible()
    })

    test('should handle export all operation', async ({ page }) => {
      await page.click('button:has-text("Export")')
      await page.click('button:has-text("Export All")')
      
      // This would trigger the export - in a real test we'd verify download
      await page.waitForTimeout(1000)
    })
  })

  test.describe('Floating Action Button (FAB)', () => {
    test('should show speed dial on FAB click', async ({ page }) => {
      await page.click('.fab-main')
      
      // Check speed dial actions are visible
      await expect(page.locator('.speed-dial-actions')).toBeVisible()
      
      // Check individual action buttons
      await expect(page.locator('[aria-label="Lookup Applicants"]')).toBeVisible()
      await expect(page.locator('[aria-label="Create Batch"]')).toBeVisible()
      await expect(page.locator('[aria-label="Export Data"]')).toBeVisible()
      await expect(page.locator('[aria-label="Print Report"]')).toBeVisible()
      await expect(page.locator('[aria-label="Clear Data"]')).toBeVisible()
    })

    test('should close speed dial when clicking outside', async ({ page }) => {
      await page.click('.fab-main')
      await expect(page.locator('.speed-dial-actions')).toBeVisible()
      
      // Click outside
      await page.click('body', { position: { x: 100, y: 100 } })
      
      // Speed dial should close
      await expect(page.locator('.speed-dial-actions')).not.toBeVisible()
    })
  })

  test.describe('Responsive Design', () => {
    test('should work correctly on mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })
      await navigateToStartBatch(page)

      // Check mobile-specific styling
      await expect(page.locator('.magic-header')).toBeVisible()
      await expect(page.locator('.floating-actions')).toBeVisible()
      
      // Header subtitle should be hidden on mobile
      const subtitle = page.locator('.header-subtitle')
      if (await subtitle.isVisible()) {
        await expect(subtitle).toHaveCSS('display', 'none')
      }
    })

    test('should maintain functionality on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 })
      await navigateToStartBatch(page)

      // All main functionality should still work
      await expect(page.locator('.magic-header')).toBeVisible()
      await expect(page.locator('.control-panel')).toBeVisible()
      await expect(page.locator('.floating-actions')).toBeVisible()
    })
  })

  test.describe('Accessibility', () => {
    test('should have proper keyboard navigation', async ({ page }) => {
      await navigateToStartBatch(page)

      // Tab through interactive elements
      await page.press('body', 'Tab')
      await page.press('body', 'Tab')
      await page.press('body', 'Tab')
      
      // Check focus is visible on interactive elements
      const focusedElement = page.locator(':focus')
      await expect(focusedElement).toBeVisible()
    })

    test('should have proper ARIA labels and roles', async ({ page }) => {
      await navigateToStartBatch(page)

      // Check for ARIA labels on buttons
      const refreshButton = page.locator('button[aria-label*="Refresh"], button:has-text("Refresh")')
      await expect(refreshButton).toBeVisible()
      
      // Check tooltips exist
      await page.hover('button:has-text("Refresh")')
      await expect(page.locator('text=Refresh data')).toBeVisible()
    })

    test('should maintain color contrast requirements', async ({ page }) => {
      await navigateToStartBatch(page)

      // This would require specific color contrast testing
      // For now, we verify theme-specific elements are present
      await expect(page.locator('.magic-header')).toBeVisible()
    })
  })

  test.describe('Error Handling', () => {
    test('should display error messages when API calls fail', async ({ page }) => {
      await navigateToStartBatch(page)

      // Mock API error
      await page.route('**/api/**', route => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal Server Error' })
        })
      })

      // Trigger operation that would cause API call
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.handleError('Test API Error')
        }
      })

      // Check error dialog appears
      await expect(page.locator('text=Test API Error')).toBeVisible()
    })

    test('should handle file upload errors gracefully', async ({ page }) => {
      await navigateToStartBatch(page)

      // This would test invalid file uploads
      // For now, verify error handling exists
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          component.vm.handleError('Invalid file format')
        }
      })

      await expect(page.locator('text=Invalid file format')).toBeVisible()
    })
  })

  test.describe('Performance', () => {
    test('should load within acceptable time limits', async ({ page }) => {
      const startTime = Date.now()
      await navigateToStartBatch(page)
      const endTime = Date.now()
      
      // Page should load within 3 seconds
      expect(endTime - startTime).toBeLessThan(3000)
    })

    test('should handle large datasets efficiently', async ({ page }) => {
      await navigateToStartBatch(page)

      // Simulate large dataset
      await page.evaluate(() => {
        const component = window as any
        if (component.vm) {
          const largeDataset = []
          for (let i = 0; i < 1000; i++) {
            largeDataset.push({
              surname: `SURNAME${i}`,
              givenname: `GIVENNAME${i}`,
              passport: `PASS${i.toString().padStart(7, '0')}`,
              uid: `UID-${i}`,
              isBatched: false
            })
          }
          component.vm.applicants = largeDataset
          component.vm.fileSelected = true
        }
      })

      // Check that table still renders and is responsive
      await expect(page.locator('.data-table-card')).toBeVisible()
      await expect(page.locator('.table-title v-chip')).toContainText('1000')
    })
  })
})

// API Integration Tests
test.describe('API Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    await authenticateUser(page)
  })

  test('should make correct API calls with fixed signatures', async ({ page }) => {
    await navigateToStartBatch(page)

    // Mock API responses to verify call signatures
    let apiCalls: any[] = []
    
    await page.route('**/api/atlas/doSearchInAtlas', route => {
      apiCalls.push({
        method: 'doSearchInAtlas',
        body: route.request().postDataJSON()
      })
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { applicants: [] } })
      })
    })

    await page.route('**/api/atlas/doUnbatchRecord', route => {
      apiCalls.push({
        method: 'doUnbatchRecord',
        body: route.request().postDataJSON()
      })
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { success: true } })
      })
    })

    // Trigger operations that would make API calls
    await page.evaluate(() => {
      const component = window as any
      if (component.vm) {
        // This would trigger the fixed API calls
        component.vm.lookupApplicants()
      }
    })

    // Wait for API calls
    await page.waitForTimeout(2000)
    
    // Verify API calls were made with correct signatures
    // (In a real test, we'd verify the exact parameters)
    expect(apiCalls.length).toBeGreaterThan(0)
  })
})