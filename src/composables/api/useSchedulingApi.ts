import { ref, readonly } from 'vue'
import type { 
  ApiError,
  SchedulingApiMethods,
  AllocationData,
  OpenDayResponse,
  BlockData,
  BlockDayResponse,
  UnblockDayResponse,
  ZeroData,
  ZeroOutDayResponse,
  MonthlyAdminViewResponse,
  DeleteSlotsResponse,
  DeleteSlotAtTimeResponse,
  AppointmentsForDayResponse
} from './types/scheduling.types'

/**
 * Scheduling API composable - handles appointment scheduling operations
 * Preserves exact API calls from the original services/scheduling.ts implementation
 */
export const useSchedulingApi = () => {
  const { $apiClient } = useNuxtApp()
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  // Helper function to handle API calls with loading state
  const handleApiCall = async <T>(
    apiCall: () => Promise<T>
  ): Promise<T> => {
    loading.value = true
    error.value = null
    try {
      const response = await apiCall()
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || 'Scheduling API call failed',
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
   * Open Day - Preserves exact implementation with data extraction
   * Original: this.apiClient.post('/scheduling/openDay', allocationData).then((res: any) => res.data)
   */
  const doOpenDay = async (allocationData: AllocationData): Promise<OpenDayResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .post('/scheduling/openDay', allocationData)
        .then((res: any) => res.data)
    })
  }

  /**
   * Block Day - Preserves exact implementation with data extraction
   * Original: this.apiClient.post('/scheduling/blockDay', blockData).then((res: any) => res.data)
   */
  const doBlockDay = async (blockData: BlockData): Promise<BlockDayResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .post('/scheduling/blockDay', blockData)
        .then((res: any) => res.data)
    })
  }

  /**
   * Unblock Day - Preserves exact implementation with DELETE method
   * Original: this.apiClient.delete(`/scheduling/blockDay/${cityName}/${date}`).then((res: any) => res.data)
   */
  const doUnblockDay = async (cityName: string, date: string): Promise<UnblockDayResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .delete(`/scheduling/blockDay/${cityName}/${date}`)
        .then((res: any) => res.data)
    })
  }

  /**
   * Zero Out Day - Preserves exact implementation with PATCH method
   * Original: this.apiClient.patch('/scheduling/zeroOutDay', zeroData).then((res: any) => res.data)
   */
  const doZeroOutDay = async (zeroData: ZeroData): Promise<ZeroOutDayResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .patch('/scheduling/zeroOutDay', zeroData)
        .then((res: any) => res.data)
    })
  }

  /**
   * Monthly Admin View - Preserves exact implementation
   * Original: this.apiClient.get(`/scheduling/month/${cityName}/${yearMonth}`).then((res: any) => res.data)
   */
  const doMonthlyAdminView = async (cityName: string, yearMonth: string): Promise<MonthlyAdminViewResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .get(`/scheduling/month/${cityName}/${yearMonth}`)
        .then((res: any) => res.data)
    })
  }

  /**
   * Delete Slots - Preserves exact implementation
   * Original: this.apiClient.delete(`/scheduling/deleteEmptySlots/${cityName}/${date}`).then((res: any) => res.data)
   */
  const doDeleteSlots = async (cityName: string, date: string): Promise<DeleteSlotsResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .delete(`/scheduling/deleteEmptySlots/${cityName}/${date}`)
        .then((res: any) => res.data)
    })
  }

  /**
   * Delete Slot at Time - Preserves exact implementation with URL construction
   * Original: this.apiClient.delete(url).then((res: any) => res.data)
   */
  const doDeleteSlotAtTime = async (cityName: string, date: string, time: string): Promise<DeleteSlotAtTimeResponse> => {
    return handleApiCall(async () => {
      const url = `/scheduling/deleteEmptySlots/${cityName}/${date}/${time}`
      return $apiClient.delete(url).then((res: any) => res.data)
    })
  }

  /**
   * Appointments for Day - Preserves exact implementation
   * Original: this.apiClient.get(`/scheduling/appointmentsForDay/${cityName}/${date}`).then((res: any) => res.data)
   */
  const doAppointmentsForDay = async (cityName: string, date: string): Promise<AppointmentsForDayResponse> => {
    return handleApiCall(async () => {
      return $apiClient
        .get(`/scheduling/appointmentsForDay/${cityName}/${date}`)
        .then((res: any) => res.data)
    })
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/scheduling.ts
    doOpenDay,
    doBlockDay,
    doUnblockDay,
    doZeroOutDay,
    doMonthlyAdminView,
    doDeleteSlots,
    doDeleteSlotAtTime,
    doAppointmentsForDay,
  }
}