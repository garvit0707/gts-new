import { ref, readonly } from 'vue'
import type { 
  ApiError,
  CacheApiMethods,
  CacheItem,
  CacheResponse
} from './types/cache.types'

/**
 * Cache API composable - handles cache operations
 * Preserves exact API calls from the original services/cache.ts implementation
 */
export const useCacheApi = () => {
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
        message: err.message || 'Cache operation failed',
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
   * Get Cache - Preserves exact implementation
   * Original: cacheService.getCache(key)
   */
  const getCache = async (key: string): Promise<CacheItem | null> => {
    return handleApiCall(async () => {
      // Import cache service dynamically to avoid SSR issues
      const cacheService = await import('~/utils/cache').then(m => m.default)
      return cacheService.getCache(key)
    })
  }

  /**
   * Set Cache - Preserves exact implementation
   * Original: cacheService.setCache(key, data)
   */
  const setCache = async (key: string, data: any): Promise<void> => {
    return handleApiCall(async () => {
      // Import cache service dynamically to avoid SSR issues
      const cacheService = await import('~/utils/cache').then(m => m.default)
      return cacheService.setCache(key, data)
    })
  }

  /**
   * Clean Expired - Preserves exact implementation
   * Original: cacheService.cleanExpired()
   */
  const cleanExpired = async (): Promise<void> => {
    return handleApiCall(async () => {
      // Import cache service dynamically to avoid SSR issues
      const cacheService = await import('~/utils/cache').then(m => m.default)
      return cacheService.cleanExpired()
    })
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/cache.ts
    getCache,
    setCache,
    cleanExpired,
  }
}