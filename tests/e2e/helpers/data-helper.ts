import { randomUUID } from 'crypto'

interface TestTemplate {
  id?: string
  prefix: string
  type: string
  subject: string
  template: string
  domain: string
}

interface ConfigurationRecord {
  hkey: string
  rkey: string
  subject: string
  template: string
  domain: string
  version?: number
  updatedAt?: string
  updatedBy?: string
}

export class DataHelper {
  private testTemplates: Map<string, ConfigurationRecord> = new Map()
  private apiBaseUrl: string

  constructor(apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api') {
    this.apiBaseUrl = apiBaseUrl
  }

  async createTestTemplate(template: TestTemplate): Promise<ConfigurationRecord> {
    const id = template.id || randomUUID()
    const record: ConfigurationRecord = {
      hkey: `${template.prefix}__template`,
      rkey: `${template.prefix}_${template.type}`,
      subject: template.subject,
      template: template.template,
      domain: template.domain,
      version: 1,
      updatedAt: new Date().toISOString(),
      updatedBy: 'admin@example.com'
    }

    // Store in test data map
    this.testTemplates.set(id, record)

    // In a real implementation, this would call the API
    // For now, we'll mock the creation
    await this.mockApiCall('/configuration/update', {
      method: 'POST',
      body: JSON.stringify({ record })
    })

    return { ...record, id }
  }

  async updateTemplateVersion(templateId: string): Promise<void> {
    const template = this.testTemplates.get(templateId)
    if (!template) {
      throw new Error(`Template ${templateId} not found`)
    }

    // Simulate another user updating the template
    template.version = (template.version || 1) + 1
    template.updatedAt = new Date().toISOString()
    template.updatedBy = 'other-user@example.com'

    await this.mockApiCall('/configuration/update', {
      method: 'POST',
      body: JSON.stringify({ record: template })
    })
  }

  async cleanupTestTemplates(): Promise<void> {
    // Clean up all test templates created during tests
    for (const [id, template] of this.testTemplates) {
      try {
        await this.deleteTemplate(id)
      } catch (error) {
        console.warn(`Failed to cleanup template ${id}:`, error)
      }
    }
    this.testTemplates.clear()
  }

  async deleteTemplate(templateId: string): Promise<void> {
    const template = this.testTemplates.get(templateId)
    if (!template) {
      return
    }

    await this.mockApiCall('/configuration/delete', {
      method: 'DELETE',
      body: JSON.stringify({
        hkey: template.hkey,
        rkey: template.rkey
      })
    })

    this.testTemplates.delete(templateId)
  }

  async generateBulkTemplates(count: number, prefix = 'test'): Promise<ConfigurationRecord[]> {
    const templates: ConfigurationRecord[] = []
    
    for (let i = 0; i < count; i++) {
      const template = await this.createTestTemplate({
        prefix,
        type: `bulk_${i}`,
        subject: `Bulk Template ${i}`,
        template: `This is bulk template number ${i}`,
        domain: i % 2 === 0 ? 'US' : 'CA'
      })
      templates.push(template)
    }

    return templates
  }

  async createImportFile(templates: Partial<ConfigurationRecord>[]): Promise<Buffer> {
    const importData = templates.map(t => ({
      hkey: t.hkey || 'test__template',
      rkey: t.rkey || `test_${randomUUID()}`,
      subject: t.subject || 'Test Subject',
      template: t.template || 'Test Template',
      domain: t.domain || 'US',
      ...t
    }))

    return Buffer.from(JSON.stringify(importData, null, 2))
  }

  async mockTemplateData(): Promise<void> {
    // Create some default test templates
    const defaultTemplates = [
      {
        prefix: 'appointment',
        type: 'confirmation',
        subject: 'Appointment Confirmation',
        template: 'Your appointment is confirmed for <%= appointment.date %>',
        domain: 'US'
      },
      {
        prefix: 'appointment',
        type: 'reminder',
        subject: 'Appointment Reminder',
        template: 'This is a reminder for your appointment on <%= appointment.date %>',
        domain: 'US'
      },
      {
        prefix: 'shipping',
        type: 'notification',
        subject: 'Shipping Update',
        template: 'Your package has been shipped. Tracking: <%= tracking.number %>',
        domain: 'US'
      }
    ]

    for (const template of defaultTemplates) {
      await this.createTestTemplate(template)
    }
  }

  // Mock API call helper (replace with actual API calls in real implementation)
  private async mockApiCall(endpoint: string, options: RequestInit): Promise<any> {
    // In real implementation, this would make actual API calls
    // For testing, we'll simulate successful responses
    console.log(`Mock API call to ${endpoint}`, options)
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    return { success: true }
  }

  // Helper to generate mock template variables
  getMockVariables() {
    return {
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
      },
      company: {
        name: 'GTS Admin System',
        address: '123 Main St, City, State 12345',
        phone: '+1-800-123-4567',
        email: 'info@gtsadmin.com'
      },
      tracking: {
        number: 'TRK123456789',
        carrier: 'FedEx',
        estimatedDelivery: '2024-03-20'
      }
    }
  }

  // Helper to generate invalid template content for testing
  getInvalidTemplates() {
    return [
      {
        name: 'Unclosed tag',
        content: 'Hello <%= user.name',
        expectedError: 'unexpected end of template'
      },
      {
        name: 'Invalid syntax',
        content: 'Hello <% if (user { %>',
        expectedError: 'Unexpected token'
      },
      {
        name: 'Undefined variable',
        content: 'Hello <%= undefinedVar.property %>',
        expectedError: 'Cannot read properties of undefined'
      },
      {
        name: 'Invalid loop',
        content: '<% for item in items %>',
        expectedError: 'Unexpected identifier'
      }
    ]
  }

  // Helper to generate large template content for performance testing
  generateLargeTemplate(sizeInKB: number): string {
    const paragraphCount = Math.floor(sizeInKB * 10) // Rough estimate
    const paragraphs: string[] = []
    
    for (let i = 0; i < paragraphCount; i++) {
      paragraphs.push(`
<p>This is paragraph ${i} with some content and a variable: <%= data.item${i} %></p>
<% if (data.condition${i}) { %>
  <p>Conditional content for item ${i}: <%= data.conditionalValue${i} %></p>
<% } %>
      `.trim())
    }
    
    return paragraphs.join('\n\n')
  }
}