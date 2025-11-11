import { ref, readonly } from 'vue'
import type { 
  ApiResponse, 
  ApiError,
  ConfigurationApiMethods,
  ConfigurationRecord,
  UpdateConfigurationResponse,
  UpdateCountryConfigurationResponse,
  LoadConfigurationResponse,
  UpdateCountryNameParams,
  UpdateCountryNameResponse,
  LoadAuditLogsParams,
  LoadAuditLogsResponse,
  IsoCodesListResponse,
  LoadSurchargeFileResponse,
  SaveSurchargeFileResponse,
  SurchargeFileData
} from './types/configuration.types'

/**
 * Configuration API composable - handles configuration management operations
 * Preserves exact API calls from the original services/configuration.ts implementation
 */
export const useConfigurationApi = () => {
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
        message: err.message || 'Configuration API call failed',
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
   * Update Configuration - Preserves exact implementation
   * Original: this.apiClient.post('/update_configuration', { record })
   */
  const doUpdateConfiguration = async (record: ConfigurationRecord): Promise<ApiResponse<UpdateConfigurationResponse>> => {
    return $apiClient.post('/update_configuration', { record })
  }

  /**
   * Update Country Configuration - Preserves exact implementation
   * Original: this.apiClient.post('/update_country_configuration', { record })
   */
  const doUpdateCountryConfiguration = async (record: ConfigurationRecord): Promise<ApiResponse<UpdateCountryConfigurationResponse>> => {
    return $apiClient.post('/update_country_configuration', { record })
  }

  /**
   * Load Configuration - Preserves exact implementation with default type
   * Original: this.apiClient.post('/load_configuration', { hkey, prefix, type })
   */
  const doLoadConfiguration = async (hkey: string, prefix: string, type = 'configuration'): Promise<ApiResponse<LoadConfigurationResponse>> => {
    return $apiClient.post('/load_configuration', { hkey, prefix, type })
  }

  /**
   * Update Country Name - Preserves exact implementation
   * Original: this.apiClient.post('/cognito/updateCountryName', params)
   */
  const updateCountryName = async (params: UpdateCountryNameParams): Promise<ApiResponse<UpdateCountryNameResponse>> => {
    return $apiClient.post('/cognito/updateCountryName', params)
  }

  /**
   * Load Audit Logs - Preserves exact implementation
   * Original: this.apiClient.post('/load_audit_logs', params)
   */
  const doLoadAuditLogs = async (params: LoadAuditLogsParams): Promise<ApiResponse<LoadAuditLogsResponse>> => {
    return $apiClient.post('/load_audit_logs', params)
  }

  /**
   * Get ISO Codes List - Preserves exact implementation
   * Original: this.apiClient.get('/load_countries')
   */
  const getIsoCodesList = async (): Promise<ApiResponse<IsoCodesListResponse>> => {
    return $apiClient.get('/load_countries')
  }

  /**
   * Load Surcharge File - Preserves exact implementation
   * Original: this.apiClient.post('/load_surcharge_file', { isoCode })
   */
  const loadSurchargeFile = async (isoCode: string): Promise<ApiResponse<LoadSurchargeFileResponse>> => {
    return $apiClient.post('/load_surcharge_file', { isoCode })
  }

  /**
   * Save Surcharge File - Preserves exact implementation
   * Original: this.apiClient.post('/save_surcharge_file', { isoCode, data })
   */
  const saveSurchargeFile = async (isoCode: string, data: SurchargeFileData): Promise<ApiResponse<SaveSurchargeFileResponse>> => {
    return $apiClient.post('/save_surcharge_file', { isoCode, data })
  }

  return {
    // State
    loading: readonly(loading),
    error: readonly(error),
    
    // Methods - All with exact signatures from services/configuration.ts
    doUpdateConfiguration,
    doUpdateCountryConfiguration,
    doLoadConfiguration,
    updateCountryName,
    doLoadAuditLogs,
    getIsoCodesList,
    loadSurchargeFile,
    saveSurchargeFile,
  }
}