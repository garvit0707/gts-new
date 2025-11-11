import { ref, computed } from 'vue'
import type { BillingItem, BillingDayData, RedirectDisplayMode } from '~/types/print-labels.types'

export const usePrintLabelsFilters = () => {
  const date = ref<string>(new Date().toISOString().substring(0, 10))
  const productPrefixes = ref<string[]>([])
  const selectedConsulate = ref<string | null>(null)
  const redirectDisplay = ref<RedirectDisplayMode>(0)
  const consulates = ref<string[]>([])

  const passRedirectCheck = (isRedirect: boolean): boolean => {
    switch (redirectDisplay.value) {
      case 0: return true // Show all
      case 1: return isRedirect // Show only redirects
      case 2: return !isRedirect // Show only non-redirects
      default: return false
    }
  }

  const stringStartsWithAnyArrayElement = (string: string, array: string[]): boolean => {
    if (!string || !array || array.length === 0) return false
    
    const lCaseString = string.toLowerCase()
    for (let i = 0; i < array.length; i++) {
      try {
        if (array[i] && lCaseString.startsWith(array[i].toLowerCase())) {
          return true
        }
      } catch (error) {
        // Ignore
      }
    }
    return false
  }

  const filterItems = (originalItems: BillingDayData[]): BillingItem[] => {
    const filtered: BillingItem[] = []
    const consulateSet = new Set<string>()
    
    if (!originalItems || originalItems.length === 0) {
      consulates.value = []
      return filtered
    }
    
    originalItems.forEach((day) => {
      if (!day.by_product) return
      
      Object.keys(day.by_product).forEach((product) => {
        // Apply product filter
        const searchPrefixes = productPrefixes.value || []
        const matchesFilter = searchPrefixes.length === 0 || 
          searchPrefixes.includes(product) || 
          stringStartsWithAnyArrayElement(product, searchPrefixes)
        
        if (matchesFilter) {
          Object.keys(day.by_product[product]).forEach((key) => {
            const lineItem = day.by_product[product][key]
            
            // Collect consulates
            if (lineItem.consulate) {
              consulateSet.add(lineItem.consulate)
            }
            
            // Apply filters
            if (
              (!selectedConsulate.value || selectedConsulate.value === lineItem.consulate) &&
              passRedirectCheck(lineItem.isRedirect)
            ) {
              const obj: BillingItem = {
                product,
                uuid: lineItem.hkey,
                awb: key,
                createdAt: day.rkey,
                paidAt: lineItem.paidAt,
                uid: lineItem.uid,
                credit: lineItem.credit !== undefined ? lineItem.credit : true,
                isRedirect: lineItem.isRedirect || false,
                trackingNumber: lineItem.trackingNumber,
                consulate: lineItem.consulate,
                key: `${lineItem.hkey}-${lineItem.uid}`,
                loadedAt: lineItem.loadedAt,
              }
              
              filtered.push(obj)
            }
          })
        }
      })
    })
    
    // Update consulates list
    consulates.value = Array.from(consulateSet).sort()
    
    // Sort records by loadedAt
    return filtered.sort((a, b) => {
      if (!a.loadedAt && b.loadedAt) return -1
      if (a.loadedAt && !b.loadedAt) return 1
      if (a.loadedAt && b.loadedAt) {
        return new Date(a.loadedAt).getTime() - new Date(b.loadedAt).getTime()
      }
      return 0
    })
  }

  return {
    date,
    productPrefixes,
    selectedConsulate,
    redirectDisplay,
    consulates,
    filterItems,
    passRedirectCheck,
    stringStartsWithAnyArrayElement
  }
}