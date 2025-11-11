import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

// Database schema definition
interface GTSScanningDB extends DBSchema {
  applicants: {
    key: string
    value: any
  }
  logs: {
    key: string
    value: any
  }
  billingCache: {
    key: string
    value: {
      data: any
      timestamp: number
    }
  }
}

// Mutex implementation for concurrency control
class Mutex {
  private isLocked = false
  private queue: Array<() => void> = []

  async lock(): Promise<void> {
    if (this.isLocked) {
      // If the mutex is already locked, add the callback to the queue
      return new Promise((resolve) => {
        this.queue.push(resolve)
      })
    }

    // Otherwise, lock the mutex and resolve immediately
    this.isLocked = true
    return Promise.resolve()
  }

  unlock(): void {
    if (this.queue.length > 0) {
      // If there are callbacks in the queue, resolve the oldest one
      const resolve = this.queue.shift()
      if (resolve) resolve()
    } else {
      // Otherwise, unlock the mutex
      this.isLocked = false
    }
  }
}

const mutex = new Mutex()

// Database promise with proper upgrade handling
const dbPromise = (): Promise<IDBPDatabase<GTSScanningDB>> => {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    throw new Error('Browser does not support IndexedDB')
  }

  return openDB<GTSScanningDB>('GTSScanning', 4, {
    upgrade(db, oldVersion, newVersion, transaction, event) {
      if (!db.objectStoreNames.contains('applicants')) {
        db.createObjectStore('applicants')
      }
      if (!db.objectStoreNames.contains('logs')) {
        db.createObjectStore('logs')
      }
      if (!db.objectStoreNames.contains('billingCache')) {
        db.createObjectStore('billingCache')
      }
    },
  })
}

// Sequential store operations (for compatibility with original)
export const appendinitSequentialStore = async (storeName: keyof GTSScanningDB, obj: any): Promise<void> => {
  console.log(`in appendLabel for ${storeName}`)
  try {
    await mutex.lock()
    console.log('got our lock')
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    
    let objs = await store.get('obj' as any)
    if (objs === undefined) {
      objs = []
    }
    objs.push(obj)
    await store.put(objs, 'obj' as any)
    await tx.complete
  } catch (error) {
    console.error(error)
    throw error
  } finally {
    mutex.unlock()
    console.log('released our lock')
  }
}

export const deleteFromSequentialStore = async (storeName: keyof GTSScanningDB, productCode: string): Promise<void> => {
  console.log(`in deleteFromSequentialStore for ${storeName}`)
  try {
    await mutex.lock()
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    
    let objs = await store.get('obj' as any)
    if (objs === undefined) {
      objs = []
    }

    const filteredObjs = objs.filter(
      (item: any) => item.label.productCode !== productCode
    )

    console.log(`filteredObjs length is: ${filteredObjs.length}`)
    await store.put(filteredObjs, 'obj' as any)
    await tx.complete
  } catch (error) {
    console.error('error in deleteFromSequentialStore', error)
    throw error
  } finally {
    mutex.unlock()
  }
}

export const getSequentialStore = async (storeName: keyof GTSScanningDB): Promise<any> => {
  try {
    await mutex.lock()
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readonly')
    const store = tx.objectStore(storeName)
    return await store.get('obj' as any)
  } catch (error) {
    throw error
  } finally {
    mutex.unlock()
  }
}

export const append = async (storeName: keyof GTSScanningDB, key: string, value: any): Promise<void> => {
  console.log(`in append for ${storeName}`)
  try {
    await mutex.lock()
    console.log('got our lock for append', key)
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)

    await store.put(value, `${key}-${value.message}` as any)
    await tx.complete
  } catch (error) {
    console.error(error)
    throw error
  } finally {
    mutex.unlock()
    console.log('released our lock')
  }
}

export const clear = async (storeName: keyof GTSScanningDB): Promise<void> => {
  try {
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    await store.clear()
    await tx.complete
  } catch (error) {
    throw error
  }
}

export const getAll = async (storeName: keyof GTSScanningDB): Promise<any[]> => {
  try {
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readonly')
    const store = tx.objectStore(storeName)
    return await store.getAll()
  } catch (error) {
    throw error
  }
}

// Billing cache functions - the core functionality for trends caching
export const getBillingCache = async (key: string): Promise<{ data: any; timestamp: number } | null> => {
  try {
    const db = await dbPromise()
    const tx = db.transaction('billingCache', 'readonly')
    const store = tx.objectStore('billingCache')
    const result = await store.get(key)
    return result || null
  } catch (error) {
    console.error('Error getting billing cache:', error)
    return null
  }
}

export const setBillingCache = async (key: string, value: { data: any; timestamp: number }): Promise<void> => {
  try {
    const db = await dbPromise()
    const tx = db.transaction('billingCache', 'readwrite')
    const store = tx.objectStore('billingCache')
    await store.put(value, key)
    await tx.complete
  } catch (error) {
    console.error('Error setting billing cache:', error)
    throw error
  }
}

export const cleanExpiredBillingCache = async (maxAgeMs: number = 24 * 60 * 60 * 1000): Promise<void> => {
  try {
    const db = await dbPromise()
    const tx = db.transaction('billingCache', 'readwrite')
    const store = tx.objectStore('billingCache')
    const keys = await store.getAllKeys()
    const now = Date.now()

    for (const key of keys) {
      const cached = await store.get(key)
      if (cached && cached.timestamp && now - cached.timestamp > maxAgeMs) {
        await store.delete(key)
      }
    }

    await tx.complete
  } catch (error) {
    console.error('Error cleaning expired billing cache:', error)
    throw error
  }
}

// Export all functions for compatibility
export default {
  getSequentialStore,
  appendinitSequentialStore,
  deleteFromSequentialStore,
  append,
  getAll,
  clear,
  getBillingCache,
  setBillingCache,
  cleanExpiredBillingCache,
}