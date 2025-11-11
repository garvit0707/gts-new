import { ref } from 'vue'
import type { ApiResponse, ApiError } from './types/common.types'

/**
 * Secrets API Types
 */
export interface Secret {
  name: string
  description?: string
  value?: any
  lastChangedDate?: string
  lastAccessedDate?: string
  versionId?: string
  createdBy?: string
  tags?: Record<string, string>
}

export interface ListSecretsResponse {
  secrets: Secret[]
  stage: string
  nextToken?: string
}

export interface GetSecretResponse {
  name: string
  value: any
  versionId?: string
  description?: string
  lastChangedDate?: string
  lastAccessedDate?: string
}

export interface CreateSecretResponse {
  name: string
  versionId: string
  success: boolean
}

export interface UpdateSecretResponse {
  name: string
  versionId: string
  success: boolean
}

/**
 * Secrets Management API composable
 * Handles all secret-related operations with AWS Secrets Manager
 */
export const useSecretsApi = () => {
  const { $apiClient } = useNuxtApp()
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  /**
   * List all secrets
   * @returns Promise with list of secrets and current stage
   */
  const listSecrets = async (): Promise<ApiResponse<ListSecretsResponse>> => {
    loading.value = true
    error.value = null
    try {
      const response = await $apiClient.get('/secrets/list')
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || 'Failed to list secrets',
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
   * Get a specific secret value
   * @param secretName - Name of the secret to retrieve
   * @returns Promise with secret details and value
   */
  const getSecret = async (secretName: string): Promise<ApiResponse<GetSecretResponse>> => {
    loading.value = true
    error.value = null
    try {
      const response = await $apiClient.get('/secrets/get', {
        params: { name: secretName }
      })
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || `Failed to get secret: ${secretName}`,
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
   * Create a new secret
   * @param name - Name of the secret (will be prefixed with stage)
   * @param value - Secret value (JSON object)
   * @param description - Optional description
   * @returns Promise with creation result
   */
  const createSecret = async (
    name: string,
    value: any,
    description?: string
  ): Promise<ApiResponse<CreateSecretResponse>> => {
    loading.value = true
    error.value = null
    try {
      const response = await $apiClient.post('/secrets/create', {
        name,
        value,
        description
      })
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || `Failed to create secret: ${name}`,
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
   * Update an existing secret
   * @param secretName - Name of the secret to update
   * @param value - New secret value (JSON object)
   * @param description - Optional updated description
   * @returns Promise with update result
   */
  const updateSecret = async (
    secretName: string,
    value: any,
    description?: string
  ): Promise<ApiResponse<UpdateSecretResponse>> => {
    loading.value = true
    error.value = null
    try {
      const response = await $apiClient.put('/secrets/update', {
        name: secretName,
        value,
        description
      })
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || `Failed to update secret: ${secretName}`,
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
   * Delete a secret (soft delete by marking as deleted)
   * @param secretName - Name of the secret to delete
   * @returns Promise with deletion result
   */
  const deleteSecret = async (secretName: string): Promise<ApiResponse<any>> => {
    loading.value = true
    error.value = null
    try {
      // In AWS Secrets Manager, we typically mark for deletion rather than immediate delete
      const response = await $apiClient.delete('/secrets/delete', {
        params: { name: secretName }
      })
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || `Failed to delete secret: ${secretName}`,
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
   * Describe a secret (get metadata without value)
   * @param secretName - Name of the secret
   * @returns Promise with secret metadata
   */
  const describeSecret = async (secretName: string): Promise<ApiResponse<any>> => {
    loading.value = true
    error.value = null
    try {
      const response = await $apiClient.get('/secrets/describe', {
        params: { name: secretName }
      })
      return response
    } catch (err: any) {
      error.value = {
        message: err.message || `Failed to describe secret: ${secretName}`,
        status: err.response?.status,
        code: err.code,
        response: err.response
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    // Methods
    listSecrets,
    getSecret,
    createSecret,
    updateSecret,
    deleteSecret,
    describeSecret,
    // State
    loading: readonly(loading),
    error: readonly(error)
  }
}