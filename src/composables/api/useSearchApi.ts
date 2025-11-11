import { ref, readonly } from 'vue'

/**
 * Search API composable - handles search operations
 * Preserves exact API calls from the original services/search.ts implementation
 */
export const useSearchApi = () => {
  const { $apiClient } = useNuxtApp()
  const loading = ref(false)
  const error = ref<any>(null)

  /**
   * Search - Preserves exact implementation with ACS prefix logic and data normalization
   * Original: Complex implementation with empty string check, ACS prefix handling, and DynamoDB response normalization
   */
  const doSearch = async (refid: string, isAcs = false): Promise<any> => {
    loading.value = true
    error.value = null
    
    try {
      if (refid && refid.trim() === '') {
        return { Items: [] }
      }

      // Apply ACS prefix if needed
      let processedSearchTerm = refid
      if (isAcs && refid && !refid.startsWith('ACS_')) {
        processedSearchTerm = `ACS_${refid}`
      }

      return $apiClient
        .post('/search', {
          search_term: processedSearchTerm,
        })
        .then((results: any) => {
          // Handle case where backend returns raw DynamoDB response (empty result)
          if (results.data && results.data.$metadata && !results.data.Items) {
            console.log('Search returned empty DynamoDB response, normalizing to empty Items array')
            results.data = { Items: [] }
          } else if (results.data.Items) {
            const array = results.data.Items
            let filteredArray = array.filter((item: any) => item !== null)
            results.data.Items = filteredArray
          } else if (!results.data.Items) {
            // Ensure Items array always exists
            results.data.Items = []
          }
          return results
        })
    } catch (err: any) {
      error.value = {
        message: err.message || 'Search failed',
        status: err.response?.status,
        code: err.code,
        response: err.response
      }
      console.error('Search error:', err)
      return { Items: [] }
    } finally {
      loading.value = false
    }
  }

  /**
   * Performs dual search when in ACS mode to find both ACS records and payment/registration records
   * @param {string} refid - The reference ID to search for
   * @param {boolean} isAcs - Whether we're in ACS mode
   * @returns {Promise} Search results with combined items
   */
  const doSearchWithDualMode = async (refid: string, isAcs = false): Promise<any> => {
    loading.value = true
    error.value = null

    try {
      if (!refid || refid.trim() === '') {
        return { data: { Items: [] } }
      }

      if (isAcs) {
        console.log('ACS mode detected - performing dual search for ACS and payment/registration records')

        // 1. Search with ACS prefix for ACS records
        const acsResults = await doSearch(refid, true)

        // 2. Search without prefix for payment/registration records
        const nonAcsResults = await doSearch(refid, false)

        // 3. Combine results, marking their source
        const combinedItems = mergeAndMarkResults(
          acsResults.data?.Items || [],
          nonAcsResults.data?.Items || []
        )

        console.log(`Dual search complete - Found ${acsResults.data?.Items?.length || 0} ACS records and ${nonAcsResults.data?.Items?.length || 0} payment/registration records`)

        return {
          data: {
            Items: combinedItems,
            dualSearchPerformed: true,
            acsRecords: acsResults.data?.Items?.length || 0,
            paymentRecords: nonAcsResults.data?.Items?.length || 0
          }
        }
      }

      // Non-ACS mode: single search without prefix
      return await doSearch(refid, false)
    } catch (err: any) {
      error.value = {
        message: err.message || 'Dual search failed',
        status: err.response?.status,
        code: err.code,
        response: err.response
      }
      console.error('Dual search error:', err)
      return { data: { Items: [] } }
    } finally {
      loading.value = false
    }
  }

  /**
   * Helper method to merge results and mark their source
   * @param {Array} acsItems - Items found with ACS prefix
   * @param {Array} paymentItems - Items found without ACS prefix
   * @returns {Array} Combined and marked items
   */
  const mergeAndMarkResults = (acsItems: any[], paymentItems: any[]): any[] => {
    // Mark ACS records
    const markedAcsItems = acsItems.map(item => ({
      ...item,
      recordSource: 'ACS',
      hasAcsPrefix: true
    }))

    // Mark payment/registration records
    const markedPaymentItems = paymentItems.map(item => ({
      ...item,
      recordSource: 'Payment/Registration',
      hasAcsPrefix: false
    }))

    // Combine arrays
    // Note: We're not deduplicating here as payment records and ACS records
    // should be distinct by nature of their different prefixes
    return [...markedAcsItems, ...markedPaymentItems]
  }

  /**
   * Courier Response - Preserves exact implementation
   * Original: this.apiClient.post('/courier_response', { uuid })
   */
  const doCourierResponse = async (uuid: string): Promise<any> => {
    loading.value = true
    error.value = null

    try {
      const response = await $apiClient.post('/courier_response', { uuid })
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || 'Courier response failed',
        status: err.response?.status,
        code: err.code,
        response: err.response
      }
      console.error('Courier response error:', err)
      return { data: { error: null, regular: null } }
    } finally {
      loading.value = false
    }
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),

    // Methods - All with exact signatures from services/search.ts
    doSearch,
    doSearchWithDualMode,
    doCourierResponse,
  }
}