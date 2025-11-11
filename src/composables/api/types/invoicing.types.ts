import type { ApiResponse } from './common.types'

// Invoicing Data Types
export interface InvoicesRequest {
  country: string
  month: string
}

export interface InvoicesResponse {
  data: any
}

export interface CreatePaymentRequest {
  uuid: string
}

export interface CreatePaymentResponse {
  success: boolean
  paymentId?: string
  message?: string
}

export interface SendReceiptRequest {
  uuid: string
}

export interface SendReceiptResponse {
  success: boolean
  message?: string
}

export interface Applicant {
  [key: string]: any
}

export interface SendPaymentReminderRequest {
  applicant: Applicant
  consulate: string
}

export interface SendPaymentReminderResponse {
  success: boolean
  message?: string
}

export interface RefundRequest {
  uuid: string
  user?: any
}

export interface RefundResponse {
  success: boolean
  refundId?: string
  message?: string
}

export interface FindLabelRequest {
  uuid: string
  uid: string
}

export interface FindLabelResponse {
  label?: any
  found: boolean
}

export interface AuthUser {
  'cognito:groups'?: string[]
  [key: string]: any
}

export interface Auth {
  user?: AuthUser
}

// Invoicing API methods signature types
export interface InvoicingApiMethods {
  doInvoices: (country: string, month: string) => Promise<ApiResponse<InvoicesResponse>>
  doCreatePayment: (uuid: string) => Promise<ApiResponse<CreatePaymentResponse>>
  doSendReceipt: (uuid: string) => Promise<ApiResponse<SendReceiptResponse>>
  doSendPaymentReminder: (applicant: Applicant, consulate: string) => Promise<ApiResponse<SendPaymentReminderResponse>>
  doRefund: (uuid: string) => Promise<ApiResponse<RefundResponse>>
  doFindLabel: (uuid: string, uid: string) => Promise<ApiResponse<FindLabelResponse>>
}