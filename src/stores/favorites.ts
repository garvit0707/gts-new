import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useFavoritesStore = defineStore('favorites', () => {
  // State
  const favorites = ref<string[]>([])
  
  // Load favorites from localStorage on init
  function initializeFavorites() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('menu-favorites')
      if (stored) {
        try {
          favorites.value = JSON.parse(stored)
        } catch (e) {
          console.error('Failed to parse favorites from localStorage:', e)
          favorites.value = []
        }
      }
    }
  }
  
  // Save favorites to localStorage
  function saveFavorites() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('menu-favorites', JSON.stringify(favorites.value))
    }
  }
  
  // Actions
  function addFavorite(path: string) {
    if (!favorites.value.includes(path)) {
      favorites.value.push(path)
      saveFavorites()
    }
  }
  
  function removeFavorite(path: string) {
    const index = favorites.value.indexOf(path)
    if (index > -1) {
      favorites.value.splice(index, 1)
      saveFavorites()
    }
  }
  
  function toggleFavorite(path: string) {
    if (isFavorite(path)) {
      removeFavorite(path)
    } else {
      addFavorite(path)
    }
  }
  
  function isFavorite(path: string): boolean {
    return favorites.value.includes(path)
  }
  
  function clearFavorites() {
    favorites.value = []
    saveFavorites()
  }
  
  // Initialize on store creation
  initializeFavorites()
  
  return {
    favorites: computed(() => favorites.value),
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    clearFavorites,
    initializeFavorites
  }
})