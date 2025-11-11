import { ref, readonly } from 'vue'
import type { 
  ApiResponse, 
  ApiError,
  UtilApiMethods,
  AwbLookupResponse,
  ForceRelationshipResponse,
  DeleteResponse,
  UpdateResponse,
  SaveAppointmentsResponse,
  SaveRemindersResponse,
  GetReservationsResponse,
  GetMetricsResponse,
  GetHalReturnsResponse,
  GetProfileImageResponse,
  GetProfileImageParams,
  MoveHalToDtpResponse,
  UpdateHalDocumentResponse,
  SetupAWBResponse,
  SetupAWBRequest,
  ProductLookupResponse,
  LoadHalResponse,
  LoadDtpResponse,
  AddToBinResponse,
  ListBinsResponse,
  RemoveFromBinResponse,
  BucketFile,
  Appointment,
  AWBNumber
} from './types/util.types'

/**
 * Utility API composable - handles utility operations like AWB lookup, updates, etc.
 * Preserves exact API calls from the original services/util.ts implementation
 */
export const useUtilApi = () => {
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
        message: err.message || 'API call failed',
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
   * AWB Lookup - CRITICAL: Preserves exact POST method from services/util.ts
   * Original: this.apiClient.post(`${process.env.applicationsURL}/awbLookup`, { awb })
   */
  const doAwbLookup = async (awb: string): Promise<AwbLookupResponse> => {
    // Fix: Use relative path since $apiClient already has base URL configured
    awb = awb.toLowerCase()
    const response = await $apiClient.post('/awbLookup', {
      awb,
    })
    return response
  }

  /**
   * Force Relationship - Preserves exact implementation
   * Original: this.apiClient.post(`${process.env.applicationsURL}/force_relationship`, { uuid })
   */
  const doForceRelationship = async (uuid: string): Promise<ForceRelationshipResponse> => {
    const response = await $apiClient.post(
      '/force_relationship',
      {
        uuid,
      }
    )
    return response
  }

  /**
   * Errors Search - Preserves exact implementation
   * Original: this.apiClient.get(`/fees/errors/${account}/${date}`).then((res) => res.data)
   */
  const doErrorsSearch = async (account: string, date: string): Promise<any> => {
    const response = await $apiClient.get(`/fees/errors/${account}/${date}`)
    return response.data
  }

  /**
   * Transactions Search - Preserves exact implementation
   * Original: this.apiClient.get(`/fees/transactions/${account}/${date}`).then((res) => res.data)
   */
  const doTransactionsSearch = async (account: string, date: string): Promise<any> => {
    const response = await $apiClient.get(`/fees/transactions/${account}/${date}`)
    return response.data
  }

  /**
   * Delete - Preserves exact implementation
   * Original: this.apiClient.post('/delete', { hkey, rkey })
   */
  const doDelete = async (hkey: string, rkey: string): Promise<DeleteResponse> => {
    const response = await $apiClient.post('/delete', { hkey, rkey })
    return response
  }

  /**
   * Update - Preserves exact implementation
   * Original: this.apiClient.post('/update', { record })
   */
  const doUpdate = async (record: any): Promise<UpdateResponse> => {
    const response = await $apiClient.post('/update', { record })
    return response
  }

  /**
   * Save Appointments - Preserves exact implementation
   * Original: this.apiClient.post('/save_appointments', { appointments })
   */
  const doSaveAppointments = async (appointments: Appointment[]): Promise<SaveAppointmentsResponse> => {
    const response = await $apiClient.post('/save_appointments', { appointments })
    return response
  }

  /**
   * Save Reminders - Preserves exact implementation
   * Original: this.apiClient.post('/save_reminders', { awbs })
   */
  const doSaveReminders = async (awbs: AWBNumber[]): Promise<SaveRemindersResponse> => {
    const response = await $apiClient.post('/save_reminders', { awbs })
    return response
  }

  /**
   * Get Reservations - Preserves exact implementation
   * Original: this.apiClient.get(`/get_hal_reservations/${city}`)
   */
  const doGetReservations = async (city: string): Promise<GetReservationsResponse> => {
    const response = await $apiClient.get(`/get_hal_reservations/${city}`)
    return response
  }

  /**
   * Get Metrics - Preserves exact implementation with all parameters
   * Original: this.apiClient.get('/get_hal_metrics', { params: { country, city, startDate, endDate, includeEventData } })
   */
  const doGetMetrics = async (
    country: string,
    city: string,
    startDate: string,
    endDate: string,
    includeEventData = true
  ): Promise<GetMetricsResponse> => {
    const response = await $apiClient.get('/get_hal_metrics', {
      params: {
        country: country,
        city: city,
        startDate: startDate,
        endDate: endDate,
        includeEventData,
      },
    })
    return response
  }

  /**
   * Get HAL Returns - Preserves exact implementation with conditional params
   * Original: this.apiClient.get('/hal/returns', { params })
   */
  const doGetHalReturns = async (
    cityName: string, 
    startDate: string, 
    endDate: string, 
    appointmentFilter: any = null
  ): Promise<GetHalReturnsResponse> => {
    const params: any = {
      cityName,
      startDate,
      endDate,
    }
    
    // Only add appointmentFilter if it's explicitly provided
    if (appointmentFilter !== null) {
      params.appointmentFilter = appointmentFilter
    }

    const response = await $apiClient.get('/hal/returns', {
      params,
    })
    return response
  }

  /**
   * Get Profile Image - Preserves exact implementation
   * Original: this.apiClient.get(`/get_profile_image/${params.trackingNumber}/${params.uid}`)
   */
  const doGetProfileImage = async (params: GetProfileImageParams): Promise<GetProfileImageResponse> => {
    const response = await $apiClient.get(
      `/get_profile_image/${params.trackingNumber}/${params.uid}`
    )
    return response
  }

  /**
   * Move HAL to DTP - Preserves exact implementation
   * Original: this.apiClient.post('/move_hal_to_dtp', { hkey, rkey, hal })
   */
  const doMoveHALtoDTP = async (hkey: string, rkey: string, hal: any): Promise<MoveHalToDtpResponse> => {
    const response = await $apiClient.post('/move_hal_to_dtp', { hkey, rkey, hal })
    return response
  }

  /**
   * Update HAL Document - Preserves exact implementation
   * Original: this.apiClient.post('/remove_awb_from_hal', { hkey, rkey, trackingNumber })
   */
  const doUpdateHALDocument = async (hkey: string, rkey: string, trackingNumber: string): Promise<UpdateHalDocumentResponse> => {
    const response = await $apiClient.post('/remove_awb_from_hal', {
      hkey,
      rkey,
      trackingNumber,
    })
    return response
  }

  /**
   * Setup AWB - Preserves exact implementation
   * Original: this.apiClient.post('/setup_awb', params)
   */
  const doSetupAWB = async (params: SetupAWBRequest): Promise<SetupAWBResponse> => {
    const response = await $apiClient.post('/setup_awb', params)
    return response
  }

  /**
   * Product Lookup - Preserves exact implementation
   * Original: this.apiClient.post('/product_lookup', { consulate, internal_code, variant_id })
   */
  const doProductLookup = async (
    consulate: string, 
    internal_code: string, 
    variant_id: string | null = null
  ): Promise<ProductLookupResponse> => {
    const response = await $apiClient.post('/product_lookup', {
      consulate,
      internal_code,
      variant_id,
    })
    return response
  }

  /**
   * Load HAL - Preserves exact implementation
   * Original: this.apiClient.get('/load_hal')
   */
  const doLoadHal = async (): Promise<LoadHalResponse> => {
    const response = await $apiClient.get('/load_hal')
    return response
  }

  /**
   * Load DTP - Preserves exact implementation
   * Original: this.apiClient.get('/load_dtp')
   */
  const doLoadDtp = async (): Promise<LoadDtpResponse> => {
    const response = await $apiClient.get('/load_dtp')
    return response
  }

  /**
   * Setup DTP - Document Tracking/Processing setup for store dropoff
   * Original: POST /setup_dtp endpoint
   */
  const doSetupDtp = async (params: { uuid: string; uid: string; city?: string; signatureImage?: string }): Promise<any> => {
    const response = await $apiClient.post('/setup_dtp', params)
    return response
  }

  /**
   * Add to Bin - Preserves exact implementation
   * Original: this.apiClient.post('/add_to_bin', { city, bin, divider, awb })
   */
  const doAddToBin = async (city: string, bin: string, divider: string, awb: string): Promise<AddToBinResponse> => {
    const response = await $apiClient.post('/add_to_bin', { city, bin, divider, awb })
    return response
  }

  /**
   * List Bins - Preserves exact implementation
   * Original: this.apiClient.get(`/list_bins/${city}`)
   */
  const doListBins = async (city: string): Promise<ListBinsResponse> => {
    const response = await $apiClient.get(`/list_bins/${city}`)
    return response
  }

  /**
   * Remove from Bin - Preserves exact implementation with spread operator
   * Original: this.apiClient.post('/remove_from_bin', { awb, ...location })
   */
  const doRemoveFromBin = async (awb: string, location: any): Promise<RemoveFromBinResponse> => {
    const response = await $apiClient.post('/remove_from_bin', { awb, ...location })
    return response
  }

  /**
   * List Bucket - Preserves exact implementation with custom error handling
   * Original: Complex implementation with city validation and response mapping
   */
  const doListBucket = async (city: string): Promise<BucketFile[]> => {
    try {
      if (!city) {
        console.error('City parameter is required')
        return []
      }
      const response = await $apiClient.get(
        `/list_bucket/${city.toLowerCase()}`
      )

      return response.data.files.map((file: any) => ({
        filename: file.metadata.filename,
        presignedUrl: file.url,
        uploadDate: file.metadata.date,
        size: file.size,
      }))
    } catch (error) {
      console.error('Error listing S3 bucket files:', error)
      return []
    }
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/util.ts
    doAwbLookup,
    doForceRelationship,
    doErrorsSearch,
    doTransactionsSearch,
    doDelete,
    doUpdate,
    doSaveAppointments,
    doSaveReminders,
    doGetReservations,
    doGetMetrics,
    doGetHalReturns,
    doGetProfileImage,
    doMoveHALtoDTP,
    doUpdateHALDocument,
    doSetupAWB,
    doProductLookup,
    doLoadHal,
    doLoadDtp,
    doSetupDtp,
    doAddToBin,
    doListBins,
    doRemoveFromBin,
    doListBucket,
  }
}