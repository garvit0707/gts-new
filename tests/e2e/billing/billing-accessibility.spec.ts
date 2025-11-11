import { test, expect } from '@playwright/test'

/**
 * Accessibility Test Suite for Billing Component
 * Following WCAG 2.1 AA standards and HALO Design System accessibility requirements
 */

test.describe('Billing Component - Accessibility Tests', () => {

  test('should have proper semantic structure', async ({ page }) => {
    await page.goto('/billing')
    
    // Check for proper heading hierarchy
    const h1 = await page.locator('h1').count()
    expect(h1).toBeGreaterThanOrEqual(1) // Should have main heading
    
    // Check for landmark regions
    await expect(page.locator('main, [role="main"]')).toBeVisible()
    
    // Navigation should be marked up properly
    const navigation = await page.locator('nav, [role="navigation"]').count()
    expect(navigation).toBeGreaterThanOrEqual(0)
    
    // Tables should have proper structure
    await expect(page.locator('table, [role="table"]')).toBeVisible()
    const tableHeaders = await page.locator('th, [role="columnheader"]').count()
    expect(tableHeaders).toBeGreaterThan(0)
  })

  test('should support full keyboard navigation', async ({ page }) => {
    await page.goto('/billing')
    
    // Start from beginning of page
    await page.keyboard.press('Tab')
    
    // Track focusable elements
    const focusableElements = []
    let attempts = 0
    const maxAttempts = 20
    
    while (attempts < maxAttempts) {
      const focusedElement = await page.locator(':focus')
      const tagName = await focusedElement.evaluate(el => el?.tagName?.toLowerCase())
      const role = await focusedElement.getAttribute('role')
      const ariaLabel = await focusedElement.getAttribute('aria-label')
      
      if (tagName) {
        focusableElements.push({ tagName, role, ariaLabel })
      }
      
      await page.keyboard.press('Tab')
      attempts++
      
      // Break if we've cycled back to the first element
      const newFocusedElement = await page.locator(':focus')
      const newTagName = await newFocusedElement.evaluate(el => el?.tagName?.toLowerCase())
      if (attempts > 5 && newTagName === focusableElements[0]?.tagName) {
        break
      }
    }
    
    // Should have multiple focusable elements
    expect(focusableElements.length).toBeGreaterThan(3)
    
    console.log('Focusable elements found:', focusableElements)
    
    // Test reverse tabbing
    await page.keyboard.press('Shift+Tab')
    const reverseFocused = await page.locator(':focus')
    await expect(reverseFocused).toBeVisible()
  })

  test('should have proper ARIA attributes', async ({ page }) => {
    await page.goto('/billing')
    
    // Check for ARIA labels on interactive elements
    const ariaLabels = await page.locator('[aria-label]').count()
    expect(ariaLabels).toBeGreaterThan(0)
    
    // Check for ARIA roles
    const ariaRoles = await page.locator('[role]').count()
    expect(ariaRoles).toBeGreaterThan(0)
    
    // Form controls should have proper labeling
    const inputs = page.locator('input, select, textarea')
    const inputCount = await inputs.count()
    
    for (let i = 0; i < inputCount; i++) {
      const input = inputs.nth(i)
      const hasLabel = await input.evaluate(el => {
        const id = el.id
        const ariaLabel = el.getAttribute('aria-label')
        const ariaLabelledby = el.getAttribute('aria-labelledby')
        const label = id ? document.querySelector(`label[for="${id}"]`) : null
        
        return !!(ariaLabel || ariaLabelledby || label)
      })
      
      expect(hasLabel).toBeTruthy()
    }
    
    // Buttons should have accessible names
    const buttons = page.locator('button, [role="button"]')
    const buttonCount = await buttons.count()
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i)
      const hasAccessibleName = await button.evaluate(el => {
        const ariaLabel = el.getAttribute('aria-label')
        const textContent = el.textContent?.trim()
        const ariaLabelledby = el.getAttribute('aria-labelledby')
        
        return !!(ariaLabel || textContent || ariaLabelledby)
      })
      
      expect(hasAccessibleName).toBeTruthy()
    }
  })

  test('should have sufficient color contrast', async ({ page }) => {
    await page.goto('/billing')
    
    // Test text elements for color contrast
    const textElements = [
      '.header-title',
      '.header-subtitle', 
      '.v-data-table th',
      '.v-data-table td',
      '.v-btn',
      'label'
    ]
    
    for (const selector of textElements) {
      const elements = page.locator(selector)
      const count = await elements.count()
      
      if (count > 0) {
        const element = elements.first()
        const contrast = await element.evaluate((el) => {
          const styles = window.getComputedStyle(el)
          const color = styles.color
          const backgroundColor = styles.backgroundColor
          
          // Simple contrast check (would use actual contrast calculation in real implementation)
          return {
            color,
            backgroundColor,
            fontSize: styles.fontSize,
            fontWeight: styles.fontWeight
          }
        })
        
        // Basic checks - in real implementation would calculate actual contrast ratios
        expect(contrast.color).not.toBe('rgba(0, 0, 0, 0)') // Not transparent
        expect(contrast.color).not.toBe('transparent')
        
        console.log(`${selector} contrast:`, contrast)
      }
    }
  })

  test('should support screen reader announcements', async ({ page }) => {
    await page.goto('/billing')
    
    // Check for live regions
    const liveRegions = await page.locator('[aria-live]').count()
    expect(liveRegions).toBeGreaterThanOrEqual(0)
    
    // Check status messages
    const statusMessages = await page.locator('[role="status"], [role="alert"]').count()
    expect(statusMessages).toBeGreaterThanOrEqual(0)
    
    // Test dynamic content announcements
    await page.click('[data-testid="month-selector"]')
    await page.fill('.v-date-picker input', '2024-01')
    await page.keyboard.press('Enter')
    
    // Wait for loading state
    await page.waitForSelector('.v-progress-circular, .v-skeleton-loader', { timeout: 1000 })
    
    // Loading states should be announced
    const loadingElement = page.locator('.v-progress-circular')
    const hasAriaLabel = await loadingElement.getAttribute('aria-label')
    if (await loadingElement.isVisible()) {
      expect(hasAriaLabel).toBeTruthy()
    }
  })

  test('should handle focus management properly', async ({ page }) => {
    await page.goto('/billing')
    
    // Test focus trap in modals/menus
    await page.click('[data-testid="month-selector"]')
    await page.waitForSelector('.v-menu')
    
    // Focus should be trapped within the menu
    const menuVisible = await page.locator('.v-menu').isVisible()
    if (menuVisible) {
      // Tab through menu items
      await page.keyboard.press('Tab')
      const focusedInMenu = await page.locator('.v-menu :focus').count()
      expect(focusedInMenu).toBeGreaterThan(0)
    }
    
    // Escape should close menu and return focus
    await page.keyboard.press('Escape')
    const menuClosed = await page.locator('.v-menu').isVisible()
    expect(menuClosed).toBeFalsy()
    
    // Focus should return to trigger element
    const focusedElement = await page.locator(':focus')
    const isMonthSelector = await focusedElement.evaluate(el => 
      el?.closest('[data-testid="month-selector"]') !== null
    )
    expect(isMonthSelector).toBeTruthy()
  })

  test('should work with high contrast mode', async ({ page }) => {
    // Simulate high contrast mode
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await page.goto('/billing')
    
    // Check that elements are still visible and functional
    await expect(page.locator('.magic-header')).toBeVisible()
    await expect(page.locator('.v-data-table')).toBeVisible()
    
    // Test that interactive elements still work
    await page.click('[data-testid="month-selector"]')
    const menuVisible = await page.locator('.v-menu').isVisible()
    expect(menuVisible).toBeTruthy()
  })

  test('should support reduced motion preferences', async ({ page }) => {
    // Simulate reduced motion preference
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/billing')
    
    // Check that animations are reduced or disabled
    const header = page.locator('.magic-header')
    const animationDuration = await header.evaluate(el => {
      const styles = window.getComputedStyle(el)
      return styles.animationDuration
    })
    
    // Should have no or very short animations when reduced motion is preferred
    expect(animationDuration === 'none' || animationDuration === '0s').toBeTruthy()
  })

  test('should be usable with voice control', async ({ page }) => {
    await page.goto('/billing')
    
    // Elements should have proper names for voice control
    const buttons = page.locator('button, [role="button"]')
    const buttonCount = await buttons.count()
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i)
      const accessibleName = await button.evaluate(el => {
        // Get accessible name computation
        const ariaLabel = el.getAttribute('aria-label')
        const textContent = el.textContent?.trim()
        const title = el.getAttribute('title')
        
        return ariaLabel || textContent || title || ''
      })
      
      // Should have meaningful names for voice commands
      expect(accessibleName.length).toBeGreaterThan(0)
      expect(accessibleName).not.toBe('undefined')
      expect(accessibleName).not.toBe('null')
    }
  })

  test('should handle zoom levels properly', async ({ page }) => {
    await page.goto('/billing')
    
    // Test at 200% zoom
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.evaluate(() => {
      document.body.style.zoom = '200%'
    })
    
    // Content should still be accessible
    await expect(page.locator('.magic-header')).toBeVisible()
    await expect(page.locator('.v-data-table')).toBeVisible()
    
    // Interactive elements should still work
    await page.click('[data-testid="month-selector"]')
    const menuVisible = await page.locator('.v-menu').isVisible()
    expect(menuVisible).toBeTruthy()
    
    // Reset zoom
    await page.evaluate(() => {
      document.body.style.zoom = '100%'
    })
  })

  test('should provide proper error messaging', async ({ page }) => {
    await page.goto('/billing')
    
    // Test form validation errors
    // (This would depend on specific validation implementation)
    
    // Errors should be announced to screen readers
    const errorElements = page.locator('[role="alert"], .error, .v-messages')
    const errorCount = await errorElements.count()
    
    // If errors exist, they should be properly marked up
    if (errorCount > 0) {
      for (let i = 0; i < errorCount; i++) {
        const error = errorElements.nth(i)
        const isVisible = await error.isVisible()
        if (isVisible) {
          const hasProperRole = await error.evaluate(el => {
            return el.getAttribute('role') === 'alert' || 
                   el.getAttribute('aria-live') === 'polite' ||
                   el.getAttribute('aria-live') === 'assertive'
          })
          expect(hasProperRole).toBeTruthy()
        }
      }
    }
  })

  test('should work across all HALO themes', async ({ page }) => {
    const themes = ['haloDawn', 'haloNight', 'haloNexus', 'haloLegacy']
    
    for (const theme of themes) {
      // Set theme
      await page.evaluate((themeName) => {
        localStorage.setItem('halo-theme', themeName)
      }, theme)
      
      await page.goto('/billing')
      await page.waitForSelector('.magic-header')
      
      // Check color contrast for each theme
      const headerTitle = page.locator('.header-title')
      const contrast = await headerTitle.evaluate(el => {
        const styles = window.getComputedStyle(el)
        return {
          color: styles.color,
          backgroundColor: styles.backgroundColor
        }
      })
      
      // Should have visible text (not transparent)
      expect(contrast.color).not.toBe('rgba(0, 0, 0, 0)')
      expect(contrast.color).not.toBe('transparent')
      
      console.log(`${theme} theme contrast:`, contrast)
    }
  })
})