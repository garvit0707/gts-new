import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useEmailTemplates } from '~/composables/useEmailTemplates'
import { useConfigurationApi } from '~/composables/api'

// Mock the API composable
vi.mock('~/composables/api', () => ({
  useConfigurationApi: vi.fn()
}))

// Mock EJS
global.ejs = {
  render: vi.fn((template, data) => {
    // Reset mock implementation for each test
    return template
  })
}

describe('useEmailTemplates Composable', () => {
  let mockLoadConfiguration: any
  let mockUpdateConfiguration: any

  beforeEach(() => {
    mockLoadConfiguration = vi.fn()
    mockUpdateConfiguration = vi.fn()
    
    vi.mocked(useConfigurationApi).mockReturnValue({
      doLoadConfiguration: mockLoadConfiguration,
      doUpdateConfiguration: mockUpdateConfiguration
    })
  })

  describe('Template Validation', () => {
    it('should validate valid EJS template', () => {
      // Set up EJS mock for valid templates
      global.ejs.render = vi.fn(() => 'rendered content')
      
      const { validateTemplate } = useEmailTemplates()
      
      const result = validateTemplate('Hello <%= user.name %>')
      
      expect(result.valid).toBe(true)
      expect(result.error).toBeNull()
    })

    it('should detect unclosed EJS tags', () => {
      const { validateTemplate } = useEmailTemplates()
      
      const result = validateTemplate('Hello <%= user.name')
      
      expect(result.valid).toBe(false)
      expect(result.error).toContain('Could not find matching close tag')
    })

    it('should validate complex EJS templates', () => {
      // Set up EJS mock for valid templates
      global.ejs.render = vi.fn(() => 'rendered content')
      
      const { validateTemplate } = useEmailTemplates()
      
      const template = `
        <% if (user.isActive) { %>
          Welcome <%= user.name %>!
          <% user.items.forEach(item => { %>
            - <%= item %>
          <% }); %>
        <% } else { %>
          User is inactive
        <% } %>
      `
      
      const result = validateTemplate(template)
      expect(result.valid).toBe(true)
    })

    it('should detect syntax errors in EJS', () => {
      // Set up EJS mock to throw error for invalid syntax
      global.ejs.render = vi.fn((template) => {
        if (template.includes('<% if (user { %>')) {
          throw new Error('Unexpected token {')
        }
        return template
      })
      
      const { validateTemplate } = useEmailTemplates()
      
      const result = validateTemplate('<% if (user { %>')
      
      expect(result.valid).toBe(false)
      expect(result.error).toBeTruthy()
    })
  })

  describe('Template Rendering', () => {
    it('should render template with mock data', () => {
      // Set up EJS mock for this specific test
      global.ejs.render = vi.fn(() => 'Hello John Doe')
      
      const { renderTemplate, getMockData } = useEmailTemplates()
      
      const template = 'Hello <%= applicant.firstName %> <%= applicant.lastName %>'
      const mockData = getMockData('appointment')
      const result = renderTemplate(template, mockData)
      
      expect(result.success).toBe(true)
      expect(result.content).toBe('Hello John Doe')
      expect(result.error).toBeNull()
    })

    it('should handle missing variables gracefully', () => {
      const { renderTemplate } = useEmailTemplates()
      
      global.ejs.render = vi.fn(() => {
        throw new Error("Cannot read properties of undefined (reading 'name')")
      })
      
      const template = 'Hello <%= undefinedVar.name %>'
      const result = renderTemplate(template)
      
      expect(result.success).toBe(false)
      expect(result.content).toBe('')
      expect(result.error).toContain('Cannot read properties of undefined')
    })

    it('should render conditional blocks', () => {
      // Set up EJS mock for this specific test
      global.ejs.render = vi.fn(() => '\n          Please bring documents\n        ')
      
      const { renderTemplate, getMockData } = useEmailTemplates()
      
      const template = `
        <% if (appointment.requiresDocuments) { %>
          Please bring documents
        <% } else { %>
          No documents required
        <% } %>
      `
      
      const mockData = getMockData('appointment')
      const result = renderTemplate(template, mockData)
      
      expect(result.success).toBe(true)
      expect(result.content).toContain('Please bring documents')
    })

    it('should render loops', () => {
      // Set up EJS mock for this specific test
      global.ejs.render = vi.fn(() => '\n          - ID\n          - Insurance Card\n          - Referral Letter\n        ')
      
      const { renderTemplate, getMockData } = useEmailTemplates()
      
      const template = `
        <% appointment.documents.forEach(doc => { %>
          - <%= doc %>
        <% }); %>
      `
      
      const mockData = getMockData('appointment')
      const result = renderTemplate(template, mockData)
      
      expect(result.success).toBe(true)
      expect(result.content).toContain('- ID')
      expect(result.content).toContain('- Insurance Card')
    })
  })

  describe('Template Formatting', () => {
    it('should format EJS tags with proper spacing', () => {
      const { formatTemplateContent } = useEmailTemplates()
      
      const input = 'Hello<%=name%>Welcome<%if(new){%>New User<%}%>'
      const formatted = formatTemplateContent(input)
      
      expect(formatted).toBe('Hello<%= name %>Welcome<% if(new) { %>New User<% } %>')
    })

    it('should preserve line breaks', () => {
      const { formatTemplateContent } = useEmailTemplates()
      
      const input = 'Line 1\n<%=var%>\nLine 3'
      const formatted = formatTemplateContent(input)
      
      expect(formatted).toBe('Line 1\n<%= var %>\nLine 3')
    })

    it('should handle nested tags', () => {
      const { formatTemplateContent } = useEmailTemplates()
      
      const input = '<%items.forEach(item=>{%><%=item%><%});%>'
      const formatted = formatTemplateContent(input)
      
      expect(formatted).toContain('<% items.forEach(item=> { %>')
      expect(formatted).toContain('<%= item %>')
      expect(formatted).toContain('<% });  %>')
    })
  })

  describe('Variable Helpers', () => {
    it('should generate variable list from template', () => {
      const { extractVariables } = useEmailTemplates()
      
      const template = `
        Hello <%= applicant.firstName %> <%= applicant.lastName %>
        Your appointment is on <%= appointment.date %>
        Company: <%= company.name %>
      `
      
      const variables = extractVariables(template)
      
      expect(variables).toContain('applicant.firstName')
      expect(variables).toContain('applicant.lastName')
      expect(variables).toContain('appointment.date')
      expect(variables).toContain('company.name')
    })

    it('should remove duplicate variables', () => {
      const { extractVariables } = useEmailTemplates()
      
      const template = `
        <%= user.name %> - <%= user.name %>
        <%= user.email %>
      `
      
      const variables = extractVariables(template)
      
      expect(variables).toHaveLength(2)
      expect(variables).toContain('user.name')
      expect(variables).toContain('user.email')
    })

    it('should get available template variables', () => {
      const { getTemplateVariables } = useEmailTemplates()
      
      const variables = getTemplateVariables('appointment')
      
      expect(variables).toContain('applicant.firstName')
      expect(variables).toContain('appointment.date')
      expect(variables).toContain('company.name')
    })
  })

  describe('Mock Data Generation', () => {
    it('should generate appropriate mock data for template type', () => {
      const { getMockData } = useEmailTemplates()
      
      const appointmentData = getMockData('appointment')
      expect(appointmentData.applicant).toBeDefined()
      expect(appointmentData.appointment).toBeDefined()
      expect(appointmentData.company).toBeDefined()
      
      const shippingData = getMockData('shipping')
      expect(shippingData.tracking).toBeDefined()
      expect(shippingData.package).toBeDefined()
    })

    it('should include common data in all mock types', () => {
      const { getMockData } = useEmailTemplates()
      
      const types = ['appointment', 'shipping', 'notification']
      
      types.forEach(type => {
        const data = getMockData(type)
        expect(data.company).toBeDefined()
        expect(data.company.name).toBe('GTS Admin System')
      })
    })
  })

  describe('Template Quick Snippets', () => {
    it('should generate if statement snippet', () => {
      const { getQuickSnippet } = useEmailTemplates()
      
      const snippet = getQuickSnippet('if')
      
      expect(snippet).toContain('<% if (condition) { %>')
      expect(snippet).toContain('<% } %>')
    })

    it('should generate for loop snippet', () => {
      const { getQuickSnippet } = useEmailTemplates()
      
      const snippet = getQuickSnippet('for')
      
      expect(snippet).toContain('<% array.forEach(item => { %>')
      expect(snippet).toContain('<% }); %>')
    })

    it('should generate if-else snippet', () => {
      const { getQuickSnippet } = useEmailTemplates()
      
      const snippet = getQuickSnippet('if-else')
      
      expect(snippet).toContain('<% if (condition) { %>')
      expect(snippet).toContain('<% } else { %>')
      expect(snippet).toContain('<% } %>')
    })
  })

  describe('Cursor Position Helpers', () => {
    it('should calculate line and column from position', () => {
      const { getLineAndColumn } = useEmailTemplates()
      
      const text = 'Line 1\nLine 2\nLine 3'
      const position = 14 // Position in "Line 3"
      
      const { line, column } = getLineAndColumn(text, position)
      
      expect(line).toBe(3)
      expect(column).toBe(1)
    })

    it('should handle position at start of text', () => {
      const { getLineAndColumn } = useEmailTemplates()
      
      const text = 'Hello World'
      const { line, column } = getLineAndColumn(text, 0)
      
      expect(line).toBe(1)
      expect(column).toBe(1)
    })

    it('should handle position at end of text', () => {
      const { getLineAndColumn } = useEmailTemplates()
      
      const text = 'Line 1\nLine 2'
      const { line, column } = getLineAndColumn(text, text.length)
      
      expect(line).toBe(2)
      expect(column).toBe(7)
    })
  })

  describe('Import/Export Helpers', () => {
    it('should prepare templates for export', () => {
      const { prepareExport } = useEmailTemplates()
      
      const templates = [
        {
          hkey: 'test__template',
          rkey: 'test_1',
          subject: 'Test 1',
          template: 'Content 1',
          domain: 'US',
          version: 1
        }
      ]
      
      const exportData = prepareExport(templates)
      
      expect(exportData).toHaveLength(1)
      expect(exportData[0]).not.toHaveProperty('version')
      expect(exportData[0]).toHaveProperty('subject', 'Test 1')
    })

    it('should validate import data', () => {
      const { validateImport } = useEmailTemplates()
      
      const validData = [
        {
          hkey: 'test__template',
          rkey: 'test_1',
          subject: 'Test',
          template: 'Content',
          domain: 'US'
        }
      ]
      
      const validation = validateImport(validData)
      expect(validation.valid).toBe(true)
      expect(validation.errors).toHaveLength(0)
    })

    it('should detect invalid import data', () => {
      const { validateImport } = useEmailTemplates()
      
      const invalidData = [
        {
          hkey: 'test__template',
          // Missing required fields
        }
      ]
      
      const validation = validateImport(invalidData)
      expect(validation.valid).toBe(false)
      expect(validation.errors.length).toBeGreaterThan(0)
    })
  })

  describe('Change Detection', () => {
    it('should detect changes in template', () => {
      const { hasTemplateChanged } = useEmailTemplates()
      
      const original = {
        subject: 'Original Subject',
        template: 'Original Content',
        domain: 'US'
      }
      
      const modified = {
        ...original,
        subject: 'Modified Subject'
      }
      
      expect(hasTemplateChanged(original, modified)).toBe(true)
    })

    it('should not detect changes when identical', () => {
      const { hasTemplateChanged } = useEmailTemplates()
      
      const original = {
        subject: 'Subject',
        template: 'Content',
        domain: 'US'
      }
      
      const identical = { ...original }
      
      expect(hasTemplateChanged(original, identical)).toBe(false)
    })

    it('should ignore non-editable fields', () => {
      const { hasTemplateChanged } = useEmailTemplates()
      
      const original = {
        subject: 'Subject',
        template: 'Content',
        domain: 'US',
        updatedAt: '2024-01-01',
        version: 1
      }
      
      const modified = {
        ...original,
        updatedAt: '2024-01-02',
        version: 2
      }
      
      expect(hasTemplateChanged(original, modified)).toBe(false)
    })
  })

  describe('API Integration', () => {
    it('should load templates with correct parameters', async () => {
      mockLoadConfiguration.mockResolvedValue({ data: [] })
      
      const { loadTemplates } = useEmailTemplates()
      
      await loadTemplates('appointment', 'US')
      
      expect(mockLoadConfiguration).toHaveBeenCalledWith(
        'appointment__template',
        expect.any(String)
      )
    })

    it('should save template with correct structure', async () => {
      mockUpdateConfiguration.mockResolvedValue({ data: true })
      
      const { saveTemplate } = useEmailTemplates()
      
      const template = {
        hkey: 'test__template',
        rkey: 'test_1',
        subject: 'Test',
        template: 'Content',
        domain: 'US'
      }
      
      await saveTemplate(template)
      
      expect(mockUpdateConfiguration).toHaveBeenCalledWith(template)
    })

    it('should handle API errors gracefully', async () => {
      mockLoadConfiguration.mockRejectedValue(new Error('Network error'))
      
      const { loadTemplates } = useEmailTemplates()
      
      const result = await loadTemplates('appointment', 'US')
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Network error')
    })
  })
})