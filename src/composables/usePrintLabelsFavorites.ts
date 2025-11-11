import { ref } from 'vue'
import type { FavoriteGrouping } from '~/types/print-labels.types'

export const usePrintLabelsFavorites = () => {
  const favoriteGroupings = ref<FavoriteGrouping[]>([])
  const newFavoriteName = ref<string>('')
  const showFavoritesMenu = ref(false)

  const loadFavoritesFromStorage = () => {
    try {
      const stored = localStorage.getItem('product_prefix_favorite_groupings')
      if (stored) {
        favoriteGroupings.value = JSON.parse(stored)
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
      favoriteGroupings.value = []
    }
  }

  const saveFavoritesToStorage = () => {
    try {
      localStorage.setItem('product_prefix_favorite_groupings', JSON.stringify(favoriteGroupings.value))
    } catch (error) {
      console.error('Error saving favorites:', error)
    }
  }

  const saveFavorite = (productPrefixes: string[]): boolean => {
    if (!newFavoriteName.value || productPrefixes.length === 0) return false
    
    const newFavorite: FavoriteGrouping = {
      name: newFavoriteName.value,
      prefixes: [...productPrefixes],
      isDefault: favoriteGroupings.value.length === 0
    }
    
    favoriteGroupings.value.push(newFavorite)
    saveFavoritesToStorage()
    newFavoriteName.value = ''
    showFavoritesMenu.value = false
    return true
  }

  const loadFavorite = (favorite: FavoriteGrouping): string[] => {
    showFavoritesMenu.value = false
    return [...favorite.prefixes]
  }

  const deleteFavorite = (index: number) => {
    const wasDefault = favoriteGroupings.value[index].isDefault
    favoriteGroupings.value.splice(index, 1)
    
    if (wasDefault && favoriteGroupings.value.length > 0) {
      favoriteGroupings.value[0].isDefault = true
    }
    
    saveFavoritesToStorage()
  }

  const setDefaultFavorite = (index: number) => {
    favoriteGroupings.value.forEach((fav, i) => {
      fav.isDefault = i === index
    })
    saveFavoritesToStorage()
  }

  const hasFavoriteActive = (productPrefixes: string[]): boolean => {
    if (!productPrefixes || productPrefixes.length === 0) return false
    
    return favoriteGroupings.value.some(favorite => {
      if (favorite.prefixes.length !== productPrefixes.length) return false
      return favorite.prefixes.every((prefix: string) => productPrefixes.includes(prefix))
    })
  }

  const applyDefaultFavorite = (currentPrefixes: string[]): string[] => {
    if (currentPrefixes && currentPrefixes.length > 0) return currentPrefixes
    
    const defaultFavorite = favoriteGroupings.value.find(f => f.isDefault) || favoriteGroupings.value[0]
    if (defaultFavorite) {
      return [...defaultFavorite.prefixes]
    }
    return []
  }

  return {
    favoriteGroupings,
    newFavoriteName,
    showFavoritesMenu,
    loadFavoritesFromStorage,
    saveFavorite,
    loadFavorite,
    deleteFavorite,
    setDefaultFavorite,
    hasFavoriteActive,
    applyDefaultFavorite
  }
}