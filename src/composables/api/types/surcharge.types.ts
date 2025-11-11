import type { ApiResponse } from './common.types'

// Surcharge Data Types
export interface SurchargeListItem {
  iso: string
  name: string
  lastModified?: string
  size?: number
}

export interface SurchargeListResponse {
  files: SurchargeListItem[]
}

export interface SurchargeFileData {
  [key: string]: any
}

export interface SurchargeFileResponse {
  data: SurchargeFileData
}

export interface SaveSurchargeFileRequest {
  iso: string
  payload: SurchargeFileData
}

export interface SaveSurchargeFileResponse {
  success: boolean
  message?: string
}

export interface DeleteSurchargeFileResponse {
  success: boolean
  message?: string
}

// Surcharge API methods signature types
export interface SurchargeApiMethods {
  doLoadSurchargeList: () => Promise<SurchargeListResponse>
  doLoadSurchargeFile: (iso: string) => Promise<SurchargeFileResponse | null>
  doSaveSurchargeFile: (iso: string, payload: SurchargeFileData) => Promise<SaveSurchargeFileResponse>
  doDeleteSurchargeFile: (iso: string) => Promise<DeleteSurchargeFileResponse>
}