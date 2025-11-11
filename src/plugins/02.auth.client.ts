import { Amplify } from 'aws-amplify'
import { Hub } from 'aws-amplify/utils'
import { signInWithRedirect } from 'aws-amplify/auth'

export default defineNuxtPlugin({
  name: 'auth',
  dependsOn: ['pinia'],
  parallel: false, // Ensure this runs before other plugins
  async setup(nuxtApp) {
    // Only run on client side
    if (!process.client) return
    
    // Configure Amplify
    const config = useRuntimeConfig()
    
    
    Amplify.configure({
      Auth: {
        Cognito: {
          userPoolId: config.public.cognitoUserPoolId,
          userPoolClientId: config.public.cognitoClientId,
          loginWith: {
            oauth: {
              domain: config.public.cognitoDomain,
              scopes: ['email', 'openid', 'profile'],
              redirectSignIn: [`${window.location.origin}/dashboard`],
              redirectSignOut: [`${window.location.origin}/login`],
              responseType: 'token'
            }
          }
        }
      }
    })

    // Function to parse OAuth tokens from URL hash
    const parseHashTokens = (hash: string) => {
      const params = new URLSearchParams(hash.substring(1))
      const idToken = params.get('id_token')
      const accessToken = params.get('access_token')
      const expiresIn = params.get('expires_in')
      const tokenType = params.get('token_type')
      
      return { idToken, accessToken, expiresIn, tokenType }
    }

    // Function to handle OAuth tokens - called after stores are available
    const handleOAuthFlow = async () => {
      // Get auth store after Pinia is initialized
      const authStore = useAuthStore()
      
      
      // Get current URL hash directly from window (more reliable than route)
      const currentHash = window?.location?.hash || ''
      
      // Check if we have OAuth tokens in the URL hash
      if (currentHash && currentHash.includes('id_token')) {
        
        try {
          const tokens = parseHashTokens(currentHash)
          
          if (tokens.idToken && tokens.accessToken) {
            
            // Store tokens in session storage
            sessionStorage.setItem('idToken', tokens.idToken)
            sessionStorage.setItem('accessToken', tokens.accessToken)
            
            // Clean up the URL
            window.history.replaceState({}, document.title, window.location.pathname)
            
            // Now check auth status which should find the user
            const isAuth = await authStore.checkAuthStatus()
            
            if (isAuth) {
            } else {
              const { handleSessionExpiration } = await import('~/utils/sessionHandler')
              await handleSessionExpiration()
            }
          }
        } catch (error) {
          const { handleSessionExpiration } = await import('~/utils/sessionHandler')
          await handleSessionExpiration()
        }
      } else {
        // No OAuth tokens in URL, check if we have stored tokens
        const storedIdToken = sessionStorage.getItem('idToken')
        
        
        if (storedIdToken) {
          const isAuth = await authStore.checkAuthStatus()
          
          if (isAuth) {
          } else {
            sessionStorage.removeItem('idToken')
            sessionStorage.removeItem('accessToken')
          }
        } else {
        }
      }
    }

    // Wait for Pinia to be available, then handle OAuth
    await nuxtApp.runWithContext(() => handleOAuthFlow())

    // Listen for Auth events
    Hub.listen('auth', async (data) => {
      
      // Get auth store when needed (after Pinia is available)
      const authStore = useAuthStore()
      
      switch (data.payload.event) {
        case 'signedIn':
          authStore.checkAuthStatus()
          break
          
        case 'signedOut':
          sessionStorage.removeItem('idToken')
          sessionStorage.removeItem('accessToken')
          break
          
        case 'tokenRefresh':
          authStore.checkAuthStatus()
          break
          
        case 'tokenRefresh_failure':
          const { handleSessionExpiration } = await import('~/utils/sessionHandler')
          await handleSessionExpiration()
          break
      }
    })
  }
})