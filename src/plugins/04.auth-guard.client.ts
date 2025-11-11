import { isTokenExpired } from '~/utils/sessionHandler'

export default defineNuxtPlugin({
  name: 'auth-guard',
  dependsOn: ['auth'],
  parallel: false, // Ensure proper order
  setup(nuxtApp) {
    // Only run on client side
    if (!process.client) return

    const router = useRouter()

    // Add global navigation guard
    router.beforeEach(async (to, from) => {

      // Skip auth check for login page and test pages
      if (to.path === '/login' || to.path.startsWith('/test-')) {
        return true
      }

      try {
        const authStore = useAuthStore()

        // Check if we have stored tokens first
        const storedToken = sessionStorage.getItem('idToken')
        if (!storedToken) {
          // Store current route for redirect after login
          if (to.path !== '/login') {
            sessionStorage.setItem('redirectAfterLogin', to.fullPath)
          }
          return '/login'
        }

        // Check if token is expired
        if (isTokenExpired(storedToken)) {
          await authStore.logout()
          // Store current route for redirect after login
          if (to.path !== '/login') {
            sessionStorage.setItem('redirectAfterLogin', to.fullPath)
          }
          return '/login'
        }

        // Check authentication status
        const isAuth = await authStore.checkAuthStatus()
        if (!isAuth) {
          // Store current route for redirect after login
          if (to.path !== '/login') {
            sessionStorage.setItem('redirectAfterLogin', to.fullPath)
          }
          return '/login'
        }

        // Validate session
        const isValid = await authStore.validateCurrentSession()
        if (!isValid) {
          await authStore.logout()
          // Store current route for redirect after login
          if (to.path !== '/login') {
            sessionStorage.setItem('redirectAfterLogin', to.fullPath)
          }
          return '/login'
        }

        return true

      } catch (error) {
        console.error('[Auth Guard] Error during auth check:', error)
        return '/login'
      }
    })
  }
})