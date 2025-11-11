import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import TrendsPage from '~/pages/trends.vue'
import TrendChart from '~/components/charts/TrendChart.vue'

// Mock Nuxt composables
vi.mock('#app', () => ({
  useNuxtApp: () => ({
    $toast: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    }
  }),
  useRuntimeConfig: () => ({
    public: {
      searchAtlasUrl: 'https://test-api.example.com'
    }
  }),
  navigateTo: vi.fn()
}))

// Mock composables
vi.mock('~/composables/useBillingData', () => ({
  useBillingData: () => ({
    getMonthsInRange: vi.fn((start: string, end: string) => {
      // Simple implementation for testing
      const result = []
      let current = new Date(start + '-01')
      const endDate = new Date(end + '-01')
      
      while (current <= endDate) {
        const year = current.getFullYear()
        const month = String(current.getMonth() + 1).padStart(2, '0')
        result.push(`${year}-${month}`)
        current.setMonth(current.getMonth() + 1)
      }
      
      return result
    }),
    fetchBillingDataForMonth: vi.fn().mockResolvedValue([
      {
        rkey: '2024-01-01',
        by_product: {
          'test-product': {
            'item1': { paidAt: '2024-01-01', isRedirect: false, consulate: 'test' },
            'item2': { paidAt: null, isRedirect: true, consulate: 'test' }
          }
        }
      }
    ]),
    processBillingData: vi.fn().mockReturnValue({
      displayItems: [],
      exportRecords: [],
      metrics: { total: 100, paidCount: 75, redirectCount: 10 }
    }),
    stringStartsWithAnyArrayElement: vi.fn().mockReturnValue(true)
  })
}))

vi.mock('~/composables/api', () => ({
  useAtlasApi: () => ({
    doMyBillingRoles: vi.fn().mockResolvedValue('admin')
  })
}))

// Mock axios for direct import in useAtlasApi
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      post: vi.fn().mockResolvedValue({ data: 'test' }),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() }
      }
    }))
  }
}))

describe('Trends Page Component', () => {
  let wrapper: VueWrapper<any>
  let pinia: any
  let vuetify: any

  beforeEach(() => {
    pinia = createPinia()
    vuetify = createVuetify({
      components,
      directives
    })

    // Mock global properties
    global.ResizeObserver = vi.fn(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn()
    }))

    global.sessionStorage = {
      getItem: vi.fn().mockReturnValue('mock-token'),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn()
    } as any

    // Mock URL.createObjectURL for CSV export tests
    global.URL.createObjectURL = vi.fn().mockReturnValue('mock-url')
    global.URL.revokeObjectURL = vi.fn()
    
    // Mock document methods for CSV download
    Object.defineProperty(document, 'createElement', {
      value: vi.fn().mockReturnValue({
        setAttribute: vi.fn(),
        click: vi.fn(),
        style: {},
        download: ''
      })
    })
    
    Object.defineProperty(document.body, 'appendChild', {
      value: vi.fn()
    })
    
    Object.defineProperty(document.body, 'removeChild', {
      value: vi.fn()
    })
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
    vi.clearAllMocks()
  })

  const createWrapper = (props = {}) => {
    return mount(TrendsPage, {
      props,
      global: {
        plugins: [pinia, vuetify],
        stubs: {
          TrendChart: true
        }
      }
    })
  }

  describe('Component Initialization', () => {
    it('should render with correct initial state', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      // Check header elements
      expect(wrapper.find('.header-title').text()).toContain('Billing Trends')
      expect(wrapper.find('.header-subtitle').text()).toContain('Analyze payment trends over time')
      
      // Check control panel is present
      expect(wrapper.find('.control-panel').exists()).toBe(true)
      
      // Check filters panel is present
      expect(wrapper.find('.v-expansion-panels').exists()).toBe(true)
      
      // Check FAB is present
      expect(wrapper.find('.floating-actions').exists()).toBe(true)
    })

    it('should set default date range on mount', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      
      // Should have default start and end months set
      expect(wrapper.vm.startMonth).toBeTruthy()
      expect(wrapper.vm.endMonth).toBeTruthy()
      expect(wrapper.vm.startMonth).toBeInstanceOf(Date)
      expect(wrapper.vm.endMonth).toBeInstanceOf(Date)
    })

    it('should load billing roles on mount', async () => {
      const mockDoMyBillingRoles = vi.fn().mockResolvedValue('admin')
      vi.mocked(require('~/composables/api').useAtlasApi).mockReturnValue({
        doMyBillingRoles: mockDoMyBillingRoles
      })

      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 0)) // Wait for async

      expect(mockDoMyBillingRoles).toHaveBeenCalled()
    })
  })

  describe('Date Handling', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should format dates correctly', async () => {
      const testDate = new Date(2024, 0, 1) // January 2024
      wrapper.vm.startMonth = testDate

      await wrapper.vm.$nextTick()

      expect(wrapper.vm.formattedStartMonth).toContain('Jan')
      expect(wrapper.vm.formattedStartMonth).toContain('2024')
    })

    it('should handle date strings and Date objects', () => {
      // Test with Date object
      const dateObj = new Date(2024, 0, 1)
      expect(wrapper.vm.formatDateToYYYYMM(dateObj)).toBe('2024-01')
      
      // Test with string in YYYY-MM format
      expect(wrapper.vm.formatDateToYYYYMM('2024-01')).toBe('2024-01')
      
      // Test with null
      expect(wrapper.vm.formatDateToYYYYMM(null)).toBe(null)
    })

    it('should validate date ranges correctly', async () => {
      wrapper.vm.startMonth = new Date(2024, 0, 1) // Jan 2024
      wrapper.vm.endMonth = new Date(2024, 2, 1)   // Mar 2024

      await wrapper.vm.$nextTick()
      expect(wrapper.vm.canLoadData).toBe(true)

      // Test invalid range (end before start)
      wrapper.vm.endMonth = new Date(2023, 11, 1) // Dec 2023
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.canLoadData).toBe(false)
    })
  })

  describe('Data Loading', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should load trends data when valid date range is set', async () => {
      const mockFetchBillingDataForMonth = vi.fn().mockResolvedValue([])
      vi.mocked(require('~/composables/useBillingData').useBillingData).mockReturnValue({
        fetchBillingDataForMonth: mockFetchBillingDataForMonth,
        getMonthsInRange: vi.fn().mockReturnValue(['2024-01', '2024-02']),
        processBillingData: vi.fn().mockReturnValue({
          metrics: { total: 0, paidCount: 0, redirectCount: 0 }
        }),
        stringStartsWithAnyArrayElement: vi.fn()
      })

      wrapper.vm.startMonth = new Date(2024, 0, 1)
      wrapper.vm.endMonth = new Date(2024, 1, 1)

      await wrapper.vm.loadTrendsData()

      expect(mockFetchBillingDataForMonth).toHaveBeenCalledWith('2024-01')
      expect(mockFetchBillingDataForMonth).toHaveBeenCalledWith('2024-02')
      expect(wrapper.vm.dataLoaded).toBe(true)
    })

    it('should handle loading errors gracefully', async () => {
      const mockFetchBillingDataForMonth = vi.fn().mockRejectedValue(new Error('API Error'))
      vi.mocked(require('~/composables/useBillingData').useBillingData).mockReturnValue({
        fetchBillingDataForMonth: mockFetchBillingDataForMonth,
        getMonthsInRange: vi.fn().mockReturnValue(['2024-01']),
        processBillingData: vi.fn(),
        stringStartsWithAnyArrayElement: vi.fn()
      })

      wrapper.vm.startMonth = new Date(2024, 0, 1)
      wrapper.vm.endMonth = new Date(2024, 0, 1)

      await wrapper.vm.loadTrendsData()

      expect(wrapper.vm.loading).toBe(false)
      // Should not crash on error
    })

    it('should process filtered data correctly', async () => {
      const mockProcessBillingData = vi.fn().mockReturnValue({
        metrics: { total: 100, paidCount: 75, redirectCount: 10 }
      })
      
      vi.mocked(require('~/composables/useBillingData').useBillingData).mockReturnValue({
        processBillingData: mockProcessBillingData,
        fetchBillingDataForMonth: vi.fn(),
        getMonthsInRange: vi.fn(),
        stringStartsWithAnyArrayElement: vi.fn()
      })

      wrapper.vm.originalItems = [{ test: 'data' }]
      wrapper.vm.paid = true
      
      await wrapper.vm.processFilteredData()

      expect(mockProcessBillingData).toHaveBeenCalledWith(
        expect.any(Array),
        expect.any(String),
        true
      )
      expect(wrapper.vm.metrics.total).toBe(100)
      expect(wrapper.vm.metrics.paidCount).toBe(75)
    })
  })

  describe('Filtering', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should toggle all products correctly', async () => {
      wrapper.vm.availableProducts = ['product1', 'product2', 'product3']
      wrapper.vm.selectedProducts = []

      // Select all
      wrapper.vm.toggleAllProducts()
      expect(wrapper.vm.selectedProducts).toEqual(['product1', 'product2', 'product3'])

      // Deselect all
      wrapper.vm.toggleAllProducts()
      expect(wrapper.vm.selectedProducts).toEqual([])
    })

    it('should remove selected products correctly', () => {
      wrapper.vm.selectedProducts = ['product1', 'product2', 'product3']
      
      wrapper.vm.removeSelectedProduct('product2')
      
      expect(wrapper.vm.selectedProducts).toEqual(['product1', 'product3'])
    })

    it('should calculate active filter count correctly', async () => {
      wrapper.vm.selectedProducts = ['product1']
      wrapper.vm.selectedConsulates = ['consulate1', 'consulate2']
      wrapper.vm.paid = true

      await wrapper.vm.$nextTick()
      expect(wrapper.vm.activeFilterCount).toBe(3)
    })

    it('should reset filters correctly', async () => {
      wrapper.vm.selectedProducts = ['product1']
      wrapper.vm.selectedConsulates = ['consulate1']
      wrapper.vm.paid = true
      wrapper.vm.dataLoaded = true

      const mockProcessFilteredData = vi.spyOn(wrapper.vm, 'processFilteredData')

      wrapper.vm.resetFilters()

      expect(wrapper.vm.selectedProducts).toEqual([])
      expect(wrapper.vm.selectedConsulates).toEqual([])
      expect(wrapper.vm.paid).toBe(false)
      expect(mockProcessFilteredData).toHaveBeenCalled()
    })
  })

  describe('Chart Functionality', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should toggle chart type correctly', () => {
      expect(wrapper.vm.chartType).toBe('bar')
      
      wrapper.vm.toggleChartType()
      expect(wrapper.vm.chartType).toBe('line')
      
      wrapper.vm.toggleChartType()
      expect(wrapper.vm.chartType).toBe('bar')
    })

    it('should prepare chart data correctly', () => {
      const mockData = [
        {
          rkey: '2024-01-01',
          by_product: {
            'product1': {
              'item1': { paidAt: '2024-01-01', isRedirect: false },
              'item2': { paidAt: null, isRedirect: true }
            }
          }
        }
      ]

      const result = wrapper.vm.prepareMonthlyChartData(mockData)

      expect(result).toHaveProperty('labels')
      expect(result).toHaveProperty('datasets')
      expect(result.labels).toContain('2024-01')
      expect(result.datasets).toHaveLength(2) // Paid % and Redirect %
    })
  })

  describe('CSV Export', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should export CSV with correct data', async () => {
      wrapper.vm.dataLoaded = true
      wrapper.vm.trendItems = [
        {
          month: '2024-01',
          total: 100,
          paid: 75,
          paidPercent: '75.0',
          redirects: 10,
          redirectPercent: '10.0'
        }
      ]
      wrapper.vm.startMonth = new Date(2024, 0, 1)
      wrapper.vm.endMonth = new Date(2024, 0, 1)

      const mockCreateElement = vi.fn().mockReturnValue({
        setAttribute: vi.fn(),
        click: vi.fn(),
        style: {},
        download: undefined
      })
      document.createElement = mockCreateElement

      wrapper.vm.exportToCSV()

      expect(mockCreateElement).toHaveBeenCalledWith('a')
    })

    it('should handle export with no data', () => {
      wrapper.vm.dataLoaded = false
      
      const consoleSpy = vi.spyOn(console, 'log')
      wrapper.vm.exportToCSV()
      
      // Should not attempt export
      expect(document.createElement).not.toHaveBeenCalled()
    })
  })

  describe('Computed Properties', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should calculate percentages correctly', async () => {
      wrapper.vm.metrics = { total: 100, paidCount: 75, redirectCount: 10 }

      await wrapper.vm.$nextTick()
      
      expect(wrapper.vm.percentPaid).toBe('75.0')
      expect(wrapper.vm.percentRedirects).toBe('10.0')
    })

    it('should handle zero totals in percentage calculations', async () => {
      wrapper.vm.metrics = { total: 0, paidCount: 0, redirectCount: 0 }

      await wrapper.vm.$nextTick()
      
      expect(wrapper.vm.percentPaid).toBe('0.0')
      expect(wrapper.vm.percentRedirects).toBe('0.0')
    })

    it('should calculate product selection state correctly', async () => {
      wrapper.vm.availableProducts = ['product1', 'product2', 'product3']
      
      // No products selected
      wrapper.vm.selectedProducts = []
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.allProductsSelected).toBe(false)
      expect(wrapper.vm.allProductsIcon).toBe('mdi-checkbox-blank-outline')

      // Some products selected
      wrapper.vm.selectedProducts = ['product1']
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.allProductsSelected).toBe(false)
      expect(wrapper.vm.allProductsIcon).toBe('mdi-minus-box')

      // All products selected
      wrapper.vm.selectedProducts = ['product1', 'product2', 'product3']
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.allProductsSelected).toBe(true)
      expect(wrapper.vm.allProductsIcon).toBe('mdi-close-box')
    })
  })

  describe('Error Handling', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should handle API errors gracefully', async () => {
      const mockDoMyBillingRoles = vi.fn().mockRejectedValue(new Error('API Error'))
      vi.mocked(require('~/composables/api').useAtlasApi).mockReturnValue({
        doMyBillingRoles: mockDoMyBillingRoles
      })

      // Should not throw error
      await expect(wrapper.vm.$options.setup()).resolves.toBeDefined()
    })

    it('should handle malformed date inputs', () => {
      expect(wrapper.vm.formatDateToYYYYMM('invalid-date')).toBe(null)
      expect(wrapper.vm.formatDateToYYYYMM({})).toBe(null)
    })
  })

  describe('Watchers', () => {
    beforeEach(() => {
      wrapper = createWrapper()
    })

    it('should react to filter changes', async () => {
      wrapper.vm.dataLoaded = true
      const mockProcessFilteredData = vi.spyOn(wrapper.vm, 'processFilteredData')

      // Change paid filter
      wrapper.vm.paid = true
      await wrapper.vm.$nextTick()
      
      expect(mockProcessFilteredData).toHaveBeenCalled()
    })

    it('should react to product selection changes', async () => {
      wrapper.vm.dataLoaded = true
      const mockProcessFilteredData = vi.spyOn(wrapper.vm, 'processFilteredData')

      // Change selected products
      wrapper.vm.selectedProducts = ['product1']
      await wrapper.vm.$nextTick()
      
      expect(mockProcessFilteredData).toHaveBeenCalled()
    })
  })
})