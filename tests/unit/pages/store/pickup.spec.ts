import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import StorePickup from '~/pages/store/pickup.vue'
import { setupApiMock } from '../../../mocks/apiMocks'

describe('Store Pickup Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
    vi.setSystemTime(new Date('2024-01-20T10:00:00'))
  })

  it('should mount and load initial data', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    await nextTick()

    // Check initial state
    expect(wrapper.vm.currentStep).toBe(1)
    expect(wrapper.vm.pickupData).toEqual({
      customerInfo: {},
      items: [],
      scheduledTime: null,
      notes: ''
    })
  })

  it('should validate customer information', () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    // Invalid customer info
    wrapper.vm.pickupData.customerInfo = {
      name: '',
      email: 'invalid-email',
      phone: '123'
    }
    expect(wrapper.vm.validateCustomerInfo()).toBe(false)

    // Valid customer info
    wrapper.vm.pickupData.customerInfo = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-123-4567'
    }
    expect(wrapper.vm.validateCustomerInfo()).toBe(true)
  })

  it('should add items to pickup', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    await nextTick()

    // Add items by tracking number
    wrapper.vm.trackingNumber = 'TRK123456'
    await wrapper.vm.addItemByTracking()

    expect(wrapper.vm.pickupData.items.length).toBe(1)
    expect(wrapper.vm.pickupData.items[0]).toEqual({
      trackingNumber: 'TRK123456',
      type: 'package',
      status: 'ready'
    })

    // Should clear input after adding
    expect(wrapper.vm.trackingNumber).toBe('')
  })

  it('should remove items from pickup', () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    // Add items first
    wrapper.vm.pickupData.items = [
      { trackingNumber: 'TRK123', type: 'package' },
      { trackingNumber: 'TRK456', type: 'document' }
    ]

    // Remove one item
    wrapper.vm.removeItem(0)

    expect(wrapper.vm.pickupData.items.length).toBe(1)
    expect(wrapper.vm.pickupData.items[0].trackingNumber).toBe('TRK456')
  })

  it('should schedule pickup time', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    await nextTick()

    // Get available time slots
    await wrapper.vm.loadAvailableSlots('2024-01-21')

    const availableSlots = wrapper.vm.availableTimeSlots
    expect(availableSlots.length).toBeGreaterThan(0)

    // Select a time slot
    wrapper.vm.pickupData.scheduledTime = availableSlots[0]
    expect(wrapper.vm.pickupData.scheduledTime).toBe(availableSlots[0])
  })

  it('should navigate through steps', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    await nextTick()

    // Start at step 1
    expect(wrapper.vm.currentStep).toBe(1)

    // Fill customer info and go to next step
    wrapper.vm.pickupData.customerInfo = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-123-4567'
    }
    
    wrapper.vm.nextStep()
    expect(wrapper.vm.currentStep).toBe(2)

    // Add items and continue
    wrapper.vm.pickupData.items = [{ trackingNumber: 'TRK123' }]
    wrapper.vm.nextStep()
    expect(wrapper.vm.currentStep).toBe(3)

    // Go back
    wrapper.vm.previousStep()
    expect(wrapper.vm.currentStep).toBe(2)
  })

  it('should submit pickup request', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    // Mock API response
    mockApi.store = {
      createPickup: vi.fn(() => Promise.resolve({
        success: true,
        pickupId: 'PU123456',
        confirmationCode: 'CONF123'
      }))
    }

    await nextTick()

    // Fill all required data
    wrapper.vm.pickupData = {
      customerInfo: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '555-123-4567'
      },
      items: [
        { trackingNumber: 'TRK123', type: 'package' },
        { trackingNumber: 'TRK456', type: 'document' }
      ],
      scheduledTime: '2024-01-21T14:00:00',
      notes: 'Please handle with care'
    }

    // Submit pickup
    await wrapper.vm.submitPickup()

    // Verify API call
    expect(mockApi.store.createPickup).toHaveBeenCalledWith({
      customerInfo: wrapper.vm.pickupData.customerInfo,
      items: wrapper.vm.pickupData.items,
      scheduledTime: wrapper.vm.pickupData.scheduledTime,
      notes: wrapper.vm.pickupData.notes
    })

    // Should show confirmation
    expect(wrapper.vm.showConfirmation).toBe(true)
    expect(wrapper.vm.confirmationCode).toBe('CONF123')
  })

  it('should validate entire form before submission', () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    // Missing customer info
    expect(wrapper.vm.canSubmit()).toBe(false)

    // Add customer info but no items
    wrapper.vm.pickupData.customerInfo = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-123-4567'
    }
    expect(wrapper.vm.canSubmit()).toBe(false)

    // Add items but no scheduled time
    wrapper.vm.pickupData.items = [{ trackingNumber: 'TRK123' }]
    expect(wrapper.vm.canSubmit()).toBe(false)

    // Add scheduled time - now can submit
    wrapper.vm.pickupData.scheduledTime = '2024-01-21T14:00:00'
    expect(wrapper.vm.canSubmit()).toBe(true)
  })

  it('should reset form after successful submission', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    // Mock successful submission
    mockApi.store = {
      createPickup: vi.fn(() => Promise.resolve({ success: true }))
    }

    await nextTick()

    // Fill and submit
    wrapper.vm.pickupData = {
      customerInfo: { name: 'John Doe' },
      items: [{ trackingNumber: 'TRK123' }],
      scheduledTime: '2024-01-21T14:00:00',
      notes: 'Test'
    }

    await wrapper.vm.submitPickup()

    // Start new pickup
    wrapper.vm.startNewPickup()

    // Should reset all data
    expect(wrapper.vm.currentStep).toBe(1)
    expect(wrapper.vm.pickupData).toEqual({
      customerInfo: {},
      items: [],
      scheduledTime: null,
      notes: ''
    })
    expect(wrapper.vm.showConfirmation).toBe(false)
  })

  it('should handle submission errors', async () => {
    const wrapper = mount(StorePickup, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-stepper']
      }
    })

    // Mock API error
    mockApi.store = {
      createPickup: vi.fn(() => Promise.reject(new Error('Network error')))
    }

    await nextTick()

    // Fill data
    wrapper.vm.pickupData = {
      customerInfo: { name: 'John Doe', email: 'john@example.com', phone: '555-123-4567' },
      items: [{ trackingNumber: 'TRK123' }],
      scheduledTime: '2024-01-21T14:00:00',
      notes: ''
    }

    // Submit should fail
    await wrapper.vm.submitPickup()

    expect(wrapper.vm.showError).toBe(true)
    expect(wrapper.vm.errorMessage).toContain('Network error')
  })
})