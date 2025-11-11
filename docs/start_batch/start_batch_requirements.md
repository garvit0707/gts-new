# Start Batch Component - Comprehensive Requirements Documentation

## 🎯 Component Purpose
The Start Batch component is a complex batch processing page for managing passport/visa applications. It reads Excel files containing applicant data, matches them against the Atlas system, and generates shipping labels for document processing.

## 📋 Table of Contents
1. [Component Architecture](#component-architecture)
2. [Features & Functionality](#features--functionality)
3. [API Dependencies](#api-dependencies)
4. [Component Dependencies](#component-dependencies)
5. [Data Structures](#data-structures)
6. [Business Logic](#business-logic)
7. [State Management](#state-management)
8. [Migration Requirements](#migration-requirements)
9. [UI/UX Requirements](#uiux-requirements)
10. [Testing Requirements](#testing-requirements)

## 🏗️ Component Architecture

### File Structure
```
start_batch.vue (1186 lines)
├── Uses Mixins:
│   ├── process_passports_base.js (717 lines)
│   └── acs_uid_mixin.js (40 lines)
└── Child Components:
    ├── BatchToolbar.vue (140 lines)
    ├── BatchTable.vue (208 lines)
    ├── BatchFileUpload.vue (195 lines)
    └── LoadingDialog.vue (39 lines)
```

### Component Hierarchy
- **Main Component**: `start_batch.vue`
  - **Mixins**: 
    - `process_passports_base` - Core batch processing logic
    - `acs_uid_mixin` - ACS UID handling utilities
  - **Child Components**:
    - `BatchToolbar` - Top toolbar with actions and export options
    - `BatchTable` - Data table displaying applicants
    - `BatchFileUpload` - File upload interface (local or S3)
    - `LoadingDialog` - Progress indicator during operations

## 🚀 Features & Functionality

### Core Features
1. **Excel File Processing**
   - Read XLSX files with applicant data
   - Parse multiple sheets (main sheet + individual applicant sheets)
   - Support for both local file upload and S3 bucket selection

2. **Applicant Matching**
   - Search Atlas system for each applicant
   - Handle multiple matching strategies (exact, receipt/appointment, manual)
   - Support variations in passport numbers

3. **Batch Operations**
   - Batch all applicants at once
   - Batch by delivery option
   - Update Atlas status for processed records

4. **Label Generation**
   - Generate shipping labels for applicants
   - Support multiple courier services
   - Print labels individually or in bulk

5. **Export Functionality**
   - Export batched/unbatched data to CSV
   - Export by delivery option
   - Include all relevant applicant information

## 🔌 API Dependencies

### Atlas API Calls
All API calls **MUST** preserve exact signatures and functionality.

#### From start_batch.vue:
```javascript
// Line 287, 745 - Search in Atlas
await this.$api.atlas.doSearchInAtlas(
  [surname, givenname, "", passport, ceac_num, ""],  // search params array
  this.sort_by,                                       // sorting
  this.ignore_atlas_status                            // ignore status flag
)

// Line 338 - Generate document tracker
await this.$api.atlas.doGenerateDocumentTracker(
  uidBatchingFor,                 // UID
  this.batchRowIndexLookup[uid]   // batch row index
)

// Line 368 - Unbatch record
await this.$api.atlas.doUnbatchRecord(
  uid,                            // UID
  passport                        // passport number
)

// Line 486 - Search variations
await this.$api.atlas.doSearchVariationInAtlas(
  surname,                        // last name
  givenname,                      // first name
  passport                        // passport number
)
```

#### From process_passports_base.js mixin:
```javascript
// Line 133-136 - Search API
await this.$api.search.doSearch(
  processedUid,                   // processed UID (with ACS prefix if needed)
  this.isAcs                      // ACS flag
)

// Line 240-248 - Setup AWB
await this.$api.util.doSetupAWB({
  applicant: applicant,           // applicant object
  db_record,                      // database record
  paid: premium_applicant,        // payment status
  consulate: ourConsulate,        // consulate code
  product_prefix: ourProductPrefix,// product prefix
  country                         // country (lowercase)
})

// Line 296-307 - Generate document tracker
await this.$api.atlas.doGenerateDocumentTracker(
  applicantId,                    // applicant ID
  refid,                          // reference ID (UID)
  passportNumber,                 // passport number
  gtsResponse.trackingNumber,     // tracking number
  this.batch_id,                  // batch ID
  newStatus,                      // status string
  db_record?.cart?.internal_code, // internal code
  this.isAtlas360,               // Atlas 360 flag
  {},                            // applicant object
  this.isAcs                     // ACS flag
)

// Line 469 - Search API
await this.$api.search.doSearch(
  val.UID__c,                    // UID
  this.isAcs                     // ACS flag
)

// Line 641-645 - Product lookup
await this.$api.util.doProductLookup(
  this.consulate,                // consulate
  this.db_record.cart.internal_code,      // internal code
  this.db_record.cart.selectedVariantId   // variant ID
)
```

#### From acs_uid_mixin.js:
```javascript
// Line 15 - Ensure ACS prefix
this.$api.atlas.ensureAcsPrefix(
  uid,                           // UID
  this.isAcs                     // ACS flag
)
```

#### From BatchFileUpload.vue:
```javascript
// Line 132 - List S3 bucket files
await this.$api.util.doListBucket(
  this.city                      // city parameter
)
```

## 🧩 Component Dependencies

### External Libraries
- `xlsx` (0.20.3) - Excel file parsing
- `vue-json-to-csv` - CSV export functionality
- `lodash` - Utility functions (_.uniq, _.uniqBy, _.orderBy, _.groupBy)

### UI Components (Vuetify 2)
- `v-container`, `v-row`, `v-col` - Layout
- `v-card`, `v-card-title`, `v-card-text`, `v-card-actions` - Cards
- `v-toolbar` - Toolbar
- `v-data-table` - Data table
- `v-btn` - Buttons
- `v-dialog` - Dialogs
- `v-chip` - Status chips
- `v-menu`, `v-list` - Menus
- `v-select` - Dropdowns
- `v-progress-linear` - Progress indicators
- `v-snackbar` - Notifications
- `v-icon` - Icons

### Utility Imports
```javascript
import ShipmentForm from "@/components/widgets/form/ShipmentForm"
import SkipForm from "@/components/widgets/form/SkipForm"
import Order from "@/components/widgets/Order"
import HalLabelCreator from "@/util/labels/hal_label_creator"
```

## 📊 Data Structures

### Main Data Properties
```javascript
data() {
  return {
    // File processing
    isFileProcessed: false,
    sheetnames: [],
    excelJson: {},
    
    // Applicant data
    applicants: [],
    applicantsLookedUp: false,
    isBatchRunning: false,
    
    // Progress tracking
    loadingMessage: "",
    loadingCount: 0,
    loadingTotal: 0,
    showProgressDialog: false,
    
    // Search results
    atlasSearchResults: {},
    
    // Batch tracking
    batchRowIndexLookup: {},
    
    // Export data
    exportData: [],
    exportUnbatchedData: [],
    
    // UI state
    deliveryOptions: [],
    selectedDeliveryOption: "DEFAULT",
    
    // From mixins
    parsedItems: [],
    parsedPrimaryApplicantItems: [],
    parsedOtherApplicantItems: [],
    snackbar: false,
    snackbar_message: "",
    snackbar_color: "green",
    disable_component: false,
    applicant: null,
    db_record: null,
    product_record: null,
    primary_applicant: null,
    other_applicants: [],
    premium_applicant: false,
    searchCache: {},
  }
}
```

### Query Parameters
```javascript
computed: {
  // From route query
  country: this.$route.query.country,
  consulate: this.$route.query.consulate,
  batch_id: this.$route.query.batch_id,
  product_prefix: this.$route.query.product_prefix,
  paidAfter: this.$route.query.paidAfter,
  isHaloOnly: this.$route.query.isHaloOnly === "true",
  productId: this.$route.query.productId,
  isInboundBatch: this.$route.query.isInboundBatch === "true",
  useHal: this.$route.query.useHal === "true",
  printNow: this.$route.query.printNow,
  isAtlas360: this.$route.query.atlas360,
  use_courier: this.$route.query.use_courier,
  sort_by: this.$route.query.sort_by,
  no_legacy: this.$route.query.no_legacy === "true",
  ignore_atlas_status: this.$route.query.ignore_atlas_status === "true",
  skip_unpaid: this.$route.query.skip_unpaid === "true",
  email_unpaid: this.$route.query.email_unpaid === "true",
  update_atlas: this.$route.query.update_atlas === "true",
  include_product: this.$route.query.product === "true",
  auto: this.$route.query.auto === "true",
  isAcs: this.$route.query.isAcs === "true",
}
```

## 🧮 Business Logic

### File Processing Flow
1. User selects Excel file (local upload or S3)
2. Parse Excel file using XLSX library
3. Extract main sheet data and individual applicant sheets
4. Process each row to create applicant objects

### Applicant Matching Algorithm
1. For each applicant in Excel:
   - Search Atlas using surname, givenname, passport
   - If no exact match, try variations
   - Categorize matches (exact, R/A, R, M, S/NP)
   - Allow manual UID selection for multiple matches

### Batch Processing
1. User selects batch operation (all or by delivery option)
2. For each selected applicant:
   - Generate document tracker in Atlas
   - Update batch status
   - Track in export data

### Label Generation (from mixin)
1. Check if applicant has premium service
2. Setup AWB with courier service
3. Generate label via external service
4. Update Atlas with tracking number
5. Handle printing if requested

## 🔄 State Management

### Component State
- Local state management using Vue 2 Options API
- Shared state through mixins
- No Vuex store usage

### State Flow
1. **File Upload** → Updates `isFileProcessed`, `excelJson`
2. **Lookup Applicants** → Updates `applicants`, `atlasSearchResults`
3. **Batch Operations** → Updates `exportData`, Atlas records
4. **Label Generation** → Updates tracking info, print queue

### Cache Management
- `searchCache` object prevents duplicate API calls
- Stores search results by UID

## 📝 Migration Requirements

### API Migration
All API calls must be migrated to use the new composable pattern:

```typescript
// Old pattern
this.$api.atlas.doSearchInAtlas(params)

// New pattern
const { $api } = useNuxtApp()
await $api.atlas.doSearchInAtlas(params)
```

**CRITICAL**: Preserve exact API signatures and parameter order.

### Composition API Conversion
1. Convert Options API to Composition API
2. Replace mixins with composables
3. Use TypeScript for type safety
4. Implement proper error handling

### Vuetify 3 Migration
- Update all components to Vuetify 3 syntax
- Use grid system (v-row/v-col) instead of v-flex
- Update v-data-table to use new API
- Fix slot syntax changes

### State Management
- Replace local state with Pinia store where appropriate
- Maintain reactivity during migration
- Preserve all computed properties

## 🎨 UI/UX Requirements

### HALO Design System
Must follow HALO_STYLE_GUIDE.md exactly:
- Compact density throughout
- 50-70% space reduction
- Theme support (Dawn, Night, Nexus, Legacy)
- Modern UI patterns (FAB, animations)

### Layout Requirements
1. **Header**: Compact toolbar with batch info
2. **File Upload**: Clean upload interface with S3 support
3. **Data Table**: Expandable rows with applicant details
4. **Actions**: Floating action button for batch operations
5. **Export Menu**: Dropdown with multiple export options

### Responsive Design
- Mobile-friendly layout
- Touch-optimized controls
- Proper spacing on all devices

## 🧪 Testing Requirements

### Unit Tests
1. File parsing logic
2. Applicant matching algorithm
3. API call parameter validation
4. Data transformation functions

### Integration Tests
1. Complete file upload → batch flow
2. API integration with mock responses
3. Export functionality
4. Error handling scenarios

### E2E Tests
1. Full batch processing workflow
2. Multiple applicant scenarios
3. Error recovery flows
4. Export verification

### Test Data
- Sample Excel files with various formats
- Mock API responses for all endpoints
- Edge cases (empty files, duplicates, errors)

## ⚠️ Critical Considerations

### Performance
- Large Excel files (1000+ rows) must be handled efficiently
- Implement virtual scrolling for large datasets
- Batch API calls to prevent overload
- Show progress for long operations

### Error Handling
- Graceful handling of Excel parsing errors
- API failure recovery
- User-friendly error messages
- Maintain state consistency on errors

### Security
- Validate all file uploads
- Sanitize Excel data before processing
- Secure S3 presigned URLs
- Proper authentication checks

### Browser Compatibility
- Excel file reading in all modern browsers
- Proper polyfills for older browsers
- Test file upload on mobile devices

## 📋 Implementation Checklist

- [ ] Create Pinia store for batch state management
- [ ] Migrate all API calls to new composable pattern
- [ ] Convert component to Composition API with TypeScript
- [ ] Implement HALO Design System patterns
- [ ] Create composables from mixins
- [ ] Update all Vuetify components to v3
- [ ] Add comprehensive error handling
- [ ] Implement progress indicators
- [ ] Create unit and integration tests
- [ ] Test with large datasets
- [ ] Verify all export formats
- [ ] Test S3 integration
- [ ] Validate theme support
- [ ] Ensure mobile responsiveness
- [ ] Document any API changes

## 🔗 Related Documentation
- [HALO Style Guide](../HALO_STYLE_GUIDE.md)
- [API Migration Guide](../API_SETUP.md)
- [Short Important Memory](../SHORT_IMPORTANT_MEMORY.md)