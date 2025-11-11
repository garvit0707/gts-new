import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { 
  getBillingCache, 
  setBillingCache, 
  cleanExpiredBillingCache 
} from '../../src/services/indexedDBService'
import { getCache, setCache, cleanExpiredCache } from '../../src/utils/cache'

// Mock IndexedDB for testing
const mockIDB = {
  open: vi.fn(),
  deleteDatabase: vi.fn(),
}

// Mock the idb module
vi.mock('idb', () => ({
  openDB: vi.fn(() => Promise.resolve({
    transaction: vi.fn(() => ({
      objectStore: vi.fn(() => ({
        get: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        getAllKeys: vi.fn(() => []),
        clear: vi.fn(),
        getAll: vi.fn(() => [])
      })),
      complete: Promise.resolve()
    })),
    objectStoreNames: {
      contains: vi.fn(() => false)
    },
    createObjectStore: vi.fn()
  }))
}))

describe('IndexedDB Caching System Migration', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks()
    
    // Mock global IndexedDB for browser environment
    global.indexedDB = mockIDB as any
    global.window = { indexedDB: mockIDB } as any
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('IndexedDB Service Layer', () => {
    it('should create database with correct structure', async () => {
      const { openDB } = await import('idb')
      
      // Trigger database creation
      await getBillingCache('test-key')
      
      expect(openDB).toHaveBeenCalledWith('GTSScanning', 4, expect.any(Object))
    })

    it('should handle getBillingCache correctly', async () => {
      const testData = { data: 'test-data', timestamp: Date.now() }
      
      // Mock the store.get to return test data
      const { openDB } = await import('idb')
      const mockStore = {
        get: vi.fn().mockResolvedValue(testData),
        put: vi.fn(),
        delete: vi.fn(),
        getAllKeys: vi.fn(() => []),
        clear: vi.fn(),
        getAll: vi.fn(() => [])
      }
      
      const mockTransaction = {
        objectStore: vi.fn(() => mockStore),
        complete: Promise.resolve()
      }
      
      const mockDB = {
        transaction: vi.fn(() => mockTransaction),
        objectStoreNames: { contains: vi.fn(() => true) },
        createObjectStore: vi.fn()
      }
      
      vi.mocked(openDB).mockResolvedValue(mockDB as any)
      
      const result = await getBillingCache('test-key')
      
      expect(result).toEqual(testData)
      expect(mockDB.transaction).toHaveBeenCalledWith('billingCache', 'readonly')
      expect(mockStore.get).toHaveBeenCalledWith('test-key')
    })

    it('should handle setBillingCache correctly', async () => {
      const testKey = 'test-key'
      const testValue = { data: 'test-data', timestamp: Date.now() }
      
      const { openDB } = await import('idb')
      const mockStore = {
        get: vi.fn(),
        put: vi.fn().mockResolvedValue(undefined),
        delete: vi.fn(),
        getAllKeys: vi.fn(() => []),
        clear: vi.fn(),
        getAll: vi.fn(() => [])
      }
      
      const mockTransaction = {
        objectStore: vi.fn(() => mockStore),
        complete: Promise.resolve()
      }
      
      const mockDB = {
        transaction: vi.fn(() => mockTransaction),
        objectStoreNames: { contains: vi.fn(() => true) },
        createObjectStore: vi.fn()
      }
      
      vi.mocked(openDB).mockResolvedValue(mockDB as any)
      
      await setBillingCache(testKey, testValue)
      
      expect(mockDB.transaction).toHaveBeenCalledWith('billingCache', 'readwrite')
      expect(mockStore.put).toHaveBeenCalledWith(testValue, testKey)
    })

    it('should clean expired cache entries', async () => {
      const now = Date.now()
      const expiredEntry = { data: 'expired', timestamp: now - (25 * 60 * 60 * 1000) } // 25 hours ago
      const validEntry = { data: 'valid', timestamp: now - (1 * 60 * 60 * 1000) } // 1 hour ago
      
      const { openDB } = await import('idb')
      const mockStore = {
        get: vi.fn()
          .mockResolvedValueOnce(expiredEntry) // First call for expired key
          .mockResolvedValueOnce(validEntry),  // Second call for valid key
        put: vi.fn(),
        delete: vi.fn().mockResolvedValue(undefined),
        getAllKeys: vi.fn().mockResolvedValue(['expired-key', 'valid-key']),
        clear: vi.fn(),
        getAll: vi.fn(() => [])
      }
      
      const mockTransaction = {
        objectStore: vi.fn(() => mockStore),
        complete: Promise.resolve()
      }
      
      const mockDB = {
        transaction: vi.fn(() => mockTransaction),
        objectStoreNames: { contains: vi.fn(() => true) },
        createObjectStore: vi.fn()
      }
      
      vi.mocked(openDB).mockResolvedValue(mockDB as any)
      
      await cleanExpiredBillingCache(24 * 60 * 60 * 1000) // 24 hours TTL
      
      expect(mockStore.delete).toHaveBeenCalledWith('expired-key')
      expect(mockStore.delete).not.toHaveBeenCalledWith('valid-key')
    })
  })

  describe('Cache Utility Integration', () => {
    it('should integrate with IndexedDB service layer', async () => {
      const testKey = 'test-cache-key'
      const testData = { test: 'data' }
      
      // Mock the IndexedDB service functions
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue(null), // Cache miss
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      // Test cache miss
      const result = await getCache(testKey)
      expect(result).toBeNull()
      
      // Test cache set
      await setCache(testKey, testData)
      
      // Verify that IndexedDB functions were called
      const { setBillingCache, cleanExpiredBillingCache } = await import('../../src/services/indexedDBService')
      expect(setBillingCache).toHaveBeenCalledWith(testKey, {
        data: testData,
        timestamp: expect.any(Number)
      })
    })

    it('should return cached data when available and valid', async () => {
      const testKey = 'cached-data-key'
      const testData = { cached: 'data' }
      const testTimestamp = Date.now() - (1000 * 60 * 60) // 1 hour ago
      
      // Mock cache hit
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue({
          data: testData,
          timestamp: testTimestamp
        }),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      const result = await getCache(testKey)
      
      expect(result).toEqual({
        data: testData,
        cached: true,
        cachedAt: new Date(testTimestamp)
      })
    })

    it('should handle expired cache entries', async () => {
      const testKey = 'expired-data-key'
      const expiredTimestamp = Date.now() - (25 * 60 * 60 * 1000) // 25 hours ago
      
      // Mock expired cache entry
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue({
          data: { expired: 'data' },
          timestamp: expiredTimestamp
        }),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      const result = await getCache(testKey, 24 * 60 * 60 * 1000) // 24 hour TTL
      
      expect(result).toBeNull() // Should return null for expired data
    })

    it('should clean expired entries before checking cache', async () => {
      const testKey = 'cleanup-test-key'
      
      // Mock clean function
      const mockCleanExpired = vi.fn().mockResolvedValue(undefined)
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue(null),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: mockCleanExpired
      }))
      
      await getCache(testKey)
      
      expect(mockCleanExpired).toHaveBeenCalledWith(24 * 60 * 60 * 1000)
    })
  })

  describe('Original Implementation Compatibility', () => {
    it('should preserve 24-hour TTL default behavior', async () => {
      const twentyFourHoursInMs = 24 * 60 * 60 * 1000
      
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue(null),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      await getCache('test-key') // Should use default TTL
      
      const { cleanExpiredBillingCache } = await import('../../src/services/indexedDBService')
      expect(cleanExpiredBillingCache).toHaveBeenCalledWith(twentyFourHoursInMs)
    })

    it('should support custom TTL values', async () => {
      const customTTL = 12 * 60 * 60 * 1000 // 12 hours
      
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue(null),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      await getCache('test-key', customTTL)
      
      const { cleanExpiredBillingCache } = await import('../../src/services/indexedDBService')
      expect(cleanExpiredBillingCache).toHaveBeenCalledWith(customTTL)
    })

    it('should maintain same console logging behavior', async () => {
      const consoleSpy = vi.spyOn(console, 'log')
      
      // Test cache miss logging
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue(null),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      await getCache('test-key')
      expect(consoleSpy).toHaveBeenCalledWith('Cache miss or expired for test-key')
      
      // Test cache hit logging
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockResolvedValue({
          data: { test: 'data' },
          timestamp: Date.now() - 1000 // 1 second ago
        }),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      await getCache('cached-key')
      expect(consoleSpy).toHaveBeenCalledWith('Using cached data for cached-key')
      
      // Test cache set logging
      await setCache('new-key', { new: 'data' })
      expect(consoleSpy).toHaveBeenCalledWith('Cached data for new-key')
      
      consoleSpy.mockRestore()
    })
  })

  describe('Error Handling', () => {
    it('should handle IndexedDB errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Mock IndexedDB error
      vi.doMock('../../src/services/indexedDBService', () => ({
        getBillingCache: vi.fn().mockRejectedValue(new Error('IndexedDB error')),
        setBillingCache: vi.fn().mockResolvedValue(undefined),
        cleanExpiredBillingCache: vi.fn().mockResolvedValue(undefined)
      }))
      
      const result = await getBillingCache('error-key')
      
      expect(result).toBeNull()
      expect(consoleSpy).toHaveBeenCalledWith('Error getting billing cache:', expect.any(Error))
      
      consoleSpy.mockRestore()
    })

    it('should handle browser compatibility issues', async () => {
      // Remove IndexedDB support
      delete (global as any).window
      delete (global as any).indexedDB
      
      try {
        await getBillingCache('test-key')
        expect(true).toBe(false) // Should not reach here
      } catch (error) {
        expect((error as Error).message).toBe('Browser does not support IndexedDB')
      }
    })
  })
})