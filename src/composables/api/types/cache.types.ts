// Cache Data Types
export interface CacheItem {
  data: any
  cachedAt: string
  expiresAt?: string
}

export interface CacheResponse {
  data?: any
  cached?: boolean
  cachedAt?: string
}

// Cache API methods signature types
export interface CacheApiMethods {
  getCache: (key: string) => Promise<CacheItem | null>
  setCache: (key: string, data: any) => Promise<void>
  cleanExpired: () => Promise<void>
}