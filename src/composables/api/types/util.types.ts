import type { ApiResponse, UUID, AWBNumber, TrackingNumber, ConsulateCode, DateRange } from './common.types'

// AWB Lookup Types
export interface AwbLookupRequest {
  awb: AWBNumber
}

export interface AwbItem {
  awb: AWBNumber
  hkey: UUID
  uid: string
  internal_code: string
  createdAt: string
  trackingNumber?: TrackingNumber
  refid?: string
  refids?: string
  paid?: boolean
  fulfilled?: boolean
  ipAddress?: string
  address?: {
    name1?: string
    name2?: string
    street1?: string
    street2?: string
    zipcode?: string
    city?: string
    state?: string
  }
  cart?: {
    name?: string
    internal_code?: string
    quantity?: number
    isShipmentRedirect?: boolean
  }
}

export interface AwbLookupResponse {
  Item: AwbItem
}

// Force Relationship Types
export interface ForceRelationshipRequest {
  uuid: UUID
}

export interface ForceRelationshipResponse {
  success: boolean
  message?: string
}

// Error Search Types
export interface ErrorsSearchParams {
  account: string
  date: string
}

export interface TransactionsSearchParams {
  account: string
  date: string
}

// Delete Types
export interface DeleteRequest {
  hkey: UUID
  rkey: string
}

export interface DeleteResponse {
  success: boolean
  message?: string
}

// Update Types
export interface UpdateRequest {
  record: any // This would need to be more specific based on what records can be updated
}

export interface UpdateResponse {
  success: boolean
  message?: string
}

// Save Appointments Types
export interface SaveAppointmentsRequest {
  appointments: Appointment[]
}

export interface Appointment {
  id?: string
  date: string
  time: string
  location: string
  type: string
  // Add more appointment fields as needed
}

export interface SaveAppointmentsResponse {
  success: boolean
  count?: number
  message?: string
}

// Save Reminders Types
export interface SaveRemindersRequest {
  awbs: AWBNumber[]
}

export interface SaveRemindersResponse {
  success: boolean
  count?: number
  message?: string
}

// Get Reservations Types
export interface GetReservationsParams {
  city: string
}

export interface Reservation {
  id: string
  city: string
  date: string
  capacity: number
  reserved: number
  available: number
}

export interface GetReservationsResponse {
  reservations: Reservation[]
}

// Get Metrics Types
export interface GetMetricsParams {
  country: string
  city: string
  startDate: string
  endDate: string
  includeEventData?: boolean
}

export interface MetricValue {
  date: string
  value: number
  events?: any[]
}

export interface GetMetricsResponse {
  values: MetricValue[]
  summary?: {
    total: number
    average: number
    min: number
    max: number
  }
}

// Get HAL Returns Types
export interface GetHalReturnsParams {
  cityName: string
  startDate: string
  endDate: string
  appointmentFilter?: any
}

export interface HalReturn {
  id: string
  trackingNumber: TrackingNumber
  returnDate: string
  city: string
  hasAppointment: boolean
}

export interface GetHalReturnsResponse {
  returns: HalReturn[]
  total: number
}

// Get Profile Image Types
export interface GetProfileImageParams {
  trackingNumber: TrackingNumber
  uid: string
}

export interface GetProfileImageResponse {
  imageData: string // base64 encoded
  contentType: string
  filename?: string
}

// Move HAL to DTP Types
export interface MoveHalToDtpRequest {
  hkey: UUID
  rkey: string
  hal: any // HAL document structure
}

export interface MoveHalToDtpResponse {
  success: boolean
  message?: string
}

// Update HAL Document Types
export interface UpdateHalDocumentRequest {
  hkey: UUID
  rkey: string
  trackingNumber: TrackingNumber
}

export interface UpdateHalDocumentResponse {
  success: boolean
  message?: string
}

// Setup AWB Types
export interface SetupAWBRequest {
  awb?: AWBNumber
  trackingNumber?: TrackingNumber
  destination?: string
  productCode?: string
  weight?: number
  dimensions?: {
    length: number
    width: number
    height: number
  }
  value?: number
  // Add more setup parameters as needed
}

export interface SetupAWBResponse {
  success: boolean
  awb?: AWBNumber
  trackingNumber?: TrackingNumber
  hkey?: UUID
  message?: string
}

// Product Lookup Types
export interface ProductLookupRequest {
  consulate: ConsulateCode
  internal_code: string
  variant_id?: string | null
}

export interface Product {
  id: string
  internal_code: string
  name: string
  description?: string
  price?: number
  variant_id?: string
  consulate: ConsulateCode
  active: boolean
}

export interface ProductLookupResponse {
  product: Product
  variants?: Product[]
}

// Load HAL Types
export interface LoadHalResponse {
  items: any[] // HAL document structure
  total: number
}

// Load DTP Types  
export interface LoadDtpResponse {
  items: any[] // DTP document structure
  total: number
}

// Add to Bin Types
export interface AddToBinRequest {
  city: string
  bin: string
  divider: string
  awb: AWBNumber
}

export interface AddToBinResponse {
  success: boolean
  message?: string
}

// List Bins Types
export interface ListBinsParams {
  city: string
}

export interface BinInfo {
  id: string
  name: string
  city: string
  capacity: number
  current: number
  dividers: string[]
}

export interface ListBinsResponse {
  bins: BinInfo[]
}

// Remove from Bin Types
export interface RemoveFromBinRequest {
  awb: AWBNumber
  location: {
    city: string
    bin: string
    divider?: string
  }
}

export interface RemoveFromBinResponse {
  success: boolean
  message?: string
}

// List Bucket Types
export interface ListBucketParams {
  city: string
}

export interface BucketFile {
  filename: string
  presignedUrl: string
  uploadDate: string
  size: number
}

export interface ListBucketResponse {
  files: BucketFile[]
}

// Export all util API methods signature types
export interface UtilApiMethods {
  doAwbLookup: (awb: string) => Promise<ApiResponse<AwbLookupResponse>>
  doForceRelationship: (uuid: string) => Promise<ApiResponse<ForceRelationshipResponse>>
  doErrorsSearch: (account: string, date: string) => Promise<any>
  doTransactionsSearch: (account: string, date: string) => Promise<any>
  doDelete: (hkey: string, rkey: string) => Promise<ApiResponse<DeleteResponse>>
  doUpdate: (record: any) => Promise<ApiResponse<UpdateResponse>>
  doSaveAppointments: (appointments: Appointment[]) => Promise<ApiResponse<SaveAppointmentsResponse>>
  doSaveReminders: (awbs: AWBNumber[]) => Promise<ApiResponse<SaveRemindersResponse>>
  doGetReservations: (city: string) => Promise<ApiResponse<GetReservationsResponse>>
  doGetMetrics: (country: string, city: string, startDate: string, endDate: string, includeEventData?: boolean) => Promise<ApiResponse<GetMetricsResponse>>
  doGetHalReturns: (cityName: string, startDate: string, endDate: string, appointmentFilter?: any) => Promise<ApiResponse<GetHalReturnsResponse>>
  doGetProfileImage: (params: GetProfileImageParams) => Promise<ApiResponse<GetProfileImageResponse>>
  doMoveHALtoDTP: (hkey: string, rkey: string, hal: any) => Promise<ApiResponse<MoveHalToDtpResponse>>
  doUpdateHALDocument: (hkey: string, rkey: string, trackingNumber: string) => Promise<ApiResponse<UpdateHalDocumentResponse>>
  doSetupAWB: (params: SetupAWBRequest) => Promise<ApiResponse<SetupAWBResponse>>
  doProductLookup: (consulate: string, internal_code: string, variant_id?: string | null) => Promise<ApiResponse<ProductLookupResponse>>
  doLoadHal: () => Promise<ApiResponse<LoadHalResponse>>
  doLoadDtp: () => Promise<ApiResponse<LoadDtpResponse>>
  doAddToBin: (city: string, bin: string, divider: string, awb: string) => Promise<ApiResponse<AddToBinResponse>>
  doListBins: (city: string) => Promise<ApiResponse<ListBinsResponse>>
  doRemoveFromBin: (awb: string, location: any) => Promise<ApiResponse<RemoveFromBinResponse>>
  doListBucket: (city: string) => Promise<BucketFile[]>
}