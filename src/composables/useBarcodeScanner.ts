import { ref } from 'vue'

type BarcodeScanCallback = (barcode: string) => void

export const useBarcodeScanner = () => {
  const isInitialized = ref(false)
  const scanBuffer = ref('')
  const scanTimeout = ref<NodeJS.Timeout | null>(null)
  let scanCallback: BarcodeScanCallback | null = null

  // Barcode scanner detection settings
  const SCAN_TIMEOUT_MS = 100 // Time to wait for complete barcode
  const MIN_BARCODE_LENGTH = 3 // Minimum length for valid barcode

  // Initialize barcode scanner
  const init = (callback: BarcodeScanCallback) => {
    if (isInitialized.value) {
      console.warn('Barcode scanner already initialized')
      return
    }

    scanCallback = callback
    
    // Add keypress listener for barcode scanner input
    document.addEventListener('keypress', handleKeypress)
    
    // Add keydown listener for special keys
    document.addEventListener('keydown', handleKeydown)
    
    isInitialized.value = true
    console.log('Barcode scanner initialized')
  }

  // Destroy barcode scanner
  const destroy = () => {
    if (!isInitialized.value) return

    document.removeEventListener('keypress', handleKeypress)
    document.removeEventListener('keydown', handleKeydown)
    
    if (scanTimeout.value) {
      clearTimeout(scanTimeout.value)
      scanTimeout.value = null
    }
    
    scanBuffer.value = ''
    scanCallback = null
    isInitialized.value = false
    
    console.log('Barcode scanner destroyed')
  }

  // Handle keypress events
  const handleKeypress = (event: KeyboardEvent) => {
    // Ignore if typing in an input field
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable) {
      return
    }

    // Add character to scan buffer
    scanBuffer.value += event.key

    // Clear existing timeout
    if (scanTimeout.value) {
      clearTimeout(scanTimeout.value)
    }

    // Set new timeout to process barcode
    scanTimeout.value = setTimeout(() => {
      processScanBuffer()
    }, SCAN_TIMEOUT_MS)
  }

  // Handle keydown events for special keys
  const handleKeydown = (event: KeyboardEvent) => {
    // Ignore if typing in an input field
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable) {
      return
    }

    // Process immediately on Enter key
    if (event.key === 'Enter' && scanBuffer.value.length >= MIN_BARCODE_LENGTH) {
      if (scanTimeout.value) {
        clearTimeout(scanTimeout.value)
        scanTimeout.value = null
      }
      processScanBuffer()
    }
  }

  // Process the scan buffer
  const processScanBuffer = () => {
    const barcode = scanBuffer.value.trim()
    
    if (barcode.length >= MIN_BARCODE_LENGTH && scanCallback) {
      console.log(`Barcode scanned: ${barcode}`)
      scanCallback(barcode)
    }
    
    // Clear buffer
    scanBuffer.value = ''
  }

  // Manual scan trigger (for testing or manual input)
  const manualScan = (barcode: string) => {
    if (!isInitialized.value || !scanCallback) {
      console.error('Barcode scanner not initialized')
      return
    }

    if (barcode.length >= MIN_BARCODE_LENGTH) {
      console.log(`Manual barcode scan: ${barcode}`)
      scanCallback(barcode)
    }
  }

  return {
    isInitialized,
    scanBuffer,
    init,
    destroy,
    manualScan
  }
}