/**
 * Comprehensive TypeScript types for the Billing component
 * Following Vue 3 + TypeScript best practices
 */

// Core data structures
export interface BillingItem {
  rkey: string
  product: string
  totalCount: number
}

export interface BillingDayData {
  rkey: string
  by_product: Record<string, Record<string, LineItem>>
}

export interface LineItem {
  uid: string
  paidAt?: string
  credit?: boolean
  isRedirect?: boolean
  consulate?: string
  surchargeAmount?: number
}

export interface ExportRecord {
  product: string
  awb: string
  createdAt: string
  paidAt?: string
  uid: string
  credit: boolean
  isRedirect: boolean
  consulate?: string
  surchargeAmount: number
}

export interface ProcessedBillingData {
  displayItems: BillingItem[]
  exportRecords: ExportRecord[]
  metrics: {
    total: number
    paidCount: number
    redirectCount: number
  }
}

export interface ProductPrefixOption {
  text: string
  value: string
}

export interface FavoriteGrouping {
  name: string
  prefixes: string[]
  isDefault: boolean
}

// API Response types
export interface BillingApiResponse {
  data: {
    Items: BillingDayData[]
  }
  cached?: boolean
  cachedAt?: Date
}

export interface UserRolesResponse {
  isAdmin: boolean
  productPrefixes: string[]
  countries: string[]
}

// Component prop types
export interface DataTableHeader {
  title: string
  key: string
  align: 'start' | 'center' | 'end'
}

export interface ItemsPerPageOption {
  value: number
  title: string
}

// Composable return types
export interface BillingDataComposable {
  fetchBillingDataForMonth: (month: string) => Promise<BillingDayData[]>
  processBillingData: (
    items: BillingDayData[], 
    productPrefixes: string[] | string, 
    paidOnly?: boolean
  ) => ProcessedBillingData
  stringStartsWithAnyArrayElement: (string: string, array: string[]) => boolean
  getMonthsInRange: (start: string, end: string) => string[]
  prepareChartData: (data: BillingDayData[]) => any
}

export interface GlobalFunctionsComposable {
  $extractProductPrefixes: (billingData: BillingDayData[], verbose?: boolean) => string[] | ProductPrefixOption[]
  $formatDate: (dateString: string, format?: string) => string
  $formatCurrency: (value: number, currency?: string) => string
  $deepClone: <T>(obj: T) => T
  $debounce: (func: Function, wait: number) => Function
  $getQueryParams: () => Record<string, string>
  $isValidEmail: (email: string) => boolean
  $generateUniqueId: () => string
  $getUserRoles: () => Promise<UserRolesResponse>
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

// Type guards
export const isBillingDayData = (obj: any): obj is BillingDayData => {
  return obj && typeof obj.rkey === 'string' && typeof obj.by_product === 'object'
}

export const isLineItem = (obj: any): obj is LineItem => {
  return obj && typeof obj.uid === 'string'
}

// Constants with proper typing
export const DEFAULT_ITEMS_PER_PAGE_OPTIONS: ItemsPerPageOption[] = [
  { value: 10, title: '10' },
  { value: 25, title: '25' },
  { value: 50, title: '50' },
  { value: -1, title: 'All' }
]

export const DEFAULT_TABLE_HEADERS: DataTableHeader[] = [
  {
    title: 'Day',
    key: 'rkey',
    align: 'start' as const,
  },
  {
    title: 'Product',
    key: 'product',
    align: 'start' as const,
  },
  {
    title: 'Total',
    key: 'totalCount',
    align: 'end' as const,
  },
]