// Common types for all API composables
export interface ApiResponse<T = any> {
  data: T
  status: number
  statusText: string
  headers: Record<string, string>
}

export interface ApiError {
  message: string
  status?: number
  code?: string
  response?: {
    data?: any
    status?: number
    statusText?: string
  }
}

export interface BaseApiOptions {
  timeout?: number
  retries?: number
  headers?: Record<string, string>
}

export interface ComposableState {
  loading: boolean
  error: ApiError | null
}

// Generic request wrapper
export interface RequestConfig {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  data?: any
  params?: Record<string, any>
  headers?: Record<string, string>
}

// Common pagination interface
export interface PaginationParams {
  page?: number
  limit?: number
  offset?: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page?: number
  limit?: number
  hasMore?: boolean
}

// Common date range interface
export interface DateRange {
  startDate: string
  endDate: string
}

// Common ID types
export type UUID = string
export type AWBNumber = string
export type TrackingNumber = string
export type ConsulateCode = string
export type CountryCode = string
export type ProductCode = string

// Environment config interface
export interface ApiConfig {
  applicationsURL: string
  searchAtlasUrl: string
  publicWebsiteUrl: string
}