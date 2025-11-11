import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SchedulingManagement from '~/pages/scheduling_management.vue'
import { setupApiMock } from '../../mocks/apiMocks'
import { mockSchedulingData } from '../../mocks/mockData'

describe('SchedulingManagement Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
    // Mock Date for consistent testing
    vi.setSystemTime(new Date('2024-01-15'))
  })

  it('should mount and load initial data', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Check that initial data was loaded
    expect(mockApi.scheduling.doMonthlyAdminView).toHaveBeenCalledWith({
      month: '2024-01',
      country: 'usa',
      city: 'nyc'
    })
  })

  it('should switch between cities', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Change city
    wrapper.vm.selectedCity = 'lax'
    await wrapper.vm.loadSchedulingData()

    // Verify API call with new city
    expect(mockApi.scheduling.doMonthlyAdminView).toHaveBeenCalledWith({
      month: '2024-01',
      country: 'usa',
      city: 'lax'
    })
  })

  it('should open day with capacity', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Set up day opening
    wrapper.vm.selectedDate = '2024-01-20'
    wrapper.vm.dayCapacity = 100
    wrapper.vm.startTime = '09:00'
    wrapper.vm.endTime = '17:00'
    wrapper.vm.slotDuration = 30

    // Open day
    await wrapper.vm.openDay()

    // Verify API call
    expect(mockApi.scheduling.doOpenDay).toHaveBeenCalledWith({
      country: 'usa',
      city: 'nyc',
      date: '2024-01-20',
      capacity: 100,
      startTime: '09:00',
      endTime: '17:00',
      slotDuration: 30
    })
  })

  it('should calculate slots correctly', () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    // Test slot calculation
    wrapper.vm.startTime = '09:00'
    wrapper.vm.endTime = '17:00'
    wrapper.vm.slotDuration = 30

    const slots = wrapper.vm.calculateSlots()

    // Should have slots from 9:00 to 16:30 (last slot starts 30 min before end)
    expect(slots.length).toBe(16) // 8 hours * 2 slots per hour
    expect(slots[0]).toBe('09:00')
    expect(slots[slots.length - 1]).toBe('16:30')
  })

  it('should block and unblock days', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Block a day
    wrapper.vm.selectedDate = '2024-01-21'
    await wrapper.vm.blockDay()

    expect(mockApi.scheduling.doBlockDay).toHaveBeenCalledWith({
      country: 'usa',
      city: 'nyc',
      date: '2024-01-21'
    })

    // Unblock the day
    await wrapper.vm.unblockDay()

    expect(mockApi.scheduling.doUnblockDay).toHaveBeenCalledWith({
      country: 'usa',
      city: 'nyc',
      date: '2024-01-21'
    })
  })

  it('should delete time slots', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Delete slots for a time range
    wrapper.vm.selectedDate = '2024-01-20'
    wrapper.vm.deleteStartTime = '10:00'
    wrapper.vm.deleteEndTime = '11:00'

    await wrapper.vm.deleteSlots()

    expect(mockApi.scheduling.doDeleteSlots).toHaveBeenCalledWith({
      country: 'usa',
      city: 'nyc',
      date: '2024-01-20',
      startTime: '10:00',
      endTime: '11:00'
    })
  })

  it('should display day appointments', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // View appointments for a day
    await wrapper.vm.viewDayAppointments('2024-01-20')

    expect(mockApi.scheduling.doAppointmentsForDay).toHaveBeenCalledWith({
      country: 'usa',
      city: 'nyc',
      date: '2024-01-20'
    })
  })

  it('should handle month navigation', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Navigate to next month
    wrapper.vm.currentMonth = '2024-02'
    await wrapper.vm.loadSchedulingData()

    expect(mockApi.scheduling.doMonthlyAdminView).toHaveBeenCalledWith({
      month: '2024-02',
      country: 'usa',
      city: 'nyc'
    })
  })

  it('should validate time inputs', () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    // Test valid time
    expect(wrapper.vm.isValidTime('09:00')).toBe(true)
    expect(wrapper.vm.isValidTime('23:59')).toBe(true)

    // Test invalid times
    expect(wrapper.vm.isValidTime('25:00')).toBe(false)
    expect(wrapper.vm.isValidTime('09:60')).toBe(false)
    expect(wrapper.vm.isValidTime('9:00')).toBe(false) // Should be 09:00
  })

  it('should calculate day statistics', async () => {
    const wrapper = mount(SchedulingManagement, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-calendar', 'v-dialog', 'v-btn', 'v-text-field', 'v-select']
      }
    })

    await nextTick()

    // Check day statistics
    const stats = wrapper.vm.getDayStats('2024-01-20')
    
    expect(stats).toEqual({
      used: 25,
      totalCapacity: 50,
      percentUsed: 50
    })
  })
})