import type { ApiResponse, UUID, TrackingNumber } from './common.types'

// Atlas Search Types
export interface SearchInAtlasRequest {
  search_term: string | string[]
  search_field: string
  atlas360?: boolean
}

export interface Applicant {
  id?: string
  UID__c?: string
  FirstName?: string
  LastName?: string
  Email?: string
  PhoneNumber?: string
  PassportNumber?: string
  ConsulateCode?: string
  ApplicationType?: string
  Status?: string
  CreatedDate?: string
  [key: string]: any
}

export interface SearchInAtlasResponse {
  applicants: Applicant[]
  applicant?: Applicant
  appointments?: any
  total?: number
}

// Document Tracker Types
export interface MarkDocumentTrackerRequest {
  trackingNumber: TrackingNumber
  uid: string
  newStatus: string
  atlas360?: boolean
}

export interface MarkDocumentTrackerResponse {
  success: boolean
  message?: string
  updated?: boolean
}

export interface GenerateDocumentTrackerRequest {
  contact_id: string
  uid: string
  passport_number: string
  awb: TrackingNumber
  batch_id: any
  status: string
  productCode?: string
  atlas360?: boolean
  [key: string]: any
}

export interface GenerateDocumentTrackerResponse {
  success: boolean
  trackerId?: string
  message?: string
}

export interface FindDocumentTrackersRequest {
  consulate: string
  endDate: string
}

export interface DocumentTracker {
  id: string
  trackingNumber: TrackingNumber
  uid: string
  status: string
  consulate: string
  createdDate: string
  updatedDate?: string
  batchId?: string
}

export interface FindDocumentTrackersResponse {
  trackers: DocumentTracker[]
  total: number
}

// Billing Roles Types
export interface MyBillingRolesResponse {
  prefixes: string[]
  roles: string[]
  permissions: string[]
}

// Batch Record Types
export interface BatchRecordRequest {
  action: 'unbatched' | 'remove'
  recordId?: string
  batchId?: string
  [key: string]: any
}

export interface BatchRecordResponse {
  success: boolean
  action: string
  recordId?: string
  message?: string
}

// Search Variation Types
export interface SearchVariationRequest {
  applicant: Applicant
}

export interface SearchVariationResponse {
  applicants: Applicant[]
  appointments: any
  variations?: Applicant[]
}

// Load Appointments Types
export interface LoadAppointmentsRequest {
  consulate: string
  beginDate: string
  endDate: string
}

export interface Appointment {
  id: string
  applicantId: string
  consulate: string
  appointmentDate: string
  appointmentTime: string
  status: string
  type: string
}

export interface LoadAppointmentsResponse {
  appointments: Appointment[]
  total: number
}

// Load Unbatched Types
export interface LoadUnbatchedRequest {
  date: string
}

export interface UnbatchedRecord {
  id: string
  uid: string
  trackingNumber: TrackingNumber
  status: string
  createdDate: string
  consulate: string
}

export interface LoadUnbatchedResponse {
  results: UnbatchedRecord[]
  total: number
}

// Atlas Call Response wrapper
export interface AtlasCallResponse<T = any> {
  data: T
  body?: string
}

// Export atlas API methods signature types
export interface AtlasApiMethods {
  doMyBillingRoles: () => Promise<MyBillingRolesResponse>
  doSearchInAtlas: (refid: string, field_name?: string, atlas360?: boolean, isAcs?: boolean) => Promise<ApiResponse<SearchInAtlasResponse>>
  doUnbatchRecord: (params: BatchRecordRequest) => Promise<ApiResponse<BatchRecordResponse>>
  doRemoveFromBatch: (params: BatchRecordRequest) => Promise<ApiResponse<BatchRecordResponse>>
  doSearchVariationInAtlas: (applicant: Applicant, isAcs?: boolean) => Promise<ApiResponse<SearchVariationResponse>>
  doMarkDocumentTracker: (trackingNumber: string, uid: string, status: string, atlas360?: boolean, isAcs?: boolean) => Promise<ApiResponse<MarkDocumentTrackerResponse>>
  doMarkDocumentTrackers: (updates: MarkDocumentTrackerRequest[]) => Promise<ApiResponse<MarkDocumentTrackerResponse>>
  doGenerateDocumentTracker: (contact_id: string, uid: string, passport_number: string, awb: string, batch_id: any, status: string, productCode?: string, atlas360?: boolean, applicant?: Applicant, isAcs?: boolean) => Promise<ApiResponse<GenerateDocumentTrackerResponse>>
  doFindDocumenTrackers: (consulate: string, endDate: string) => Promise<ApiResponse<FindDocumentTrackersResponse>>
  doLoadAppointments: (consulate: string, beginDate: string, endDate: string) => Promise<ApiResponse<LoadAppointmentsResponse>>
  doLoadUnbatched: (date: string) => Promise<ApiResponse<LoadUnbatchedResponse>>
  ensureAcsPrefix: (uid: string, isAcs: boolean) => string
  isAcsUid: (uid: string) => boolean
}