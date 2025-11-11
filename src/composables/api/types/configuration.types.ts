import type { ApiResponse } from './common.types'

// Configuration Data Types
export interface ConfigurationRecord {
  [key: string]: any
}

export interface UpdateConfigurationRequest {
  record: ConfigurationRecord
}

export interface UpdateConfigurationResponse {
  success: boolean
  message?: string
}

export interface UpdateCountryConfigurationRequest {
  record: ConfigurationRecord
}

export interface UpdateCountryConfigurationResponse {
  success: boolean
  message?: string
}

export interface LoadConfigurationRequest {
  hkey: string
  prefix: string
  type?: string
}

export interface LoadConfigurationResponse {
  data: ConfigurationRecord[]
}

export interface UpdateCountryNameParams {
  [key: string]: any
}

export interface UpdateCountryNameResponse {
  success: boolean
  message?: string
}

export interface LoadAuditLogsParams {
  [key: string]: any
}

export interface AuditLog {
  id: string
  timestamp: string
  user: string
  action: string
  resource: string
  changes?: any
}

export interface LoadAuditLogsResponse {
  logs: AuditLog[]
  total?: number
}

export interface IsoCode {
  code: string
  name: string
  region?: string
}

export interface IsoCodesListResponse {
  countries: IsoCode[]
}

export interface LoadSurchargeFileRequest {
  isoCode: string
}

export interface SurchargeFileData {
  [key: string]: any
}

export interface LoadSurchargeFileResponse {
  data: SurchargeFileData
}

export interface SaveSurchargeFileRequest {
  isoCode: string
  data: SurchargeFileData
}

export interface SaveSurchargeFileResponse {
  success: boolean
  message?: string
}

// Configuration API methods signature types
export interface ConfigurationApiMethods {
  doUpdateConfiguration: (record: ConfigurationRecord) => Promise<ApiResponse<UpdateConfigurationResponse>>
  doUpdateCountryConfiguration: (record: ConfigurationRecord) => Promise<ApiResponse<UpdateCountryConfigurationResponse>>
  doLoadConfiguration: (hkey: string, prefix: string, type?: string) => Promise<ApiResponse<LoadConfigurationResponse>>
  updateCountryName: (params: UpdateCountryNameParams) => Promise<ApiResponse<UpdateCountryNameResponse>>
  doLoadAuditLogs: (params: LoadAuditLogsParams) => Promise<ApiResponse<LoadAuditLogsResponse>>
  getIsoCodesList: () => Promise<ApiResponse<IsoCodesListResponse>>
  loadSurchargeFile: (isoCode: string) => Promise<ApiResponse<LoadSurchargeFileResponse>>
  saveSurchargeFile: (isoCode: string, data: SurchargeFileData) => Promise<ApiResponse<SaveSurchargeFileResponse>>
}