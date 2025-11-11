import { test, expect } from '@playwright/test'
import { injectAxe, checkA11y, getViolations } from 'axe-playwright'
import { AuthHelper } from '../e2e/helpers/auth-helper'

// WCAG 2.1 Level AA compliance tests for email-templates component
test.describe('Email Templates Accessibility Tests', () => {
  let authHelper: AuthHelper

  test.beforeAll(async ({ browser }) => {
    authHelper = new AuthHelper(browser)
  })

  test.beforeEach(async ({ page }) => {
    // Login and navigate to email templates
    await authHelper.loginAsAdmin(page)
    await page.goto('/email-templates')
    await page.waitForSelector('[data-testid="email-templates-header"]', { timeout: 10000 })
    
    // Inject axe-core for accessibility testing
    await injectAxe(page)
  })

  test.describe('WCAG 2.1 Level AA Compliance', () => {
    test('should pass basic accessibility audit', async ({ page }) => {
      // Run accessibility check
      const violations = await getViolations(page)
      
      // Log violations for debugging
      if (violations.length > 0) {
        console.log('Accessibility violations:', JSON.stringify(violations, null, 2))
      }
      
      // Should have no violations
      expect(violations).toHaveLength(0)
    })

    test('should have proper page structure', async ({ page }) => {
      // Check for main landmark
      const main = await page.locator('main')
      await expect(main).toBeVisible()
      
      // Check for proper heading hierarchy
      const h1 = await page.locator('h1')
      await expect(h1).toBeVisible()
      await expect(h1).toHaveText(/Email Templates/i)
      
      // Ensure no skipped heading levels
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all()
      const headingLevels = await Promise.all(
        headings.map(async h => {
          const tagName = await h.evaluate(el => el.tagName)
          return parseInt(tagName.substring(1))
        })
      )
      
      // Check heading hierarchy
      for (let i = 1; i < headingLevels.length; i++) {
        const diff = headingLevels[i] - headingLevels[i - 1]
        expect(diff).toBeLessThanOrEqual(1) // No skipped levels
      }
    })

    test('should have sufficient color contrast', async ({ page }) => {
      // Check color contrast specifically
      await checkA11y(page, undefined, {
        rules: {
          'color-contrast': { enabled: true }
        }
      })
    })

    test('should have proper form labels', async ({ page }) => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      await page.waitForSelector('.v-dialog--active')
      
      // Check form field labels
      const formFields = await page.locator('input, textarea, select').all()
      
      for (const field of formFields) {
        const fieldId = await field.getAttribute('id')
        const fieldName = await field.getAttribute('name')
        const ariaLabel = await field.getAttribute('aria-label')
        const ariaLabelledBy = await field.getAttribute('aria-labelledby')
        
        // Field should have either:
        // 1. An associated label (via id)
        // 2. An aria-label
        // 3. An aria-labelledby reference
        if (fieldId) {
          const label = await page.locator(`label[for="${fieldId}"]`)
          const hasLabel = await label.count() > 0
          const hasAriaLabel = !!ariaLabel
          const hasAriaLabelledBy = !!ariaLabelledBy
          
          expect(hasLabel || hasAriaLabel || hasAriaLabelledBy).toBeTruthy()
        }
      }
    })
  })

  test.describe('Keyboard Navigation', () => {
    test('should be fully keyboard navigable', async ({ page }) => {
      // Start at the top of the page
      await page.keyboard.press('Tab')
      
      // Tab through all interactive elements
      const interactiveElements = [
        '[data-testid="search-input"]',
        '[data-testid="create-template-btn"]',
        '[data-testid="import-templates-btn"]',
        '[data-testid="export-templates-btn"]',
        '.v-data-table tbody tr:first-child [data-testid="edit-template-btn"]'
      ]
      
      for (const selector of interactiveElements) {
        const element = page.locator(selector)
        if (await element.count() > 0) {
          // Tab until element is focused
          let focused = false
          for (let i = 0; i < 20 && !focused; i++) {
            await page.keyboard.press('Tab')
            focused = await element.evaluate(el => el === document.activeElement)
          }
          expect(focused).toBeTruthy()
        }
      }
    })

    test('should support keyboard shortcuts', async ({ page }) => {
      // Focus search with Ctrl+F
      await page.keyboard.press('Control+f')
      const searchInput = page.locator('[data-testid="search-input"]')
      await expect(searchInput).toBeFocused()
      
      // Escape to close dialogs
      await page.click('[data-testid="create-template-btn"]')
      await page.waitForSelector('.v-dialog--active')
      await page.keyboard.press('Escape')
      await expect(page.locator('.v-dialog--active')).not.toBeVisible()
    })

    test('should trap focus in modal dialogs', async ({ page }) => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      await page.waitForSelector('.v-dialog--active')
      
      // Get all focusable elements in dialog
      const focusableSelectors = 'button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])'
      const dialogFocusables = await page.locator(`.v-dialog--active ${focusableSelectors}`).all()
      
      // Tab through all elements
      for (let i = 0; i < dialogFocusables.length + 2; i++) {
        await page.keyboard.press('Tab')
      }
      
      // Focus should still be within dialog
      const activeElement = await page.evaluate(() => document.activeElement)
      const isInDialog = await page.evaluate(el => {
        return el?.closest('.v-dialog--active') !== null
      }, activeElement)
      
      expect(isInDialog).toBeTruthy()
    })

    test('should support arrow key navigation in data table', async ({ page }) => {
      // Focus first row
      const firstRow = page.locator('.v-data-table tbody tr:first-child')
      await firstRow.click()
      
      // Arrow down to next row
      await page.keyboard.press('ArrowDown')
      
      // Check if focus moved (implementation dependent)
      // This test may need adjustment based on Vuetify's table implementation
    })
  })

  test.describe('Screen Reader Support', () => {
    test('should have proper ARIA labels', async ({ page }) => {
      // Check main controls
      const searchInput = page.locator('[data-testid="search-input"]')
      await expect(searchInput).toHaveAttribute('aria-label', 'Search templates')
      
      const createBtn = page.locator('[data-testid="create-template-btn"]')
      await expect(createBtn).toHaveAttribute('aria-label', 'Create new template')
      
      // Check table structure
      const table = page.locator('.v-data-table')
      await expect(table).toHaveAttribute('role', 'table')
    })

    test('should announce form validation errors', async ({ page }) => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Enter invalid template
      await page.fill('[data-testid="template-content-textarea"]', 'Invalid <%= syntax')
      await page.waitForTimeout(600) // Debounce
      
      // Check for ARIA live region
      const errorMessage = page.locator('[data-testid="template-error"]')
      const liveRegion = await errorMessage.getAttribute('aria-live')
      expect(liveRegion).toBe('polite')
      
      // Error should be associated with field
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      const ariaDescribedBy = await textarea.getAttribute('aria-describedby')
      expect(ariaDescribedBy).toBeTruthy()
    })

    test('should provide context for dynamic content', async ({ page }) => {
      // Check loading states
      const loadingIndicator = page.locator('[role="progressbar"]')
      if (await loadingIndicator.count() > 0) {
        await expect(loadingIndicator).toHaveAttribute('aria-label', /Loading/i)
      }
      
      // Check dynamic updates
      await page.click('[data-testid="create-template-btn"]')
      await page.fill('[data-testid="template-subject-input"]', 'New Template')
      await page.click('[data-testid="save-template-btn"]')
      
      // Success message should be announced
      const snackbar = page.locator('.v-snackbar')
      await expect(snackbar).toHaveAttribute('role', 'alert')
    })

    test('should have descriptive link text', async ({ page }) => {
      // All links should have meaningful text
      const links = await page.locator('a').all()
      
      for (const link of links) {
        const text = await link.textContent()
        const ariaLabel = await link.getAttribute('aria-label')
        
        // Link should have either visible text or aria-label
        expect(text?.trim() || ariaLabel).toBeTruthy()
        
        // Avoid generic link text
        if (text) {
          expect(text.toLowerCase()).not.toMatch(/^(click here|here|link)$/)
        }
      }
    })
  })

  test.describe('Focus Management', () => {
    test('should have visible focus indicators', async ({ page }) => {
      // Tab to first interactive element
      await page.keyboard.press('Tab')
      
      // Take screenshot of focused element
      const focusedElement = await page.evaluateHandle(() => document.activeElement)
      
      // Check if focus is visible (this is a visual check)
      const hasOutline = await page.evaluate(el => {
        if (!el) return false
        const styles = window.getComputedStyle(el)
        return styles.outline !== 'none' || styles.boxShadow !== 'none'
      }, focusedElement)
      
      expect(hasOutline).toBeTruthy()
    })

    test('should restore focus after dialog close', async ({ page }) => {
      // Focus and click create button
      const createBtn = page.locator('[data-testid="create-template-btn"]')
      await createBtn.focus()
      await createBtn.click()
      
      // Close dialog
      await page.keyboard.press('Escape')
      
      // Focus should return to create button
      await expect(createBtn).toBeFocused()
    })

    test('should manage focus during template operations', async ({ page }) => {
      // After creating a template, focus should move appropriately
      await page.click('[data-testid="create-template-btn"]')
      await page.fill('[data-testid="template-subject-input"]', 'Test')
      await page.fill('[data-testid="template-content-textarea"]', 'Test')
      await page.click('[data-testid="save-template-btn"]')
      
      // Focus should be on a meaningful element after save
      await page.waitForTimeout(500)
      const activeElement = await page.evaluate(() => document.activeElement?.tagName)
      expect(activeElement).not.toBe('BODY') // Focus should not be lost
    })
  })

  test.describe('Responsive Accessibility', () => {
    test('should maintain accessibility on mobile', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })
      
      // Run accessibility check
      await checkA11y(page)
      
      // Check touch target sizes
      const buttons = await page.locator('button').all()
      for (const button of buttons) {
        const box = await button.boundingBox()
        if (box) {
          // WCAG 2.1 requires 44x44 minimum touch targets
          expect(box.width).toBeGreaterThanOrEqual(44)
          expect(box.height).toBeGreaterThanOrEqual(44)
        }
      }
    })

    test('should have accessible mobile menu', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 })
      
      // Check if mobile menu button exists and is accessible
      const menuButton = page.locator('[data-testid="mobile-menu-btn"]')
      if (await menuButton.count() > 0) {
        await expect(menuButton).toHaveAttribute('aria-label', /menu/i)
        await expect(menuButton).toHaveAttribute('aria-expanded', /(true|false)/)
      }
    })
  })

  test.describe('Form Accessibility', () => {
    test('should have accessible form validation', async ({ page }) => {
      await page.click('[data-testid="create-template-btn"]')
      
      // Try to save without required fields
      await page.click('[data-testid="save-template-btn"]')
      
      // Check for accessible error messages
      const errorMessages = await page.locator('[role="alert"]').all()
      expect(errorMessages.length).toBeGreaterThan(0)
      
      // Errors should be associated with fields
      const requiredFields = await page.locator('[required]').all()
      for (const field of requiredFields) {
        const ariaInvalid = await field.getAttribute('aria-invalid')
        const ariaDescribedBy = await field.getAttribute('aria-describedby')
        
        if (ariaInvalid === 'true') {
          expect(ariaDescribedBy).toBeTruthy()
        }
      }
    })

    test('should support autocomplete attributes', async ({ page }) => {
      await page.click('[data-testid="create-template-btn"]')
      
      // Check for autocomplete on appropriate fields
      const emailInputs = await page.locator('input[type="email"]').all()
      for (const input of emailInputs) {
        const autocomplete = await input.getAttribute('autocomplete')
        expect(autocomplete).toBeTruthy()
      }
    })
  })

  test.describe('Content Accessibility', () => {
    test('should use semantic HTML', async ({ page }) => {
      // Check for proper use of semantic elements
      const nav = await page.locator('nav')
      const main = await page.locator('main')
      const footer = await page.locator('footer')
      
      // At least main should exist
      await expect(main).toHaveCount(1)
      
      // Lists should use proper elements
      const lists = await page.locator('ul, ol').all()
      for (const list of lists) {
        const items = await list.locator('li').count()
        expect(items).toBeGreaterThan(0)
      }
    })

    test('should have alternative text for images', async ({ page }) => {
      const images = await page.locator('img').all()
      
      for (const img of images) {
        const alt = await img.getAttribute('alt')
        const role = await img.getAttribute('role')
        
        // Images should have alt text or role="presentation" for decorative images
        expect(alt !== null || role === 'presentation').toBeTruthy()
      }
    })

    test('should have descriptive page title', async ({ page }) => {
      const title = await page.title()
      expect(title).toContain('Email Templates')
      expect(title.length).toBeGreaterThan(10) // Not just "Email Templates"
    })
  })

  test.describe('Theme Accessibility', () => {
    const themes = ['dawn', 'night', 'nexus', 'legacy']
    
    for (const theme of themes) {
      test(`should maintain accessibility in ${theme} theme`, async ({ page }) => {
        // Switch theme
        await page.evaluate((themeName) => {
          document.documentElement.setAttribute('data-theme', themeName)
        }, theme)
        
        // Run accessibility check
        await checkA11y(page, undefined, {
          rules: {
            'color-contrast': { enabled: true }
          }
        })
      })
    }
  })

  test.describe('Animation and Motion', () => {
    test('should respect prefers-reduced-motion', async ({ page }) => {
      // Enable reduced motion
      await page.emulateMedia({ reducedMotion: 'reduce' })
      
      // Open dialog to test transitions
      await page.click('[data-testid="create-template-btn"]')
      
      // Check if animations are disabled
      const dialog = page.locator('.v-dialog')
      const transitionDuration = await dialog.evaluate(el => {
        return window.getComputedStyle(el).transitionDuration
      })
      
      // Should have minimal or no transition
      expect(transitionDuration).toMatch(/^(0s|0ms|none)/)
    })
  })

  test.describe('Error Handling Accessibility', () => {
    test('should provide accessible error messages', async ({ page }) => {
      // Trigger an error (e.g., network error)
      await page.route('**/configuration/load', route => route.abort())
      await page.reload()
      
      // Error message should be announced
      const errorMessage = page.locator('[data-testid="error-state"]')
      await expect(errorMessage).toHaveAttribute('role', 'alert')
      await expect(errorMessage).toBeVisible()
      
      // Retry button should be accessible
      const retryBtn = page.locator('[data-testid="retry-btn"]')
      await expect(retryBtn).toHaveAttribute('aria-label', /retry|try again/i)
    })
  })
})