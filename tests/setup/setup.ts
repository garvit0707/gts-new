import { vi } from 'vitest'
import { config } from '@vue/test-utils'

// Mock Nuxt auto-imports
vi.mock('#app', () => ({
  definePageMeta: vi.fn(),
  navigateTo: vi.fn(),
  useRoute: vi.fn(() => ({
    params: {},
    query: {}
  })),
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn()
  })),
  useRuntimeConfig: vi.fn(() => ({
    public: {
      apiBase: 'http://localhost:3000/api'
    }
  }))
}))

// Mock Vuetify
vi.mock('vuetify', () => ({
  createVuetify: vi.fn(() => ({}))
}))

// Global test utilities
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock as any

// Configure Vue Test Utils
config.global.stubs = {
  NuxtLink: true,
  ClientOnly: true
}