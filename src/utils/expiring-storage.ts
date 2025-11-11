interface StorageItem {
  value: any
  timestamp: number
  ttl: number
}

export default class ExpiringStorage {
  private storage: Storage
  private defaultTTL: number

  constructor(storage: Storage = localStorage, defaultTTL: number = 24 * 60 * 60 * 1000) { // 24 hours default
    this.storage = storage
    this.defaultTTL = defaultTTL
  }

  setItem(key: string, value: any, ttl?: number): void {
    const item: StorageItem = {
      value,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL
    }
    this.storage.setItem(key, JSON.stringify(item))
  }

  getItem(key: string): any {
    const itemStr = this.storage.getItem(key)
    if (!itemStr) {
      return null
    }

    try {
      const item: StorageItem = JSON.parse(itemStr)
      const now = Date.now()
      
      if (now - item.timestamp > item.ttl) {
        this.storage.removeItem(key)
        return null
      }
      
      return item.value
    } catch (e) {
      return null
    }
  }

  removeItem(key: string): void {
    this.storage.removeItem(key)
  }

  clear(): void {
    this.storage.clear()
  }

  // Clean up expired items
  cleanExpired(): void {
    const keys: string[] = []
    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i)
      if (key) keys.push(key)
    }

    keys.forEach(key => {
      this.getItem(key) // This will remove expired items
    })
  }
}