# Create Batch Component - Comprehensive Migration Requirements

## Executive Summary

The `create-batch.vue` component is a critical business component responsible for creating new batches for passport/visa application processing. The component allows users to select a consulate, configure batch parameters, add applications to the batch, and create the batch for further processing. **The backend API layer is NOT being modernized** - all API calls must be preserved exactly as they exist.

**Component Location**: `/home/fatboy/development/gts/admin/nuxt3-migration/src/pages/create-batch.vue`
**Lines of Code**: 478 (current Nuxt 3 version)
**Complexity**: Medium-High (multiple features, batch configuration, application management)
**Migration Status**: Partially Complete (UI implemented, API calls pending)
**Migration Priority**: Critical

## Component Architecture Overview

### Current Implementation Status
1. ✅ **UI Structure**: Complete with HALO design system
2. ✅ **Component Layout**: ConsulateSelector, batch configuration, application list
3. ✅ **State Management**: Using Vue 3 Composition API with refs
4. ❌ **API Integration**: Not implemented (placeholder console.log statements)
5. ❌ **Data Persistence**: Draft saving not implemented
6. ❌ **File Import**: Excel/CSV import functionality pending
7. ❌ **Batch Creation**: Actual batch creation API pending

### Core Dependencies
1. **Child Components**:
   - `ConsulateSelector` - Consulate selection interface
   - `HaloFloatingActions` - Floating action buttons
   - `DataTable` - Application list display
   - UI components (Card, Button, Input, Select, Checkbox, Badge, Icon)

2. **External Libraries** (To be added):
   - `XLSX` - Excel file processing (for import functionality)
   - `vue-json-excel3` - CSV export functionality

3. **API Composables** (To be integrated):
   - `useAtlasApi` - Atlas system integration for batch operations
   - `useUtilApi` - Utility functions for AWB and product operations
   - `useSearchApi` - Application search functionality

## Complete Feature Inventory

### 1. Consulate Selection
- **Current**: ConsulateSelector component with action-filter="batch"
- **Behavior**: Must select consulate before accessing batch features
- **Storage**: Session storage for selected consulate
- **Query Parameters**: Updates URL with consulate details

### 2. Batch Configuration
- **Batch Type**: Standard, Express, Return, 221(g), Emergency
- **Processing Date**: Date picker for batch processing
- **Priority**: Low, Normal, High, Urgent
- **Product Type**: Visa, Passport, Document, Other
- **Batch Size**: Numeric input for batch capacity
- **Reference**: Text field for batch reference

### 3. Batch Options (Checkboxes)
- **Update Atlas360**: Toggle Atlas system updates
- **Skip Legacy System**: Bypass legacy system processing
- **Email Notifications**: Enable/disable email alerts
- **221(g) Processing**: Special handling for 221(g) cases

### 4. Application Management
- **Add Applications**: Manual addition of applications
- **Import Applications**: Bulk import from Excel/CSV
- **Application List**: DataTable with selection
- **Remove Applications**: Individual removal option
- **Selection Count**: Badge showing selected count

### 5. Actions
- **Change Consulate**: Reset and select different consulate
- **Save Draft**: Store current configuration
- **Create Batch**: Submit batch for processing
- **Floating Actions**: Refresh, Export Template, View History

## API Endpoint Documentation - CRITICAL PRESERVATION REQUIRED

### **IMPORTANT**: These API calls need to be implemented to replace the placeholder console.log statements. All calls must preserve the exact method signatures from the original system.

### API: Create Batch
- **Component Method**: `createBatch()`
- **Line Number**: 401 (current placeholder)
- **REQUIRED API Call**: 
  ```javascript
  const atlasApi = useAtlasApi();
  const response = await atlasApi.doCreateBatch({
    consulate: selectedConsulate.value,
    country: selectedConsulate.value.country,
    countryCode: selectedConsulate.value.countryCode,
    city: selectedConsulate.value.city,
    batch_id: `${selectedConsulate.value.countryCode}${selectedConsulate.value.city}`,
    type: batchType.value,
    processingDate: processingDate.value,
    priority: priority.value,
    productType: productType.value,
    batchSize: batchSize.value,
    reference: reference.value,
    applications: applications.value,
    options: {
      updateAtlas: options.value.updateAtlas,
      skipLegacy: options.value.skipLegacy,
      emailNotification: options.value.emailNotification,
      is221G: options.value.is221G
    }
  });
  ```
- **Response Handling**: Navigate to batch processing page on success
- **Error Handling**: Show toast notification on failure
- **MIGRATION REQUIREMENT**: This exact API structure must be preserved

### API: Save Draft
- **Component Method**: `saveDraft()`
- **Line Number**: 395 (current placeholder)
- **REQUIRED API Call**:
  ```javascript
  const utilApi = useUtilApi();
  const response = await utilApi.doSaveBatchDraft({
    consulate: selectedConsulate.value,
    configuration: {
      batchType: batchType.value,
      processingDate: processingDate.value,
      priority: priority.value,
      productType: productType.value,
      batchSize: batchSize.value,
      reference: reference.value,
      options: options.value
    },
    applications: applications.value,
    timestamp: new Date().toISOString()
  });
  ```
- **MIGRATION REQUIREMENT**: Draft saving mechanism must be preserved

### API: Load Consulate Data
- **Component Method**: `loadConsulateData()`
- **Line Number**: 350 (current placeholder)
- **REQUIRED API Call**:
  ```javascript
  const atlasApi = useAtlasApi();
  const searchApi = useSearchApi();
  
  // Load pending applications for consulate
  const pendingApps = await searchApi.doSearchByConsulate({
    country: selectedConsulate.value.country,
    city: selectedConsulate.value.city,
    status: 'pending_batch',
    isAcs: route.query.isAcs === 'true'
  });
  
  // Load unbatched records
  const unbatched = await atlasApi.doLoadUnbatched({
    date: new Date().toISOString().split('T')[0]
  });
  ```
- **MIGRATION REQUIREMENT**: Must load relevant applications for selected consulate

### API: Import Applications (Excel/CSV)
- **Component Method**: `importApplications()`
- **Line Number**: 382 (current placeholder)
- **REQUIRED Implementation**:
  ```javascript
  // File upload and parsing logic
  const parseExcelFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      
      // Process and validate imported data
      processImportedApplications(jsonData);
    };
    reader.readAsBinaryString(file);
  };
  
  // Validate and add to applications list
  const processImportedApplications = async (data) => {
    for (const row of data) {
      // Validate required fields
      if (row.uid && row.passport) {
        applications.value.push({
          uid: row.uid,
          name: row.name || '',
          passport: row.passport.toUpperCase(),
          type: row.type || 'Tourist',
          status: 'Pending'
        });
      }
    }
  };
  ```
- **MIGRATION REQUIREMENT**: Excel import must support same formats as original

### API: Export Template
- **Component Method**: `exportTemplate()`
- **Line Number**: 423 (placeholder in floating actions)
- **REQUIRED API Call**:
  ```javascript
  const utilApi = useUtilApi();
  const template = await utilApi.doGetBatchTemplate({
    type: 'create_batch',
    format: 'excel'
  });
  
  // Download template file
  const blob = new Blob([template.data], { type: 'application/vnd.ms-excel' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'batch_template.xlsx';
  link.click();
  ```
- **MIGRATION REQUIREMENT**: Template format must match expected structure

### API: View Batch History
- **Component Method**: `viewHistory()`
- **Line Number**: 427 (placeholder in floating actions)
- **REQUIRED API Call**:
  ```javascript
  const atlasApi = useAtlasApi();
  const history = await atlasApi.doBatchHistory({
    consulate: selectedConsulate.value,
    limit: 50,
    offset: 0
  });
  
  // Display history in dialog or navigate to history page
  ```
- **MIGRATION REQUIREMENT**: History display mechanism must be preserved

## Data Flow Diagrams

### 1. Component Initialization Flow
```
Page Load
    ↓
Check Session Storage for Consulate
    ↓
If Found → Load Consulate Data
    ↓
If Not → Show ConsulateSelector
    ↓
Parse Query Parameters
    ↓
Set Initial Configuration
```

### 2. Batch Creation Flow
```
User Fills Configuration
    ↓
Add/Import Applications
    ↓
Validate Requirements (consulate, type, applications)
    ↓
Click Create Batch
    ↓
API Call to Create Batch
    ↓
Success → Navigate to Batch Processing
    ↓
Error → Show Error Message
```

### 3. Application Import Flow
```
User Clicks Import
    ↓
Select Excel/CSV File
    ↓
Parse File Contents
    ↓
Validate Data Format
    ↓
Add Valid Entries to List
    ↓
Show Import Summary
```

## Component State Management

### Reactive State (refs)
```javascript
// Core State
selectedConsulate: ref<any>(null) // Selected consulate object
batchType: ref('standard') // Batch type selection
processingDate: ref(today) // Processing date
priority: ref('normal') // Priority level
productType: ref('') // Product type
batchSize: ref(50) // Batch capacity
reference: ref('') // Batch reference

// Application Management
applications: ref<any[]>([]) // List of applications
selectedApplications: ref<any[]>([]) // Selected items
loadingApplications: ref(false) // Loading state

// Options
options: ref({
  updateAtlas: true,
  skipLegacy: false,
  emailNotification: true,
  is221G: false
})
```

### Computed Properties
```javascript
canCreateBatch: computed(() => {
  return selectedConsulate.value && 
         batchType.value && 
         applications.value.length > 0
})

floatingActions: computed(() => [...]) // Dynamic action buttons
```

## Business Logic Workflows

### 1. Consulate Selection Workflow
1. User selects consulate from ConsulateSelector
2. Store selection in sessionStorage
3. Update URL query parameters
4. Load relevant data for consulate
5. Enable batch configuration UI

### 2. Batch Configuration Workflow
1. Set batch type and parameters
2. Configure processing options
3. Add applications (manual or import)
4. Validate minimum requirements
5. Enable create batch button when valid

### 3. Application Management Workflow
1. Add individual applications with UID/passport
2. Or import bulk from Excel/CSV
3. Display in DataTable with selection
4. Allow removal of individual items
5. Track selection count in badge

## Error Handling Matrix

| Operation | Error Type | Handling Strategy | User Feedback |
|-----------|------------|-------------------|---------------|
| Consulate Selection | No data | Retry with fallback | "Unable to load consulate data" |
| Application Import | Invalid format | Parse what's possible | "X applications imported, Y failed" |
| Batch Creation | API failure | Preserve state | "Failed to create batch. Try again." |
| Draft Save | Network error | Local storage fallback | "Draft saved locally" |
| Data Load | Timeout | Show partial data | "Some data may be missing" |

## Migration Checklist

### UI Components ✅
- [x] ConsulateSelector integration
- [x] Batch configuration form
- [x] Application DataTable
- [x] Floating action buttons
- [x] Responsive layout
- [x] Theme support (HALO)

### API Integration ❌
- [ ] Create batch API implementation
- [ ] Save draft functionality
- [ ] Load consulate data
- [ ] Import applications from Excel
- [ ] Export template functionality
- [ ] View batch history
- [ ] Application search/add

### Data Management ⚠️
- [x] State management with refs
- [x] Session storage for consulate
- [ ] Draft persistence
- [ ] Import validation
- [ ] Error recovery

### Business Logic ⚠️
- [x] Consulate selection flow
- [x] Configuration validation
- [ ] Batch creation logic
- [ ] Import processing
- [ ] Export functionality

## Performance Considerations

1. **Lazy Loading**: Import XLSX library only when needed
2. **Debouncing**: Debounce search operations
3. **Pagination**: Limit application list display
4. **Caching**: Cache consulate data in session
5. **Batch Processing**: Process imports in chunks

## Security Considerations

1. **Input Validation**: Validate all user inputs
2. **File Upload**: Restrict file types and sizes
3. **API Security**: Include auth tokens in requests
4. **XSS Prevention**: Sanitize imported data
5. **CORS**: Handle cross-origin requests properly

## Testing Requirements

### Unit Tests
- Component initialization
- State management
- Computed properties
- Method logic

### Integration Tests
- API call integration
- ConsulateSelector interaction
- DataTable functionality
- Import/Export features

### E2E Tests
- Complete batch creation flow
- Import and process applications
- Error handling scenarios
- Navigation between pages

## Migration Complexity Assessment

**Overall Complexity**: Medium-High
- **UI Complexity**: Low (already implemented)
- **API Complexity**: Medium (multiple endpoints needed)
- **Business Logic**: Medium (import/export logic)
- **Data Management**: Medium (draft saving, caching)
- **Testing**: High (multiple workflows)

## Estimated Effort

- **API Implementation**: 4-6 hours
- **Import/Export Features**: 3-4 hours
- **Draft Functionality**: 2-3 hours
- **Testing**: 3-4 hours
- **Total Estimate**: 12-17 hours

## Dependencies and External Integrations

### Required NPM Packages
```json
{
  "xlsx": "^0.18.5",  // Excel file processing
  "vue-json-excel3": "^2.0.0",  // CSV export
  "file-saver": "^2.0.5"  // File download utility
}
```

### API Dependencies
- Atlas API service (batch operations)
- Util API service (templates, drafts)
- Search API service (application lookup)

### Component Dependencies
- ConsulateSelector (required for operation)
- DataTable (application display)
- HALO UI components

## Next Steps for Completion

1. **Immediate Priority**:
   - Implement createBatch API call
   - Add draft saving functionality
   - Complete loadConsulateData method

2. **Secondary Priority**:
   - Add Excel import capability
   - Implement export template
   - Add batch history viewing

3. **Final Steps**:
   - Comprehensive testing
   - Error handling improvements
   - Performance optimization

## Verification Checklist

- [x] All current methods documented
- [x] API endpoints specified with exact signatures
- [x] State management documented
- [x] Business workflows mapped
- [x] Error handling defined
- [x] Migration gaps identified
- [x] Testing requirements specified
- [x] Performance considerations noted
- [x] Security requirements listed
- [x] Dependencies documented

## Notes

1. **Current Implementation**: The UI is complete but lacks actual API integration
2. **Critical Gap**: All API calls are currently console.log placeholders
3. **Migration Focus**: Replace placeholders with actual API composable calls
4. **Preservation Requirement**: All API methods must match original signatures exactly
5. **Testing Priority**: Focus on batch creation flow and import functionality

---

**Document Version**: 1.0
**Last Updated**: Current Analysis
**Component Status**: Partially Migrated (UI Complete, API Pending)
**Next Review**: After API Implementation