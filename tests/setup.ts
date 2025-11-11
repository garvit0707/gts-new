/**
 * Vitest Test Setup
 * Global setup for unit and integration tests
 */

import { vi } from 'vitest'
import { config } from '@vue/test-utils'

// Mock Nuxt composables
vi.mock('#app', () => ({
  useNuxtApp: () => ({
    $api: {
      atlas: {
        doSearchInAtlas: vi.fn(),
        doGenerateDocumentTracker: vi.fn(),
        doUnbatchRecord: vi.fn(),
        doSearchVariationInAtlas: vi.fn(),
        ensureAcsPrefix: vi.fn()
      },
      search: {
        doSearch: vi.fn()
      },
      util: {
        doSetupAWB: vi.fn(),
        doProductLookup: vi.fn(),
        doListBucket: vi.fn()
      }
    }
  })
}))

// Mock vue-router
vi.mock('vue-router', () => ({
  useRoute: () => ({
    query: {
      country: 'USA',
      consulate: 'test',
      batch_id: 'TEST-001',
      useUid: 'false',
      useBarcode: 'false',
      isInboundBatch: 'false',
      atlas360: 'false',
      sort_by: 'surname',
      ignore_atlas_status: 'false'
    }
  }),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    go: vi.fn(),
    back: vi.fn(),
    forward: vi.fn()
  })
}))

// Mock XLSX
vi.mock('xlsx', () => ({
  read: vi.fn(),
  utils: {
    sheet_to_json: vi.fn(),
    decode_range: vi.fn(),
    encode_cell: vi.fn()
  }
}))

// Mock jsPDF
vi.mock('jspdf', () => ({
  default: vi.fn().mockImplementation(() => ({
    text: vi.fn(),
    setLineWidth: vi.fn(),
    save: vi.fn()
  }))
}))

// Mock jspdf-autotable
vi.mock('jspdf-autotable', () => ({
  default: vi.fn()
}))

// Mock lodash
vi.mock('lodash-es', () => ({
  chunk: vi.fn((array, size) => {
    const chunks = []
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size))
    }
    return chunks
  })
}))

// Global test configuration
config.global.mocks = {
  $t: (key: string) => key,
  $route: {
    query: {}
  },
  $router: {
    push: vi.fn()
  }
}

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn()
}))

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn()
}))

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16))

// Mock File API
global.FileReader = vi.fn().mockImplementation(() => ({
  readAsArrayBuffer: vi.fn(function(this: any) {
    // Simulate successful read
    setTimeout(() => {
      this.onload?.({ 
        target: { 
          result: new ArrayBuffer(0) 
        } 
      })
    }, 0)
  }),
  onload: null,
  result: null
}))

// Mock Blob and File
global.Blob = vi.fn().mockImplementation((content, options) => ({
  size: content?.length || 0,
  type: options?.type || '',
  arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
  text: () => Promise.resolve('')
}))

global.File = vi.fn().mockImplementation((content, filename, options) => ({
  ...new Blob(content, options),
  name: filename,
  lastModified: Date.now(),
  webkitRelativePath: ''
}))

// Console spy to reduce noise in tests
const originalConsoleError = console.error
console.error = (...args) => {
  // Only show actual errors, not Vue warnings
  if (typeof args[0] === 'string' && args[0].includes('[Vue warn]')) {
    return
  }
  originalConsoleError(...args)
}