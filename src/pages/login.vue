<template>
  <GlassLoginBackground>
    <!-- Loading State -->
    <Card v-if="loggedIn" class="w-full max-w-md mx-auto          
        [background:linear-gradient(to_bottom,rgba(255,255,255,0.35)_0%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0)_100%)]
      ">
      <CardContent class="flex flex-col items-center p-8">
        <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mb-4"></div>
        <h2 class="text-xl font-semibold mb-2">Authenticating...</h2>
        <p class="text-muted-foreground text-center">Please wait while we log you in</p>
      </CardContent>
    </Card>
    <!-- Login Form -->
    <Card v-else class="w-full max-w-md mx-auto relative
        backdrop-blur-[6px] backdrop-saturate-150
        rounded-3xl overflow-hidden border-none
        transition-transform duration-300 ease-out

        [background:linear-gradient(to_bottom,rgba(255,255,255,0.35)_0%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0)_100%)]
      ">
      <CardHeader class="text-center pb-4">
        <!-- Logo/Icon -->
        <div class="w-20 h-20 mx-auto mb-4 pr-2 rounded-3xl flex items-center justify-center
           backdrop-blur-[1px]
           shadow-[0_2px_2px_rgba(0,0,0,0.1)] 
           hover:scale-[1.05] transition-transform">

          <svg width="40px" height="40px" viewBox="0 0 24.00 24.00" fill="none" xmlns="http://www.w3.org/2000/svg"
            transform="matrix(1, 0, 0, 1, 0, 0)rotate(0)" stroke="#000" stroke-width="0.00024000000000000003">
            <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
            <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#CCCCCC"
              stroke-width="0.24000000000000005"></g>
            <g id="SVGRepo_iconCarrier">
              <path
                d="M13 2C10.2386 2 8 4.23858 8 7C8 7.55228 8.44772 8 9 8C9.55228 8 10 7.55228 10 7C10 5.34315 11.3431 4 13 4H17C18.6569 4 20 5.34315 20 7V17C20 18.6569 18.6569 20 17 20H13C11.3431 20 10 18.6569 10 17C10 16.4477 9.55228 16 9 16C8.44772 16 8 16.4477 8 17C8 19.7614 10.2386 22 13 22H17C19.7614 22 22 19.7614 22 17V7C22 4.23858 19.7614 2 17 2H13Z"
                fill="#000000"></path>
              <path
                d="M3 11C2.44772 11 2 11.4477 2 12C2 12.5523 2.44772 13 3 13H11.2821C11.1931 13.1098 11.1078 13.2163 11.0271 13.318C10.7816 13.6277 10.5738 13.8996 10.427 14.0945C10.3536 14.1921 10.2952 14.2705 10.255 14.3251L10.2084 14.3884L10.1959 14.4055L10.1915 14.4115C10.1914 14.4116 10.191 14.4122 11 15L10.1915 14.4115C9.86687 14.8583 9.96541 15.4844 10.4122 15.809C10.859 16.1336 11.4843 16.0346 11.809 15.5879L11.8118 15.584L11.822 15.57L11.8638 15.5132C11.9007 15.4632 11.9553 15.3897 12.0247 15.2975C12.1637 15.113 12.3612 14.8546 12.5942 14.5606C13.0655 13.9663 13.6623 13.2519 14.2071 12.7071L14.9142 12L14.2071 11.2929C13.6623 10.7481 13.0655 10.0337 12.5942 9.43937C12.3612 9.14542 12.1637 8.88702 12.0247 8.7025C11.9553 8.61033 11.9007 8.53682 11.8638 8.48679L11.822 8.43002L11.8118 8.41602L11.8095 8.41281C11.4848 7.96606 10.859 7.86637 10.4122 8.19098C9.96541 8.51561 9.86636 9.14098 10.191 9.58778L11 9C10.191 9.58778 10.1909 9.58773 10.191 9.58778L10.1925 9.58985L10.1959 9.59454L10.2084 9.61162L10.255 9.67492C10.2952 9.72946 10.3536 9.80795 10.427 9.90549C10.5738 10.1004 10.7816 10.3723 11.0271 10.682C11.1078 10.7837 11.1931 10.8902 11.2821 11H3Z"
                fill="#000000"></path>
            </g>
          </svg>
        </div>

        <h1 class="text-1xl font-bold mb-2 text-black">Welcome Back</h1>
        <h1 class="text-2xl font-bold mb-2 text-black">GTS Premium Admin</h1>
        <p class=" text-foreground">Sign in with your email </p>
      </CardHeader>

      <CardContent class="space-y-6">
        <!-- Error Alert -->
        <div v-if="showError"
          class="flex items-center p-4 bg-destructive/55 text-foreground border border-destructive/30 rounded-lg text-destructive">
          <svg class="w-5 h-5 mr-2 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
          <span class="text-sm">{{ error }}</span>
          <button @click="showError = false" class="ml-auto p-1 hover:bg-destructive/20 rounded">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Login Form -->
        <form @submit.prevent="loginWithCredentials" class="space-y-4">
          <div class="space-y-2">
            <div class="relative">
              <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <Input id="email" v-model="email" type="email" placeholder="Enter your email" required :disabled="loading"
                class="pl-10 rounded-xl [&]:!bg-white [&]:focus:!bg-white [&]:dark:!bg-white text-black"
                :class="{ 'border-destructive': emailError }" />
            </div>
            <p v-if="emailError" class="text-sm text-destructive">{{ emailError }}</p>
          </div>

          <div class="space-y-2 pb-[20px] bg-trasnparent">
            <div class="relative ">
              <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <circle cx="12" cy="16" r="1"></circle>
                <path d="m7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <Input id="password" v-model="password" :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password" required :disabled="loading"
                class="pl-10 pr-10 !bg-[#eff3f6] rounded-xl text-black" :class="{ 'border-destructive': passwordError }" />
              <button type="button" @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <svg v-if="showPassword" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2">
                  <path d="m1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="m1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="m15 9-6 6"></path>
                  <path d="m9 9 6 6"></path>
                </svg>
              </button>
            </div>
            <p v-if="passwordError" class="text-sm text-destructive">{{ passwordError }}</p>
          </div>

          <Button type="submit" :disabled="loading"
            class="w-full h-11 bg-[black] text-white hover:bg-[black/20] transition-colors rounded-xl">
            <div v-if="loading" class="flex items-center">
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
              Signing In...
            </div>
            <span v-else>Get Started</span>
          </Button>
        </form>

        <!-- Divider -->
        <div class="relative flex items-center">
          <div class="flex-grow border-t border-dashed border-gray-400"></div>
          <span class=" px-2 text-[#675f5f]  rounded-md text-foreground dark:text-white text-sm">Or Sign in
            with</span>
          <div class="flex-grow border-t border-dashed border-gray-400"></div>
        </div>

        <!-- AWS Cognito Button -->
        <Button variant="outline" @click="loginWithHostedUI" :disabled="loadingHosted"
          class="w-full h-11 bg-[#f3797e] text-white hover:bg-[#f3797eb5] transition-colors rounded-xl">
          <div v-if="loadingHosted" class="flex items-center">
            <div class="animate-spin rounded-xl h-4 w-4 border-b-2 border-foreground mr-2"></div>
            Redirecting...
          </div>
          <div v-else class="flex items-center">
            <svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M18.229 2.325c-.45-.175-.827-.29-1.119-.374L16.46 3.195c.15.094.315.175.45.266.135.091.24.183.329.298.089.115.157.25.199.403.042.153.057.322.042.505l-.195 2.385c-.012.152-.052.29-.119.413-.067.123-.162.232-.285.329-.123.096-.271.175-.446.235-.175.061-.372.09-.591.089l-2.401-.012c-.219 0-.416-.031-.591-.091-.175-.061-.323-.139-.446-.235-.123-.097-.218-.206-.285-.329-.067-.123-.107-.261-.119-.413l-.195-2.385c-.015-.183 0-.352.042-.505.042-.153.11-.288.199-.403.089-.115.194-.207.329-.298.135-.091.3-.172.45-.266L11.46 1.951c-.292.084-.669.199-1.119.374C9.892 2.5 9.443 2.672 9.015 2.865 8.587 3.058 8.183 3.269 7.804 3.5c-.379.231-.738.482-1.076.75-.338.268-.655.553-.951.855-.296.302-.569.618-.819.948-.25.33-.473.673-.669 1.029-.196.356-.361.724-.494 1.104-.133.38-.236.771-.307 1.173l-.017.097c-.005.027-.008.055-.008.083v5.312c0 .028.003.056.008.083l.017.097c.071.402.174.793.307 1.173.133.38.298.748.494 1.104.196.356.419.699.669 1.029.25.33.523.646.819.948.296.302.613.587.951.855.338.268.697.519 1.076.75.379.231.783.442 1.211.635.428.193.877.365 1.326.54.45.175.827.29 1.119.374l.65-1.244c-.15-.094-.315-.175-.45-.266-.135-.091-.24-.183-.329-.298-.089-.115-.157-.25-.199-.403-.042-.153-.057-.322-.042-.505l.195-2.385c.012-.152.052-.29.119-.413.067-.123.162-.232.285-.329.123-.096.271-.175.446-.235.175-.061.372-.09.591-.089l2.401.012c.219 0 .416.031.591.091.175.061.323.139.446.235.123.097.218.206.285.329.067.123.107.261.119.413l.195 2.385c.015.183 0 .352-.042.505-.042.153-.11.288-.199.403-.089.115-.194.207-.329.298-.135.091-.3.172-.45.266l.65 1.244c.292-.084.669-.199 1.119-.374.449-.175.898-.347 1.326-.54.428-.193.832-.404 1.211-.635.379-.231.738-.482 1.076-.75.338-.268.655-.553.951-.855.296-.302.569-.618.819-.948.25-.33.473-.673.669-1.029.196-.356.361-.724.494-1.104.133-.38.236-.771.307-1.173l.017-.097c.005-.027.008-.055.008-.083V9.688c0-.028-.003-.056-.008-.083l-.017-.097c-.071-.402-.174-.793-.307-1.173-.133-.38-.298-.748-.494-1.104-.196-.356-.419-.699-.669-1.029-.25-.33-.523-.646-.819-.948-.296-.302-.613-.587-.951-.855-.338-.268-.697-.519-1.076-.75-.379-.231-.783-.442-1.211-.635-.428-.193-.877-.365-1.326-.54Z" />
            </svg>
            AWS Cognito
          </div>
        </Button>
      </CardContent>

      <!-- Footer -->
      <CardContent class="pt-0 pb-6 text-center">
        <p class="text-xs text-foreground">
          © 2025 GTS Premium. All rights reserved.
        </p>
      </CardContent>
    </Card>
  </GlassLoginBackground>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

// Components are auto-imported by Nuxt from ~/components/ui/

// Disable auth for login page
definePageMeta({
  auth: false,
  layout: false
})

// Get auth store and router
const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

// Data properties
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const loadingHosted = ref(false)
const loggedIn = ref(false)
const showError = ref(false)
const error = ref('')

// Validation
const emailError = computed(() => {
  if (!email.value) return ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    return 'Please enter a valid email address'
  }
  return ''
})

const passwordError = computed(() => {
  if (!password.value) return ''
  if (password.value.length < 6) {
    return 'Password must be at least 6 characters'
  }
  return ''
})

const formValid = computed(() => {
  return email.value &&
    password.value &&
    !emailError.value &&
    !passwordError.value
})

// Check if already logged in on mount
onMounted(async () => {
  // Check for session expiration message
  if (route.query.expired === 'true') {
    error.value = 'Your session has expired. Please login again.'
    showError.value = true
  }

  const isAuth = await authStore.checkAuthStatus()
  if (isAuth) {
    // Already logged in, redirect to dashboard
    window.location.href = '/dashboard'
  }
})

// Direct login with username/password
const loginWithCredentials = async () => {
  if (!formValid.value) return

  loading.value = true
  showError.value = false

  try {
    const result = await authStore.loginWithCredentials(email.value, password.value)

    if (result.success) {
      loggedIn.value = true
      // Force a page reload to ensure auth state is properly initialized
      window.location.href = '/dashboard'
    } else {
      error.value = result.error || 'Invalid email or password'
      showError.value = true
    }
  } catch (err: any) {
    console.error('Login error:', err)
    error.value = err.message || 'Login failed'
    showError.value = true
  } finally {
    loading.value = false
  }
}

// Login with Cognito Hosted UI
const loginWithHostedUI = async () => {
  loadingHosted.value = true
  showError.value = false

  try {
    const result = await authStore.login()
    if (result.success) {
      loggedIn.value = true
      // The auth store will redirect to Cognito hosted UI
    } else {
      error.value = result.error || 'Failed to redirect to login page'
      showError.value = true
      loadingHosted.value = false
    }
  } catch (err: any) {
    console.error('Hosted UI login error:', err)
    error.value = err.message || 'Failed to redirect to login page'
    showError.value = true
    loadingHosted.value = false
  }
}
</script>

<style scoped>
input:focus {
  @apply ring-2 ring-blue-400 shadow-lg;
}

button {
  @apply transition duration-300 ease-out;
}

button:hover {
  @apply scale-[1.02] shadow-lg;
}
</style>