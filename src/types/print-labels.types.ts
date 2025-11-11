// Type definitions for Print Labels component

export interface BillingItem {
  product: string
  uuid: string
  awb: string
  createdAt: string
  paidAt?: string
  uid: string
  credit?: boolean
  isRedirect: boolean
  trackingNumber?: string
  consulate?: string
  key: string
  loadedAt?: string
}

export interface BillingDayData {
  rkey: string
  by_product: {
    [product: string]: {
      [awbKey: string]: {
        hkey: string
        uid: string
        credit?: boolean
        consulate?: string
        isRedirect: boolean
        trackingNumber?: string
        paidAt?: string
        loadedAt?: string
      }
    }
  }
}

export interface FavoriteGrouping {
  name: string
  prefixes: string[]
  isDefault: boolean
}

export interface ProductPrefixOption {
  text: string
  value: string
  label?: string
}

export interface FindLabelResponse {
  labelBase64?: string
  labelFormat?: 'pdf' | 'png' | 'jpg'
}

export interface PrintSettings {
  port: number
  selectedPrinter: string | null
  rotate: boolean
}

export interface FilterState {
  date: string
  productPrefixes: string[]
  selectedConsulate: string | null
  redirectDisplay: RedirectDisplayMode
}

export enum RedirectDisplayMode {
  All = 0,
  RedirectsOnly = 1,
  NoRedirects = 2
}

export interface FloatingAction {
  icon: string
  tooltip: string
  action: () => void | Promise<void>
  disabled?: boolean
}

export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  width?: number | string
  align?: 'left' | 'center' | 'right'
  formatter?: (value: any, row: BillingItem) => string
}

export interface PaginationState {
  currentPage: number
  pageSize: number
  totalItems: number
}

// API Response Types
export interface BillingApiResponse {
  data?: {
    Items: BillingDayData[]
  }
  cached?: boolean
  cachedAt?: Date
}

export interface LabelApiResponse {
  data: FindLabelResponse
}

// Print Manager Types
export interface PrintManagerState {
  jspmStatus: boolean
  printers: string[]
  selectedPrinter: string | null
  port: number
  rotate: boolean
}

// Export State Interface
export interface PrintLabelsState {
  // Filter State
  filterState: FilterState
  
  // Data State
  originalItems: BillingDayData[]
  exportRecords: BillingItem[]
  selected: BillingItem[]
  
  // UI State
  loading: boolean
  showSettings: boolean
  showFavoritesMenu: boolean
  
  // Favorites
  favoriteGroupings: FavoriteGrouping[]
  newFavoriteName: string
  
  // Options
  consulates: string[]
  prefixOptions: ProductPrefixOption[]
  
  // Pagination
  pagination: PaginationState
  
  // Print Settings
  printSettings: PrintSettings
}