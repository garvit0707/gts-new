import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PrintLabels from '~/pages/print_labels.vue'
import { setupApiMock } from '../../mocks/apiMocks'

describe('PrintLabels Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>
  let mockJSPM: any

  beforeEach(() => {
    mockApi = setupApiMock()
    
    // Mock JSPrintManager
    mockJSPM = {
      auto_reconnect: true,
      websocket_status: { OPEN: 1, CLOSED: 0 },
      WS: { status: 1 },
      showAbout: vi.fn(),
      getClientAppInfo: vi.fn(() => Promise.resolve('1.0.0')),
      getPrinters: vi.fn(() => Promise.resolve('Printer1,Printer2')),
      ClientPrintJob: vi.fn().mockImplementation(() => ({
        clientPrinter: null,
        printerCommands: '',
        sendToClient: vi.fn(() => Promise.resolve())
      })),
      DefaultPrinter: vi.fn().mockImplementation(() => ({})),
      InstalledPrinter: vi.fn().mockImplementation((name) => ({ printerName: name }))
    }
    
    global.JSPM = mockJSPM
  })

  it('should mount and check printer connection', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    await nextTick()

    // Should check JSPM connection
    expect(wrapper.vm.jspmConnected).toBe(true)
    expect(mockJSPM.getClientAppInfo).toHaveBeenCalled()
  })

  it('should load available printers', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    await nextTick()

    await wrapper.vm.loadPrinters()

    expect(mockJSPM.getPrinters).toHaveBeenCalled()
    expect(wrapper.vm.availablePrinters).toEqual(['Printer1', 'Printer2'])
  })

  it('should search for labels', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    await nextTick()

    // Search by AWB
    wrapper.vm.searchType = 'awb'
    wrapper.vm.searchValue = 'AWB001'
    
    await wrapper.vm.searchLabels()

    expect(mockApi.invoicing.doFindLabel).toHaveBeenCalledWith({
      type: 'awb',
      value: 'AWB001'
    })
  })

  it('should generate label content', () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    const labelData = {
      recipientName: 'John Doe',
      recipientAddress: '123 Main St',
      recipientCity: 'New York',
      recipientZip: '10001',
      trackingNumber: 'TRK123456',
      serviceType: 'Express'
    }

    const zpl = wrapper.vm.generateZPL(labelData)

    // Check ZPL contains required fields
    expect(zpl).toContain('John Doe')
    expect(zpl).toContain('123 Main St')
    expect(zpl).toContain('TRK123456')
    expect(zpl).toContain('^XA') // ZPL start
    expect(zpl).toContain('^XZ') // ZPL end
  })

  it('should print single label', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    await nextTick()

    // Set printer and label
    wrapper.vm.selectedPrinter = 'Printer1'
    wrapper.vm.selectedLabel = {
      id: 'LBL001',
      data: { trackingNumber: 'TRK123' }
    }

    await wrapper.vm.printLabel()

    // Check print job was created
    expect(mockJSPM.ClientPrintJob).toHaveBeenCalled()
    
    // Get the mock instance
    const printJob = mockJSPM.ClientPrintJob.mock.results[0].value
    expect(printJob.sendToClient).toHaveBeenCalled()
  })

  it('should print multiple labels', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    await nextTick()

    // Set printer and labels
    wrapper.vm.selectedPrinter = 'Printer1'
    wrapper.vm.selectedLabels = [
      { id: 'LBL001', data: { trackingNumber: 'TRK123' } },
      { id: 'LBL002', data: { trackingNumber: 'TRK456' } }
    ]
    wrapper.vm.copies = 2

    await wrapper.vm.printBatch()

    // Should create print jobs for each label × copies
    expect(mockJSPM.ClientPrintJob).toHaveBeenCalledTimes(4) // 2 labels × 2 copies
  })

  it('should preview label', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    await nextTick()

    const labelData = {
      recipientName: 'John Doe',
      trackingNumber: 'TRK123456'
    }

    wrapper.vm.previewLabel(labelData)

    expect(wrapper.vm.showPreview).toBe(true)
    expect(wrapper.vm.previewContent).toContain('John Doe')
    expect(wrapper.vm.previewContent).toContain('TRK123456')
  })

  it('should save printer preference', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    const setItemSpy = vi.spyOn(localStorage, 'setItem')

    await nextTick()

    wrapper.vm.selectedPrinter = 'Printer2'
    wrapper.vm.savePrinterPreference()

    expect(setItemSpy).toHaveBeenCalledWith('preferredPrinter', 'Printer2')
  })

  it('should handle print errors', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    // Mock print failure
    mockJSPM.ClientPrintJob.mockImplementationOnce(() => ({
      sendToClient: vi.fn(() => Promise.reject(new Error('Printer offline')))
    }))

    await nextTick()

    wrapper.vm.selectedPrinter = 'Printer1'
    wrapper.vm.selectedLabel = { id: 'LBL001' }

    await wrapper.vm.printLabel()

    expect(wrapper.vm.printError).toBe('Printer offline')
    expect(wrapper.vm.showError).toBe(true)
  })

  it('should validate label format', () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    // Valid label
    const validLabel = {
      recipientName: 'John Doe',
      recipientAddress: '123 Main St',
      trackingNumber: 'TRK123'
    }
    expect(wrapper.vm.validateLabel(validLabel)).toBe(true)

    // Invalid label (missing required field)
    const invalidLabel = {
      recipientName: 'John Doe',
      trackingNumber: ''
    }
    expect(wrapper.vm.validateLabel(invalidLabel)).toBe(false)
  })

  it('should export labels to PDF', async () => {
    const wrapper = mount(PrintLabels, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-card', 'v-dialog', 'v-btn', 'v-text-field', 'v-select', 'v-textarea']
      }
    })

    // Mock jsPDF
    const mockJsPDF = {
      text: vi.fn(),
      save: vi.fn(),
      addPage: vi.fn()
    }
    
    global.jsPDF = vi.fn(() => mockJsPDF)

    await nextTick()

    wrapper.vm.selectedLabels = [
      { id: 'LBL001', data: { trackingNumber: 'TRK123' } },
      { id: 'LBL002', data: { trackingNumber: 'TRK456' } }
    ]

    await wrapper.vm.exportToPDF()

    expect(mockJsPDF.save).toHaveBeenCalledWith('labels.pdf')
  })
})