/**
 * Promise Queue Composable
 * 
 * A Vue 3 composable for managing sequential promise execution with concurrency control.
 * This ensures promises are executed in order, one at a time, preventing race conditions.
 */
import { ref, readonly } from 'vue'

interface QueuedPromise<T = any> {
  promise: () => Promise<T>
  resolve: (value: T | PromiseLike<T>) => void
  reject: (reason?: any) => void
}

export const usePromiseQueue = () => {
  // Reactive state
  const queue = ref<QueuedPromise[]>([])
  const running = ref(false)
  const activePromise = ref<Promise<any> | null>(null)
  const queueLength = ref(0)

  /**
   * Process the next promise in the queue
   */
  const processNext = async (): Promise<void> => {
    if (running.value || queue.value.length === 0) {
      return
    }

    running.value = true
    const { promise, resolve, reject } = queue.value.shift()!
    queueLength.value = queue.value.length

    try {
      const result = await promise()
      resolve(result)
    } catch (error) {
      reject(error)
    } finally {
      running.value = false
      activePromise.value = null
      // Process next item if any
      if (queue.value.length > 0) {
        processNext()
      }
    }
  }

  /**
   * Add a promise to the queue
   * @param promiseFunction Function that returns a promise
   * @returns Promise that resolves when the queued promise completes
   */
  const enqueue = <T = any>(promiseFunction: () => Promise<T>): Promise<T> => {
    return new Promise<T>((resolve, reject) => {
      queue.value.push({
        promise: promiseFunction,
        resolve,
        reject
      })
      queueLength.value = queue.value.length
      
      // Start processing if not already running
      if (!running.value) {
        processNext()
      }
    })
  }

  /**
   * Clear all pending promises in the queue
   * Note: This does not cancel the currently running promise
   */
  const clear = (): void => {
    // Reject all pending promises
    queue.value.forEach(({ reject }) => {
      reject(new Error('Queue cleared'))
    })
    queue.value = []
    queueLength.value = 0
  }

  /**
   * Wait for all queued promises to complete
   * @returns Promise that resolves when queue is empty and no promise is running
   */
  const waitForAll = (): Promise<void> => {
    return new Promise((resolve) => {
      const checkComplete = () => {
        if (!running.value && queue.value.length === 0) {
          resolve()
        } else {
          setTimeout(checkComplete, 10)
        }
      }
      checkComplete()
    })
  }

  /**
   * Get the current state of the queue
   */
  const getState = () => ({
    isRunning: running.value,
    queueLength: queue.value.length,
    hasActivePromise: activePromise.value !== null
  })

  return {
    // State (readonly for external access)
    running: readonly(running),
    queueLength: readonly(queueLength),
    
    // Methods
    enqueue,
    clear,
    waitForAll,
    getState,
    
    // Backward compatibility
    add: enqueue // Alias for compatibility
  }
}

// Create a singleton instance for global use
let globalQueueInstance: ReturnType<typeof usePromiseQueue> | null = null

/**
 * Get or create a global promise queue instance
 * Useful when you need the same queue across multiple components
 */
export const useGlobalPromiseQueue = () => {
  if (!globalQueueInstance) {
    globalQueueInstance = usePromiseQueue()
  }
  return globalQueueInstance
}