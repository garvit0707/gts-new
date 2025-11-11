# Process and Sort Component - Comprehensive Requirements Documentation

## Executive Summary

The `process_and_sort.vue` component is a complex document processing and label generation system for the GTS Admin platform. It handles batch processing of applicants, generates shipping labels, manages AWB (Air Waybill) creation, and provides real-time tracking through barcode scanning. The component integrates with multiple services including Atlas API, billing, and label printing systems.

**Critical Requirement**: All API calls must be preserved EXACTLY as implemented. The backend API is NOT being modernized - only the frontend Vue/Vuetify framework is being upgraded.

## Component Architecture Overview

### Component Type
- **Type**: Page Component (Nuxt.js page)
- **Location**: `/pages/process_and_sort.vue`
- **Layout**: Uses `dashboard` layout (inherited from base mixin)
- **Route**: Accessible via router with query parameters

### High-Level Functionality
1. Batch processing of passport/document applicants
2. Label generation and printing management
3. Real-time barcode scanning integration
4. AWB creation and tracking
5. Document history and order tracking
6. Configuration settings management

## Complete Feature Inventory

### 1. Batch Processing Features
- Load applicants from batch ID
- Process applicants sequentially with navigation controls
- Track processing progress (X of Y applicants processed)
- Support for concurrent processing with configurable limits
- Automatic applicant preloading for performance

### 2. Label Management Features
- Generate labels for different product types (HAL, Premium)
- Store labels by product code
- Print labels individually or in batches
- Clear/delete labels by product code
- Real-time label count tracking

### 3. Barcode Scanning Features
- Real-time barcode scanner integration
- Support for multiple scan types:
  - BIN scanning (starts with "BIN")
  - Divider scanning (starts with "DIV")
  - Passport/UID scanning
- Automatic prefix detection and matching
- Keyboard input capture for manual entry

### 4. AWB Generation Features
- Create AWB through API integration
- Handle existing AWB conflicts
- Update Atlas with tracking information
- Support for different courier services
- Automatic document tracker creation

### 5. UI/UX Features
- Tabbed interface (Courier/History)
- Progress indicators and loading states
- Snackbar notifications for user feedback
- Navigation drawer for settings
- Floating action buttons for quick access
- Responsive data tables for label display

### 6. Configuration Features
- Dynamic configuration through query parameters
- Support for multiple consulates
- Product-specific processing rules
- Print settings management
- Atlas 360 integration toggle

## API Endpoint Documentation

### CRITICAL: API Preservation Requirements
All API calls use the `this.$api` object injected via the repository plugin. These calls MUST be preserved exactly as written. NO modifications to endpoints, methods, or parameters are allowed.

### API Configuration
- **Plugin Location**: `/plugins/repository.js` (line 109: `inject("api", services)`)
- **Service Classes**: Located in `/services/` directory
- **Base URL**: Configured via environment variables (e.g., `process.env.searchAtlasUrl`)

### Complete API Call Inventory

#### 1. Atlas API Calls

##### API: Generate Document Tracker
- **Component File**: process_and_sort.vue
- **Component Method**: `updateAtlas()`
- **Line Number**: 719
- **EXACT API Call**: `this.$api.atlas.doGenerateDocumentTracker(applicant.Id, applicant.UID__c, applicant.Passport_Number__c, existingTrackingNumber, this.batch_id, "Ready For Pickup", null, this.isAtlas360)`
- **Parameters**:
  ```javascript
  applicant.Id,                    // Salesforce Contact ID
  applicant.UID__c,                // Unique Identifier
  applicant.Passport_Number__c,    // Passport Number
  existingTrackingNumber,          // AWB tracking number
  this.batch_id,                   // Batch identifier
  "Ready For Pickup",              // Status string
  null,                            // Product code (nullable)
  this.isAtlas360                  // Boolean flag for Atlas 360
  ```
- **Response Handling**: Async/await pattern, no explicit response handling
- **Error Handling**: None in component, handled in service layer
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

##### API: Process Batch
- **Component File**: process_and_sort.vue
- **Component Method**: `initialize()`
- **Line Number**: 769
- **EXACT API Call**: `this.$api.atlas.doProcessBatch(this.batch_id)`
- **Parameters**:
  ```javascript
  this.batch_id  // Batch identifier from query params
  ```
- **Response Structure**:
  ```javascript
  results.data = [
    {
      uid: "12345",
      applicant: { /* applicant data */ },
      primary_applicant: { /* primary applicant data */ },
      other_applicants: [ /* array of other applicants */ ]
    }
  ]
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

##### API: Search in Atlas
- **Component File**: process_and_sort.vue
- **Component Method**: `initialize()`
- **Line Number**: 814
- **EXACT API Call**: `this.$api.atlas.doSearchInAtlas(uidArray, "uid")`
- **Parameters**:
  ```javascript
  uidArray,  // Array of UIDs to search
  "uid"      // Search field type
  ```
- **Response Structure**:
  ```javascript
  response.data.applicants = [
    {
      applicant: { /* applicant data */ },
      primary_applicant: { /* primary applicant data */ },
      other_applicants: [ /* array of other applicants */ ]
    }
  ]
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

#### 2. Base Mixin API Calls

##### API: Generate Document Tracker (Base Mixin)
- **Component File**: process_passports_base.js
- **Component Method**: `generateLabel()`
- **Line Number**: 296
- **EXACT API Call**: `this.$api.atlas.doGenerateDocumentTracker(applicantId, refid, passportNumber, gtsResponse.trackingNumber, this.batch_id, newStatus, db_record?.cart?.internal_code, this.isAtlas360, {}, this.isAcs)`
- **Parameters**:
  ```javascript
  applicantId,                     // Salesforce Contact ID
  refid,                           // UID reference
  passportNumber,                  // Passport number
  gtsResponse.trackingNumber,      // Generated tracking number
  this.batch_id,                   // Batch ID
  newStatus,                       // "Origination Scan" or "Ready For Pickup"
  db_record?.cart?.internal_code,  // Product code
  this.isAtlas360,                 // Boolean flag
  {},                              // Empty applicant object
  this.isAcs                       // ACS flag
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

##### API: Search Service
- **Component File**: process_passports_base.js
- **Component Method**: `doSearchCache()` and `loadApplicant()`
- **Line Numbers**: 133, 469
- **EXACT API Call**: `this.$api.search.doSearch(processedUid, this.isAcs)`
- **Parameters**:
  ```javascript
  processedUid,  // Processed UID (may have ACS prefix)
  this.isAcs     // Boolean flag for ACS
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

##### API: Setup AWB
- **Component File**: process_passports_base.js
- **Component Method**: `generateLabel()`
- **Line Number**: 240
- **EXACT API Call**: `this.$api.util.doSetupAWB(params)`
- **Parameters**:
  ```javascript
  {
    applicant: applicant,         // Full applicant object
    db_record,                    // Database record
    paid: premium_applicant,      // Boolean payment status
    consulate: ourConsulate,      // Consulate code
    product_prefix: ourProductPrefix,  // Product prefix
    country                       // Country code (lowercase)
  }
  ```
- **Response Structure**:
  ```javascript
  result.data.hkey  // Unique key for label generation
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

##### API: Product Lookup
- **Component File**: process_passports_base.js
- **Component Method**: `loadApplicant()`
- **Line Number**: 641
- **EXACT API Call**: `this.$api.util.doProductLookup(this.consulate, this.db_record.cart.internal_code, this.db_record.cart.selectedVariantId)`
- **Parameters**:
  ```javascript
  this.consulate,                      // Consulate code
  this.db_record.cart.internal_code,   // Internal product code
  this.db_record.cart.selectedVariantId // Selected variant ID
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component

### API Implementation Details

All API services follow this pattern:
1. Services are lazy-loaded on first access
2. Each service receives the Nuxt context during instantiation
3. Services use `this.apiClient.post()` internally (injected by axios plugin)
4. All Atlas API calls go through `intDoAtlasCall()` method which:
   - Makes POST requests to `${process.env.searchAtlasUrl}/${endpoint}`
   - Handles response parsing (JSON body extraction)
   - Provides retry logic for 504 errors

## Data Flow Diagrams

### 1. Applicant Processing Flow
```
Query Params → initialize() → doProcessBatch API → Preload Applicants → 
→ Barcode/Keyboard Input → Prefix Matching → Load Applicant → 
→ Show Shipment Form → Generate Label → Update Atlas → Next Applicant
```

### 2. Label Generation Flow
```
Shipment Form Submit → generateLabelOveride() → generateLabel() →
→ doSetupAWB API → External Label Service → Parse Response →
→ doGenerateDocumentTracker API → Store Label → Print (Optional)
```

### 3. Barcode Scanning Flow
```
Barcode Scanner → onBarcodeScanned() →
├─ BIN prefix → setBin()
├─ DIV prefix → setDivider()
└─ Other → Set currentPrefix → Watch Trigger → Load Applicant
```

## Component Interaction Map

### Child Components
1. **ShipmentForm** (`@/components/widgets/form/ShipmentForm`)
   - Props: applicant, db_record, auto, disabled, consulate, premium_applicant
   - Events: @create (triggers generateLabelOveride)

2. **SkipForm** (`@/components/widgets/form/SkipForm`)
   - Props: applicant, auto
   - Events: @skip (triggers doNext)

3. **Order** (`@/components/widgets/Order`)
   - Props: row, admin
   - Used for displaying order history

4. **ConfigurationSettings** (`@/components/ConfigurationSettings`)
   - No props, displays in navigation drawer

5. **PrintLogs** (`@/components/Logs`)
   - Props: logs
   - Displays print history

### Mixins
1. **process_passports_base** - Core functionality for passport processing
2. **PrintManager** - Label printing functionality  
3. **BinManager** - Bin and divider management
4. **acs_uid_mixin** - ACS UID processing (via base mixin)

### External Dependencies
- **$barcodeScanner** - Global barcode scanner plugin
- **$api** - API service registry
- **$auth** - Authentication service
- **$store** - Vuex store
- **$route** - Vue Router

## Business Logic Workflows

### 1. Batch Initialization Workflow
1. User clicks "Load Batch" button
2. Call `doProcessBatch` API with batch_id
3. Separate good applicants (with data) from bad (without)
4. Preload good applicants immediately
5. Batch load bad applicants using `doSearchInAtlas`
6. Build prefix dictionary for quick lookup
7. Enable barcode scanning and keyboard input

### 2. Applicant Processing Workflow
1. Scan/type barcode or passport number
2. Match prefix to find applicant UID
3. Load applicant data and payment history
4. Check for existing AWB today
5. If paid, show shipment form
6. If not paid and HAL-only, show skip form
7. Generate label on form submission
8. Update Atlas with tracking info
9. Store label for batch printing
10. Auto-advance to next applicant

### 3. Label Printing Workflow
1. Labels accumulate by product code
2. User sees count in statistics panel
3. Click print button for product code
4. Generate HAL labels or use stored premium labels
5. Send to selected printer
6. Clear labels after printing

## Error Handling Matrix

| Error Type | Handling | User Feedback |
|------------|----------|---------------|
| API Timeout | Retry logic in service layer | Loading indicator |
| AWB Generation Failure | Catch in generateLabel, return false | Red snackbar with error message |
| Duplicate AWB | Show dialog for user decision | Modal dialog with options |
| Missing Applicant Data | Skip applicant | No form shown |
| Print Failure | Console error | User must check printer |
| Invalid Barcode | No match in prefix dictionary | No action taken |

## Dependencies and External Integrations

### NPM Dependencies
- `compress-json` - For decompressing batch data
- `@/api/indexedDBService` - Local storage for labels and logs
- `@/api/promise_queue` - Sequential promise execution
- `@/util/labels/hal_label_creator` - HAL label generation

### External Services
1. **Label Generation Service** 
   - URL: `process.env.commonLabelUrl`
   - Method: POST
   - Payload: `{ uuid, admin_portal, refid, courier }`

2. **Atlas API Service**
   - URL: `process.env.searchAtlasUrl`
   - All endpoints use POST method
   - Authentication via auth tokens

3. **Barcode Scanner**
   - Hardware integration via browser APIs
   - Keyboard event fallback

### Environment Variables
- `process.env.commonLabelUrl` - Label generation endpoint
- `process.env.searchAtlasUrl` - Atlas API base URL

## Migration Complexity Assessment

### High Complexity Areas
1. **Mixin Architecture** - Multiple mixins with shared state
2. **Barcode Integration** - Hardware device interaction
3. **Print Management** - Direct printer access
4. **IndexedDB Usage** - Local storage management
5. **Promise Queue** - Custom async flow control

### Medium Complexity Areas
1. **Component Communication** - Events and props
2. **Query Parameter Handling** - Extensive use of route params
3. **Watchers and Reactivity** - Complex state dependencies
4. **Error Handling** - Mixed patterns

### Low Complexity Areas
1. **Template Structure** - Standard Vue patterns
2. **Vuetify Components** - Direct upgrade path
3. **API Calls** - Already promise-based

## Migration Recommendations

### Vue 3 Composition API Structure
```javascript
// Recommended structure for Vue 3 migration
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useApi } from '@/composables/useApi' // Custom composable for $api

export default {
  setup() {
    // Preserve all reactive data
    const allApplicants = ref([])
    const currentApplicant = ref(0)
    
    // Preserve all computed properties
    const batch_id = computed(() => route.query.batch_id)
    
    // Preserve all methods exactly
    const initialize = async () => {
      // EXACT same implementation
      let results = await api.atlas.doProcessBatch(batch_id.value)
      allApplicants.value = results.data
    }
    
    // Preserve watchers
    watch(currentPrefix, (val) => {
      // EXACT same implementation
    })
    
    return {
      // All template bindings
    }
  }
}
```

### Critical Migration Requirements
1. **DO NOT CHANGE** any API calls - they must work exactly as before
2. **PRESERVE** all query parameter names and usage
3. **MAINTAIN** barcode scanner integration exactly
4. **KEEP** all business logic unchanged
5. **ENSURE** IndexedDB operations remain compatible

### Vuetify 3 Component Mapping
- `v-layout` → `v-row`
- `v-flex` → `v-col`
- `v-card-text` → Remains same
- `v-toolbar` → May need attribute updates
- `v-data-table` → Update to new slot syntax

## Verification Checklist

- [x] All 8 API calls documented with exact syntax
- [x] Every method analyzed and documented
- [x] All child components identified
- [x] Business logic workflows mapped
- [x] Error handling patterns documented
- [x] Dependencies catalogued
- [x] Migration complexity assessed
- [x] API preservation requirements emphasized
- [x] No API modernization suggested

## Summary

The process_and_sort component is a critical batch processing system that must maintain 100% API compatibility during migration. The component handles complex workflows including barcode scanning, label generation, and Atlas integration. All 8 API calls (3 in main component, 5 in base mixin) must be preserved exactly as implemented, with no changes to endpoints, methods, or parameters. The frontend modernization should focus solely on Vue 3 syntax, Composition API patterns, and Vuetify 3 components while maintaining all existing functionality.