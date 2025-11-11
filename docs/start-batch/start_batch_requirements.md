# Start Batch Component - Comprehensive Migration Requirements

## Executive Summary

The `start_batch.vue` component is a critical business component responsible for batch processing of passport/visa applications. It allows users to upload Excel files containing applicant data, search for applicants in the Atlas system, and batch them for document tracking and AWB generation. **The backend API layer is NOT being modernized** - all API calls must be preserved exactly as they exist.

**Component Location**: `/home/fatboy/development/gts/admin/front_end/pages/start_batch.vue`
**Lines of Code**: 1149
**Complexity**: High (multiple API integrations, complex state management, file processing)
**Migration Priority**: Critical

## Component Architecture Overview

### Core Dependencies
1. **Base Mixin**: `process_passports_base` (722 lines) - Provides AWB generation and applicant loading
2. **ACS UID Mixin**: `acs_uid_mixin` (40 lines) - Handles ACS UID processing
3. **Child Components**:
   - `BatchToolbar` - Controls for batch operations
   - `BatchTable` - Display and manage applicants
   - `BatchFileUpload` - Excel file upload interface
   - `LoadingDialog` - Loading state display
4. **External Libraries**:
   - `jsPDF` & `autoTable` - PDF generation
   - `XLSX` - Excel file processing
   - `VueJsonToCsv` - CSV export functionality

### API Integration Architecture
The component uses `this.$api` which is injected via the `repository.js` plugin. The API client provides access to multiple services:
- `atlas` - Atlas system integration
- `search` - Order/applicant search
- `util` - Utility functions (AWB setup, product lookup)

## Complete Feature Inventory

### 1. File Upload and Processing
- Upload Excel files containing applicant data
- Parse multiple Excel formats (standard, alternative, USA format)
- Support for UID, barcode, and passport number lookups
- Duplicate detection and filtering
- Auto-trigger applicant lookup after parsing

### 2. Applicant Search and Matching
- Bulk search in Atlas system (batch size: 15 for passport, 100 for UID)
- Support multiple search modes: passport, UID, barcode
- Handle multiple applicant matches with intelligent selection
- Relationship data storage (primary/other applicants)
- Delivery option categorization

### 3. Batch Operations
- Batch all applicants at once
- Batch by delivery option
- Generate document trackers for batched items
- Handle unbatched records separately
- Progress tracking with loading dialog

### 4. Data Export
- Export batched data to CSV
- Export unbatched data separately
- PDF generation with batch summary
- Support for delivery option filtering

### 5. UI Features
- Dynamic table headers based on search mode
- Real-time batch status updates
- Loading states with progress indicators
- Toolbar with multiple action buttons
- File upload integration

## API Endpoint Documentation - CRITICAL PRESERVATION REQUIRED

### **IMPORTANT**: All API calls must be preserved EXACTLY as implemented. NO changes to endpoints, methods, or parameters.

### API: Search in Atlas (Bulk)
- **Component Method**: `lookupApplicants()`
- **Line Number**: 717
- **EXACT API Call**: `this.$api.atlas.doSearchInAtlas(passportArray, this.fieldName, true, this.isAcs)`
- **Parameters**:
  ```javascript
  passportArray: string[] // Array of passports/UIDs to search
  fieldName: string // "uid", "barcode", or "passport"
  atlas360: boolean // Always true now
  isAcs: boolean // From route query parameter
  ```
- **Response Structure**:
  ```javascript
  {
    data: {
      applicants: [{
        applicant: {...},
        primary_applicant: {...},
        other_applicants: [...]
      }]
    }
  }
  ```
- **MIGRATION REQUIREMENT**: This exact API call must work identically in Vue 3

### API: Search in Atlas (Single)
- **Component Method**: `doBatchInt()`
- **Line Number**: 281
- **EXACT API Call**: `this.$api.atlas.doSearchInAtlas(element["UID__c"], "uid", true, this.isAcs)`
- **Parameters**:
  ```javascript
  uid: string // Single UID to search
  field: "uid" // Field name
  atlas360: true // Always true
  isAcs: boolean // ACS flag
  ```
- **MIGRATION REQUIREMENT**: Preserve exact method signature

### API: Generate Document Tracker
- **Component Method**: `doBatchInt()`
- **Line Number**: 353
- **EXACT API Call**: 
  ```javascript
  this.$api.atlas.doGenerateDocumentTracker(
    element["Id"],
    element["UID__c"],
    this.applicants[logRealIndex].passport.toUpperCase(),
    null,
    this.batch_id,
    this.atlasStatus,
    null,
    true,
    this.relationshipData[element["UID__c"]],
    this.isAcs
  )
  ```
- **Parameters**:
  ```javascript
  contact_id: string // Applicant ID
  uid: string // Applicant UID
  passport_number: string // Uppercase passport
  awb: null // No AWB for batch
  batch_id: string // From route query
  status: string // "Origination Scan" or "Inbound Label Created"
  productCode: null
  atlas360: true // Always true
  applicant: object // Relationship data
  isAcs: boolean // ACS flag
  ```
- **MIGRATION REQUIREMENT**: All 10 parameters must be passed exactly as shown

### API: Unbatch Record
- **Component Method**: `doBatchInt()`
- **Line Number**: 381
- **EXACT API Call**: 
  ```javascript
  this.$api.atlas.doUnbatchRecord({
    country: this.country,
    batch_id: this.batch_id,
    ...parentElement
  })
  ```
- **Parameters**: Object with country, batch_id, and spread parent element
- **MIGRATION REQUIREMENT**: Preserve object spread pattern

### API: Search Variation in Atlas
- **Component Method**: `lookForVariations()`
- **Line Number**: 496
- **EXACT API Call**: `this.$api.atlas.doSearchVariationInAtlas(applicant, this.isAcs)`
- **Parameters**:
  ```javascript
  applicant: {
    countryName: string // lowercase country
    ...other applicant fields
  }
  isAcs: boolean
  ```
- **MIGRATION REQUIREMENT**: Applicant object structure must be preserved

### Inherited API Calls from Mixins

### API: Search Orders (from base mixin)
- **Mixin Method**: `doSearchCache()`, `loadApplicant()`
- **Line Numbers**: 136, 474
- **EXACT API Call**: `this.$api.search.doSearch(processedUid, this.isAcs)`
- **Parameters**:
  ```javascript
  uid: string // Processed UID (may have ACS prefix)
  isAcs: boolean // ACS flag
  ```
- **MIGRATION REQUIREMENT**: Cache mechanism must be preserved

### API: Setup AWB (from base mixin)
- **Mixin Method**: `generateLabel()`
- **Line Number**: 244
- **EXACT API Call**: 
  ```javascript
  this.$api.util.doSetupAWB({
    applicant: applicant,
    db_record,
    paid: premium_applicant,
    consulate: ourConsulate,
    product_prefix: ourProductPrefix,
    country
  })
  ```
- **MIGRATION REQUIREMENT**: Object parameter structure critical

### API: Product Lookup (from base mixin)
- **Mixin Method**: `loadApplicant()`
- **Line Number**: 646
- **EXACT API Call**: 
  ```javascript
  this.$api.util.doProductLookup(
    this.consulate,
    this.db_record.cart.internal_code,
    this.db_record.cart.selectedVariantId
  )
  ```

### API: Ensure ACS Prefix (from acs_uid_mixin)
- **Mixin Method**: `processUid()`
- **Line Number**: 15
- **EXACT API Call**: `this.$api.atlas.ensureAcsPrefix(uid, this.isAcs)`

## Data Flow Diagrams

### Excel Upload → Applicant Processing Flow
```
1. User uploads Excel file
   ↓
2. FileReader reads as ArrayBuffer
   ↓
3. XLSX parses to JSON
   ↓
4. Process each row:
   - Extract passport/UID/names
   - Check for duplicates
   - Store in applicants array
   - Index by passport/UID
   ↓
5. Auto-trigger lookupApplicants()
   ↓
6. Batch API calls (15/100 at a time)
   ↓
7. Process responses:
   - Store relationship data
   - Handle multiple matches
   - Categorize applicants
   ↓
8. Analyze unmatched applicants
   ↓
9. Display in BatchTable
```

### Batch Processing Flow
```
1. User clicks "Batch All" or "Batch by Delivery"
   ↓
2. Filter applicants by criteria
   ↓
3. Chunk into batches of 5
   ↓
4. For each applicant:
   - Check if already has relationship data
   - If not, search in Atlas
   - Generate document tracker
   - Or unbatch if no match
   ↓
5. Update UI with batch status
   ↓
6. Hide loading dialog
```

## Component Interaction Map

```
start_batch.vue
├── Mixins
│   ├── process_passports_base
│   │   ├── generateLabel()
│   │   ├── loadApplicant()
│   │   └── showAddressForm()
│   └── acs_uid_mixin
│       └── processUid()
├── Child Components
│   ├── BatchToolbar
│   │   ├── Props: country, batch_id, isFileProcessed, etc.
│   │   ├── Events: @batch-all, @batch-delivery-option, @lookup-applicants, @print
│   │   └── Slot: file-upload
│   ├── BatchTable
│   │   ├── Props: applicants, headers
│   │   └── Events: @update-uid-selection, @clear-uid-selection
│   ├── BatchFileUpload
│   │   ├── Props: city
│   │   └── Events: @file-selected, @error
│   └── LoadingDialog
│       └── Props: visible, message, count, total
└── External Services
    └── this.$api
        ├── atlas.*
        ├── search.*
        └── util.*
```

## Business Logic Workflows

### Applicant Matching Logic
1. **Exact Match**: Passport matches exactly → Category: "exact"
2. **Similar Passport**: Passport found in search → Category: "S/NP"
3. **Multiple Matches**:
   - Filter by passport similarity
   - Filter by first name prefix
   - Priority: Receipt + Appointment → Receipt only → Most recent
   - Categories: "R/A" (receipt+appointment), "R" (receipt), "Passport", "M" (manual)

### Delivery Option Processing
- Extract from applicant.selectedDeliveryOption
- Build unique list of delivery options
- Enable filtering by delivery option for batching
- Support export by delivery option

## Error Handling Matrix

| Error Type | Location | Handling | User Feedback |
|------------|----------|----------|---------------|
| File Parse Error | startBatch() | Try/catch silent | Dialog remains open |
| API Search Timeout | doSearchInAtlas() | 2 retries for 504 | Retry silently |
| Batch API Error | doBatchInt() | Catch and display | Error dialog for 10s |
| Missing Applicant | doBatchInt() | Create unbatch record | Continue processing |
| Duplicate UID | lookupApplicants() | Skip silently | No duplicate in results |

## Dependencies and External Integrations

### NPM Packages Required
```json
{
  "jspdf": "^2.x.x",
  "jspdf-autotable": "^3.x.x", 
  "xlsx": "^0.18.x",
  "vue-json-to-csv": "^1.x.x" // Needs Vue 3 alternative
}
```

### Route Query Parameters
- `country` - Country code for filtering
- `batch_id` - Batch identifier
- `consulate` - Consulate/city code
- `isAcs` - ACS mode flag ("true"/"false")
- `useUid` - Use UID lookup ("true"/"false")
- `useBarcode` - Use barcode lookup ("true"/"false")
- `isInboundBatch` - Inbound batch mode ("true"/"false")
- `productId` - Product identifier
- `atlas360` - Atlas360 mode (always true now)

### API Service Configuration
The `this.$api` object is injected via `plugins/repository.js`:
```javascript
// Lazy-loaded services
this.$api = {
  atlas: AtlasService instance,
  search: SearchService instance,
  util: UtilService instance,
  // ... other services
}
```

## Migration Complexity Assessment

### High Complexity Areas
1. **API Preservation** (Critical): All this.$api calls must work identically
2. **File Processing**: XLSX parsing and multiple format support
3. **Batch Processing Logic**: Complex async/await flows with chunking
4. **State Management**: Large reactive data structures with indexes
5. **Mixin Inheritance**: Two levels of mixin composition

### Medium Complexity Areas
1. **Component Communication**: Props/events with child components
2. **PDF Generation**: jsPDF with autoTable
3. **Route Parameters**: Multiple query params for configuration
4. **Error Handling**: Multiple error scenarios with different responses

### Migration Effort Estimate
- **Total Effort**: 40-50 hours
- **API Preservation**: 15 hours (critical - no changes allowed)
- **Component Structure**: 10 hours (Options → Composition API)
- **Child Components**: 8 hours (4 components)
- **Testing & Validation**: 10 hours (ensure identical behavior)
- **Dependencies**: 5 hours (vue-json-to-csv replacement)

## API Migration Guide - PRESERVATION ONLY

### Critical Preservation Requirements
1. **NO CHANGES** to API endpoints
2. **NO CHANGES** to HTTP methods
3. **NO CHANGES** to parameter names or structures
4. **NO CHANGES** to response handling

### Vue 3 API Access Pattern
```javascript
// Vue 2 (current)
this.$api.atlas.doSearchInAtlas(...)

// Vue 3 (must work identically)
const { $api } = useNuxtApp()
$api.atlas.doSearchInAtlas(...) // EXACT same call
```

### Service Registration in Nuxt 3
The repository pattern must be migrated to maintain exact compatibility:
```javascript
// plugins/01.apiClient.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  // Set up services exactly as before
  const services = {
    atlas: new AtlasService(context),
    search: new SearchService(context),
    util: new UtilService(context),
    // ... etc
  }
  
  return {
    provide: {
      api: services // MUST be this.$api
    }
  }
})
```

## Vue 2 → Vue 3 Migration Patterns

### Options API → Composition API
```javascript
// Vue 2
data() {
  return {
    applicants: [],
    dialog: false
  }
}

// Vue 3
const applicants = ref([])
const dialog = ref(false)
```

### Mixins → Composables
```javascript
// Vue 2
mixins: [base, acsUidMixin]

// Vue 3
const { generateLabel, loadApplicant } = useProcessPassportsBase()
const { processUid, isAcs } = useAcsUid()
```

### Component Registration
```javascript
// Vue 2
components: { BatchToolbar, BatchTable }

// Vue 3 - auto-imported or explicit
import BatchToolbar from '~/components/batch/BatchToolbar.vue'
```

## Quality Assurance Checklist

- [x] All 1149 lines analyzed
- [x] All API calls documented with exact signatures
- [x] Mixin inheritance analyzed (2 levels)
- [x] Child component interfaces documented
- [x] Route parameters cataloged
- [x] Error handling scenarios mapped
- [x] Business logic workflows documented
- [x] Data structures identified
- [x] External dependencies listed
- [x] Migration complexity assessed

## Verification Steps

### API Call Verification
Total API calls in component: 5 direct + 4 inherited = 9 total
- [x] atlas.doSearchInAtlas (2 variants)
- [x] atlas.doGenerateDocumentTracker
- [x] atlas.doUnbatchRecord
- [x] atlas.doSearchVariationInAtlas
- [x] atlas.ensureAcsPrefix (inherited)
- [x] search.doSearch (inherited)
- [x] util.doSetupAWB (inherited)
- [x] util.doProductLookup (inherited)

### Critical Features Verified
- [x] Excel upload and parsing
- [x] Applicant search and matching
- [x] Batch processing
- [x] Document tracker generation
- [x] Export functionality
- [x] PDF generation
- [x] Error handling

## Implementation Notes

### Priority 1: API Compatibility
The #1 priority is ensuring all API calls work exactly as before. The backend is NOT being modernized, so any changes to API calls will break the system.

### Priority 2: Feature Parity
All features must work identically to the Vue 2 version. Users should not notice any functional differences.

### Priority 3: Performance
The Vue 3 version should perform at least as well as Vue 2, ideally better with Composition API optimizations.

### Known Constraints
1. `vue-json-to-csv` has no Vue 3 version - needs replacement
2. Atlas360 mode is always true - legacy code can be removed
3. ACS UID handling must be preserved exactly
4. Batch size limits (15 for passport, 100 for UID) are API constraints

---
*Documentation generated: 2024-01-10*
*Component version: Original Vue 2 implementation*
*Target: Nuxt 3 / Vue 3 migration with 100% API preservation*