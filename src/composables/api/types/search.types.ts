import type { ApiResponse, UUID } from './common.types'

// Search Types
export interface SearchRequest {
  search_term: string
}

export interface SearchItem {
  [key: string]: any
}

export interface SearchResponse {
  Items: SearchItem[]
  $metadata?: any
}

// Courier Response Types
export interface CourierResponseRequest {
  uuid: UUID
}

export interface CourierResponseData {
  regular?: any
  error?: any
}

export interface CourierResponseResponse {
  data: CourierResponseData
}

// Export search API methods signature types
export interface SearchApiMethods {
  doSearch: (refid: string, isAcs?: boolean) => Promise<ApiResponse<SearchResponse>>
  doCourierResponse: (uuid: string) => Promise<ApiResponse<CourierResponseResponse>>
}