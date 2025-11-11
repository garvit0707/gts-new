// Domain-specific API composables - Vue 3 modernization
// Each composable preserves exact API calls from original services while providing modern Vue 3 patterns

// Utility operations (AWB lookup, updates, etc.)
export { useUtilApi } from './useUtilApi'

// Atlas search, document tracking, and appointment operations
export { useAtlasApi } from './useAtlasApi'

// Billing operations with caching
export { useBillingApi } from './useBillingApi'

// Cache operations
export { useCacheApi } from './useCacheApi'

// Cognito operations
export { useCognitoApi } from './useCognitoApi'

// Configuration management operations
export { useConfigurationApi } from './useConfigurationApi'

// Invoicing and payment operations
export { useInvoicingApi } from './useInvoicingApi'

// Appointment scheduling operations
export { useSchedulingApi } from './useSchedulingApi'

// Search operations with ACS prefix support
export { useSearchApi } from './useSearchApi'

// Surcharge configuration operations
export { useSurchargeApi } from './useSurchargeApi'

// Type exports for all domains
export type * from './types/common.types'
export type * from './types/util.types'
export type * from './types/atlas.types'
export type * from './types/billing.types'
export type * from './types/cache.types'
export type * from './types/cognito.types'
export type * from './types/configuration.types'
export type * from './types/invoicing.types'
export type * from './types/scheduling.types'
export type * from './types/search.types'
export type * from './types/surcharge.types'