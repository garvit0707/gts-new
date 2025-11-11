<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">Authentication Error Testing</h1>
      
      <!-- Token Status Card -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Current Token Status</h2>
        
        <div class="space-y-3">
          <div class="flex items-center justify-between py-2 border-b dark:border-gray-700">
            <span class="text-gray-600 dark:text-gray-400">Has Token:</span>
            <span :class="tokenStatus.hasToken ? 'text-green-600' : 'text-red-600'" class="font-medium">
              {{ tokenStatus.hasToken ? 'Yes' : 'No' }}
            </span>
          </div>
          
          <div class="flex items-center justify-between py-2 border-b dark:border-gray-700">
            <span class="text-gray-600 dark:text-gray-400">Token Valid:</span>
            <span :class="tokenStatus.isValid ? 'text-green-600' : 'text-red-600'" class="font-medium">
              {{ tokenStatus.isValid ? 'Valid' : 'Expired/Invalid' }}
            </span>
          </div>
          
          <div class="flex items-center justify-between py-2 border-b dark:border-gray-700">
            <span class="text-gray-600 dark:text-gray-400">Expires At:</span>
            <span class="text-gray-900 dark:text-white font-medium">
              {{ tokenStatus.expiresAt || 'N/A' }}
            </span>
          </div>
          
          <div class="flex items-center justify-between py-2">
            <span class="text-gray-600 dark:text-gray-400">Time Until Expiry:</span>
            <span :class="tokenStatus.timeUntilExpiry && tokenStatus.timeUntilExpiry.includes('expired') ? 'text-red-600' : 'text-gray-900 dark:text-white'" class="font-medium">
              {{ tokenStatus.timeUntilExpiry || 'N/A' }}
            </span>
          </div>
        </div>
        
        <button
          @click="checkTokenStatus"
          class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh Status
        </button>
      </div>

      <!-- Test Actions Card -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Test Actions</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Test 401 Response -->
          <div class="border dark:border-gray-700 rounded-lg p-4">
            <h3 class="font-medium text-gray-900 dark:text-white mb-2">Test 401 Response</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Simulate a 401 error from the API
            </p>
            <button
              @click="test401Error"
              :disabled="loading.test401"
              class="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {{ loading.test401 ? 'Testing...' : 'Trigger 401 Error' }}
            </button>
          </div>

          <!-- Test Expired Token -->
          <div class="border dark:border-gray-700 rounded-lg p-4">
            <h3 class="font-medium text-gray-900 dark:text-white mb-2">Test Expired Token</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Create an expired token and test API call
            </p>
            <button
              @click="testExpiredToken"
              :disabled="loading.testExpired"
              class="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
            >
              {{ loading.testExpired ? 'Testing...' : 'Test with Expired Token' }}
            </button>
          </div>

          <!-- Test Valid API Call -->
          <div class="border dark:border-gray-700 rounded-lg p-4">
            <h3 class="font-medium text-gray-900 dark:text-white mb-2">Test Valid API Call</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Make a normal API call with current token
            </p>
            <button
              @click="testValidCall"
              :disabled="loading.testValid"
              class="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {{ loading.testValid ? 'Testing...' : 'Make Valid API Call' }}
            </button>
          </div>

          <!-- Clear Token -->
          <div class="border dark:border-gray-700 rounded-lg p-4">
            <h3 class="font-medium text-gray-900 dark:text-white mb-2">Clear Token</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Remove token and test unauthenticated call
            </p>
            <button
              @click="clearTokenAndTest"
              :disabled="loading.testClear"
              class="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {{ loading.testClear ? 'Testing...' : 'Clear & Test' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Results Card -->
      <div v-if="testResults.length > 0" class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Test Results</h2>
        
        <div class="space-y-3">
          <div
            v-for="(result, index) in testResults"
            :key="index"
            class="p-4 rounded-lg"
            :class="{
              'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800': result.type === 'success',
              'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800': result.type === 'error',
              'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800': result.type === 'info'
            }"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h4 class="font-medium text-gray-900 dark:text-white">{{ result.test }}</h4>
                <p class="text-sm mt-1" :class="{
                  'text-green-700 dark:text-green-400': result.type === 'success',
                  'text-red-700 dark:text-red-400': result.type === 'error',
                  'text-blue-700 dark:text-blue-400': result.type === 'info'
                }">
                  {{ result.message }}
                </p>
                <p v-if="result.details" class="text-xs mt-2 text-gray-600 dark:text-gray-400 font-mono">
                  {{ result.details }}
                </p>
              </div>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ formatTime(result.timestamp) }}
              </span>
            </div>
          </div>
        </div>
        
        <button
          @click="clearResults"
          class="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Clear Results
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { isTokenExpired } from '~/utils/sessionHandler'

const authStore = useAuthStore()
const { $apiClient } = useNuxtApp()

const tokenStatus = ref({
  hasToken: false,
  isValid: false,
  expiresAt: null as string | null,
  timeUntilExpiry: null as string | null
})

const loading = ref({
  test401: false,
  testExpired: false,
  testValid: false,
  testClear: false
})

const testResults = ref<Array<{
  test: string
  type: 'success' | 'error' | 'info'
  message: string
  details?: string
  timestamp: Date
}>>([])

const checkTokenStatus = () => {
  const token = sessionStorage.getItem('idToken')
  
  if (!token) {
    tokenStatus.value = {
      hasToken: false,
      isValid: false,
      expiresAt: null,
      timeUntilExpiry: null
    }
    return
  }
  
  try {
    const parts = token.split('.')
    const payload = JSON.parse(atob(parts[1]))
    const expirationTime = payload.exp * 1000
    const currentTime = Date.now()
    const timeUntilExpiry = expirationTime - currentTime
    
    tokenStatus.value = {
      hasToken: true,
      isValid: !isTokenExpired(token),
      expiresAt: new Date(expirationTime).toLocaleString(),
      timeUntilExpiry: timeUntilExpiry > 0 
        ? `${Math.floor(timeUntilExpiry / 60000)} minutes`
        : 'Token expired'
    }
  } catch (error) {
    tokenStatus.value = {
      hasToken: true,
      isValid: false,
      expiresAt: 'Invalid token',
      timeUntilExpiry: 'Invalid token'
    }
  }
}

const addResult = (test: string, type: 'success' | 'error' | 'info', message: string, details?: string) => {
  testResults.value.unshift({
    test,
    type,
    message,
    details,
    timestamp: new Date()
  })
}

const test401Error = async () => {
  loading.value.test401 = true
  try {
    // Create a custom request that will return 401
    // We'll use a fake endpoint that doesn't exist with invalid auth
    const originalToken = sessionStorage.getItem('idToken')
    sessionStorage.setItem('idToken', 'invalid-token-to-trigger-401')
    
    await $apiClient.get('/test-401-endpoint')
    
    addResult('401 Error Test', 'error', 'API call succeeded unexpectedly', 'The 401 redirect did not trigger')
  } catch (error: any) {
    if (error.response?.status === 401) {
      addResult('401 Error Test', 'success', '401 error handled correctly', 'Should redirect to login page')
    } else {
      addResult('401 Error Test', 'error', `Unexpected error: ${error.message}`, error.response?.data)
    }
  } finally {
    loading.value.test401 = false
  }
}

const testExpiredToken = async () => {
  loading.value.testExpired = true
  try {
    // Create an expired token
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const payload = btoa(JSON.stringify({
      sub: 'test-user',
      email: 'test@example.com',
      exp: Math.floor(Date.now() / 1000) - 3600, // Expired 1 hour ago
      'cognito:username': 'test-user'
    }))
    const signature = 'fake-signature'
    const expiredToken = `${header}.${payload}.${signature}`
    
    const originalToken = sessionStorage.getItem('idToken')
    sessionStorage.setItem('idToken', expiredToken)
    
    await $apiClient.get('/billing')
    
    addResult('Expired Token Test', 'error', 'API call succeeded unexpectedly', 'Expired token was not detected')
    
    // Restore original token
    if (originalToken) {
      sessionStorage.setItem('idToken', originalToken)
    }
  } catch (error: any) {
    addResult('Expired Token Test', 'success', 'Expired token detected and handled', `Error: ${error.message}`)
  } finally {
    loading.value.testExpired = false
  }
}

const testValidCall = async () => {
  loading.value.testValid = true
  try {
    const response = await $apiClient.get('/billing')
    addResult('Valid API Call', 'success', 'API call succeeded', `Status: ${response.status}`)
  } catch (error: any) {
    addResult('Valid API Call', 'error', `API call failed: ${error.message}`, error.response?.data)
  } finally {
    loading.value.testValid = false
  }
}

const clearTokenAndTest = async () => {
  loading.value.testClear = true
  try {
    const originalToken = sessionStorage.getItem('idToken')
    sessionStorage.removeItem('idToken')
    sessionStorage.removeItem('accessToken')
    
    await $apiClient.get('/billing')
    
    addResult('No Token Test', 'error', 'API call succeeded without token', 'Authentication bypass detected')
    
    // Restore original token
    if (originalToken) {
      sessionStorage.setItem('idToken', originalToken)
    }
  } catch (error: any) {
    addResult('No Token Test', 'success', 'Unauthenticated call blocked', `Should redirect to login`)
    
    // Restore original token
    const originalToken = authStore.idToken
    if (originalToken) {
      sessionStorage.setItem('idToken', originalToken)
    }
  } finally {
    loading.value.testClear = false
  }
}

const clearResults = () => {
  testResults.value = []
}

const formatTime = (date: Date) => {
  return date.toLocaleTimeString()
}

onMounted(() => {
  checkTokenStatus()
  
  // Add initial info
  addResult('Page Loaded', 'info', 'Authentication error testing page ready', 'Use the buttons above to test various authentication scenarios')
})
</script>