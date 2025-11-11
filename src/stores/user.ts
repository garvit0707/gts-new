import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // State
  const drawer = ref(true)
  const userViewMode = ref(false)
  const favoriteCity = ref<string | null>(null)
  const aiDebuggingPanelVisible = ref(false)

  // Actions
  const toggleDrawer = () => {
    drawer.value = !drawer.value
  }

  const setDrawer = (val: boolean) => {
    drawer.value = val
  }

  const toggleUserViewMode = () => {
    userViewMode.value = !userViewMode.value
  }

  const setUserViewMode = (val: boolean) => {
    userViewMode.value = val
  }

  const setFavoriteCity = (city: string) => {
    favoriteCity.value = city
  }

  const clearFavoriteCity = () => {
    favoriteCity.value = null
  }

  const toggleAIDebuggingPanel = () => {
    aiDebuggingPanelVisible.value = !aiDebuggingPanelVisible.value
  }

  const setAIDebuggingPanelVisible = (val: boolean) => {
    aiDebuggingPanelVisible.value = val
  }

  return {
    // State
    drawer,
    userViewMode,
    favoriteCity,
    aiDebuggingPanelVisible,
    
    // Actions
    toggleDrawer,
    setDrawer,
    toggleUserViewMode,
    setUserViewMode,
    setFavoriteCity,
    clearFavoriteCity,
    toggleAIDebuggingPanel,
    setAIDebuggingPanelVisible
  }
}, {
  persist: true // Enable persistence
})