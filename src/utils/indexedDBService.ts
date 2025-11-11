// IndexedDB Service for client-side storage
// This is a placeholder implementation for the migration

export interface LogEntry {
  id?: number
  timestamp: string
  level: string
  message: string
  data?: any
}

let db: IDBDatabase | null = null

export async function initDB(): Promise<void> {
  if (typeof window === 'undefined') return

  return new Promise((resolve, reject) => {
    const request = indexedDB.open('GTS_Logs', 1)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve()
    }
    
    request.onupgradeneeded = () => {
      const database = request.result
      const store = database.createObjectStore('logs', { keyPath: 'id', autoIncrement: true })
      store.createIndex('timestamp', 'timestamp', { unique: false })
      store.createIndex('level', 'level', { unique: false })
    }
  })
}

export async function addLog(log: Omit<LogEntry, 'id'>): Promise<number> {
  if (!db) await initDB()
  if (!db) throw new Error('Database not initialized')

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(['logs'], 'readwrite')
    const store = transaction.objectStore('logs')
    const request = store.add(log)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result as number)
  })
}

export async function getLogs(limit = 100): Promise<LogEntry[]> {
  if (!db) await initDB()
  if (!db) return []

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(['logs'], 'readonly')
    const store = transaction.objectStore('logs')
    const index = store.index('timestamp')
    const request = index.openCursor(null, 'prev')
    
    const logs: LogEntry[] = []
    let count = 0
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const cursor = request.result
      if (cursor && count < limit) {
        logs.push(cursor.value)
        count++
        cursor.continue()
      } else {
        resolve(logs)
      }
    }
  })
}

export async function clearLogs(): Promise<void> {
  if (!db) await initDB()
  if (!db) throw new Error('Database not initialized')

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(['logs'], 'readwrite')
    const store = transaction.objectStore('logs')
    const request = store.clear()
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

export async function getLogsByLevel(level: string): Promise<LogEntry[]> {
  if (!db) await initDB()
  if (!db) return []

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(['logs'], 'readonly')
    const store = transaction.objectStore('logs')
    const index = store.index('level')
    const request = index.getAll(level)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export async function clearStore(): Promise<void> {
  return clearLogs()
}