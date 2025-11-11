// IndexedDB Service for client-side data storage
// Provides a simple interface for storing and retrieving data locally

class IndexedDBService {
  constructor(dbName = 'GTSAdminDB', version = 1) {
    this.dbName = dbName
    this.version = version
    this.db = null
  }

  async openDB() {
    if (this.db) return this.db

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        const db = event.target.result

        // Create object stores for different data types
        if (!db.objectStoreNames.contains('cache')) {
          const cacheStore = db.createObjectStore('cache', { keyPath: 'key' })
          cacheStore.createIndex('timestamp', 'timestamp', { unique: false })
        }

        if (!db.objectStoreNames.contains('userPreferences')) {
          db.createObjectStore('userPreferences', { keyPath: 'key' })
        }

        if (!db.objectStoreNames.contains('tempData')) {
          db.createObjectStore('tempData', { keyPath: 'id', autoIncrement: true })
        }
      }
    })
  }

  async get(storeName, key) {
    const db = await this.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.get(key)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  async put(storeName, data) {
    const db = await this.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.put(data)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  async delete(storeName, key) {
    const db = await this.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.delete(key)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  async getAll(storeName) {
    const db = await this.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.getAll()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  async clear(storeName) {
    const db = await this.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.clear()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
  }

  // Cache-specific methods with expiration
  async setCache(key, data, expirationMinutes = 60) {
    const cacheData = {
      key,
      data,
      timestamp: Date.now(),
      expiration: Date.now() + (expirationMinutes * 60 * 1000)
    }
    return this.put('cache', cacheData)
  }

  async getCache(key) {
    const cached = await this.get('cache', key)
    if (!cached) return null

    // Check if expired
    if (Date.now() > cached.expiration) {
      await this.delete('cache', key)
      return null
    }

    return cached.data
  }

  async clearExpiredCache() {
    const allCached = await this.getAll('cache')
    const now = Date.now()
    const expired = allCached.filter(item => now > item.expiration)

    for (const item of expired) {
      await this.delete('cache', item.key)
    }

    return expired.length
  }

  // User preferences methods
  async setUserPreference(key, value) {
    return this.put('userPreferences', { key, value })
  }

  async getUserPreference(key, defaultValue = null) {
    const pref = await this.get('userPreferences', key)
    return pref ? pref.value : defaultValue
  }

  // Temporary data methods
  async addTempData(data) {
    const tempData = {
      ...data,
      timestamp: Date.now()
    }
    return this.put('tempData', tempData)
  }

  async cleanupTempData(olderThanHours = 24) {
    const cutoff = Date.now() - (olderThanHours * 60 * 60 * 1000)
    const allTemp = await this.getAll('tempData')
    const toDelete = allTemp.filter(item => item.timestamp < cutoff)

    for (const item of toDelete) {
      await this.delete('tempData', item.id)
    }

    return toDelete.length
  }
}

// Export singleton instance
const indexedDBService = new IndexedDBService()

// Export both the class and instance for flexibility
export { IndexedDBService }
export default indexedDBService