// Centralized session expiration handling
export const handleSessionExpiration = async () => {
  console.log('[Session Handler] Handling session expiration')
  
  try {
    // Get auth store
    const authStore = useAuthStore()
    
    // Set session expired flag
    authStore.setSessionExpired(true)
    
    // Clear auth state
    await authStore.logout()
    
    // Clear any stored tokens
    if (process.client) {
      sessionStorage.removeItem('idToken')
      sessionStorage.removeItem('accessToken')
    }
    
    // Redirect to login with expired flag
    await navigateTo('/login?expired=true')
  } catch (error) {
    console.error('[Session Handler] Error handling session expiration:', error)
    // Fallback redirect
    if (process.client) {
      window.location.href = '/login?expired=true'
    }
  }
}

// Check if session is expired based on JWT token
export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    const expirationTime = payload.exp as number
    
    return expirationTime && currentTime >= expirationTime
  } catch (error) {
    console.error('[Session Handler] Error checking token expiration:', error)
    return true // Assume expired if can't parse
  }
}

// Get time until token expires (in seconds)
export const getTokenTimeToExpiry = (token: string): number => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const currentTime = Math.floor(Date.now() / 1000)
    const expirationTime = payload.exp as number
    
    return Math.max(0, expirationTime - currentTime)
  } catch (error) {
    console.error('[Session Handler] Error getting token expiry time:', error)
    return 0
  }
}