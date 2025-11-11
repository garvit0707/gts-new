import { useUtilApi } from '~/composables/api'

export const useBinManagerApi = () => {
  const { doListBins: apiDoListBins, doRemoveFromBin: apiDoRemoveFromBin, doAddToBin: apiDoAddToBin } = useUtilApi()
  
  const listBins = async (city: string) => {
    try {
      // Preserve exact API call as it was before
      const response = await apiDoListBins(city)
      return response.data || {}
    } catch (error) {
      console.error('Error listing bins:', error)
      return {}
    }
  }
  
  const removeFromBin = async (trackingNumber: string, binLocation: string) => {
    try {
      // Preserve exact API call as it was before
      await apiDoRemoveFromBin(trackingNumber, binLocation)
    } catch (error) {
      console.error('Error removing from bin:', error)
      throw error
    }
  }
  
  const addToBin = async (trackingNumber: string, binLocation: string) => {
    try {
      // Preserve exact API call as it was before
      await apiDoAddToBin(trackingNumber, binLocation)
    } catch (error) {
      console.error('Error adding to bin:', error)
      throw error
    }
  }
  
  return {
    listBins,
    removeFromBin,
    addToBin
  }
}