import type {
  BillingDayData,
  ProductPrefixOption,
  UserRolesResponse
} from '../types/billing.types'

export const useGlobalFunctions = () => {
  /**
   * Extract unique product prefixes from billing data
   * @param {BillingDayData[]} billingData - Array of billing data items
   * @param {boolean} verbose - If true, returns objects with text/value, otherwise just strings
   * @returns {string[] | ProductPrefixOption[]} - Array of unique product prefixes
   */
  const $extractProductPrefixes = (
    billingData: BillingDayData[], 
    verbose: boolean = false
  ): string[] | ProductPrefixOption[] => {
    const prefixSet = new Set<string>()
    
    if (!billingData || !Array.isArray(billingData)) {
      return []
    }

    billingData.forEach((day) => {
      if (day.by_product) {
        Object.keys(day.by_product).forEach((product) => {
          prefixSet.add(product)
        })
      }
    })

    const sortedPrefixes = Array.from(prefixSet).sort()

    if (verbose) {
      return sortedPrefixes.map(prefix => ({
        text: prefix,
        value: prefix
      }))
    }

    return sortedPrefixes
  }

  /**
   * Format date string
   * @param {string} dateString - Date string to format
   * @param {string} format - Format string (default: 'YYYY-MM-DD')
   * @returns {string} - Formatted date string
   */
  const $formatDate = (dateString: string, format: string = 'YYYY-MM-DD'): string => {
    if (!dateString) return ''
    
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return dateString
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    
    switch (format) {
      case 'YYYY-MM-DD':
        return `${year}-${month}-${day}`
      case 'MM/DD/YYYY':
        return `${month}/${day}/${year}`
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`
      default:
        return `${year}-${month}-${day}`
    }
  }

  /**
   * Format currency value
   * @param {number} value - Value to format
   * @param {string} currency - Currency code (default: 'USD')
   * @returns {string} - Formatted currency string
   */
  const $formatCurrency = (value: number, currency: string = 'USD'): string => {
    if (typeof value !== 'number') return '0.00'
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(value)
  }

  /**
   * Deep clone an object
   * @param {T} obj - Object to clone
   * @returns {T} - Cloned object
   */
  const $deepClone = <T>(obj: T): T => {
    if (obj === null || typeof obj !== 'object') return obj
    if (obj instanceof Date) return new Date(obj.getTime())
    if (obj instanceof Array) return obj.map(item => $deepClone(item))
    if (obj instanceof Object) {
      const clonedObj: any = {}
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          clonedObj[key] = $deepClone(obj[key])
        }
      }
      return clonedObj
    }
  }

  /**
   * Debounce function
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} - Debounced function
   */
  const $debounce = (func: Function, wait: number): Function => {
    let timeout: NodeJS.Timeout
    return function executedFunction(...args: any[]) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }

  /**
   * Get query parameters from URL
   * @returns {Record<string, string>} - Query parameters object
   */
  const $getQueryParams = (): Record<string, string> => {
    const params: Record<string, string> = {}
    const searchParams = new URLSearchParams(window.location.search)
    searchParams.forEach((value, key) => {
      params[key] = value
    })
    return params
  }

  /**
   * Validate email address
   * @param {string} email - Email to validate
   * @returns {boolean} - True if valid email
   */
  const $isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  /**
   * Generate unique ID
   * @returns {string} - Unique ID string
   */
  const $generateUniqueId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  /**
   * Get user billing roles - CRITICAL API PRESERVATION
   * Original: app.$api.atlas.doMyBillingRoles() 
   * @returns {Promise<UserRolesResponse>} User roles and permissions
   */
  const $getUserRoles = async (): Promise<UserRolesResponse> => {
    try {
      const { $apiClient } = useNuxtApp()
      
      // EXACT API call preservation - DO NOT MODIFY
      const response = await $apiClient.post('/atlas/my_prefixes', {})
      
      const result: UserRolesResponse = {
        isAdmin: response.data?.isAdmin || false,
        productPrefixes: response.data?.productPrefixes || [],
        countries: response.data?.countries || []
      }
      return result
    } catch (error) {
      console.error('Error fetching user roles:', error)
      
      // Return default structure on error (as per original)
      const defaultResult: UserRolesResponse = {
        isAdmin: false,
        productPrefixes: [],
        countries: []
      }
      return defaultResult
    }
  }

  return {
    $extractProductPrefixes,
    $formatDate,
    $formatCurrency,
    $deepClone,
    $debounce,
    $getQueryParams,
    $isValidEmail,
    $generateUniqueId,
    $getUserRoles  // Added missing API call
  }
}