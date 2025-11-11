import type { ApiResponse } from './common.types'

// Billing Data Types
export interface BillingRequest {
  month: string
}

export interface BillingResponse {
  data: any
  cached?: boolean
  cachedAt?: string
}

export interface BatchBillingRequest {
  month: string
  country: string
}

export interface BatchBillingResponse {
  data: any
  cached?: boolean
  cachedAt?: string
}

export interface InvoicesRequest {
  country: string
  month: string
}

export interface InvoicesResponse {
  data: any
}

// Billing API methods signature types
export interface BillingApiMethods {
  getBilling: (month: string, useCache?: boolean) => Promise<BillingResponse>
  getBatchBilling: (month: string, country: string) => Promise<BatchBillingResponse>
  getInvoices: (country: string, month: string) => Promise<ApiResponse<InvoicesResponse>>
}