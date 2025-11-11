import { ref, readonly } from 'vue'
import type { 
  ApiError,
  CognitoApiMethods,
  CognitoCallParams,
  CognitoResponse
} from './types/cognito.types'

/**
 * Cognito API composable - handles Cognito operations
 * Preserves exact API calls from the original services/cognito.ts implementation
 */
export const useCognitoApi = () => {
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
        message: err.message || 'Cognito API call failed',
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
   * Cognito Call - Preserves exact implementation with conditional POST/GET
   * Original: Complex conditional logic for POST with params vs GET without params
   */
  const doCognitoCall = async (path = 'list-users', params: CognitoCallParams | null = null): Promise<any> => {
    return handleApiCall(async () => {
      if (params) {
        return $apiClient
          .post(`/cognito/${path}`, params)
          .then((res: any) => res.data)
      } else {
        return $apiClient.get(`/cognito/${path}`).then((res: any) => res.data)
      }
    })
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/cognito.ts
    doCognitoCall,
  }
}