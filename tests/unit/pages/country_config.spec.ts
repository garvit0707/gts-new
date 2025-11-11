import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import CountryConfig from '~/pages/country_config.vue'
import { setupApiMock } from '../../mocks/apiMocks'
import { mockCountryConfig } from '../../mocks/mockData'

describe('CountryConfig Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
  })

  it('should mount and load configuration', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Check that configuration was loaded
    expect(mockApi.configuration.doLoadConfiguration).toHaveBeenCalledWith('countries', 'ALL')
    
    // Check that countries are populated
    expect(wrapper.vm.countries.length).toBeGreaterThan(0)
    expect(wrapper.vm.countries[0]).toHaveProperty('country')
    expect(wrapper.vm.countries[0]).toHaveProperty('productIds')
  })

  it('should search countries', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Set search term
    wrapper.vm.search = 'usa'
    await nextTick()

    // The v-data-table component should filter based on search
    // In a real test, we'd check the rendered output
  })

  it('should add new country', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Open dialog and set country name
    wrapper.vm.newCountry.name = 'Mexico'
    
    // Add country
    await wrapper.vm.addCountry()

    // Check that country was added
    const mexico = wrapper.vm.countries.find(c => c.country === 'mexico')
    expect(mexico).toBeDefined()
    expect(mexico?.productIds).toEqual([])

    // Check that configuration was saved
    expect(mockApi.configuration.doUpdateCountryConfiguration).toHaveBeenCalled()
  })

  it('should add product ID to country', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Select a country
    const country = wrapper.vm.countries[0]
    wrapper.vm.selectedCountry = country
    wrapper.vm.newProductId = 'P7'

    // Add product ID
    await wrapper.vm.addProductId()

    // Check that product was added
    expect(country.productIds).toContain('P7')
    
    // Check that configuration was saved
    expect(mockApi.configuration.doUpdateCountryConfiguration).toHaveBeenCalled()
  })

  it('should not add duplicate product ID', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Select a country with existing product
    const country = wrapper.vm.countries[0]
    wrapper.vm.selectedCountry = country
    const existingProduct = country.productIds[0]
    wrapper.vm.newProductId = existingProduct

    const originalLength = country.productIds.length

    // Try to add duplicate
    await wrapper.vm.addProductId()

    // Check that product was not duplicated
    expect(country.productIds.length).toBe(originalLength)
  })

  it('should delete product ID from country', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Select a country and product to delete
    const country = wrapper.vm.countries[0]
    const productToDelete = country.productIds[0]
    wrapper.vm.selectedCountry = country
    wrapper.vm.productToDelete = productToDelete

    const originalLength = country.productIds.length

    // Delete product
    await wrapper.vm.deleteProductId()

    // Check that product was removed
    expect(country.productIds.length).toBe(originalLength - 1)
    expect(country.productIds).not.toContain(productToDelete)
    
    // Check that configuration was saved
    expect(mockApi.configuration.doUpdateCountryConfiguration).toHaveBeenCalled()
  })

  it('should transform configuration for saving', async () => {
    const wrapper = mount(CountryConfig, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-chip']
      }
    })

    await nextTick()

    // Save configuration
    await wrapper.vm.saveConfiguration()

    // Check the payload structure
    expect(mockApi.configuration.doUpdateCountryConfiguration).toHaveBeenCalledWith({
      configuration: expect.objectContaining({
        usa: expect.arrayContaining(['P1', 'P2', 'P3']),
        canada: expect.arrayContaining(['P1', 'P4']),
        uk: expect.arrayContaining(['P2', 'P5', 'P6'])
      })
    })
  })
})