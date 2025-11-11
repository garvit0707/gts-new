import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import Billing from '~/pages/billing.vue'
import { setupApiMock } from '../../mocks/apiMocks'
import { mockBillingData } from '../../mocks/mockData'

describe('Billing Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
    vi.setSystemTime(new Date('2024-01-20'))
  })

  it('should mount and check admin role', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()

    // Check that billing roles were fetched
    expect(mockApi.billing.doMyBillingRoles).toHaveBeenCalled()
    expect(wrapper.vm.isAdmin).toBe(true)
  })

  it('should load billing data for date range', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()

    // Set date range
    wrapper.vm.startDate = '2024-01-01'
    wrapper.vm.endDate = '2024-01-31'
    
    await wrapper.vm.loadBillingData()

    // Verify API call
    expect(mockApi.billing.getBilling).toHaveBeenCalledWith({
      action: 'load',
      country: 'usa',
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    })

    // Check data loaded
    expect(wrapper.vm.billingItems.length).toBeGreaterThan(0)
  })

  it('should process billing data correctly', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()
    await wrapper.vm.loadBillingData()

    // Check processed data structure
    const items = wrapper.vm.billingItems
    expect(items[0]).toHaveProperty('date')
    expect(items[0]).toHaveProperty('productId')
    expect(items[0]).toHaveProperty('awb')
    expect(items[0]).toHaveProperty('paidAt')
    expect(items[0]).toHaveProperty('uid')
    expect(items[0]).toHaveProperty('credit')
    expect(items[0]).toHaveProperty('surchargeAmount')
  })

  it('should filter billing items', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()
    await wrapper.vm.loadBillingData()

    // Filter by AWB
    wrapper.vm.searchFilter = 'AWB001'
    
    const filtered = wrapper.vm.filteredBillingItems
    expect(filtered.every(item => item.awb.includes('AWB001'))).toBe(true)
  })

  it('should calculate totals correctly', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()
    await wrapper.vm.loadBillingData()

    const totals = wrapper.vm.calculateTotals()
    
    expect(totals).toHaveProperty('totalItems')
    expect(totals).toHaveProperty('totalSurcharge')
    expect(totals).toHaveProperty('creditCount')
    expect(totals).toHaveProperty('redirectCount')
    
    // Verify calculations
    expect(totals.totalItems).toBe(wrapper.vm.billingItems.length)
    expect(totals.totalSurcharge).toBe(25) // From mock data
  })

  it('should export billing data', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    // Mock download functions
    const createElementSpy = vi.spyOn(document, 'createElement')
    const clickSpy = vi.fn()

    await nextTick()
    await wrapper.vm.loadBillingData()

    // Export to CSV
    await wrapper.vm.exportToCSV()

    // Check that download was triggered
    expect(createElementSpy).toHaveBeenCalledWith('a')
  })

  it('should group data by product', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()
    await wrapper.vm.loadBillingData()

    const grouped = wrapper.vm.groupByProduct()
    
    expect(grouped).toHaveProperty('P1')
    expect(grouped['P1']).toBeInstanceOf(Array)
    expect(grouped['P1'].length).toBeGreaterThan(0)
  })

  it('should handle date range validation', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()

    // Set invalid date range (end before start)
    wrapper.vm.startDate = '2024-01-31'
    wrapper.vm.endDate = '2024-01-01'
    
    const isValid = wrapper.vm.validateDateRange()
    expect(isValid).toBe(false)
    
    // Set valid date range
    wrapper.vm.startDate = '2024-01-01'
    wrapper.vm.endDate = '2024-01-31'
    
    expect(wrapper.vm.validateDateRange()).toBe(true)
  })

  it('should refresh data', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()
    await wrapper.vm.loadBillingData()

    // Clear mock calls
    mockApi.billing.getBilling.mockClear()

    // Refresh data
    await wrapper.vm.refreshData()

    // Should call API again with force refresh
    expect(mockApi.billing.getBilling).toHaveBeenCalledWith(expect.objectContaining({
      action: 'refresh'
    }))
  })

  it('should display cache status', async () => {
    const wrapper = mount(Billing, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-date-picker']
      }
    })

    await nextTick()
    await wrapper.vm.loadBillingData()

    // Check cache status from response
    expect(wrapper.vm.isCached).toBe(false) // From mock data
  })
})