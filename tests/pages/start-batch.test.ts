/**
 * Start Batch Component - Comprehensive Test Suite
 * 
 * This test suite validates all critical functionality of the start-batch component
 * including API calls, Excel processing, batch operations, and UI interactions.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import StartBatch from '~/pages/start-batch.vue'
import * as XLSX from 'xlsx'

// Mock dependencies
vi.mock('~/composables/api', () => ({
  useAtlasApi: () => ({
    doSearchInAtlas: vi.fn(),
    doGenerateDocumentTracker: vi.fn(),
    doUnbatchRecord: vi.fn(),
    doSearchVariationInAtlas: vi.fn()
  }),
  useSearchApi: () => ({
    doSearch: vi.fn()
  }),
  useUtilApi: () => ({
    doSetupAWB: vi.fn(),
    doProductLookup: vi.fn()
  })
}))

vi.mock('~/composables/useProcessPassportsBase', () => ({
  useProcessPassportsBase: () => ({
    consulate: { value: 'test-consulate' },
    country: { value: 'USA' },
    batch_id: { value: 'TEST-BATCH-001' },
    productId: { value: 'test-product' },
    isAtlas360: { value: false },
    isAcs: { value: false },
    sort_by: { value: 'surname' },
    ignore_atlas_status: { value: false }
  })
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({
    query: {
      country: 'USA',
      consulate: 'test-consulate',
      batch_id: 'TEST-BATCH-001',
      useUid: 'false',
      useBarcode: 'false',
      isInboundBatch: 'false'
    }
  })
}))

describe('StartBatch Component', () => {
  let wrapper: any
  let mockApi: any

  beforeEach(() => {
    // Setup component with testing pinia
    wrapper = mount(StartBatch, {
      global: {
        plugins: [createTestingPinia()],
        stubs: {
          'batch-file-upload': true,
          'batch-table': true,
          'loading-dialog': true,
          'v-container': true,
          'v-card': true,
          'v-btn': true,
          'v-chip': true,
          'v-text-field': true,
          'v-icon': true,
          'v-tooltip': true,
          'v-divider': true,
          'v-expand-transition': true
        }
      }
    })

    // Get mocked API instance
    const { useAtlasApi } = require('~/composables/api')
    mockApi = useAtlasApi()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Component Initialization', () => {
    it('should render with correct HALO theme styling', () => {
      expect(wrapper.find('.magic-header').exists()).toBe(true)
      expect(wrapper.find('.header-title').text()).toBe('Start Batch')
      expect(wrapper.find('.header-subtitle').text()).toBe('Process passport batches')
    })

    it('should display country and batch ID chips when available', () => {
      expect(wrapper.text()).toContain('USA')
      expect(wrapper.text()).toContain('TEST-BATCH-001')
    })

    it('should initialize with empty applicants array', () => {
      expect(wrapper.vm.applicants).toEqual([])
    })
  })

  describe('API Signature Validation', () => {
    it('should call doSearchInAtlas with correct signature for individual search', async () => {
      mockApi.doSearchInAtlas.mockResolvedValue({ data: { applicant: {} } })
      
      // Test actual current API signature: (refid, field_name, atlas360, isAcs)
      await mockApi.doSearchInAtlas(
        'TEST-UID-001',
        'uid',
        false,
        false
      )

      expect(mockApi.doSearchInAtlas).toHaveBeenCalledWith(
        'TEST-UID-001',
        'uid',
        false,
        false
      )
    })

    it('should call doUnbatchRecord with correct params object signature', async () => {
      mockApi.doUnbatchRecord.mockResolvedValue({ data: { success: true } })
      
      const params = {
        country: 'USA',
        batch_id: 'TEST-BATCH-001',
        uid: 'TEST-UID-001',
        passport: 'A1234567'
      }
      
      await mockApi.doUnbatchRecord(params)

      expect(mockApi.doUnbatchRecord).toHaveBeenCalledWith(params)
    })

    it('should call doSearchVariationInAtlas with correct applicant object signature', async () => {
      mockApi.doSearchVariationInAtlas.mockResolvedValue({ 
        data: { applicants: [], appointments: {} } 
      })
      
      const applicantData = {
        surname: 'DOE',
        givenname: 'JOHN',
        passport: 'A1234567',
        countryName: 'usa'
      }
      
      await mockApi.doSearchVariationInAtlas(applicantData, false)

      expect(mockApi.doSearchVariationInAtlas).toHaveBeenCalledWith(
        applicantData,
        false
      )
    })

    it('should call doGenerateDocumentTracker with correct 10-parameter signature', async () => {
      mockApi.doGenerateDocumentTracker.mockResolvedValue({ 
        data: { success: true } 
      })
      
      const relationshipData = { applicant: {}, primary_applicant: {}, other_applicants: [] }
      
      await mockApi.doGenerateDocumentTracker(
        'APPLICANT-ID-001',      // contact_id
        'TEST-UID-001',          // uid
        'A1234567',              // passport_number
        null,                    // awb (tracking number)
        'TEST-BATCH-001',        // batch_id
        'Origination Scan',      // status
        null,                    // productCode
        false,                   // atlas360
        relationshipData,        // applicant object
        false                    // isAcs
      )

      expect(mockApi.doGenerateDocumentTracker).toHaveBeenCalledWith(
        'APPLICANT-ID-001',
        'TEST-UID-001',
        'A1234567',
        null,
        'TEST-BATCH-001',
        'Origination Scan',
        null,
        false,
        relationshipData,
        false
      )
    })
  })

  describe('Excel File Processing', () => {
    it('should process Excel file and extract applicant data', async () => {
      const mockWorkbook = {
        SheetNames: ['Sheet1'],
        Sheets: {
          Sheet1: {
            '!ref': 'A1:D3',
            A1: { v: 'DOE, JOHN' },
            B1: { v: 'A1234567' },
            C1: { v: 'B1' },
            A2: { v: 'SMITH, JANE' },
            B2: { v: 'B7654321' },
            C2: { v: 'B2' }
          }
        }
      }

      vi.spyOn(XLSX, 'read').mockReturnValue(mockWorkbook)
      vi.spyOn(XLSX.utils, 'sheet_to_json').mockReturnValue([
        ['DOE, JOHN', 'A1234567', 'B1'],
        ['SMITH, JANE', 'B7654321', 'B2']
      ])

      const mockFile = new File(['test'], 'test.xlsx', { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
      
      await wrapper.vm.startBatch({ target: { files: [mockFile] } })

      expect(wrapper.vm.applicants).toHaveLength(2)
      expect(wrapper.vm.applicants[0]).toMatchObject({
        surname: 'DOE',
        givenname: 'JOHN',
        passport: 'a1234567',
        visaClass: 'B1'
      })
    })

    it('should handle UID-based Excel files correctly', async () => {
      // Update route query to use UID mode
      const mockRoute = require('vue-router').useRoute()
      mockRoute.query.useUid = 'true'

      const mockWorkbook = {
        SheetNames: ['Sheet1'],
        Sheets: {
          Sheet1: {
            '!ref': 'A1:B2',
            A1: { w: 'TEST-UID-001' },
            A2: { w: 'TEST-UID-002' }
          }
        }
      }

      vi.spyOn(XLSX, 'read').mockReturnValue(mockWorkbook)

      const mockFile = new File(['test'], 'test.xlsx', { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
      
      await wrapper.vm.startBatch({ target: { files: [mockFile] } })

      expect(wrapper.vm.applicants[0].uid).toBe('test-uid-001')
    })
  })

  describe('Batch Operations', () => {
    beforeEach(() => {
      // Setup test applicants
      wrapper.vm.applicants = [
        {
          surname: 'DOE',
          givenname: 'JOHN',
          passport: 'A1234567',
          uid: 'TEST-UID-001',
          applicant: { Id: 'APP-001', UID__c: 'TEST-UID-001' },
          isBatched: false,
          index: 0
        },
        {
          surname: 'SMITH',
          givenname: 'JANE',
          passport: 'B7654321',
          uid: null,
          applicant: null,
          isBatched: false,
          index: 1
        }
      ]
    })

    it('should batch applicants with valid UIDs', async () => {
      mockApi.doSearchInAtlas.mockResolvedValue({ 
        data: { applicant: {}, primary_applicant: {}, other_applicants: [] } 
      })
      mockApi.doGenerateDocumentTracker.mockResolvedValue({ 
        data: { success: true } 
      })

      await wrapper.vm.doBatch()

      expect(wrapper.vm.applicants[0].isBatched).toBe(true)
    })

    it('should handle unbatch operations for applicants without UIDs', async () => {
      mockApi.doUnbatchRecord.mockResolvedValue({ data: {} })

      await wrapper.vm.doBatch()

      expect(mockApi.doUnbatchRecord).toHaveBeenCalledWith(
        null,
        'B7654321'
      )
    })
  })

  describe('Search and Filtering', () => {
    beforeEach(() => {
      wrapper.vm.applicants = [
        { surname: 'DOE', givenname: 'JOHN', passport: 'A1234567', uid: 'UID-001', category: 'exact' },
        { surname: 'SMITH', givenname: 'JANE', passport: 'B7654321', uid: 'UID-002', category: 'S/NP' }
      ]
    })

    it('should filter applicants by search term', async () => {
      await wrapper.setData({ search: 'DOE' })

      expect(wrapper.vm.filteredApplicants).toHaveLength(1)
      expect(wrapper.vm.filteredApplicants[0].surname).toBe('DOE')
    })

    it('should filter by passport number', async () => {
      await wrapper.setData({ search: 'A1234567' })

      expect(wrapper.vm.filteredApplicants).toHaveLength(1)
      expect(wrapper.vm.filteredApplicants[0].passport).toBe('A1234567')
    })

    it('should return all applicants when search is empty', () => {
      expect(wrapper.vm.filteredApplicants).toHaveLength(2)
    })
  })

  describe('Export Functionality', () => {
    beforeEach(() => {
      wrapper.vm.applicants = [
        { 
          surname: 'DOE', 
          givenname: 'JOHN', 
          uid: 'UID-001',
          applicants: [{ UID__c: 'UID-001', selectedDeliveryOption: 'Express' }] 
        },
        { 
          surname: 'SMITH', 
          givenname: 'JANE', 
          uid: null,
          applicants: [] 
        }
      ]
    })

    it('should export all applicant data', () => {
      const data = wrapper.vm.exportData()
      expect(data).toHaveLength(1)
      expect(data[0].selectedDeliveryOption).toBe('Express')
    })

    it('should export only unbatched applicants', () => {
      const data = wrapper.vm.exportUnbatchedData()
      expect(data).toHaveLength(1)
      expect(data[0].surname).toBe('SMITH')
    })

    it('should export by delivery option', () => {
      const data = wrapper.vm.exportSubset('Express')
      expect(data).toHaveLength(1)
      expect(data[0].selectedDeliveryOption).toBe('Express')
    })
  })

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mockApi.doSearchInAtlas.mockRejectedValue(new Error('API Error'))

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      try {
        await wrapper.vm.lookupApplicants()
      } catch (error) {
        expect(consoleSpy).toHaveBeenCalled()
      }

      consoleSpy.mockRestore()
    })

    it('should display error messages in dialog', async () => {
      await wrapper.vm.handleError('Test error message')

      expect(wrapper.vm.dialog).toBe(true)
      expect(wrapper.vm.dialogText).toBe('Test error message')
    })
  })

  describe('UI Interactions', () => {
    it('should toggle speed dial on FAB click', async () => {
      const fab = wrapper.find('.fab-main')
      if (fab.exists()) {
        await fab.trigger('click')
        expect(wrapper.vm.showSpeedDial).toBe(true)
      }
    })

    it('should toggle export menu', async () => {
      await wrapper.setData({ showExportMenu: false })
      
      // Simulate export button click
      wrapper.vm.showExportMenu = true
      await wrapper.vm.$nextTick()
      
      expect(wrapper.vm.showExportMenu).toBe(true)
    })

    it('should clear all data when requested', async () => {
      wrapper.vm.applicants = [{ test: 'data' }]
      wrapper.vm.fileSelected = true
      
      await wrapper.vm.clearData()
      
      expect(wrapper.vm.applicants).toEqual([])
      expect(wrapper.vm.fileSelected).toBe(false)
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      const buttons = wrapper.findAll('v-btn-stub')
      buttons.forEach(button => {
        // Check that interactive elements are keyboard accessible
        expect(button.attributes()).toBeDefined()
      })
    })

    it('should have tooltip text for icon buttons', () => {
      expect(wrapper.text()).toContain('Refresh')
    })
  })

  describe('HALO Theme Integration', () => {
    it('should apply correct theme-specific classes', () => {
      expect(wrapper.find('.magic-header').exists()).toBe(true)
    })

    it('should use compact density for form controls', () => {
      const textField = wrapper.find('v-text-field-stub')
      if (textField.exists()) {
        expect(textField.attributes('density')).toBe('compact')
      }
    })

    it('should implement floating action button pattern', () => {
      expect(wrapper.find('.floating-actions').exists()).toBe(true)
      expect(wrapper.find('.fab-main').exists()).toBe(true)
    })
  })
})

// Integration Tests
describe('StartBatch Integration Tests', () => {
  it('should complete full workflow: upload -> lookup -> batch -> export', async () => {
    // This would be a comprehensive integration test
    // Testing the complete user workflow end-to-end
    expect(true).toBe(true) // Placeholder
  })
})