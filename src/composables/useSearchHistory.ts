import { ref, computed } from 'vue'

export interface SearchHistoryItem {
  query: string
  timestamp: number
  count: number // How many times this search was used
}

/**
 * Composable for managing per-page search history with localStorage persistence
 * 
 * @param key - Unique key for this page/component (e.g., 'applications-search')
 * @param maxItems - Maximum number of items to store (default: 10)
 * @returns Object with history management functions
 */
export const useSearchHistory = (key: string, maxItems = 10) => {
  const storageKey = `halo-search-history-${key}`
  const history = ref<SearchHistoryItem[]>([])

  // Load history from localStorage on init
  const loadHistory = () => {
    if (!process.client) return
    
    try {
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const parsed = JSON.parse(stored) as SearchHistoryItem[]
        // Validate structure
        history.value = parsed.filter(item => 
          typeof item.query === 'string' && 
          typeof item.timestamp === 'number' &&
          typeof item.count === 'number'
        )
      }
    } catch (error) {
      console.warn('[Search History] Failed to load history:', error)
      history.value = []
    }
  }

  // Save history to localStorage
  const saveHistory = () => {
    if (!process.client) return
    
    try {
      localStorage.setItem(storageKey, JSON.stringify(history.value))
    } catch (error) {
      console.warn('[Search History] Failed to save history:', error)
    }
  }

  // Add a search query to history
  const addSearch = (query: string) => {
    if (!query || !query.trim()) return

    const trimmedQuery = query.trim()
    const now = Date.now()
    
    // Check if query already exists
    const existingIndex = history.value.findIndex(
      item => item.query.toLowerCase() === trimmedQuery.toLowerCase()
    )
    
    if (existingIndex > -1) {
      // Move existing to front and increment count
      const existing = history.value[existingIndex]
      history.value.splice(existingIndex, 1)
      history.value.unshift({
        ...existing,
        timestamp: now,
        count: existing.count + 1
      })
    } else {
      // Add new item to front
      history.value.unshift({
        query: trimmedQuery,
        timestamp: now,
        count: 1
      })
    }
    
    // Limit to maxItems
    if (history.value.length > maxItems) {
      history.value = history.value.slice(0, maxItems)
    }
    
    saveHistory()
  }

  // Get filtered history based on current query
  const getFilteredHistory = (currentQuery?: string) => {
    if (!currentQuery || !currentQuery.trim()) {
      return history.value
    }
    
    const query = currentQuery.toLowerCase()
    return history.value.filter(item => 
      item.query.toLowerCase().includes(query) &&
      item.query.toLowerCase() !== query // Don't show exact match
    )
  }

  // Clear all history
  const clearHistory = () => {
    history.value = []
    saveHistory()
  }

  // Remove specific item
  const removeItem = (query: string) => {
    const index = history.value.findIndex(item => item.query === query)
    if (index > -1) {
      history.value.splice(index, 1)
      saveHistory()
    }
  }

  // Get search suggestions (most popular)
  const getPopularSearches = (limit = 5) => {
    return [...history.value]
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map(item => item.query)
  }

  // Computed for reactive history
  const historyItems = computed(() => history.value)
  const hasHistory = computed(() => history.value.length > 0)

  // Initialize
  loadHistory()

  return {
    // State
    history: historyItems,
    hasHistory,
    
    // Methods
    addSearch,
    getFilteredHistory,
    clearHistory,
    removeItem,
    getPopularSearches
  }
}