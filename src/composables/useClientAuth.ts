import { ref, computed } from 'vue'

export const useClientAuth = () => {
  const authStore = useAuthStore()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Check if user is authenticated on client side
  const checkClientAuth = async () => {
    if (!process.client) {
      console.log('[Client Auth] Not on client side')
      return false
    }

    loading.value = true
    error.value = null

    try {
      console.log('[Client Auth] Checking authentication status')
      
      // Check for stored tokens first
      const storedToken = sessionStorage.getItem('idToken')
      if (!storedToken) {
        console.log('[Client Auth] No stored token found')
        return false
      }

      // Check authentication with store
      const isAuth = await authStore.checkAuthStatus()
      if (!isAuth) {
        console.log('[Client Auth] Store authentication check failed')
        return false
      }

      // Validate session
      const isValid = await authStore.validateCurrentSession()
      if (!isValid) {
        console.log('[Client Auth] Session validation failed')
        return false
      }

      console.log('[Client Auth] Authentication successful')
      return true

    } catch (err: any) {
      console.error('[Client Auth] Error during auth check:', err)
      error.value = err.message || 'Authentication check failed'
      return false
    } finally {
      loading.value = false
    }
  }

  // Force redirect to login
  const redirectToLogin = async (reason?: string) => {
    console.log('[Client Auth] Redirecting to login:', reason)
    
    if (reason === 'expired') {
      await navigateTo('/login?expired=true')
    } else {
      await navigateTo('/login')
    }
  }

  return {
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    user: computed(() => authStore.user),
    checkClientAuth,
    redirectToLogin
  }
}