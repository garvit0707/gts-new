import { ref } from 'vue'
import { useNotification } from './useNotification'

export const useBinManager = () => {
  const { showSuccess, showError } = useNotification()
  
  // State
  const currentBin = ref<string | null>(null)
  const currentDivider = ref<string | null>(null)
  const binContents = ref<Record<string, string[]>>({})
  const dividerPosition = ref(0)

  // Initialize bin manager
  const onInit = () => {
    // Reset state
    currentBin.value = null
    currentDivider.value = null
    binContents.value = {}
    dividerPosition.value = 0
  }

  // Set current bin
  const setBin = (binCode: string) => {
    console.log(`Setting bin to: ${binCode}`)
    currentBin.value = binCode
    
    // Initialize bin contents if not exists
    if (!binContents.value[binCode]) {
      binContents.value[binCode] = []
    }
    
    showSuccess(`Bin set to: ${binCode}`)
  }

  // Set current divider
  const setDivider = (dividerCode: string) => {
    console.log(`Setting divider to: ${dividerCode}`)
    currentDivider.value = dividerCode
    
    // Extract divider position from code if possible
    const match = dividerCode.match(/DIV-?(\d+)/)
    if (match) {
      dividerPosition.value = parseInt(match[1])
    }
    
    showSuccess(`Divider set to: ${dividerCode}`)
  }

  // Scan a document into the current bin
  const scan = (consulate: string, trackingNumber: string) => {
    if (!currentBin.value) {
      showError('No bin selected. Please scan a bin first.')
      return false
    }

    console.log(`Scanning ${trackingNumber} into bin ${currentBin.value}`)
    
    // Add to bin contents
    if (!binContents.value[currentBin.value]) {
      binContents.value[currentBin.value] = []
    }
    
    binContents.value[currentBin.value].push(trackingNumber)
    
    // Log the scan
    console.log(`Document ${trackingNumber} added to bin ${currentBin.value}`)
    
    return true
  }

  // Get contents of a specific bin
  const getBinContents = (binCode: string) => {
    return binContents.value[binCode] || []
  }

  // Clear a bin
  const clearBin = (binCode: string) => {
    if (binContents.value[binCode]) {
      binContents.value[binCode] = []
      showSuccess(`Bin ${binCode} cleared`)
    }
  }

  // Get all bins with contents
  const getAllBins = () => {
    return Object.keys(binContents.value).filter(
      bin => binContents.value[bin].length > 0
    )
  }

  // Export bin data
  const exportBinData = () => {
    const data = {
      timestamp: new Date().toISOString(),
      bins: binContents.value,
      currentBin: currentBin.value,
      currentDivider: currentDivider.value
    }
    
    return data
  }

  return {
    // State
    currentBin,
    currentDivider,
    binContents,
    dividerPosition,
    
    // Methods
    onInit,
    setBin,
    setDivider,
    scan,
    getBinContents,
    clearBin,
    getAllBins,
    exportBinData
  }
}