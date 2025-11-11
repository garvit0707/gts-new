import { ref, readonly } from 'vue'
import type { 
  ApiResponse, 
  ApiError,
  InvoicingApiMethods,
  InvoicesResponse,
  CreatePaymentResponse,
  SendReceiptResponse,
  SendPaymentReminderResponse,
  RefundResponse,
  FindLabelResponse,
  Applicant,
  Auth
} from './types/invoicing.types'

/**
 * Invoicing API composable - handles invoicing and payment operations
 * Preserves exact API calls from the original services/invoicing.ts implementation
 */
export const useInvoicingApi = (auth?: Auth) => {
  const { $apiClient } = useNuxtApp()
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  // Helper function to handle API calls with loading state
  const handleApiCall = async <T>(
    apiCall: () => Promise<ApiResponse<T>>
  ): Promise<T> => {
    loading.value = true
    error.value = null
    try {
      const response = await apiCall()
      return response.data
    } catch (err: any) {
      error.value = {
        message: err.message || 'Invoicing API call failed',
        status: err.response?.status,
        code: err.code,
        response: err.response
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Get Invoices - Preserves exact implementation
   * Original: this.apiClient.post('/invoices', { country, month })
   */
  const doInvoices = async (country: string, month: string): Promise<ApiResponse<InvoicesResponse>> => {
    return $apiClient.post('/invoices', { country, month })
  }

  /**
   * Create Payment - Preserves exact implementation
   * Original: this.apiClient.post('/events/create_payment', { uuid })
   */
  const doCreatePayment = async (uuid: string): Promise<ApiResponse<CreatePaymentResponse>> => {
    return $apiClient.post('/events/create_payment', { uuid })
  }

  /**
   * Send Receipt - Preserves exact implementation
   * Original: this.apiClient.post('/events/send_receipt', { uuid })
   */
  const doSendReceipt = async (uuid: string): Promise<ApiResponse<SendReceiptResponse>> => {
    return $apiClient.post('/events/send_receipt', { uuid })
  }

  /**
   * Send Payment Reminder - Preserves exact implementation
   * Original: this.apiClient.post('/events/send_payment_reminder', { applicant, consulate })
   */
  const doSendPaymentReminder = async (applicant: Applicant, consulate: string): Promise<ApiResponse<SendPaymentReminderResponse>> => {
    return $apiClient.post('/events/send_payment_reminder', {
      applicant,
      consulate,
    })
  }

  /**
   * Refund - Preserves exact implementation with auth logic
   * Original: Complex implementation with auth validation and admin group checking
   */
  const doRefund = async (uuid: string): Promise<ApiResponse<RefundResponse>> => {
    if (!auth) {
      console.error('auth is not available in doRefund method')
      throw new Error('auth is not available')
    }

    const groups = auth.user?.['cognito:groups']?.map((name: string) => {
      const lowerAndSpaces = name.toLowerCase().replaceAll(/_/g, ' ')
      return lowerAndSpaces
        .split(' ')
        .map((word: string) => {
          return word.charAt(0).toUpperCase() + word.slice(1)
        })
        .join(' ')
    }) || []

    if (groups.includes('Admin')) {
      // Fix: Use relative path since $apiClient already has base URL configured
      return $apiClient.post('/refund', { uuid })
    } else {
      return $apiClient.post('/refund', {
        uuid,
        user: auth.user,
      })
    }
  }

  /**
   * Find Label - Preserves exact implementation
   * Original: this.apiClient.post('/find_label', { uuid, uid })
   */
  const doFindLabel = async (uuid: string, uid: string): Promise<ApiResponse<FindLabelResponse>> => {
    return $apiClient.post('/find_label', { uuid, uid })
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/invoicing.ts
    doInvoices,
    doCreatePayment,
    doSendReceipt,
    doSendPaymentReminder,
    doRefund,
    doFindLabel,
  }
}