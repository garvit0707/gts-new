import { useAuthStore } from '~/stores/auth'
import { isTokenExpired } from '~/utils/sessionHandler'
import type { AxiosInstance, AxiosError } from 'axios'

/**
 * Setup API interceptors for authentication handling
 */
export function setupApiInterceptors(axiosInstance: AxiosInstance) {
  const router = useRouter()
  const authStore = useAuthStore()
  
  // Request interceptor - Add auth token and check expiration
  axiosInstance.interceptors.request.use(
    (config) => {
      // Get token from session storage or auth store
      const token = sessionStorage.getItem('idToken') || authStore.idToken
      
      if (token) {
        // Check if token is expired before making request
        if (isTokenExpired(token)) {
          console.warn('[API Interceptor] Token expired, redirecting to login')
          
          // Clear auth state
          authStore.logout()
          
          // Redirect to login
          router.push('/login')
          
          // Cancel the request
          return Promise.reject(new Error('Token expired'))
        }
        
        // Add token to headers
        config.headers.Authorization = `Bearer ${token}`
      }
      
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )
  
  // Response interceptor - Handle 401 errors
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as any
      
      // Check if error is 401 Unauthorized
      if (error.response?.status === 401) {
        console.warn('[API Interceptor] Received 401 error, user unauthorized')
        
        // Prevent infinite loop
        if (!originalRequest._retry) {
          originalRequest._retry = true
          
          // Clear auth state
          authStore.logout()
          
          // Store current route for redirect after login
          const currentRoute = router.currentRoute.value.fullPath
          if (currentRoute !== '/login') {
            sessionStorage.setItem('redirectAfterLogin', currentRoute)
          }
          
          // Redirect to login page
          await router.push('/login')
          
          return Promise.reject(error)
        }
      }
      
      // Handle other errors
      return Promise.reject(error)
    }
  )
}

/**
 * Composable for API error handling
 */
export const useApiInterceptor = () => {
  const router = useRouter()
  const authStore = useAuthStore()
  
  /**
   * Check if current token is valid
   */
  const checkTokenValidity = (): boolean => {
    const token = sessionStorage.getItem('idToken') || authStore.idToken
    
    if (!token) {
      console.log('[Token Check] No token found')
      return false
    }
    
    if (isTokenExpired(token)) {
      console.log('[Token Check] Token is expired')
      return false
    }
    
    return true
  }
  
  /**
   * Handle authentication error
   */
  const handleAuthError = async (error: any) => {
    console.error('[Auth Error]', error)
    
    // Clear auth state
    authStore.logout()
    
    // Store current route for redirect after login
    const currentRoute = router.currentRoute.value.fullPath
    if (currentRoute !== '/login') {
      sessionStorage.setItem('redirectAfterLogin', currentRoute)
    }
    
    // Redirect to login
    await router.push('/login')
  }
  
  /**
   * Validate token before API call
   */
  const validateTokenBeforeCall = async (): Promise<boolean> => {
    if (!checkTokenValidity()) {
      await handleAuthError(new Error('Token invalid or expired'))
      return false
    }
    return true
  }
  
  return {
    checkTokenValidity,
    handleAuthError,
    validateTokenBeforeCall,
    isTokenExpired,
    setupApiInterceptors
  }
}