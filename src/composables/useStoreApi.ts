/**
 * Store API Composable
 * Provides store-specific API methods for document processing and dropoff operations
 */
import { useUtilApi } from '~/composables/api'

export const useStoreApi = () => {
  const { doSetupDtp } = useUtilApi()

  /**
   * Setup DTP for store dropoff operations
   * Handles document tracking/processing setup with signature capture
   */
  const setupDtp = async (params: { uuid: string; uid: string; city?: string; signatureImage?: string }) => {
    return await doSetupDtp(params)
  }

  return {
    setupDtp
  }
}