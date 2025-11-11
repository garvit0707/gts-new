import { test, expect, type Page } from '@playwright/test'
import { AuthHelper } from './helpers/auth-helper'
import { DataHelper } from './helpers/data-helper'

// Test data
const TEST_TEMPLATE = {
  prefix: 'appointment',
  type: 'confirmation',
  subject: 'Appointment Confirmation - <%= applicant.firstName %> <%= applicant.lastName %>',
  template: `
Dear <%= applicant.firstName %>,

Your appointment has been confirmed for <%= appointment.date %> at <%= appointment.location %>.

<% if (appointment.requiresDocuments) { %>
Please bring the following documents:
<% appointment.documents.forEach(doc => { %>
  - <%= doc %>
<% }); %>
<% } %>

Thank you,
<%= company.name %>
  `.trim(),
  domain: 'US'
}

const MOCK_VARIABLES = {
  applicant: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com'
  },
  appointment: {
    date: '2024-03-15',
    location: 'Main Office',
    requiresDocuments: true,
    documents: ['ID', 'Insurance Card', 'Referral Letter']
  },
  company: {
    name: 'GTS Admin System'
  }
}

test.describe('Email Templates E2E Tests', () => {
  let page: Page
  let authHelper: AuthHelper
  let dataHelper: DataHelper

  test.beforeAll(async ({ browser }) => {
    // Initialize helpers
    authHelper = new AuthHelper(browser)
    dataHelper = new DataHelper()
  })

  test.beforeEach(async ({ browser }) => {
    // Create new page for each test
    page = await browser.newPage()
    
    // Login and navigate to email templates page
    await authHelper.loginAsAdmin(page)
    await page.goto('/email-templates')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="email-templates-header"]', { timeout: 10000 })
  })

  test.afterEach(async () => {
    // Clean up test data
    await dataHelper.cleanupTestTemplates()
    await page.close()
  })

  test.describe('Template CRUD Operations', () => {
    test('should load existing templates on page load', async () => {
      // Wait for data table to load
      await page.waitForSelector('.v-data-table', { timeout: 10000 })
      
      // Verify table has rows
      const rows = await page.locator('.v-data-table tbody tr').count()
      expect(rows).toBeGreaterThan(0)
      
      // Verify table columns
      await expect(page.locator('th:has-text("Template Key")')).toBeVisible()
      await expect(page.locator('th:has-text("Domain")')).toBeVisible()
      await expect(page.locator('th:has-text("Last Updated")')).toBeVisible()
    })

    test('should create new template', async () => {
      // Click create button
      await page.click('[data-testid="create-template-btn"]')
      
      // Wait for dialog
      await page.waitForSelector('.v-dialog--active')
      
      // Fill form
      await page.selectOption('[data-testid="template-prefix-select"]', TEST_TEMPLATE.prefix)
      await page.fill('[data-testid="template-type-input"]', TEST_TEMPLATE.type)
      await page.fill('[data-testid="template-subject-input"]', TEST_TEMPLATE.subject)
      await page.fill('[data-testid="template-content-textarea"]', TEST_TEMPLATE.template)
      await page.selectOption('[data-testid="template-domain-select"]', TEST_TEMPLATE.domain)
      
      // Save template
      await page.click('[data-testid="save-template-btn"]')
      
      // Verify success message
      await expect(page.locator('.v-snackbar:has-text("Template created successfully")')).toBeVisible()
      
      // Verify template appears in table
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await expect(templateRow).toBeVisible()
    })

    test('should edit existing template', async () => {
      // Create template first
      await dataHelper.createTestTemplate(TEST_TEMPLATE)
      await page.reload()
      
      // Find and click edit button
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await templateRow.locator('[data-testid="edit-template-btn"]').click()
      
      // Wait for dialog
      await page.waitForSelector('.v-dialog--active')
      
      // Modify subject
      const newSubject = 'Updated: ' + TEST_TEMPLATE.subject
      await page.fill('[data-testid="template-subject-input"]', newSubject)
      
      // Save changes
      await page.click('[data-testid="save-template-btn"]')
      
      // Verify success message
      await expect(page.locator('.v-snackbar:has-text("Template updated successfully")')).toBeVisible()
      
      // Verify updated content
      await templateRow.locator('[data-testid="edit-template-btn"]').click()
      await expect(page.locator('[data-testid="template-subject-input"]')).toHaveValue(newSubject)
    })

    test('should delete template', async () => {
      // Create template first
      await dataHelper.createTestTemplate(TEST_TEMPLATE)
      await page.reload()
      
      // Find and click delete button
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await templateRow.locator('[data-testid="delete-template-btn"]').click()
      
      // Confirm deletion
      await page.click('.v-dialog--active button:has-text("Delete")')
      
      // Verify success message
      await expect(page.locator('.v-snackbar:has-text("Template deleted successfully")')).toBeVisible()
      
      // Verify template removed from table
      await expect(templateRow).not.toBeVisible()
    })
  })

  test.describe('Template Validation & Preview', () => {
    test('should validate EJS syntax in real-time', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Enter invalid EJS syntax
      await page.fill('[data-testid="template-content-textarea"]', 'Hello <%= user.name')
      
      // Wait for validation
      await page.waitForTimeout(600) // Debounce delay
      
      // Check for error message
      await expect(page.locator('[data-testid="template-error"]:has-text("unexpected end of template")')).toBeVisible()
      
      // Fix syntax
      await page.fill('[data-testid="template-content-textarea"]', 'Hello <%= user.name %>')
      
      // Wait for validation
      await page.waitForTimeout(600)
      
      // Verify error cleared
      await expect(page.locator('[data-testid="template-error"]')).not.toBeVisible()
    })

    test('should preview template with mock data', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Fill template
      await page.fill('[data-testid="template-content-textarea"]', TEST_TEMPLATE.template)
      
      // Switch to preview mode
      await page.click('[data-testid="preview-mode-btn"]')
      
      // Wait for preview to render
      await page.waitForSelector('[data-testid="template-preview"]')
      
      // Verify preview content
      const previewContent = await page.locator('[data-testid="template-preview"]').textContent()
      expect(previewContent).toContain('Dear John')
      expect(previewContent).toContain('Your appointment has been confirmed for 2024-03-15')
      expect(previewContent).toContain('Please bring the following documents:')
      expect(previewContent).toContain('- ID')
      expect(previewContent).toContain('- Insurance Card')
      expect(previewContent).toContain('- Referral Letter')
    })

    test('should handle preview errors gracefully', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Enter template with undefined variable
      await page.fill('[data-testid="template-content-textarea"]', 'Hello <%= undefinedVar.name %>')
      
      // Switch to preview mode
      await page.click('[data-testid="preview-mode-btn"]')
      
      // Verify error message
      await expect(page.locator('[data-testid="preview-error"]:has-text("Cannot read properties of undefined")')).toBeVisible()
    })
  })

  test.describe('Variable Insertion', () => {
    test('should insert variable at cursor position', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Type initial content
      await page.fill('[data-testid="template-content-textarea"]', 'Hello ')
      
      // Place cursor at end
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      await textarea.focus()
      await textarea.press('End')
      
      // Click variable to insert
      await page.click('[data-testid="var-applicant.firstName"]')
      
      // Verify variable inserted
      await expect(textarea).toHaveValue('Hello <%= applicant.firstName %>')
    })

    test('should insert variable in middle of text', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Type initial content
      await page.fill('[data-testid="template-content-textarea"]', 'Dear , welcome!')
      
      // Place cursor after "Dear "
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      await textarea.focus()
      await textarea.press('Home')
      await textarea.press('ArrowRight', { count: 5 })
      
      // Click variable to insert
      await page.click('[data-testid="var-applicant.firstName"]')
      
      // Verify variable inserted at correct position
      await expect(textarea).toHaveValue('Dear <%= applicant.firstName %>, welcome!')
    })

    test('should update cursor position display', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Type multiline content
      await page.fill('[data-testid="template-content-textarea"]', 'Line 1\nLine 2\nLine 3')
      
      // Move cursor to line 2, column 3
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      await textarea.focus()
      await textarea.press('Home')
      await textarea.press('ArrowDown')
      await textarea.press('ArrowRight', { count: 3 })
      
      // Verify cursor position display
      await expect(page.locator('[data-testid="cursor-position"]')).toHaveText('Line 2, Column 4')
    })
  })

  test.describe('Change Detection', () => {
    test('should disable save button when no changes', async () => {
      // Create template first
      await dataHelper.createTestTemplate(TEST_TEMPLATE)
      await page.reload()
      
      // Open edit dialog
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await templateRow.locator('[data-testid="edit-template-btn"]').click()
      
      // Verify save button is disabled
      await expect(page.locator('[data-testid="save-template-btn"]')).toBeDisabled()
    })

    test('should enable save button when changes made', async () => {
      // Create template first
      await dataHelper.createTestTemplate(TEST_TEMPLATE)
      await page.reload()
      
      // Open edit dialog
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await templateRow.locator('[data-testid="edit-template-btn"]').click()
      
      // Make a change
      const subjectInput = page.locator('[data-testid="template-subject-input"]')
      await subjectInput.fill(await subjectInput.inputValue() + ' - Modified')
      
      // Verify save button is enabled
      await expect(page.locator('[data-testid="save-template-btn"]')).not.toBeDisabled()
    })

    test('should show last updated info', async () => {
      // Create template first
      const template = await dataHelper.createTestTemplate(TEST_TEMPLATE)
      await page.reload()
      
      // Open edit dialog
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await templateRow.locator('[data-testid="edit-template-btn"]').click()
      
      // Verify last updated info is displayed
      await expect(page.locator('[data-testid="last-updated-info"]')).toContainText('Last updated')
      await expect(page.locator('[data-testid="last-updated-info"]')).toContainText('admin@example.com')
    })
  })

  test.describe('Import/Export (Admin Only)', () => {
    test('should show import/export buttons for admin users', async () => {
      // Verify buttons are visible
      await expect(page.locator('[data-testid="import-templates-btn"]')).toBeVisible()
      await expect(page.locator('[data-testid="export-templates-btn"]')).toBeVisible()
    })

    test('should not show import/export for non-admin users', async () => {
      // Logout and login as regular user
      await authHelper.logout(page)
      await authHelper.loginAsUser(page)
      await page.goto('/email-templates')
      
      // Verify buttons are not visible
      await expect(page.locator('[data-testid="import-templates-btn"]')).not.toBeVisible()
      await expect(page.locator('[data-testid="export-templates-btn"]')).not.toBeVisible()
    })

    test('should export selected templates', async () => {
      // Create test templates
      await dataHelper.createTestTemplate(TEST_TEMPLATE)
      await dataHelper.createTestTemplate({ ...TEST_TEMPLATE, type: 'reminder' })
      await page.reload()
      
      // Select templates
      await page.click(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}") input[type="checkbox"]`)
      
      // Click export button
      await page.click('[data-testid="export-templates-btn"]')
      
      // Wait for download
      const download = await page.waitForEvent('download')
      expect(download.suggestedFilename()).toMatch(/email_templates_.*\.json/)
      
      // Verify file content
      const content = await download.path().then(path => require('fs').readFileSync(path, 'utf8'))
      const exported = JSON.parse(content)
      expect(exported).toHaveLength(1)
      expect(exported[0].rkey).toBe(`${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}`)
    })

    test('should import templates from JSON file', async () => {
      // Prepare import file
      const importData = [{
        hkey: `${TEST_TEMPLATE.prefix}__template`,
        rkey: `${TEST_TEMPLATE.prefix}_imported`,
        subject: 'Imported Template',
        template: 'This is an imported template',
        domain: 'US'
      }]
      
      // Click import button
      await page.click('[data-testid="import-templates-btn"]')
      
      // Upload file
      const fileInput = page.locator('input[type="file"]')
      await fileInput.setInputFiles({
        name: 'templates.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(importData))
      })
      
      // Wait for import to complete
      await expect(page.locator('.v-snackbar:has-text("Import completed")')).toBeVisible()
      
      // Verify template imported
      await page.reload()
      await expect(page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_imported")`)).toBeVisible()
    })

    test('should show progress during import', async () => {
      // Prepare large import file
      const importData = Array(10).fill(null).map((_, i) => ({
        hkey: `${TEST_TEMPLATE.prefix}__template`,
        rkey: `${TEST_TEMPLATE.prefix}_bulk_${i}`,
        subject: `Bulk Template ${i}`,
        template: `This is bulk template ${i}`,
        domain: 'US'
      }))
      
      // Click import button
      await page.click('[data-testid="import-templates-btn"]')
      
      // Upload file
      const fileInput = page.locator('input[type="file"]')
      await fileInput.setInputFiles({
        name: 'bulk_templates.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(importData))
      })
      
      // Verify progress indicator
      await expect(page.locator('[data-testid="import-progress"]')).toBeVisible()
      await expect(page.locator('[data-testid="import-progress"]')).toContainText('Importing')
      
      // Wait for completion
      await expect(page.locator('.v-snackbar:has-text("Import completed")')).toBeVisible({ timeout: 30000 })
    })
  })

  test.describe('Error Handling', () => {
    test('should handle 403 permission errors', async () => {
      // Mock 403 error for save operation
      await page.route('**/configuration/update', route => {
        route.fulfill({
          status: 403,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Permission denied' })
        })
      })
      
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Fill and save template
      await page.fill('[data-testid="template-subject-input"]', 'Test Subject')
      await page.fill('[data-testid="template-content-textarea"]', 'Test Content')
      await page.click('[data-testid="save-template-btn"]')
      
      // Verify error message
      await expect(page.locator('.v-snackbar:has-text("You do not have permission")')).toBeVisible()
    })

    test('should handle version conflicts', async () => {
      // Create template
      const template = await dataHelper.createTestTemplate(TEST_TEMPLATE)
      
      // Simulate another user updating the template
      await dataHelper.updateTemplateVersion(template.id)
      
      // Open edit dialog
      await page.reload()
      const templateRow = page.locator(`tr:has-text("${TEST_TEMPLATE.prefix}_${TEST_TEMPLATE.type}")`)
      await templateRow.locator('[data-testid="edit-template-btn"]').click()
      
      // Make changes and save
      await page.fill('[data-testid="template-subject-input"]', 'Conflicting Update')
      await page.click('[data-testid="save-template-btn"]')
      
      // Verify conflict error
      await expect(page.locator('.v-snackbar:has-text("version conflict")')).toBeVisible()
    })

    test('should handle network errors gracefully', async () => {
      // Simulate network error
      await page.route('**/configuration/load', route => route.abort())
      
      // Reload page
      await page.reload()
      
      // Verify error state
      await expect(page.locator('[data-testid="error-state"]:has-text("Failed to load templates")')).toBeVisible()
      
      // Verify retry button
      await expect(page.locator('[data-testid="retry-btn"]')).toBeVisible()
    })
  })

  test.describe('Domain Selection', () => {
    test('should filter templates by domain', async () => {
      // Create templates for different domains
      await dataHelper.createTestTemplate({ ...TEST_TEMPLATE, domain: 'US' })
      await dataHelper.createTestTemplate({ ...TEST_TEMPLATE, type: 'canadian', domain: 'CA' })
      await page.reload()
      
      // Select US domain filter
      await page.selectOption('[data-testid="domain-filter-select"]', 'US')
      
      // Verify only US templates shown
      const rows = await page.locator('.v-data-table tbody tr').count()
      const usRows = await page.locator('.v-data-table tbody tr:has-text("US")').count()
      expect(rows).toBe(usRows)
    })

    test('should require domain selection when domains available', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Fill form without domain
      await page.fill('[data-testid="template-subject-input"]', 'Test Subject')
      await page.fill('[data-testid="template-content-textarea"]', 'Test Content')
      
      // Try to save
      await page.click('[data-testid="save-template-btn"]')
      
      // Verify validation error
      await expect(page.locator('[data-testid="domain-error"]:has-text("Domain is required")')).toBeVisible()
    })
  })

  test.describe('Quick Actions', () => {
    test('should insert if statement', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Click if statement quick action
      await page.click('[data-testid="quick-insert-if"]')
      
      // Verify inserted
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      await expect(textarea).toHaveValue('<% if (condition) { %>\n  \n<% } %>')
    })

    test('should insert for loop', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Click for loop quick action
      await page.click('[data-testid="quick-insert-for"]')
      
      // Verify inserted
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      await expect(textarea).toHaveValue('<% array.forEach(item => { %>\n  \n<% }); %>')
    })

    test('should format template content', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Enter unformatted content
      await page.fill('[data-testid="template-content-textarea"]', 'Hello<%=name%>Welcome<%if(new){%>New User<%}%>')
      
      // Click format button
      await page.click('[data-testid="format-template-btn"]')
      
      // Verify formatted
      const textarea = page.locator('[data-testid="template-content-textarea"]')
      const formatted = await textarea.inputValue()
      expect(formatted).toContain('Hello <%= name %>')
      expect(formatted).toContain('Welcome <% if (new) { %>')
      expect(formatted).toContain('New User')
      expect(formatted).toContain('<% } %>')
    })
  })

  test.describe('Search and Filter', () => {
    test('should search templates by key', async () => {
      // Create multiple templates
      await dataHelper.createTestTemplate({ ...TEST_TEMPLATE, type: 'confirmation' })
      await dataHelper.createTestTemplate({ ...TEST_TEMPLATE, type: 'reminder' })
      await dataHelper.createTestTemplate({ ...TEST_TEMPLATE, type: 'notification' })
      await page.reload()
      
      // Search for specific template
      await page.fill('[data-testid="search-input"]', 'reminder')
      
      // Verify filtered results
      await expect(page.locator('.v-data-table tbody tr')).toHaveCount(1)
      await expect(page.locator('.v-data-table tbody tr:has-text("reminder")')).toBeVisible()
    })

    test('should clear search', async () => {
      // Search first
      await page.fill('[data-testid="search-input"]', 'nonexistent')
      await expect(page.locator('.v-data-table tbody tr')).toHaveCount(0)
      
      // Clear search
      await page.click('[data-testid="clear-search-btn"]')
      
      // Verify all templates shown
      const rows = await page.locator('.v-data-table tbody tr').count()
      expect(rows).toBeGreaterThan(0)
    })
  })

  test.describe('Performance', () => {
    test('should handle large template content efficiently', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Generate large template content (10KB)
      const largeContent = Array(100).fill(null).map((_, i) => 
        `<p>This is paragraph ${i} with variable <%= data.item${i} %></p>`
      ).join('\n')
      
      // Measure input performance
      const startTime = Date.now()
      await page.fill('[data-testid="template-content-textarea"]', largeContent)
      const inputTime = Date.now() - startTime
      
      // Should complete within reasonable time
      expect(inputTime).toBeLessThan(2000) // 2 seconds
      
      // Verify validation still works
      await page.waitForTimeout(600) // Debounce
      await expect(page.locator('[data-testid="template-valid-icon"]')).toBeVisible()
    })

    test('should load large template list efficiently', async () => {
      // Create 50 templates
      const templates = Array(50).fill(null).map((_, i) => ({
        ...TEST_TEMPLATE,
        type: `bulk_${i}`,
        subject: `Bulk Template ${i}`
      }))
      
      await Promise.all(templates.map(t => dataHelper.createTestTemplate(t)))
      
      // Measure load time
      const startTime = Date.now()
      await page.reload()
      await page.waitForSelector('.v-data-table tbody tr')
      const loadTime = Date.now() - startTime
      
      // Should load within reasonable time
      expect(loadTime).toBeLessThan(3000) // 3 seconds
      
      // Verify all templates loaded
      const rows = await page.locator('.v-data-table tbody tr').count()
      expect(rows).toBe(50)
    })
  })

  test.describe('Accessibility', () => {
    test('should be keyboard navigable', async () => {
      // Tab through main controls
      await page.keyboard.press('Tab') // Skip to main content
      await page.keyboard.press('Tab') // Focus search
      await expect(page.locator('[data-testid="search-input"]')).toBeFocused()
      
      await page.keyboard.press('Tab') // Focus create button
      await expect(page.locator('[data-testid="create-template-btn"]')).toBeFocused()
      
      // Open dialog with keyboard
      await page.keyboard.press('Enter')
      await expect(page.locator('.v-dialog--active')).toBeVisible()
      
      // Navigate through form fields
      await page.keyboard.press('Tab') // Focus first field
      await expect(page.locator('[data-testid="template-prefix-select"]')).toBeFocused()
    })

    test('should announce errors to screen readers', async () => {
      // Open create dialog
      await page.click('[data-testid="create-template-btn"]')
      
      // Enter invalid template
      await page.fill('[data-testid="template-content-textarea"]', 'Invalid <%= syntax')
      await page.waitForTimeout(600)
      
      // Check for ARIA live region
      const errorRegion = page.locator('[aria-live="polite"]:has-text("Template error")')
      await expect(errorRegion).toBeVisible()
    })

    test('should have proper ARIA labels', async () => {
      // Check main controls
      await expect(page.locator('[data-testid="search-input"]')).toHaveAttribute('aria-label', 'Search templates')
      await expect(page.locator('[data-testid="create-template-btn"]')).toHaveAttribute('aria-label', 'Create new template')
      
      // Check table
      await expect(page.locator('.v-data-table')).toHaveAttribute('role', 'table')
      await expect(page.locator('.v-data-table th')).toHaveAttribute('role', 'columnheader')
    })
  })

  test.describe('Theme Support', () => {
    test('should work in all HALO themes', async () => {
      const themes = ['dawn', 'night', 'nexus', 'legacy']
      
      for (const theme of themes) {
        // Switch theme
        await page.evaluate((themeName) => {
          document.documentElement.setAttribute('data-theme', themeName)
        }, theme)
        
        // Verify UI elements are visible and functional
        await expect(page.locator('[data-testid="email-templates-header"]')).toBeVisible()
        await expect(page.locator('[data-testid="create-template-btn"]')).toBeVisible()
        await expect(page.locator('.v-data-table')).toBeVisible()
        
        // Test create dialog in theme
        await page.click('[data-testid="create-template-btn"]')
        await expect(page.locator('.v-dialog--active')).toBeVisible()
        await page.keyboard.press('Escape')
      }
    })
  })
})

// Test helper for template operations
export class EmailTemplateHelper {
  constructor(private page: Page) {}

  async createTemplate(data: typeof TEST_TEMPLATE) {
    await this.page.click('[data-testid="create-template-btn"]')
    await this.page.waitForSelector('.v-dialog--active')
    
    if (data.prefix) {
      await this.page.selectOption('[data-testid="template-prefix-select"]', data.prefix)
    }
    
    await this.page.fill('[data-testid="template-type-input"]', data.type)
    await this.page.fill('[data-testid="template-subject-input"]', data.subject)
    await this.page.fill('[data-testid="template-content-textarea"]', data.template)
    
    if (data.domain) {
      await this.page.selectOption('[data-testid="template-domain-select"]', data.domain)
    }
    
    await this.page.click('[data-testid="save-template-btn"]')
    await this.page.waitForSelector('.v-snackbar:has-text("success")')
  }

  async editTemplate(key: string, updates: Partial<typeof TEST_TEMPLATE>) {
    const row = this.page.locator(`tr:has-text("${key}")`)
    await row.locator('[data-testid="edit-template-btn"]').click()
    await this.page.waitForSelector('.v-dialog--active')
    
    if (updates.subject) {
      await this.page.fill('[data-testid="template-subject-input"]', updates.subject)
    }
    
    if (updates.template) {
      await this.page.fill('[data-testid="template-content-textarea"]', updates.template)
    }
    
    await this.page.click('[data-testid="save-template-btn"]')
    await this.page.waitForSelector('.v-snackbar:has-text("success")')
  }

  async deleteTemplate(key: string) {
    const row = this.page.locator(`tr:has-text("${key}")`)
    await row.locator('[data-testid="delete-template-btn"]').click()
    await this.page.click('.v-dialog--active button:has-text("Delete")')
    await this.page.waitForSelector('.v-snackbar:has-text("success")')
  }
}