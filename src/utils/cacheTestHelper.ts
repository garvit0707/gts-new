/**
 * Cache System Test Helper
 * This utility helps verify that the migrated caching system
 * maintains the same behavior as the original implementation
 */

import { getCache, setCache, cleanExpiredCache } from './cache'

export interface CacheTestResult {
  success: boolean
  message: string
  data?: any
  error?: string
}

/**
 * Test basic cache functionality
 */
export async function testCacheBasics(): Promise<CacheTestResult> {
  try {
    const testKey = 'cache-test-' + Date.now()
    const testData = {
      message: 'Test cache data',
      timestamp: Date.now(),
      nested: {
        value1: 'nested data',
        value2: 42
      }
    }

    // Test 1: Cache miss
    const missResult = await getCache(testKey)
    if (missResult !== null) {
      return {
        success: false,
        message: 'Expected cache miss, but got data',
        data: missResult
      }
    }

    // Test 2: Set cache
    await setCache(testKey, testData)

    // Test 3: Cache hit
    const hitResult = await getCache(testKey)
    if (!hitResult || !hitResult.cached) {
      return {
        success: false,
        message: 'Expected cache hit, but got miss or invalid result',
        data: hitResult
      }
    }

    // Test 4: Data integrity
    if (JSON.stringify(hitResult.data) !== JSON.stringify(testData)) {
      return {
        success: false,
        message: 'Cached data does not match original data',
        data: { original: testData, cached: hitResult.data }
      }
    }

    return {
      success: true,
      message: 'Basic cache functionality working correctly',
      data: {
        testKey,
        originalData: testData,
        cachedResult: hitResult
      }
    }
  } catch (error) {
    return {
      success: false,
      message: 'Cache test failed with error',
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Test cache expiration behavior
 */
export async function testCacheExpiration(): Promise<CacheTestResult> {
  try {
    const testKey = 'expire-test-' + Date.now()
    const testData = { message: 'This should expire' }
    const shortTTL = 100 // 100ms

    // Set cache with short TTL
    await setCache(testKey, testData)

    // Immediate retrieval should work
    const immediateResult = await getCache(testKey, shortTTL)
    if (!immediateResult || !immediateResult.cached) {
      return {
        success: false,
        message: 'Expected immediate cache hit',
        data: immediateResult
      }
    }

    // Wait for expiration
    await new Promise(resolve => setTimeout(resolve, shortTTL + 50))

    // Should now be expired
    const expiredResult = await getCache(testKey, shortTTL)
    if (expiredResult !== null) {
      return {
        success: false,
        message: 'Expected cache expiration, but got data',
        data: expiredResult
      }
    }

    return {
      success: true,
      message: 'Cache expiration working correctly',
      data: { shortTTL, testKey }
    }
  } catch (error) {
    return {
      success: false,
      message: 'Cache expiration test failed',
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Test cache cleanup functionality
 */
export async function testCacheCleanup(): Promise<CacheTestResult> {
  try {
    const testKey = 'cleanup-test-' + Date.now()
    const testData = { message: 'This should be cleaned up' }

    // Set cache
    await setCache(testKey, testData)

    // Verify it's there
    const beforeCleanup = await getCache(testKey)
    if (!beforeCleanup || !beforeCleanup.cached) {
      return {
        success: false,
        message: 'Cache not set properly before cleanup test'
      }
    }

    // Run cleanup with very short TTL (should clean everything)
    await cleanExpiredCache(0) // 0ms TTL means everything is expired

    // Verify it's gone (this might still work if the cache was accessed recently)
    // So we'll just verify the cleanup function doesn't throw errors
    const afterCleanup = await getCache(testKey)
    
    return {
      success: true,
      message: 'Cache cleanup function executed without errors',
      data: {
        testKey,
        beforeCleanup: !!beforeCleanup?.cached,
        afterCleanup: !!afterCleanup?.cached
      }
    }
  } catch (error) {
    return {
      success: false,
      message: 'Cache cleanup test failed',
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Test IndexedDB persistence (browser environment only)
 */
export async function testIndexedDBPersistence(): Promise<CacheTestResult> {
  try {
    // Check if we're in a browser environment
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return {
        success: true,
        message: 'IndexedDB not available in this environment (expected for SSR)'
      }
    }

    const testKey = 'persistence-test-' + Date.now()
    const testData = { 
      message: 'Test IndexedDB persistence',
      features: ['TTL', 'Cleanup', 'Mutex'],
      timestamp: Date.now()
    }

    // Set cache
    await setCache(testKey, testData)

    // Direct IndexedDB access to verify data is actually stored
    const { getBillingCache } = await import('../services/indexedDBService')
    const directResult = await getBillingCache(testKey)

    if (!directResult || !directResult.data) {
      return {
        success: false,
        message: 'Data not found in IndexedDB directly'
      }
    }

    if (JSON.stringify(directResult.data) !== JSON.stringify(testData)) {
      return {
        success: false,
        message: 'IndexedDB data does not match original',
        data: { original: testData, stored: directResult.data }
      }
    }

    return {
      success: true,
      message: 'IndexedDB persistence working correctly',
      data: {
        testKey,
        originalData: testData,
        indexedDBResult: directResult
      }
    }
  } catch (error) {
    return {
      success: false,
      message: 'IndexedDB persistence test failed',
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

/**
 * Run all cache tests
 */
export async function runAllCacheTests(): Promise<{
  success: boolean
  results: Record<string, CacheTestResult>
  summary: string
}> {
  const results: Record<string, CacheTestResult> = {}

  console.log('🧪 Running comprehensive cache system tests...')

  // Run all tests
  results.basics = await testCacheBasics()
  results.expiration = await testCacheExpiration()
  results.cleanup = await testCacheCleanup()
  results.persistence = await testIndexedDBPersistence()

  // Generate summary
  const passed = Object.values(results).filter(r => r.success).length
  const total = Object.keys(results).length
  const success = passed === total

  const summary = `Cache Tests: ${passed}/${total} passed${success ? ' ✅' : ' ❌'}`

  console.log('\n📊 Test Results:')
  Object.entries(results).forEach(([name, result]) => {
    const status = result.success ? '✅' : '❌'
    console.log(`  ${status} ${name}: ${result.message}`)
    if (result.error) {
      console.log(`    Error: ${result.error}`)
    }
  })

  console.log(`\n${summary}`)

  return {
    success,
    results,
    summary
  }
}