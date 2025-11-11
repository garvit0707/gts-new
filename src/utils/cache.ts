// Cache utilities for services using IndexedDB
import {
  getBillingCache,
  setBillingCache,
  cleanExpiredBillingCache,
} from '@/services/indexedDBService'

// Get cached data with TTL check
export async function getCache(key: string, ttl: number = 24 * 60 * 60 * 1000): Promise<any> {
  // Clean expired entries before checking (matches original behavior)
  await cleanExpiredBillingCache(ttl)
  
  const cached = await getBillingCache(key)
  const now = Date.now()

  // Check if cache exists and is not expired (using TTL parameter)
  if (
    cached &&
    cached.timestamp &&
    now - cached.timestamp < ttl
  ) {
    console.log(`Using cached data for ${key}`)
    return {
      data: cached.data,
      cached: true,
      cachedAt: new Date(cached.timestamp),
    }
  }

  console.log(`Cache miss or expired for ${key}`)
  return null // Cache miss or expired
}

// Set cached data
export async function setCache(key: string, data: any): Promise<void> {
  await setBillingCache(key, {
    data: data,
    timestamp: Date.now(),
  })
  console.log(`Cached data for ${key}`)
}

// Clean expired cache entries
export async function cleanExpiredCache(ttl: number = 24 * 60 * 60 * 1000): Promise<void> {
  await cleanExpiredBillingCache(ttl)
}

// Expose the cache functions
export default {
  getCache,
  setCache,
  cleanExpired: cleanExpiredBillingCache, // Expose IndexedDB clean function
}