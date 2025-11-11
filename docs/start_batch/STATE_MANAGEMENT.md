# Start Batch Component - State Management & Data Flow

## 🎯 Overview
This document details the state management architecture and data flow patterns in the start_batch component, providing a blueprint for migration to Vue 3 Composition API with Pinia.

## 🏗️ Current Architecture (Vue 2)

### State Sources
1. **Local Component State** - Managed in `data()`
2. **Mixin State** - Inherited from `process_passports_base` and `acs_uid_mixin`
3. **Route Query Parameters** - Accessed via `this.$route.query`
4. **Computed Properties** - Derived state from the above

### No Vuex Usage
The component does **not** use Vuex, relying entirely on component-level state management.

## 📊 State Categories

### 1. File Processing State
```javascript
// File upload and parsing
isFileProcessed: false,              // Has file been uploaded and parsed?
sheetnames: [],                      // Excel sheet names
excelJson: {},                       // Parsed Excel data

// From BatchFileUpload child
fileProcessed: false,                // File selected state
s3Files: [],                         // S3 bucket file list
selectedS3File: null,                // Selected S3 file
isLoadingS3Files: false,             // S3 loading state
```

### 2. Applicant Data State
```javascript
// Main applicant data
applicants: [],                      // Array of applicant objects from Excel
applicantsLookedUp: false,          // Have we searched Atlas for applicants?

// Search results
atlasSearchResults: {},              // Atlas API search results by UID

// Current selection (from mixins)
applicant: null,                     // Currently selected applicant
primary_applicant: null,             // Primary applicant in group
other_applicants: [],                // Other applicants in group
```

### 3. Batch Processing State
```javascript
// Batch operation state
isBatchRunning: false,               // Is batch operation in progress?
batchRowIndexLookup: {},             // Maps UID to Excel row index

// Export data
exportData: [],                      // Successfully batched records
exportUnbatchedData: [],             // Records that couldn't be batched
deliveryOptions: [],                 // Available delivery options
selectedDeliveryOption: "DEFAULT",   // Selected delivery option
```

### 4. UI State
```javascript
// Progress dialog
showProgressDialog: false,           // Show/hide progress dialog
loadingMessage: "",                  // Progress message
loadingCount: 0,                     // Current progress count
loadingTotal: 0,                     // Total items to process

// Notifications (from mixin)
snackbar: false,                     // Show/hide snackbar
snackbar_message: "",                // Snackbar message
snackbar_color: "green",             // Snackbar color

// Component state
disable_component: false,            // Disable form during operations
```

### 5. Configuration State (from Route)
```javascript
// All from this.$route.query
country: String,                     // Country code
consulate: String,                   // Consulate code
batch_id: String,                    // Batch identifier
product_prefix: String,              // Product prefix filter
paidAfter: String,                   // Date filter
isHaloOnly: Boolean,                 // HALO only flag
productId: String,                   // Product ID
isInboundBatch: Boolean,             // Inbound batch flag
useHal: Boolean,                     // Use HAL service
printNow: String,                    // Auto-print setting
isAtlas360: Boolean,                 // Atlas 360 mode
use_courier: String,                 // Courier service
sort_by: String,                     // Sort parameter
no_legacy: Boolean,                  // Skip legacy processing
ignore_atlas_status: Boolean,        // Ignore Atlas status
skip_unpaid: Boolean,                // Skip unpaid records
email_unpaid: Boolean,               // Email unpaid records
update_atlas: Boolean,               // Update Atlas after batch
include_product: Boolean,            // Include product lookup
auto: Boolean,                       // Auto-process mode
isAcs: Boolean,                      // ACS mode flag
```

### 6. Cached Data
```javascript
// From mixin
searchCache: {},                     // Cache of search results by UID
parsedItems: [],                     // Parsed database records
parsedPrimaryApplicantItems: [],     // Primary applicant records
parsedOtherApplicantItems: [],       // Other applicant records

// Product data
db_record: null,                     // Database record for applicant
product_record: null,                // Product details
premium_applicant: false,            // Has premium service?
```

## 🔄 Data Flow Patterns

### 1. File Upload Flow
```
User Action: Select File
    ↓
BatchFileUpload Component
    ↓
Emit: file-selected event
    ↓
Parent: processFile()
    ↓
Parse Excel with XLSX
    ↓
Update: isFileProcessed, sheetnames, excelJson
    ↓
Extract applicants from sheets
    ↓
Update: applicants array
```

### 2. Applicant Lookup Flow
```
User Action: Click "Lookup Applicants"
    ↓
Show Progress Dialog
    ↓
For each applicant:
    ├─→ Search Atlas API (doSearchInAtlas)
    ├─→ Store results in atlasSearchResults
    ├─→ Categorize match type
    └─→ Update progress
    ↓
Hide Progress Dialog
    ↓
Update: applicantsLookedUp = true
```

### 3. Batch Processing Flow
```
User Action: Select Batch Option
    ↓
doBatch() or doBatchByDeliveryOption()
    ↓
Filter applicants by criteria
    ↓
For each selected applicant:
    ├─→ Generate document tracker (Atlas API)
    ├─→ Add to exportData
    └─→ Update batchRowIndexLookup
    ↓
Show completion message
```

### 4. Label Generation Flow (from mixin)
```
Trigger: Address form submission
    ↓
generateLabel() with mutex lock
    ↓
Setup AWB (Utility API)
    ↓
Call external label service
    ↓
Parse response
    ↓
If update_atlas:
    └─→ Update Atlas with tracking number
    ↓
Release mutex lock
```

## 🏪 Proposed Pinia Store Structure

### Main Batch Store
```typescript
export const useBatchStore = defineStore('batch', () => {
  // File Processing State
  const fileState = reactive({
    isProcessed: false,
    sheetNames: [] as string[],
    excelData: {} as Record<string, any>,
  })

  // Applicant State
  const applicants = ref<Applicant[]>([])
  const atlasSearchResults = ref<Record<string, AtlasSearchResult>>({})
  const applicantsLookedUp = ref(false)

  // Batch State
  const batchState = reactive({
    isRunning: false,
    rowIndexLookup: {} as Record<string, number>,
    exportData: [] as ExportRecord[],
    unbatchedData: [] as ExportRecord[],
  })

  // UI State
  const uiState = reactive({
    showProgress: false,
    progressMessage: '',
    progressCount: 0,
    progressTotal: 0,
    snackbar: {
      show: false,
      message: '',
      color: 'success' as const,
    },
  })

  // Computed
  const applicantCount = computed(() => applicants.value.length)
  const hasApplicants = computed(() => applicantCount.value > 0)
  
  // Actions
  const processFile = async (fileData: any) => {
    // Implementation
  }

  const lookupApplicants = async () => {
    // Implementation
  }

  const batchApplicants = async (options: BatchOptions) => {
    // Implementation
  }

  return {
    // State
    fileState,
    applicants,
    atlasSearchResults,
    batchState,
    uiState,
    
    // Computed
    applicantCount,
    hasApplicants,
    
    // Actions
    processFile,
    lookupApplicants,
    batchApplicants,
  }
})
```

### Configuration Store (from Route)
```typescript
export const useBatchConfigStore = defineStore('batchConfig', () => {
  const route = useRoute()
  
  // All route query parameters as computed refs
  const country = computed(() => route.query.country as string)
  const consulate = computed(() => route.query.consulate as string)
  const batchId = computed(() => route.query.batch_id as string)
  const isAcs = computed(() => route.query.isAcs === 'true')
  // ... etc for all query params
  
  return {
    country,
    consulate,
    batchId,
    isAcs,
    // ... all other config
  }
})
```

### Cache Store
```typescript
export const useBatchCacheStore = defineStore('batchCache', () => {
  const searchCache = ref<Record<string, SearchResult>>({})
  
  const getCachedSearch = (uid: string) => searchCache.value[uid]
  
  const setCachedSearch = (uid: string, result: SearchResult) => {
    searchCache.value[uid] = result
  }
  
  const clearCache = () => {
    searchCache.value = {}
  }
  
  return {
    searchCache: readonly(searchCache),
    getCachedSearch,
    setCachedSearch,
    clearCache,
  }
})
```

## 🔄 State Migration Patterns

### Local State → Ref/Reactive
```typescript
// Old
data() {
  return {
    applicants: [],
    isFileProcessed: false
  }
}

// New
const applicants = ref<Applicant[]>([])
const isFileProcessed = ref(false)
```

### Computed Properties
```typescript
// Old
computed: {
  country() {
    return this.$route.query.country
  }
}

// New
const route = useRoute()
const country = computed(() => route.query.country as string)
```

### Methods → Functions
```typescript
// Old
methods: {
  async lookupApplicants() {
    this.applicantsLookedUp = false
    // ...
  }
}

// New
const lookupApplicants = async () => {
  applicantsLookedUp.value = false
  // ...
}
```

### Mixin State → Composables
```typescript
// Create useProcessPassports composable
export const useProcessPassports = () => {
  const searchCache = ref<Record<string, any>>({})
  const snackbar = ref(false)
  const snackbarMessage = ref('')
  
  const doSearchCache = async (uid: string) => {
    if (!searchCache.value[uid]) {
      const { $api } = useNuxtApp()
      searchCache.value[uid] = await $api.search.doSearch(uid, isAcs.value)
    }
    return searchCache.value[uid]
  }
  
  return {
    searchCache: readonly(searchCache),
    snackbar,
    snackbarMessage,
    doSearchCache,
  }
}
```

## 📈 Performance Considerations

### 1. Large Dataset Handling
- Implement virtual scrolling for applicant lists >100 items
- Use pagination for Atlas search results
- Batch API calls in chunks of 50

### 2. Memory Management
- Clear Excel data after parsing
- Limit search cache size
- Use weak references where appropriate

### 3. Reactive Optimization
- Use `shallowRef` for large arrays
- Implement `markRaw` for non-reactive data
- Debounce rapid state updates

## 🧪 State Testing Strategy

### Unit Tests
```typescript
describe('BatchStore', () => {
  it('should process file and extract applicants', async () => {
    const store = useBatchStore()
    const mockFile = createMockExcelFile()
    
    await store.processFile(mockFile)
    
    expect(store.fileState.isProcessed).toBe(true)
    expect(store.applicants).toHaveLength(10)
  })
  
  it('should cache search results', async () => {
    const cache = useBatchCacheStore()
    const result = { data: { Items: [] } }
    
    cache.setCachedSearch('123', result)
    
    expect(cache.getCachedSearch('123')).toBe(result)
  })
})
```

### Integration Tests
- Test complete flow from file upload to batch export
- Verify state consistency across operations
- Test error recovery and state rollback

## ⚠️ Critical Migration Points

1. **Mutex Lock Pattern**: The label generation mutex must be preserved
2. **Search Cache**: Critical for performance with large batches
3. **Progress Tracking**: Must remain reactive for UI updates
4. **Query Parameters**: All must be reactive to route changes
5. **Event Bus**: Replace with store actions or composable events

## 📝 Implementation Checklist

### State Migration
- [ ] Create Pinia stores structure
- [ ] Migrate all data properties to refs/reactive
- [ ] Convert computed properties
- [ ] Implement store actions
- [ ] Create composables from mixins

### Data Flow
- [ ] Map all event emissions to store actions
- [ ] Implement proper error boundaries
- [ ] Add loading states for all async operations
- [ ] Preserve cache functionality
- [ ] Maintain progress tracking

### Testing
- [ ] Unit test all stores
- [ ] Test state persistence
- [ ] Verify reactive updates
- [ ] Test error scenarios
- [ ] Performance test with large datasets