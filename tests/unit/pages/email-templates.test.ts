import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import { createPinia, setActivePinia } from 'pinia'
import EmailTemplates from '~/pages/email-templates.vue'
import { useAuthStore } from '~/stores/auth'
import { useConfigurationApi } from '~/composables/api'
import { nextTick } from 'vue'

// Mock the API composable
vi.mock('~/composables/api', () => ({
  useConfigurationApi: vi.fn(() => ({
    doLoadConfiguration: vi.fn(),
    doUpdateConfiguration: vi.fn()
  }))
}))

// Mock luxon
vi.mock('luxon', () => ({
  DateTime: {
    fromISO: vi.fn((date) => ({
      toLocaleString: vi.fn(() => '2024-01-01 12:00 PM')
    }))
  }
}))

// Mock EJS
global.ejs = {
  render: vi.fn((template, data) => {
    // Simple mock implementation
    return template.replace(/<%= (.*?) %>/g, (match, path) => {
      const keys = path.trim().split('.')
      let value = data
      for (const key of keys) {
        value = value?.[key]
      }
      return value || ''
    })
  })
}

describe('EmailTemplates Component', () => {
  let wrapper: VueWrapper<any>
  let vuetify: any
  let pinia: any
  let authStore: any
  let mockLoadConfiguration: any
  let mockUpdateConfiguration: any

  const mockTemplates = [
    {
      hkey: 'appointment__template',
      rkey: 'appointment_confirmation',
      subject: 'Appointment Confirmation',
      template: 'Your appointment is confirmed for <%= appointment.date %>',
      domain: 'US',
      updatedAt: '2024-01-01T12:00:00Z',
      updatedBy: 'admin@example.com',
      version: 1
    },
    {
      hkey: 'appointment__template',
      rkey: 'appointment_reminder',
      subject: 'Appointment Reminder',
      template: 'This is a reminder for your appointment on <%= appointment.date %>',
      domain: 'US',
      updatedAt: '2024-01-01T12:00:00Z',
      updatedBy: 'admin@example.com',
      version: 1
    }
  ]

  beforeEach(() => {
    // Create Vuetify instance
    vuetify = createVuetify()
    
    // Create Pinia instance
    pinia = createPinia()
    setActivePinia(pinia)
    
    // Setup auth store
    authStore = useAuthStore()
    authStore.user = {
      username: 'admin@example.com',
      email: 'admin@example.com',
      'cognito:groups': ['admin'],
      groups: ['admin']
    }
    authStore.isLoggedIn = true
    
    // Setup mock API functions
    mockLoadConfiguration = vi.fn().mockResolvedValue({ data: mockTemplates })
    mockUpdateConfiguration = vi.fn().mockResolvedValue({ data: true })
    
    vi.mocked(useConfigurationApi).mockReturnValue({
      doLoadConfiguration: mockLoadConfiguration,
      doUpdateConfiguration: mockUpdateConfiguration
    })
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.clearAllMocks()
  })

  const mountComponent = (options = {}) => {
    return mount(EmailTemplates, {
      global: {
        plugins: [vuetify, pinia],
        stubs: {
          'v-icon': true,
          'v-speed-dial': true,
          'NuxtIcon': true
        }
      },
      ...options
    })
  }

  describe('Component Initialization', () => {
    it('should mount successfully', async () => {
      wrapper = mountComponent()
      expect(wrapper.exists()).toBe(true)
    })

    it('should load templates on mount', async () => {
      wrapper = mountComponent()
      await nextTick()
      
      expect(mockLoadConfiguration).toHaveBeenCalled()
      expect(mockLoadConfiguration).toHaveBeenCalledWith(
        expect.stringContaining('__template'),
        expect.any(String)
      )
    })

    it('should display loaded templates in data table', async () => {
      wrapper = mountComponent()
      await nextTick()
      await wrapper.vm.$nextTick()
      
      const rows = wrapper.findAll('.v-data-table tbody tr')
      expect(rows).toHaveLength(mockTemplates.length)
    })

    it('should handle loading state', async () => {
      mockLoadConfiguration.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      
      wrapper = mountComponent()
      expect(wrapper.vm.loading).toBe(true)
      
      await new Promise(resolve => setTimeout(resolve, 150))
      expect(wrapper.vm.loading).toBe(false)
    })
  })

  describe('Template CRUD Operations', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should open dialog when creating new template', async () => {
      expect(wrapper.vm.dialog).toBe(false)
      
      await wrapper.vm.createItem()
      
      expect(wrapper.vm.dialog).toBe(true)
      expect(wrapper.vm.editedIndex).toBe(-1)
      expect(wrapper.vm.editedItem.subject).toBe('')
    })

    it('should open dialog with template data when editing', async () => {
      await wrapper.vm.editItem(mockTemplates[0])
      
      expect(wrapper.vm.dialog).toBe(true)
      expect(wrapper.vm.editedIndex).toBeGreaterThan(-1)
      expect(wrapper.vm.editedItem.subject).toBe(mockTemplates[0].subject)
      expect(wrapper.vm.editedItem.template).toBe(mockTemplates[0].template)
    })

    it('should save new template', async () => {
      await wrapper.vm.createItem()
      
      wrapper.vm.editedItem = {
        subject: 'New Template',
        template: 'This is a new template',
        domain: 'US'
      }
      wrapper.vm.prefix = { value: 'appointment' }
      wrapper.vm.editedItem.rkey = 'appointment_new'
      
      await wrapper.vm.save()
      
      expect(mockUpdateConfiguration).toHaveBeenCalledWith({
        hkey: 'appointment__template',
        rkey: 'appointment_new',
        subject: 'New Template',
        template: 'This is a new template',
        domain: 'US'
      })
    })

    it('should update existing template', async () => {
      await wrapper.vm.editItem(mockTemplates[0])
      
      wrapper.vm.editedItem.subject = 'Updated Subject'
      await wrapper.vm.save()
      
      expect(mockUpdateConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({
          subject: 'Updated Subject',
          version: mockTemplates[0].version
        })
      )
    })

    it('should handle save errors', async () => {
      mockUpdateConfiguration.mockRejectedValueOnce(new Error('Save failed'))
      
      await wrapper.vm.createItem()
      wrapper.vm.editedItem = {
        subject: 'Test',
        template: 'Test',
        domain: 'US'
      }
      
      await wrapper.vm.save()
      
      expect(wrapper.vm.snackbar).toBe(true)
      expect(wrapper.vm.snackbar_color).toBe('red')
    })

    it('should handle 403 permission errors', async () => {
      const error403 = new Error('Permission denied')
      error403.response = { status: 403 }
      mockUpdateConfiguration.mockRejectedValueOnce(error403)
      
      await wrapper.vm.save()
      
      expect(wrapper.vm.snackbar_message).toContain('do not have permission')
    })

    it('should handle version conflicts', async () => {
      const errorConflict = new Error('ConditionalCheckFailedException')
      mockUpdateConfiguration.mockRejectedValueOnce(errorConflict)
      
      await wrapper.vm.save()
      
      expect(wrapper.vm.snackbar_message).toContain('modified by another user')
    })
  })

  describe('Template Validation', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
      await wrapper.vm.createItem()
    })

    it('should validate EJS syntax', async () => {
      wrapper.vm.editedItem.template = 'Hello <%= user.name %>'
      await wrapper.vm.validateTemplate()
      
      expect(wrapper.vm.templateValid).toBe(true)
      expect(wrapper.vm.templateError).toBe(null)
    })

    it('should detect invalid EJS syntax', async () => {
      wrapper.vm.editedItem.template = 'Hello <%= user.name'
      await wrapper.vm.validateTemplate()
      
      expect(wrapper.vm.templateValid).toBe(false)
      expect(wrapper.vm.templateError).toBeTruthy()
      expect(wrapper.vm.templateError).toContain('Could not find matching close tag')
    })

    it('should debounce template validation', async () => {
      const validateSpy = vi.spyOn(wrapper.vm, 'validateTemplate')
      
      wrapper.vm.editedItem.template = 'Test 1'
      await new Promise(resolve => setTimeout(resolve, 100))
      
      wrapper.vm.editedItem.template = 'Test 2'
      await new Promise(resolve => setTimeout(resolve, 100))
      
      wrapper.vm.editedItem.template = 'Test 3'
      await new Promise(resolve => setTimeout(resolve, 600))
      
      // Should only be called once due to debouncing
      expect(validateSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('Template Preview', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
      await wrapper.vm.createItem()
    })

    it('should render template preview', async () => {
      wrapper.vm.editedItem.template = 'Hello <%= applicant.firstName %>'
      wrapper.vm.editorMode = 'preview'
      
      await wrapper.vm.renderPreview()
      
      expect(wrapper.vm.previewContent).toContain('Hello John')
      expect(wrapper.vm.previewError).toBe(null)
    })

    it('should handle preview errors', async () => {
      wrapper.vm.editedItem.template = 'Hello <%= undefinedVar.name %>'
      wrapper.vm.editorMode = 'preview'
      
      global.ejs.render = vi.fn(() => {
        throw new Error('Cannot read properties of undefined')
      })
      
      await wrapper.vm.renderPreview()
      
      expect(wrapper.vm.previewError).toBeTruthy()
      expect(wrapper.vm.previewContent).toBe('')
    })

    it('should switch between edit and preview modes', async () => {
      expect(wrapper.vm.editorMode).toBe('edit')
      
      wrapper.vm.editorMode = 'preview'
      await nextTick()
      
      expect(wrapper.vm.editorMode).toBe('preview')
      
      wrapper.vm.editorMode = 'edit'
      await nextTick()
      
      expect(wrapper.vm.editorMode).toBe('edit')
    })
  })

  describe('Variable Insertion', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
      await wrapper.vm.createItem()
      
      // Mock textarea element
      const mockTextarea = {
        value: 'Hello ',
        selectionStart: 6,
        selectionEnd: 6,
        focus: vi.fn(),
        setSelectionRange: vi.fn(),
        scrollTop: 0
      }
      
      wrapper.vm.$refs.templateTextarea = mockTextarea
    })

    it('should insert variable at cursor position', async () => {
      await wrapper.vm.insertVariable('applicant.firstName')
      
      expect(wrapper.vm.editedItem.template).toBe('Hello <%= applicant.firstName %>')
    })

    it('should insert text at cursor position', async () => {
      await wrapper.vm.insertText('World')
      
      expect(wrapper.vm.editedItem.template).toBe('Hello World')
    })

    it('should track cursor position', async () => {
      const mockTextarea = wrapper.vm.$refs.templateTextarea
      mockTextarea.value = 'Line 1\nLine 2\nLine 3'
      mockTextarea.selectionStart = 14 // Position on Line 2
      
      await wrapper.vm.updateCursorPosition()
      
      expect(wrapper.vm.cursorLine).toBe(2)
      expect(wrapper.vm.cursorColumn).toBeGreaterThan(0)
    })

    it('should insert quick snippets', async () => {
      await wrapper.vm.insertQuickSnippet('if')
      
      expect(wrapper.vm.editedItem.template).toContain('<% if (condition) { %>')
      expect(wrapper.vm.editedItem.template).toContain('<% } %>')
    })
  })

  describe('Change Detection', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should detect changes in edited item', async () => {
      await wrapper.vm.editItem(mockTemplates[0])
      
      expect(wrapper.vm.hasChanges).toBe(false)
      
      wrapper.vm.editedItem.subject = 'Modified Subject'
      wrapper.vm.checkForChanges()
      
      expect(wrapper.vm.hasChanges).toBe(true)
    })

    it('should enable save button only when changes exist', async () => {
      await wrapper.vm.editItem(mockTemplates[0])
      
      expect(wrapper.vm.canSave).toBe(false)
      
      wrapper.vm.editedItem.subject = 'Modified'
      wrapper.vm.checkForChanges()
      
      expect(wrapper.vm.canSave).toBe(true)
    })

    it('should require valid template and changes to save', async () => {
      await wrapper.vm.editItem(mockTemplates[0])
      
      wrapper.vm.editedItem.template = 'Invalid <%= syntax'
      wrapper.vm.templateValid = false
      wrapper.vm.hasChanges = true
      
      expect(wrapper.vm.canSave).toBe(false)
    })
  })

  describe('Import/Export Features', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should show import/export buttons for admin users', () => {
      expect(wrapper.vm.isAdmin).toBe(true)
      expect(wrapper.find('[data-testid="import-templates-btn"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="export-templates-btn"]').exists()).toBe(true)
    })

    it('should hide import/export for non-admin users', async () => {
      authStore.user['cognito:groups'] = ['user']
      await nextTick()
      
      expect(wrapper.vm.isAdmin).toBe(false)
    })

    it('should export selected records', async () => {
      const mockDownload = vi.fn()
      global.URL.createObjectURL = vi.fn(() => 'blob:test')
      global.document.createElement = vi.fn((tag) => {
        if (tag === 'a') {
          return {
            href: '',
            download: '',
            click: mockDownload,
            remove: vi.fn()
          }
        }
        return {}
      })
      
      wrapper.vm.selectedItems = [mockTemplates[0]]
      await wrapper.vm.exportRecords()
      
      expect(mockDownload).toHaveBeenCalled()
    })

    it('should import records from file', async () => {
      const importData = [
        {
          hkey: 'test__template',
          rkey: 'test_imported',
          subject: 'Imported Template',
          template: 'Imported content',
          domain: 'US'
        }
      ]
      
      const file = new File([JSON.stringify(importData)], 'import.json', {
        type: 'application/json'
      })
      
      await wrapper.vm.importRecords([file])
      
      expect(mockUpdateConfiguration).toHaveBeenCalled()
      expect(wrapper.vm.importProgress).toBe(100)
    })

    it('should handle import errors', async () => {
      const invalidFile = new File(['invalid json'], 'import.json', {
        type: 'application/json'
      })
      
      await wrapper.vm.importRecords([invalidFile])
      
      expect(wrapper.vm.snackbar).toBe(true)
      expect(wrapper.vm.snackbar_color).toBe('red')
    })
  })

  describe('Template Formatting', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
      await wrapper.vm.createItem()
    })

    it('should format template with proper spacing', async () => {
      wrapper.vm.editedItem.template = 'Hello<%=name%>Welcome<%if(new){%>New User<%}%>'
      
      await wrapper.vm.formatTemplate()
      
      expect(wrapper.vm.editedItem.template).toContain('Hello <%= name %>')
      expect(wrapper.vm.editedItem.template).toContain('Welcome <% if (new) { %>')
      expect(wrapper.vm.editedItem.template).toContain('<% } %>')
    })

    it('should preserve line breaks when formatting', async () => {
      wrapper.vm.editedItem.template = 'Line 1\n<%=var%>\nLine 3'
      
      await wrapper.vm.formatTemplate()
      
      expect(wrapper.vm.editedItem.template).toContain('Line 1\n<%= var %>\nLine 3')
    })
  })

  describe('Search and Filter', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should filter templates by search term', async () => {
      wrapper.vm.search = 'confirmation'
      await nextTick()
      
      const visibleItems = wrapper.vm.filteredItems
      expect(visibleItems).toHaveLength(1)
      expect(visibleItems[0].rkey).toContain('confirmation')
    })

    it('should filter by domain', async () => {
      wrapper.vm.items = [
        ...mockTemplates,
        { ...mockTemplates[0], domain: 'CA', rkey: 'ca_template' }
      ]
      
      wrapper.vm.selectedDomain = 'CA'
      await nextTick()
      
      const visibleItems = wrapper.vm.filteredItems
      expect(visibleItems).toHaveLength(1)
      expect(visibleItems[0].domain).toBe('CA')
    })

    it('should combine search and domain filters', async () => {
      wrapper.vm.items = [
        ...mockTemplates,
        { ...mockTemplates[0], domain: 'CA', rkey: 'ca_confirmation' }
      ]
      
      wrapper.vm.search = 'confirmation'
      wrapper.vm.selectedDomain = 'US'
      await nextTick()
      
      const visibleItems = wrapper.vm.filteredItems
      expect(visibleItems).toHaveLength(1)
      expect(visibleItems[0].domain).toBe('US')
      expect(visibleItems[0].rkey).toContain('confirmation')
    })
  })

  describe('Computed Properties', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should compute form title correctly', async () => {
      expect(wrapper.vm.formTitle).toBe('New Item')
      
      await wrapper.vm.editItem(mockTemplates[0])
      expect(wrapper.vm.formTitle).toBe('Edit Item')
    })

    it('should compute canSave correctly', async () => {
      await wrapper.vm.createItem()
      
      // No changes, invalid template
      expect(wrapper.vm.canSave).toBe(false)
      
      // Has changes, invalid template
      wrapper.vm.hasChanges = true
      wrapper.vm.templateValid = false
      expect(wrapper.vm.canSave).toBe(false)
      
      // Has changes, valid template
      wrapper.vm.templateValid = true
      expect(wrapper.vm.canSave).toBe(true)
    })

    it('should compute isAdmin correctly', () => {
      expect(wrapper.vm.isAdmin).toBe(true)
      
      authStore.user['cognito:groups'] = ['user']
      expect(wrapper.vm.isAdmin).toBe(false)
    })
  })

  describe('Watchers', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should reload items when prefix changes', async () => {
      const loadSpy = vi.spyOn(wrapper.vm, 'loadItems')
      
      wrapper.vm.prefix = { value: 'shipping' }
      await nextTick()
      
      expect(loadSpy).toHaveBeenCalled()
    })

    it('should reload items when selectedDomain changes', async () => {
      const loadSpy = vi.spyOn(wrapper.vm, 'loadItems')
      
      wrapper.vm.selectedDomain = 'CA'
      await nextTick()
      
      expect(loadSpy).toHaveBeenCalled()
    })

    it('should validate template when it changes', async () => {
      await wrapper.vm.createItem()
      const validateSpy = vi.spyOn(wrapper.vm, 'validateTemplate')
      
      wrapper.vm.editedItem.template = 'New template content'
      await new Promise(resolve => setTimeout(resolve, 600))
      
      expect(validateSpy).toHaveBeenCalled()
    })

    it('should check for changes when editedItem changes', async () => {
      await wrapper.vm.editItem(mockTemplates[0])
      const checkSpy = vi.spyOn(wrapper.vm, 'checkForChanges')
      
      wrapper.vm.editedItem.subject = 'Modified'
      await nextTick()
      
      expect(checkSpy).toHaveBeenCalled()
    })
  })

  describe('Error States', () => {
    it('should display error when loading fails', async () => {
      mockLoadConfiguration.mockRejectedValueOnce(new Error('Network error'))
      
      wrapper = mountComponent()
      await nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))
      
      expect(wrapper.vm.snackbar).toBe(true)
      expect(wrapper.vm.snackbar_color).toBe('red')
      expect(wrapper.vm.snackbar_message).toContain('Failed to load')
    })

    it('should handle empty template list', async () => {
      mockLoadConfiguration.mockResolvedValueOnce({ data: [] })
      
      wrapper = mountComponent()
      await nextTick()
      
      expect(wrapper.vm.items).toHaveLength(0)
      expect(wrapper.find('.v-data-table-empty').exists()).toBe(true)
    })
  })

  describe('Accessibility', () => {
    beforeEach(async () => {
      wrapper = mountComponent()
      await nextTick()
    })

    it('should have proper ARIA labels', () => {
      const searchInput = wrapper.find('[data-testid="search-input"]')
      expect(searchInput.attributes('aria-label')).toBe('Search templates')
      
      const createButton = wrapper.find('[data-testid="create-template-btn"]')
      expect(createButton.attributes('aria-label')).toBe('Create new template')
    })

    it('should maintain focus after variable insertion', async () => {
      await wrapper.vm.createItem()
      const mockTextarea = wrapper.vm.$refs.templateTextarea
      
      await wrapper.vm.insertVariable('test')
      
      expect(mockTextarea.focus).toHaveBeenCalled()
    })
  })
})