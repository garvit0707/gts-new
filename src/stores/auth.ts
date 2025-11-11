import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { signIn, signOut, getCurrentUser, fetchAuthSession, fetchUserAttributes } from 'aws-amplify/auth'
import { isTokenExpired } from '~/utils/sessionHandler'

interface User {
  username: string
  email: string
  groups?: string[]
  attributes?: any[]
  'cognito:groups'?: string[] // Add the original format
}

export const useAuthStore = defineStore('auth', () => {
  // State
  const isLoggedIn = ref(false)
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const loading = ref(false)
  const sessionExpired = ref(false)
  const idToken = ref<string | null>(null)
  
  // Getters
  const isAuthenticated = computed(() => isLoggedIn.value && !!token.value)
  const currentUser = computed(() => user.value)
  const userGroups = computed(() => user.value?.groups || [])
  
  // Check if user is logged in by checking AWS Cognito session
  const checkAuthStatus = async () => {
    try {
      if (!process.client) {
        return false
      }
      
      // First check if we have tokens in session storage
      const storedIdToken = sessionStorage.getItem('idToken')
      const storedAccessToken = sessionStorage.getItem('accessToken')
      
      if (storedIdToken) {
        // Check if token is expired
        if (isTokenExpired(storedIdToken)) {
          await logout()
          return false
        }
        
        
        // Parse the ID token to get user info
        try {
          const payload = JSON.parse(atob(storedIdToken.split('.')[1]))
          
          const userData: User = {
            username: payload['cognito:username'] || payload.sub,
            email: payload.email || '',
            groups: payload['cognito:groups'] || [],
            'cognito:groups': payload['cognito:groups'] || [],
            attributes: [
              { Name: 'email', Value: payload.email },
              { Name: 'sub', Value: payload.sub }
            ]
          }
          
          user.value = userData
          isLoggedIn.value = true
          token.value = storedIdToken
          idToken.value = storedIdToken
          
 
          return true
        } catch (error) {
          sessionStorage.removeItem('idToken')
          sessionStorage.removeItem('accessToken')
        }
      }
      
      // If no stored tokens, check for current authenticated user
      const cognitoUser = await getCurrentUser()
      
      if (cognitoUser) {
        // Get user attributes and session
        const attributes = await fetchUserAttributes()
        const session = await fetchAuthSession()
        const groups = session.tokens?.accessToken?.payload?.['cognito:groups'] as string[] || []
        
        const userData: User = {
          username: cognitoUser.username,
          email: attributes.email || '',
          groups,
          'cognito:groups': groups,
          attributes: Object.entries(attributes).map(([Name, Value]) => ({ Name, Value }))
        }
        
        user.value = userData
        isLoggedIn.value = true
        
        // Store the tokens
        const idTokenStr = session.tokens?.idToken?.toString()
        const accessTokenStr = session.tokens?.accessToken?.toString()
        if (idTokenStr) {
          token.value = idTokenStr
          idToken.value = idTokenStr
        }
        
        // Also store in session storage for persistence
        if (process.client && idTokenStr) {
          sessionStorage.setItem('idToken', idTokenStr)
          if (accessTokenStr) {
            sessionStorage.setItem('accessToken', accessTokenStr)
          }
        }
        
        return true
      }
      
      return false
    } catch (error) {
      console.log('[Auth Store] Error during auth check:', error)
      return false
    }
  }
  
  // Validate current session with Cognito
  const validateCurrentSession = async () => {
    try {
      if (!process.client) return false
      
      // First check if we have a stored token and validate it
      const storedIdToken = sessionStorage.getItem('idToken')
      if (storedIdToken) {
        if (!isTokenExpired(storedIdToken)) {
          return true
        } else {
          await logout()
          return false
        }
      }
      
      // If no valid stored token, check with Cognito
      const session = await fetchAuthSession()
      
      // Check if we have tokens
      if (!session.tokens) {
        return false
      }
      
      // Check if ID token exists and is not expired
      const idToken = session.tokens.idToken
      if (!idToken) {
        return false
      }
      
      // Check token expiration
      // AWS Amplify v6 tokens have an exp claim in the payload
      const currentTime = Math.floor(Date.now() / 1000)
      const tokenPayload = idToken.payload
      const expirationTime = tokenPayload.exp as number
      
      if (expirationTime && currentTime >= expirationTime) {
        return false
      }
      
      return true
    } catch (error) {
      console.error('Session validation failed:', error)
      return false
    }
  }
  
  // Login with AWS Cognito - redirect to hosted UI
  const login = async () => {
    loading.value = true
    try {
      if (!process.client) {
        throw new Error('Login can only be initiated on client side')
      }
      
      const config = useRuntimeConfig()
      
      // For AWS Amplify v6, we need to construct the OAuth URL manually
      const domain = config.public.cognitoDomain
      const clientId = config.public.cognitoClientId
      const redirectUri = encodeURIComponent(`${window.location.origin}/dashboard`)
      const responseType = 'token'
      const scope = encodeURIComponent('email openid profile')
      
      const authUrl = `https://${domain}/login?client_id=${clientId}&response_type=${responseType}&scope=${scope}&redirect_uri=${redirectUri}`
      
      // Redirect to Cognito hosted UI
      window.location.href = authUrl
      
      return { success: true }
    } catch (error: any) {
      console.error('Login failed:', error)
      return { 
        success: false, 
        error: error.message || 'Login failed' 
      }
    } finally {
      loading.value = false
    }
  }
  
  // Login with username/password (if not using hosted UI)
  const loginWithCredentials = async (username: string, password: string) => {
    loading.value = true
    let userData: User | null = null
    
    try {
      if (!process.client) {
        throw new Error('Login can only be initiated on client side')
      }
      
      // Sign in with username and password
      const { isSignedIn, nextStep } = await signIn({ username, password })
      
      if (isSignedIn) {
        // Get the current user and attributes
        const cognitoUser = await getCurrentUser()
        const attributes = await fetchUserAttributes()
        const session = await fetchAuthSession()
        const groups = session.tokens?.accessToken?.payload?.['cognito:groups'] as string[] || []
        
        userData = {
          username: cognitoUser.username,
          email: attributes.email || '',
          groups,
          attributes: Object.entries(attributes).map(([Name, Value]) => ({ Name, Value }))
        }
        
        user.value = userData
        isLoggedIn.value = true
        
        // Store the tokens
        const idTokenStr = session.tokens?.idToken?.toString()
        const accessTokenStr = session.tokens?.accessToken?.toString()
        if (idTokenStr) {
          token.value = idTokenStr
          idToken.value = idTokenStr
        }
        
        // Also store in session storage for persistence
        if (process.client && idTokenStr) {
          sessionStorage.setItem('idToken', idTokenStr)
          if (accessTokenStr) {
            sessionStorage.setItem('accessToken', accessTokenStr)
          }
        }
        
        return { success: true, user: userData }
      } else {
        throw new Error('Login failed: ' + nextStep.signInStep)
      }
    } catch (error: any) {
      console.error('Login failed:', error)
      return { 
        success: false, 
        error: error.message || 'Login failed' 
      }
    } finally {
      loading.value = false
    }
  }
  
  // Logout
  const logout = async () => {
    try {
      if (process.client) {
        // Sign out from Cognito
        await signOut()
      }
      
      // Clear local state
      user.value = null
      token.value = null
      idToken.value = null
      isLoggedIn.value = false
      
      // Clear session storage
      if (process.client) {
        sessionStorage.removeItem('idToken')
        sessionStorage.removeItem('accessToken')
      }
      
      // Navigate to login page
      await navigateTo('/login')
    } catch (error) {
      console.error('Logout failed:', error)
      // Even if logout fails, clear local state
      user.value = null
      token.value = null
      idToken.value = null
      isLoggedIn.value = false
      
      // Clear session storage
      if (process.client) {
        sessionStorage.removeItem('idToken')
        sessionStorage.removeItem('accessToken')
      }
      await navigateTo('/login')
    }
  }
  
  // Check if user has specific permission/group
  const hasPermission = (permission: string) => {
    if (!isAuthenticated.value) return false
    
    // For admin users, allow everything
    if (userGroups.value.includes('admin')) return true
    
    // Check specific permissions
    return userGroups.value.includes(permission)
  }
  
  // Check if user is admin
  const isAdmin = computed(() => userGroups.value.includes('admin'))
  
  // Set session expired flag
  const setSessionExpired = (expired: boolean) => {
    sessionExpired.value = expired
  }
  
  // Get session expired status
  const isSessionExpired = computed(() => sessionExpired.value)
  
  return {
    // State
    isLoggedIn,
    user,
    token,
    idToken,
    loading,
    sessionExpired,
    
    // Getters
    isAuthenticated,
    currentUser,
    userGroups,
    isAdmin,
    isSessionExpired,
    
    // Actions
    checkAuthStatus,
    validateCurrentSession,
    login,
    loginWithCredentials,
    logout,
    hasPermission,
    setSessionExpired
  }
})