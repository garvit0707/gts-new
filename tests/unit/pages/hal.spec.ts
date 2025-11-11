import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import HAL from '~/pages/hal.vue'
import { setupApiMock } from '../../mocks/apiMocks'
import { mockHalData } from '../../mocks/mockData'

describe('HAL Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
  })

  it('should mount and load initial data', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()

    // Check that API calls were made
    expect(mockApi.config.getCities).toHaveBeenCalled()
    expect(mockApi.config.getCountries).toHaveBeenCalled()
  })

  it('should load HAL data for selected city and country', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()

    // Select city and country
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    
    await wrapper.vm.loadHALData()

    // Verify API call
    expect(mockApi.hal.getCityData).toHaveBeenCalledWith('NYC', 'USA')
    
    // Check data loaded
    expect(wrapper.vm.halCards.length).toBe(2)
    expect(wrapper.vm.totalWaiting).toBe(2)
  })

  it('should filter HAL cards by search', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()
    
    // Load data first
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    await wrapper.vm.loadHALData()

    // Set search filter
    wrapper.vm.searchFilter = 'HAL001'
    
    const filtered = wrapper.vm.filteredHALCards
    expect(filtered.length).toBe(1)
    expect(filtered[0].uid).toBe('HAL001')
  })

  it('should update HAL card day assignment', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()
    
    // Load data
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    await wrapper.vm.loadHALData()

    // Update card day
    const card = wrapper.vm.halCards[0]
    await wrapper.vm.updateCardDay(card, 3)

    expect(card.dayIndex).toBe(3)
    expect(mockApi.config.updateCountry).toHaveBeenCalledWith(expect.objectContaining({
      uid: card.uid,
      dayIndex: 3
    }))
  })

  it('should calculate metrics for date range', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()

    // Set date range
    wrapper.vm.metricsStartDate = '2024-01-15'
    wrapper.vm.metricsEndDate = '2024-01-16'
    wrapper.vm.selectedCity = 'NYC'
    
    await wrapper.vm.calculateMetrics()

    expect(mockApi.hal.getMetrics).toHaveBeenCalledWith({
      city: 'NYC',
      startDate: '2024-01-15',
      endDate: '2024-01-16'
    })
  })

  it('should display appointments and reservations', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()
    
    // Load data
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    await wrapper.vm.loadHALData()

    // Check reservation status
    expect(wrapper.vm.anyReserved).toBe(false)
    expect(wrapper.vm.isAppointmentRequired).toBe(false)
    expect(wrapper.vm.isCountryDefined).toBe(true)
  })

  it('should handle city change', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()
    
    // Initial load
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    await wrapper.vm.loadHALData()

    // Change city
    wrapper.vm.selectedCity = 'LAX'
    await wrapper.vm.loadHALData()

    // Verify new API call
    expect(mockApi.hal.getCityData).toHaveBeenCalledWith('LAX', 'USA')
  })

  it('should sort HAL cards by day', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()
    
    // Load data
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    await wrapper.vm.loadHALData()

    // Cards should be sorted by dayIndex
    const cards = wrapper.vm.filteredHALCards
    expect(cards[0].dayIndex).toBeLessThanOrEqual(cards[1].dayIndex)
  })

  it('should handle empty city data gracefully', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    // Mock empty response
    mockApi.hal.getCityData.mockResolvedValueOnce({ data: { items: [], reservations: [], appointments: [] } })

    await nextTick()
    
    wrapper.vm.selectedCity = 'NYC'
    wrapper.vm.selectedCountry = 'USA'
    await wrapper.vm.loadHALData()

    expect(wrapper.vm.halCards.length).toBe(0)
    expect(wrapper.vm.totalWaiting).toBe(0)
  })

  it('should show loading state during data fetch', async () => {
    const wrapper = mount(HAL, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-img']
      }
    })

    await nextTick()

    // Check loading state
    expect(wrapper.vm.loading).toBe(false)
    
    // Start loading
    const loadPromise = wrapper.vm.loadHALData()
    expect(wrapper.vm.loading).toBe(true)
    
    await loadPromise
    expect(wrapper.vm.loading).toBe(false)
  })
})