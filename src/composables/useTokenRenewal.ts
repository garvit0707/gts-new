import { ref, onMounted, onUnmounted, readonly } from 'vue'
import { useAuthStore } from '~/stores/auth'

interface TokenRenewalOptions {
  checkInterval?: number // Check every N milliseconds (default: 60000 = 1 minute)
  renewBeforeExpiry?: number // Renew N seconds before expiry (default: 300 = 5 minutes)
  maxRetries?: number // Max renewal attempts (default: 3)
  onRenewalStart?: () => void
  onRenewalSuccess?: () => void
  onRenewalError?: (error: string) => void
}

export const useTokenRenewal = (options: TokenRenewalOptions = {}) => {
  const authStore = useAuthStore()
  const config = useRuntimeConfig()
  
  const {
    checkInterval = 60000, // 1 minute
    renewBeforeExpiry = 300, // 5 minutes
    maxRetries = 3,
    onRenewalStart,
    onRenewalSuccess,
    onRenewalError
  } = options

  // State
  const isRenewing = ref(false)
  const lastRenewalAttempt = ref<Date | null>(null)
  const renewalRetries = ref(0)
  const nextRenewalCheck = ref<Date | null>(null)

  let checkIntervalId: NodeJS.Timeout | null = null

  // Parse JWT token to get expiry time
  const getTokenExpiry = (token: string): Date | null => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload.exp) {
        return new Date(payload.exp * 1000)
      }
    } catch (error) {
      console.error('[Token Renewal] Error parsing token:', error)
    }
    return null
  }

  // Check if token needs renewal
  const shouldRenewToken = (token: string): boolean => {
    const expiry = getTokenExpiry(token)
    if (!expiry) return false

    const now = new Date()
    const timeUntilExpiry = expiry.getTime() - now.getTime()
    const renewThreshold = renewBeforeExpiry * 1000 // Convert to milliseconds

    return timeUntilExpiry <= renewThreshold
  }

  // Perform token renewal using silent iframe
  const renewTokenSilently = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      try {
        if (!process.client) {
          resolve(false)
          return
        }

        console.log('[Token Renewal] Starting silent renewal')
        isRenewing.value = true
        onRenewalStart?.()

        // Create hidden iframe for silent renewal
        const iframe = document.createElement('iframe')
        iframe.style.display = 'none'
        iframe.style.position = 'absolute'
        iframe.style.width = '0'
        iframe.style.height = '0'
        
        const domain = config.public.cognitoDomain
        const clientId = config.public.cognitoClientId
        const redirectUri = encodeURIComponent(`${window.location.origin}/dashboard`)
        
        // Use prompt=none for silent renewal
        const renewalUrl = `https://${domain}/login?client_id=${clientId}&response_type=token&scope=email%20openid%20profile&redirect_uri=${redirectUri}&prompt=none`
        
        // Set up message listener for iframe response
        const handleMessage = (event: MessageEvent) => {
          try {
            // Verify origin
            if (!event.origin.includes(domain)) {
              return
            }

            const url = new URL(event.data?.url || event.data || '')
            const hash = url.hash.substring(1)
            const params = new URLSearchParams(hash)
            
            const newIdToken = params.get('id_token')
            const newAccessToken = params.get('access_token')
            const error = params.get('error')

            if (error) {
              console.error('[Token Renewal] Silent renewal failed:', error)
              onRenewalError?.(error)
              resolve(false)
            } else if (newIdToken) {
              console.log('[Token Renewal] Silent renewal successful')
              
              // Update tokens in store and session storage
              authStore.token = newIdToken
              authStore.idToken = newIdToken
              
              if (process.client) {
                sessionStorage.setItem('idToken', newIdToken)
                if (newAccessToken) {
                  sessionStorage.setItem('accessToken', newAccessToken)
                }
              }

              // Update user info from new token
              try {
                const payload = JSON.parse(atob(newIdToken.split('.')[1]))
                const userData = {
                  username: payload['cognito:username'] || payload.sub,
                  email: payload.email || '',
                  groups: payload['cognito:groups'] || [],
                  'cognito:groups': payload['cognito:groups'] || [],
                  attributes: [
                    { Name: 'email', Value: payload.email },
                    { Name: 'sub', Value: payload.sub }
                  ]
                }
                authStore.user = userData
              } catch (parseError) {
                console.error('[Token Renewal] Error parsing renewed token:', parseError)
              }

              renewalRetries.value = 0
              onRenewalSuccess?.()
              resolve(true)
            } else {
              console.error('[Token Renewal] No token received in silent renewal')
              resolve(false)
            }
          } catch (parseError) {
            console.error('[Token Renewal] Error processing renewal response:', parseError)
            resolve(false)
          } finally {
            // Cleanup
            window.removeEventListener('message', handleMessage)
            document.body.removeChild(iframe)
            isRenewing.value = false
          }
        }

        // Add message listener
        window.addEventListener('message', handleMessage)
        
        // Handle iframe load timeout
        const timeoutId = setTimeout(() => {
          console.error('[Token Renewal] Silent renewal timeout')
          window.removeEventListener('message', handleMessage)
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe)
          }
          isRenewing.value = false
          onRenewalError?.('timeout')
          resolve(false)
        }, 10000) // 10 second timeout

        // Set iframe source and add to DOM
        iframe.src = renewalUrl
        document.body.appendChild(iframe)

        // Handle iframe load
        iframe.onload = () => {
          // Send ready message to iframe
          setTimeout(() => {
            try {
              iframe.contentWindow?.postMessage('getToken', `https://${domain}`)
            } catch (e) {
              // Cross-origin restrictions expected
            }
          }, 1000)
        }

      } catch (error) {
        console.error('[Token Renewal] Error setting up silent renewal:', error)
        isRenewing.value = false
        onRenewalError?.(error instanceof Error ? error.message : 'Unknown error')
        resolve(false)
      }
    })
  }

  // Fallback: redirect to login for renewal
  const renewTokenWithRedirect = () => {
    console.log('[Token Renewal] Falling back to redirect renewal')
    
    if (!process.client) return
    
    const domain = config.public.cognitoDomain
    const clientId = config.public.cognitoClientId
    const redirectUri = encodeURIComponent(`${window.location.origin}${window.location.pathname}`)
    
    const renewalUrl = `https://${domain}/login?client_id=${clientId}&response_type=token&scope=email%20openid%20profile&redirect_uri=${redirectUri}`
    
    // Store current location to restore after renewal
    sessionStorage.setItem('preRenewalLocation', window.location.href)
    
    window.location.href = renewalUrl
  }

  // Main renewal function
  const renewToken = async (): Promise<boolean> => {
    if (isRenewing.value) {
      console.log('[Token Renewal] Renewal already in progress')
      return false
    }

    if (renewalRetries.value >= maxRetries) {
      console.error('[Token Renewal] Max retries exceeded, redirecting to login')
      renewTokenWithRedirect()
      return false
    }

    lastRenewalAttempt.value = new Date()
    renewalRetries.value++

    try {
      const success = await renewTokenSilently()
      
      if (!success && renewalRetries.value < maxRetries) {
        console.log('[Token Renewal] Silent renewal failed, retrying...')
        setTimeout(() => renewToken(), 5000) // Retry after 5 seconds
        return false
      } else if (!success) {
        console.log('[Token Renewal] Silent renewal failed, using redirect')
        renewTokenWithRedirect()
        return false
      }

      return true
    } catch (error) {
      console.error('[Token Renewal] Error during renewal:', error)
      onRenewalError?.(error instanceof Error ? error.message : 'Unknown error')
      
      if (renewalRetries.value >= maxRetries) {
        renewTokenWithRedirect()
      }
      return false
    }
  }

  // Check tokens and renew if needed
  const checkAndRenewTokens = async () => {
    if (!process.client || !authStore.isAuthenticated) {
      return
    }

    const currentToken = authStore.token || authStore.idToken
    if (!currentToken) {
      return
    }

    try {
      if (shouldRenewToken(currentToken)) {
        console.log('[Token Renewal] Token needs renewal')
        await renewToken()
      } else {
        // Calculate next check time
        const expiry = getTokenExpiry(currentToken)
        if (expiry) {
          const timeUntilRenewal = expiry.getTime() - Date.now() - (renewBeforeExpiry * 1000)
          nextRenewalCheck.value = new Date(Date.now() + Math.min(timeUntilRenewal, checkInterval))
        }
      }
    } catch (error) {
      console.error('[Token Renewal] Error during token check:', error)
    }
  }

  // Start automatic renewal service
  const startAutomaticRenewal = () => {
    if (!process.client) return

    console.log('[Token Renewal] Starting automatic renewal service')
    
    // Initial check
    checkAndRenewTokens()
    
    // Set up periodic checks
    checkIntervalId = setInterval(checkAndRenewTokens, checkInterval)
  }

  // Stop automatic renewal service
  const stopAutomaticRenewal = () => {
    if (checkIntervalId) {
      clearInterval(checkIntervalId)
      checkIntervalId = null
    }
    console.log('[Token Renewal] Stopped automatic renewal service')
  }

  // Check if user returned from renewal redirect
  const handlePostRenewalRedirect = () => {
    if (!process.client) return

    const preRenewalLocation = sessionStorage.getItem('preRenewalLocation')
    if (preRenewalLocation && preRenewalLocation !== window.location.href) {
      console.log('[Token Renewal] Restoring location after renewal')
      sessionStorage.removeItem('preRenewalLocation')
      // Don't redirect immediately, let the current page load with new tokens
    }
  }

  // Lifecycle hooks
  onMounted(() => {
    if (process.client) {
      handlePostRenewalRedirect()
      startAutomaticRenewal()
    }
  })

  onUnmounted(() => {
    stopAutomaticRenewal()
  })

  return {
    // State
    isRenewing: readonly(isRenewing),
    lastRenewalAttempt: readonly(lastRenewalAttempt),
    renewalRetries: readonly(renewalRetries),
    nextRenewalCheck: readonly(nextRenewalCheck),
    
    // Methods
    renewToken,
    checkAndRenewTokens,
    startAutomaticRenewal,
    stopAutomaticRenewal,
    shouldRenewToken: (token: string) => shouldRenewToken(token),
    getTokenExpiry: (token: string) => getTokenExpiry(token)
  }
}