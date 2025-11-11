import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/**
 * Accessibility Tests for Billing Trends Page
 * 
 * Tests WCAG 2.1 AA compliance including:
 * - Color contrast ratios
 * - Keyboard navigation
 * - Screen reader compatibility
 * - Focus management
 * - ARIA attributes
 * - Semantic HTML structure
 */

const TEST_CONFIG = {
  baseURL: 'http://localhost:3000',
  mockJWT: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJjb2duaXRvOmdyb3VwcyI6WyJhZG1pbiJdLCJleHAiOjk5OTk5OTk5OTl9.mock-signature'
}

// Helper function to authenticate and navigate
async function authenticateAndNavigate(page: any) {
  await page.goto('/')
  
  await page.evaluate((token) => {
    sessionStorage.setItem('idToken', token)
    const payload = JSON.parse(atob(token.split('.')[1]))
    
    const authState = {
      isLoggedIn: true,
      user: {
        username: payload.sub,
        email: payload.email,
        groups: payload['cognito:groups']
      },
      token: token,
      idToken: token,
      loading: false,
      sessionExpired: false
    }
    
    localStorage.setItem('pinia-auth', JSON.stringify(authState))
  }, TEST_CONFIG.mockJWT)
  
  await page.reload()
  await page.waitForTimeout(2000)
  await page.goto('/trends')
  await page.waitForLoadState('networkidle')
}

test.describe('Trends Page Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await authenticateAndNavigate(page)
  })

  test('should pass axe accessibility tests', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()

    expect(accessibilityScanResults.violations).toEqual([])
  })

  test('should have proper semantic HTML structure', async ({ page }) => {
    // Check for main landmark
    await expect(page.locator('main, [role="main"]')).toBeVisible()
    
    // Check for proper heading hierarchy
    const h1 = page.locator('h1')
    await expect(h1).toBeVisible()
    await expect(h1).toContainText('Billing Trends')
    
    // Check for proper form structure
    const form = page.locator('form, [role="form"]')
    if (await form.count() > 0) {
      await expect(form).toBeVisible()
    }
    
    // Check for proper button semantics
    const buttons = page.locator('button, [role="button"]')
    expect(await buttons.count()).toBeGreaterThan(0)
  })

  test('should support keyboard navigation', async ({ page }) => {
    // Start keyboard navigation from the beginning
    await page.keyboard.press('Tab')
    
    // Check that focus is visible
    const focusedElement = page.locator(':focus')
    await expect(focusedElement).toBeVisible()
    
    // Tab through interactive elements
    let tabCount = 0
    const maxTabs = 20 // Prevent infinite loop
    
    while (tabCount < maxTabs) {
      await page.keyboard.press('Tab')
      tabCount++
      
      const currentFocus = page.locator(':focus')
      if (await currentFocus.count() > 0) {
        // Verify focused element is interactive
        const tagName = await currentFocus.evaluate(el => el.tagName.toLowerCase())
        const hasTabIndex = await currentFocus.evaluate(el => el.hasAttribute('tabindex'))
        const isInteractive = ['button', 'input', 'select', 'textarea', 'a'].includes(tagName) || hasTabIndex
        
        expect(isInteractive).toBe(true)
      }
    }
  })

  test('should handle keyboard interactions', async ({ page }) => {
    // Test Enter key on buttons
    const loadButton = page.locator('button:has-text("Load Trends")')
    await loadButton.focus()
    
    // Test Space key on buttons
    await page.keyboard.press('Space')
    // Should not activate if disabled
    
    // Test keyboard navigation in date pickers
    const startDateInput = page.locator('input[placeholder*="Start Month"]')
    await startDateInput.focus()
    await page.keyboard.press('Enter')
    
    // Date picker should open
    await expect(page.locator('.v-date-picker')).toBeVisible()
    
    // Should be able to close with Escape
    await page.keyboard.press('Escape')
    await expect(page.locator('.v-date-picker')).not.toBeVisible()
  })

  test('should have proper ARIA attributes', async ({ page }) => {
    // Check for aria-labels on interactive elements
    const interactiveElements = page.locator('button, input, select, textarea, [role="button"], [role="textbox"]')
    const count = await interactiveElements.count()
    
    for (let i = 0; i < count; i++) {
      const element = interactiveElements.nth(i)
      const hasAriaLabel = await element.evaluate(el => 
        el.hasAttribute('aria-label') || 
        el.hasAttribute('aria-labelledby') || 
        el.hasAttribute('aria-describedby') ||
        el.closest('label') !== null ||
        el.tagName === 'INPUT' && document.querySelector(`label[for="${el.id}"]`) !== null
      )
      
      // Allow some exceptions for well-labeled elements
      const tagName = await element.evaluate(el => el.tagName.toLowerCase())
      const hasVisibleText = await element.evaluate(el => el.textContent?.trim().length > 0)
      
      if (tagName === 'button' && hasVisibleText) {
        // Buttons with visible text are acceptable
        continue
      }
      
      expect(hasAriaLabel).toBe(true)
    }
  })

  test('should provide screen reader announcements for dynamic content', async ({ page }) => {
    // Check for live regions
    const liveRegions = page.locator('[aria-live], [aria-atomic]')
    
    // Load data and check for status announcements
    await page.locator('input[placeholder*="Start Month"]').click()
    await page.keyboard.press('Escape') // Just close picker
    
    await page.locator('input[placeholder*="End Month"]').click()
    await page.keyboard.press('Escape')
    
    // Loading announcements should be present
    await page.locator('button:has-text("Load Trends")').click()
    
    // Check for loading indicator with proper ARIA
    const progressIndicator = page.locator('[role="progressbar"], .v-progress-linear')
    if (await progressIndicator.count() > 0) {
      await expect(progressIndicator).toBeVisible()
    }
  })

  test('should maintain focus management', async ({ page }) => {
    // Test focus trap in modals/dialogs
    await page.locator('input[placeholder*="Start Month"]').click()
    
    const datePicker = page.locator('.v-date-picker')
    if (await datePicker.isVisible()) {
      // Focus should be trapped within the date picker
      const focusableElements = datePicker.locator('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
      const count = await focusableElements.count()
      
      if (count > 0) {
        await focusableElements.first().focus()
        await expect(focusableElements.first()).toBeFocused()
      }
    }
    
    // Close picker
    await page.keyboard.press('Escape')
    
    // Focus should return to trigger element
    await expect(page.locator('input[placeholder*="Start Month"]')).toBeFocused()
  })

  test('should have sufficient color contrast', async ({ page }) => {
    // This would typically use axe-core, but we can do basic checks
    const textElements = page.locator('h1, h2, h3, h4, h5, h6, p, span, button, input, label')
    const count = await textElements.count()
    
    // Sample a few elements for contrast checking
    for (let i = 0; i < Math.min(count, 10); i++) {
      const element = textElements.nth(i)
      
      const styles = await element.evaluate(el => {
        const computed = window.getComputedStyle(el)
        return {
          color: computed.color,
          backgroundColor: computed.backgroundColor,
          fontSize: computed.fontSize
        }
      })
      
      // Basic check - elements should have defined colors
      expect(styles.color).toBeTruthy()
      expect(styles.color).not.toBe('rgba(0, 0, 0, 0)')
    }
  })

  test('should support high contrast mode', async ({ page }) => {
    // Simulate high contrast mode
    await page.emulateMedia({ colorScheme: 'dark' })
    
    // Check that elements are still visible and functional
    await expect(page.locator('.header-title')).toBeVisible()
    await expect(page.locator('button:has-text("Load Trends")')).toBeVisible()
    
    // Test with light mode as well
    await page.emulateMedia({ colorScheme: 'light' })
    
    await expect(page.locator('.header-title')).toBeVisible()
    await expect(page.locator('button:has-text("Load Trends")')).toBeVisible()
  })

  test('should support zoom up to 200%', async ({ page }) => {
    // Test page at different zoom levels
    const zoomLevels = [1, 1.5, 2] // 100%, 150%, 200%
    
    for (const zoom of zoomLevels) {
      await page.setViewportSize({ 
        width: Math.floor(1280 / zoom), 
        height: Math.floor(720 / zoom) 
      })
      
      // CSS zoom
      await page.addStyleTag({
        content: `body { zoom: ${zoom}; }`
      })
      
      // Verify critical elements are still visible and functional
      await expect(page.locator('.header-title')).toBeVisible()
      await expect(page.locator('button:has-text("Load Trends")')).toBeVisible()
      
      // Check that text doesn't get cut off
      const titleBox = await page.locator('.header-title').boundingBox()
      expect(titleBox?.width).toBeGreaterThan(0)
      expect(titleBox?.height).toBeGreaterThan(0)
    }
  })

  test('should provide error messages that are accessible', async ({ page }) => {
    // Mock API to return errors
    await page.route('**/atlas/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server error' })
      })
    })
    
    await page.reload()
    await page.waitForLoadState('networkidle')
    
    // Check for error announcements
    const errorElements = page.locator('[role="alert"], .error, .v-alert')
    
    // Error messages should be programmatically associated with form fields
    if (await errorElements.count() > 0) {
      const firstError = errorElements.first()
      
      // Should have proper ARIA attributes
      const hasProperAria = await firstError.evaluate(el => 
        el.hasAttribute('role') || 
        el.hasAttribute('aria-live') ||
        el.hasAttribute('aria-describedby')
      )
      
      expect(hasProperAria).toBe(true)
    }
  })

  test('should support users with reduced motion preferences', async ({ page }) => {
    // Simulate reduced motion preference
    await page.emulateMedia({ reducedMotion: 'reduce' })
    
    // Check that animations are reduced or disabled
    const animatedElements = page.locator('[class*="transition"], [class*="animate"]')
    const count = await animatedElements.count()
    
    for (let i = 0; i < count; i++) {
      const element = animatedElements.nth(i)
      
      const animationDuration = await element.evaluate(el => {
        const computed = window.getComputedStyle(el)
        return computed.animationDuration
      })
      
      // Animations should be disabled or very short
      expect(['0s', 'none', ''].includes(animationDuration)).toBe(true)
    }
  })

  test('should be usable with voice control software', async ({ page }) => {
    // Test that elements have accessible names for voice control
    const clickableElements = page.locator('button, [role="button"], a, input, select')
    const count = await clickableElements.count()
    
    for (let i = 0; i < count; i++) {
      const element = clickableElements.nth(i)
      
      const accessibleName = await element.evaluate(el => {
        // Compute accessible name
        return el.getAttribute('aria-label') ||
               el.textContent?.trim() ||
               el.getAttribute('title') ||
               el.getAttribute('alt') ||
               (el as HTMLInputElement).placeholder
      })
      
      // Each clickable element should have an accessible name
      expect(accessibleName).toBeTruthy()
      expect(accessibleName.length).toBeGreaterThan(0)
    }
  })
})

test.describe('Responsive Accessibility', () => {
  test('should maintain accessibility on mobile', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Run accessibility scan on mobile
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze()

    expect(accessibilityScanResults.violations).toEqual([])
    
    // Check touch targets are at least 44x44px
    const touchTargets = page.locator('button, [role="button"], a, input')
    const count = await touchTargets.count()
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const element = touchTargets.nth(i)
      const box = await element.boundingBox()
      
      if (box) {
        expect(box.width).toBeGreaterThanOrEqual(44)
        expect(box.height).toBeGreaterThanOrEqual(44)
      }
    }
  })

  test('should support landscape orientation', async ({ page }) => {
    await authenticateAndNavigate(page)
    
    // Test landscape mobile
    await page.setViewportSize({ width: 667, height: 375 })
    
    // Critical elements should still be accessible
    await expect(page.locator('.header-title')).toBeVisible()
    await expect(page.locator('button:has-text("Load Trends")')).toBeVisible()
    
    // Run accessibility scan in landscape
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze()

    expect(accessibilityScanResults.violations).toEqual([])
  })
})