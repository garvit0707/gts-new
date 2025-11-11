import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useFavoriteCityStore = defineStore('favoriteCity', () => {
  // State
  const favoriteCity = ref<string | null>(null)

  // Actions
  const setFavoriteCity = (city: string | null) => {
    favoriteCity.value = city
    // Persist in localStorage
    if (city) {
      localStorage.setItem('favorite-city', city)
    } else {
      localStorage.removeItem('favorite-city')
    }
  }

  const loadFavoriteCity = () => {
    const stored = localStorage.getItem('favorite-city')
    if (stored) {
      favoriteCity.value = stored
    }
  }

  const toggleFavoriteCity = (city: string) => {
    if (favoriteCity.value === city) {
      setFavoriteCity(null)
    } else {
      setFavoriteCity(city)
    }
  }

  return {
    favoriteCity,
    setFavoriteCity,
    loadFavoriteCity,
    toggleFavoriteCity
  }
}, {
  persist: true
})