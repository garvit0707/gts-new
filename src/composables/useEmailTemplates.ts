import { ref, computed } from 'vue'
import { useConfigurationApi } from '~/composables/api'

interface TemplateValidationResult {
  valid: boolean
  error: string | null
}

interface TemplateRenderResult {
  success: boolean
  content: string
  error: string | null
}

interface ImportValidationResult {
  valid: boolean
  errors: string[]
}

interface ApiResult<T> {
  success: boolean
  data?: T
  error?: string
}

export const useEmailTemplates = () => {
  const { doLoadConfiguration, doUpdateConfiguration } = useConfigurationApi()
  
  // Template validation
  const validateTemplate = (template: string): TemplateValidationResult => {
    try {
      // Basic EJS tag validation
      const openTags = (template.match(/<%/g) || []).length
      const closeTags = (template.match(/%>/g) || []).length
      
      if (openTags !== closeTags) {
        return {
          valid: false,
          error: 'Could not find matching close tag for "%>"'
        }
      }
      
      // Try to parse with a mock render
      if (typeof ejs !== 'undefined' && ejs.render) {
        ejs.render(template, getMockData('default'))
      }
      
      return {
        valid: true,
        error: null
      }
    } catch (error: any) {
      return {
        valid: false,
        error: error.message || 'Invalid template syntax'
      }
    }
  }
  
  // Template rendering with mock data
  const renderTemplate = (template: string, data?: any): TemplateRenderResult => {
    try {
      const mockData = data || getMockData('default')
      const rendered = ejs.render(template, mockData)
      
      return {
        success: true,
        content: rendered,
        error: null
      }
    } catch (error: any) {
      return {
        success: false,
        content: '',
        error: error.message || 'Failed to render template'
      }
    }
  }
  
  // Format template content
  const formatTemplateContent = (content: string): string => {
    // Add spaces around EJS tags
    let formatted = content
      .replace(/<%=/g, '<%= ')
      .replace(/<%(?!=)/g, '<% ')
      .replace(/%>/g, ' %>')
      // Clean up multiple spaces
      .replace(/\s+%>/g, ' %>')
      .replace(/<%\s+/g, '<% ')
      .replace(/<%=\s+/g, '<%= ')
      // Fix common patterns
      .replace(/\s*{\s*%>/g, ' { %>')
      .replace(/<%\s*}\s*/g, '<% } ')
      .replace(/\)\s*{\s*%>/g, ') { %>')
      .replace(/<%\s*}\s*\)\s*;/g, '<% }); ')
    
    return formatted
  }
  
  // Extract variables from template
  const extractVariables = (template: string): string[] => {
    const variablePattern = /<%=\s*([^%>]+?)\s*%>/g
    const variables = new Set<string>()
    
    let match
    while ((match = variablePattern.exec(template)) !== null) {
      const variable = match[1].trim()
      variables.add(variable)
    }
    
    return Array.from(variables).sort()
  }
  
  // Get template variables by type
  const getTemplateVariables = (templateType: string): string[] => {
    const variableMap: Record<string, string[]> = {
      appointment: [
        'applicant.firstName',
        'applicant.lastName',
        'applicant.email',
        'applicant.phone',
        'appointment.date',
        'appointment.time',
        'appointment.location',
        'appointment.type',
        'appointment.requiresDocuments',
        'appointment.documents',
        'company.name',
        'company.address',
        'company.phone',
        'company.email'
      ],
      shipping: [
        'tracking.number',
        'tracking.carrier',
        'tracking.estimatedDelivery',
        'package.description',
        'package.weight',
        'package.dimensions',
        'recipient.name',
        'recipient.address',
        'company.name',
        'company.phone'
      ],
      notification: [
        'user.name',
        'user.email',
        'notification.type',
        'notification.message',
        'notification.date',
        'company.name',
        'company.supportEmail'
      ],
      default: [
        'user.name',
        'user.email',
        'company.name',
        'date',
        'time'
      ]
    }
    
    return variableMap[templateType] || variableMap.default
  }
  
  // Get mock data for template testing
  const getMockData = (templateType: string) => {
    const baseData = {
      company: {
        name: 'GTS Admin System',
        address: '123 Main St, City, State 12345',
        phone: '+1-800-123-4567',
        email: 'info@gtsadmin.com',
        supportEmail: 'support@gtsadmin.com'
      },
      date: '2024-03-15',
      time: '10:00 AM'
    }
    
    const typeSpecificData: Record<string, any> = {
      appointment: {
        applicant: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1234567890'
        },
        appointment: {
          date: '2024-03-15',
          time: '10:00 AM',
          location: 'Main Office',
          type: 'Interview',
          requiresDocuments: true,
          documents: ['ID', 'Insurance Card', 'Referral Letter']
        }
      },
      shipping: {
        tracking: {
          number: 'TRK123456789',
          carrier: 'FedEx',
          estimatedDelivery: '2024-03-20'
        },
        package: {
          description: 'Electronics',
          weight: '2.5 lbs',
          dimensions: '12x8x6 inches'
        },
        recipient: {
          name: 'Jane Smith',
          address: '456 Oak St, City, State 54321'
        }
      },
      notification: {
        user: {
          name: 'John Doe',
          email: 'john.doe@example.com'
        },
        notification: {
          type: 'System Update',
          message: 'System maintenance scheduled',
          date: '2024-03-15'
        }
      },
      default: {
        user: {
          name: 'John Doe',
          email: 'john.doe@example.com'
        }
      }
    }
    
    return {
      ...baseData,
      ...(typeSpecificData[templateType] || typeSpecificData.default)
    }
  }
  
  // Get quick snippet
  const getQuickSnippet = (type: string): string => {
    const snippets: Record<string, string> = {
      'if': '<% if (condition) { %>\n  \n<% } %>',
      'if-else': '<% if (condition) { %>\n  \n<% } else { %>\n  \n<% } %>',
      'for': '<% array.forEach(item => { %>\n  \n<% }); %>',
      'variable': '<%= variable %>',
      'comment': '<%# This is a comment %>'
    }
    
    return snippets[type] || ''
  }
  
  // Calculate line and column from cursor position
  const getLineAndColumn = (text: string, position: number) => {
    const lines = text.substring(0, position).split('\n')
    const line = lines.length
    const column = lines[lines.length - 1].length + 1
    
    return { line, column }
  }
  
  // Prepare templates for export
  const prepareExport = (templates: any[]): any[] => {
    return templates.map(template => {
      const { version, updatedAt, updatedBy, ...exportData } = template
      return exportData
    })
  }
  
  // Validate import data
  const validateImport = (data: any[]): ImportValidationResult => {
    const errors: string[] = []
    const requiredFields = ['hkey', 'rkey', 'subject', 'template', 'domain']
    
    if (!Array.isArray(data)) {
      errors.push('Import data must be an array')
      return { valid: false, errors }
    }
    
    data.forEach((item, index) => {
      requiredFields.forEach(field => {
        if (!item[field]) {
          errors.push(`Item ${index + 1}: Missing required field "${field}"`)
        }
      })
    })
    
    return {
      valid: errors.length === 0,
      errors
    }
  }
  
  // Check if template has changed
  const hasTemplateChanged = (original: any, current: any): boolean => {
    const editableFields = ['subject', 'template', 'domain']
    
    for (const field of editableFields) {
      if (original[field] !== current[field]) {
        return true
      }
    }
    
    return false
  }
  
  // API integration helpers
  const loadTemplates = async (prefix: string, domain?: string): Promise<ApiResult<any[]>> => {
    try {
      const hkey = `${prefix}__template`
      const response = await doLoadConfiguration(hkey, domain || '')
      
      return {
        success: true,
        data: response.data
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to load templates'
      }
    }
  }
  
  const saveTemplate = async (template: any): Promise<ApiResult<boolean>> => {
    try {
      const response = await doUpdateConfiguration(template)
      
      return {
        success: true,
        data: response.data
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to save template'
      }
    }
  }
  
  return {
    // Validation
    validateTemplate,
    renderTemplate,
    
    // Formatting
    formatTemplateContent,
    
    // Variable helpers
    extractVariables,
    getTemplateVariables,
    getMockData,
    
    // Snippets
    getQuickSnippet,
    
    // Cursor helpers
    getLineAndColumn,
    
    // Import/Export
    prepareExport,
    validateImport,
    
    // Change detection
    hasTemplateChanged,
    
    // API integration
    loadTemplates,
    saveTemplate
  }
}