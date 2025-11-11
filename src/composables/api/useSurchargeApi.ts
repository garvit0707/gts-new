import { ref, readonly } from 'vue'
import type { 
  ApiError,
  SurchargeApiMethods,
  SurchargeListResponse,
  SurchargeFileResponse,
  SaveSurchargeFileResponse,
  DeleteSurchargeFileResponse,
  SurchargeFileData
} from './types/surcharge.types'

/**
 * Surcharge API composable - handles surcharge configuration operations
 * Preserves exact API calls from the original services/surcharge.ts implementation
 */
export const useSurchargeApi = () => {
  const { $apiClient } = useNuxtApp()
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  // Helper function to handle API calls with loading state
  const handleApiCall = async <T>(
    apiCall: () => Promise<T>
  ): Promise<T> => {
    loading.value = true
    error.value = null
    try {
      const response = await apiCall()
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || 'Surcharge API call failed',
        status: err.response?.status,
        code: err.code,
        response: err.response
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Load Surcharge List - Preserves exact implementation with error handling
   * Original: this.apiClient.get('/configuration/surcharge/list').then((response) => response.data)
   */
  const doLoadSurchargeList = async (): Promise<SurchargeListResponse> => {
    return handleApiCall(async () => {
      try {
        const response = await $apiClient.get('/configuration/surcharge/list')
        return response.data
      } catch (error) {
        console.error('Error loading surcharge list:', error)
        throw error
      }
    })
  }

  /**
   * Load Surcharge File - Preserves exact implementation with 404 handling
   * Original: Complex implementation with ISO validation and 404 special handling
   */
  const doLoadSurchargeFile = async (iso: string): Promise<SurchargeFileResponse | null> => {
    return handleApiCall(async () => {
      if (!iso) throw new Error('ISO code is required to load file.')
      
      try {
        const response = await $apiClient.get(`/configuration/surcharge/${iso}`)
        return response.data
      } catch (error: any) {
        if (error.response && error.response.status === 404) {
          console.warn(`Surcharge file for ${iso} not found.`)
          return null
        }
        console.error(`Error loading surcharge file for ${iso}:`, error)
        throw error
      }
    })
  }

  /**
   * Save Surcharge File - Preserves exact implementation with validation
   * Original: this.apiClient.post('/configuration/surcharge', { iso, payload }).then((response) => response.data)
   */
  const doSaveSurchargeFile = async (iso: string, payload: SurchargeFileData): Promise<SaveSurchargeFileResponse> => {
    return handleApiCall(async () => {
      if (!iso || !payload)
        throw new Error('ISO code and payload are required to save file.')
      
      try {
        const response = await $apiClient.post('/configuration/surcharge', {
          iso,
          payload,
        })
        return response.data
      } catch (error) {
        console.error(`Error saving surcharge file for ${iso}:`, error)
        throw error
      }
    })
  }

  /**
   * Delete Surcharge File - Preserves exact implementation with DELETE method
   * Original: this.apiClient.delete(`/configuration/surcharge/${iso}`).then((response) => response.data)
   */
  const doDeleteSurchargeFile = async (iso: string): Promise<DeleteSurchargeFileResponse> => {
    return handleApiCall(async () => {
      if (!iso) throw new Error('ISO code is required to delete file.')
      
      try {
        const response = await $apiClient.delete(
          `/configuration/surcharge/${iso}`
        )
        return response.data
      } catch (error) {
        console.error(`Error deleting surcharge file for ${iso}:`, error)
        throw error
      }
    })
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/surcharge.ts
    doLoadSurchargeList,
    doLoadSurchargeFile,
    doSaveSurchargeFile,
    doDeleteSurchargeFile,
  }
}