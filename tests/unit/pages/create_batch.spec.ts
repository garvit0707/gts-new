import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import CreateBatch from '~/pages/create_batch.vue'
import { setupApiMock } from '../../mocks/apiMocks'
import { mockBatchData } from '../../mocks/mockData'

describe('CreateBatch Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
  })

  it('should mount and initialize', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Check initial state
    expect(wrapper.vm.batchItems).toEqual([])
    expect(wrapper.vm.batchName).toBe('')
    expect(wrapper.vm.processing).toBe(false)
  })

  it('should load unbatched items', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    await wrapper.vm.loadUnbatchedItems()

    // Verify API call
    expect(mockApi.atlas.doLoadUnbatched).toHaveBeenCalled()
  })

  it('should add items to batch', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Add items
    const itemsToAdd = [
      { id: 'ITEM001', type: 'passport' },
      { id: 'ITEM002', type: 'document' }
    ]
    
    wrapper.vm.addItemsToBatch(itemsToAdd)

    expect(wrapper.vm.batchItems.length).toBe(2)
    expect(wrapper.vm.batchItems).toEqual(itemsToAdd)
  })

  it('should remove items from batch', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Add items first
    wrapper.vm.batchItems = [
      { id: 'ITEM001', type: 'passport' },
      { id: 'ITEM002', type: 'document' }
    ]

    // Remove one item
    wrapper.vm.removeFromBatch('ITEM001')

    expect(wrapper.vm.batchItems.length).toBe(1)
    expect(wrapper.vm.batchItems[0].id).toBe('ITEM002')
  })

  it('should validate batch before processing', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Empty batch should be invalid
    expect(wrapper.vm.validateBatch()).toBe(false)

    // Add items and name
    wrapper.vm.batchItems = [{ id: 'ITEM001', type: 'passport' }]
    wrapper.vm.batchName = 'Test Batch'

    expect(wrapper.vm.validateBatch()).toBe(true)
  })

  it('should process batch', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Setup batch
    wrapper.vm.batchItems = [
      { id: 'ITEM001', type: 'passport' },
      { id: 'ITEM002', type: 'document' }
    ]
    wrapper.vm.batchName = 'Test Batch'
    wrapper.vm.batchType = 'standard'

    // Process batch
    await wrapper.vm.processBatch()

    // Verify API call
    expect(mockApi.atlas.doProcessBatch).toHaveBeenCalledWith({
      name: 'Test Batch',
      type: 'standard',
      items: ['ITEM001', 'ITEM002']
    })

    // Should show results
    expect(wrapper.vm.processingResults).toBeDefined()
  })

  it('should show processing progress', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Check initial state
    expect(wrapper.vm.processing).toBe(false)
    expect(wrapper.vm.processingProgress).toBe(0)

    // Start processing
    wrapper.vm.batchItems = [{ id: 'ITEM001' }]
    wrapper.vm.batchName = 'Test'
    
    const processPromise = wrapper.vm.processBatch()
    
    // Should be processing
    expect(wrapper.vm.processing).toBe(true)
    
    await processPromise
    
    // Should be done
    expect(wrapper.vm.processing).toBe(false)
    expect(wrapper.vm.processingProgress).toBe(100)
  })

  it('should clear batch', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Setup batch
    wrapper.vm.batchItems = [
      { id: 'ITEM001' },
      { id: 'ITEM002' }
    ]
    wrapper.vm.batchName = 'Test Batch'

    // Clear batch
    wrapper.vm.clearBatch()

    expect(wrapper.vm.batchItems).toEqual([])
    expect(wrapper.vm.batchName).toBe('')
  })

  it('should search items', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Search for items
    wrapper.vm.searchQuery = 'passport'
    await wrapper.vm.searchItems()

    expect(mockApi.atlas.doSearchInAtlas).toHaveBeenCalledWith({
      query: 'passport',
      type: 'unbatched'
    })
  })

  it('should generate document tracker', async () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    await nextTick()

    // Process a batch first
    wrapper.vm.processingResults = {
      batchId: 'BATCH001',
      success: true
    }

    // Generate tracker
    await wrapper.vm.generateDocumentTracker()

    expect(mockApi.atlas.doGenerateDocumentTracker).toHaveBeenCalledWith({
      batchId: 'BATCH001'
    })
  })

  it('should handle batch size limits', () => {
    const wrapper = mount(CreateBatch, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-progress-linear']
      }
    })

    // Add items up to limit
    const items = Array.from({ length: 100 }, (_, i) => ({ id: `ITEM${i}` }))
    wrapper.vm.batchItems = items

    // Should not allow more
    expect(wrapper.vm.canAddMore()).toBe(false)
    
    // With fewer items, should allow
    wrapper.vm.batchItems = items.slice(0, 50)
    expect(wrapper.vm.canAddMore()).toBe(true)
  })
})