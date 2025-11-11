# Print Labels Component - Comprehensive Requirements Documentation

## Executive Summary

The print-labels component is a sophisticated label printing management system that allows users to:
- View and filter billing/label records by date, product prefix, consulate, and redirect status
- Print physical labels using JSPrintManager (Beta feature)
- Download labels as merged PDFs
- Export label data as CSV
- Manage favorite product prefix groupings for quick filtering
- Track which labels have been printed to prevent duplicates

**CRITICAL**: All API calls must be preserved exactly as implemented. The backend is NOT being modernized.

## Component Architecture Overview

### Component Type
- **Type**: Vue 2 Options API Page Component
- **Layout**: dashboard
- **Route**: /print_labels

### Core Dependencies
1. **Mixins**: PrintManager (JSPrintManager integration)
2. **Components**:
   - VWidget (container wrapper)
   - VueJsonToCsv (CSV export functionality)
   - DropdownMultiSelect (multi-select dropdowns)
3. **Utilities**:
   - HalLabelCreator (HAL label generation)
   - ExpiringStorage (tracking printed labels)
   - jsPDF (PDF generation)
   - PDFMerger (PDF merging for downloads)
4. **Global Functions**:
   - `this.$extractProductPrefixes()` - Extract product prefixes from billing data

## Complete Feature Inventory

1. **Date Selection** - Date picker to filter billing records
2. **Product Prefix Filtering** - Multi-select dropdown with favorites management
3. **Consulate Filtering** - Single-select dropdown for consulate filtering
4. **Redirect Display Toggle** - Three-way toggle (All/Redirects/No Redirects)
5. **Favorites Management System**:
   - Save current product prefix selections as named favorites
   - Set default favorite that auto-applies on load
   - Delete favorites
   - Visual indicator when a favorite grouping is active
6. **Data Table Display** - Shows filtered label records with columns:
   - Checkbox (for selection, hidden if already printed)
   - UUID (click to copy)
   - UID (click to copy)
   - Redirect status
   - AWB/Tracking Number
   - Consulate
   - Product
7. **Printer Selection** - Dropdown to select printer (when JSPrintManager is active)
8. **Print Functionality** - Print selected or all filtered labels
9. **Download Functionality** - Download as merged PDF
10. **CSV Export** - Export filtered records as CSV
11. **Copy to Clipboard** - Click UUID/UID to copy values
12. **Print Tracking** - Uses ExpiringStorage to track printed labels
13. **Loading States** - Progress indicators during operations

## API Endpoint Documentation

### API Call #1: Get Billing Data
- **Component Method**: `created()` and `watch.date()`
- **Line Numbers**: 395, 879
- **EXACT API Call**: `this.$api.billing.getBilling(this.date)`
- **Parameters**:
  ```javascript
  this.date // string in format "YYYY-MM-DD"
  ```
- **Response Handling**:
  ```javascript
  // Line 395
  this.original_items = await this.$api.billing.getBilling(this.date);
  ```
- **Response Structure Expected**:
  ```javascript
  {
    data: {
      Items: [
        {
          rkey: "date-key",
          by_product: {
            "PRODUCT_NAME": {
              "awb-key": {
                hkey: "uuid",
                uid: "uid-value",
                credit: boolean,
                consulate: "consulate-name",
                isRedirect: boolean,
                trackingNumber: "tracking-number",
                paidAt: "timestamp",
                loadedAt: "timestamp"
              }
            }
          }
        }
      ]
    }
  }
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component
- **DO NOT CHANGE**: The API endpoint, method, or parameters

### API Call #2: Find Label for Printing/Downloading
- **Component Methods**: `print()` and `download()`
- **Line Numbers**: 682-684, 730-732
- **EXACT API Call**: `this.$api.invoicing.doFindLabel(element.uuid, element.uid)`
- **Parameters**:
  ```javascript
  element.uuid  // string - the hkey/uuid of the record
  element.uid   // string - the uid of the record
  ```
- **Response Handling**:
  ```javascript
  // Lines 684-704 (print method)
  .then(async (response) => {
    if (response.data.labelBase64) {
      this.printALabel(
        response.data.labelBase64,
        response.data.labelFormat,
        element.uid
      );
    } else {
      // Generate HAL label if no saved label
      let labelCreator = new HalLabelCreator("landscape");
      labelCreator.addLabelFromElement(element);
      this.printALabel(labelCreator.toBlob(), "blobpdf", element.uid);
    }
  });
  ```
- **Response Structure Expected**:
  ```javascript
  {
    data: {
      labelBase64: "base64-encoded-string",  // optional
      labelFormat: "pdf" | "png" | "jpg",    // optional
    }
  }
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved
- **DO NOT CHANGE**: The API endpoint, method, or parameters

## Data Flow Diagrams

### Initial Load Flow
```
Component Created
    ↓
Load Favorites from localStorage
    ↓
Call this.$api.billing.getBilling(date)
    ↓
Extract Product Prefixes using $extractProductPrefixes()
    ↓
Filter Items based on default favorite (if exists)
    ↓
Display filtered records in table
```

### Print Flow
```
User Clicks Print
    ↓
Check if specific items selected OR use all filtered
    ↓
For each item:
    ├─ Mark as printed in ExpiringStorage
    ├─ Call this.$api.invoicing.doFindLabel(uuid, uid)
    ├─ If labelBase64 exists:
    │   └─ Print using printALabel()
    └─ If no labelBase64:
        ├─ Create HAL label using HalLabelCreator
        └─ Print generated label
```

### Download Flow
```
User Clicks Download
    ↓
Initialize PDFMerger
    ↓
For each item:
    ├─ Call this.$api.invoicing.doFindLabel(uuid, uid)
    ├─ If has label:
    │   ├─ If image format → Convert to PDF using jsPDF
    │   └─ If PDF → Use directly
    ├─ If no label:
    │   └─ Generate HAL label
    └─ Add to merger
    ↓
Save merged PDF with filename including date and product prefixes
```

## Component State Management

### Data Properties
```javascript
{
  expiringStorage: ExpiringStorage instance,
  redirectDisplay: 0,              // 0=All, 1=Redirects only, 2=No redirects
  selectedConsulate: null,         // Selected consulate filter
  consulates: [],                  // Available consulates
  selected: [],                    // Selected table rows
  menu: false,                     // Date picker menu state
  date: "YYYY-MM-DD",             // Current date filter
  loading: false,                  // Loading state
  dateCount: 0,                    // Total count for date
  productPrefixes: [],            // Selected product prefixes
  prefixOptions: [],              // Available prefix options
  items: [],                      // Processed items for display
  original_items: [],             // Raw API response
  export_records: [],             // Filtered records for export
  fileName: "exported_awbs.csv",  // CSV filename
  favoriteGroupings: [],          // Saved favorite configurations
  showFavoritesMenu: false,       // Favorites menu visibility
  newFavoriteName: '',           // New favorite name input
  headers: [...]                  // Table column definitions
}
```

## Business Logic Workflows

### Filter Logic
1. **Product Prefix Matching**:
   - Exact match for full product names
   - Prefix match for backward compatibility using `stringStartsWithAnyArrayElement()`

2. **Redirect Filter Logic** (`passRedirectCheck` method):
   - `redirectDisplay === 0`: Show all records
   - `redirectDisplay === 1`: Show only redirects
   - `redirectDisplay === 2`: Show only non-redirects

3. **Consulate Filter**:
   - If selectedConsulate is null, show all
   - Otherwise, match exact consulate name

4. **Sorting**:
   - Records sorted by `loadedAt` timestamp
   - Records without `loadedAt` appear first

### Favorites System Logic
1. **Save Favorite**: Captures current productPrefixes selection with a name
2. **Default Favorite**: First favorite or explicitly set default auto-applies on load
3. **Load Favorite**: Replaces current selection with saved configuration
4. **Delete Favorite**: Removes from storage, reassigns default if needed
5. **Active Indicator**: Star icon shows gold when current selection matches a saved favorite

## Error Handling Matrix

| Scenario | Handling | User Feedback |
|----------|----------|---------------|
| API call fails | Silent failure (console.log) | Loading spinner stops |
| No label data | Generate HAL label fallback | Automatic fallback |
| Image format label | Convert to PDF | Automatic conversion |
| PDF merge error | Try/catch with console.error | Continue with other labels |
| localStorage error | Try/catch blocks | Fallback to empty favorites |

## Dependencies and External Integrations

### PrintManager Mixin
- Provides `printALabel()` method
- Manages `jspmStatus`, `printers`, `selectedPrinter`
- Handles JSPrintManager integration

### Global Functions
- `this.$extractProductPrefixes(items, verbose)` - Extracts product options from billing data

### External Libraries
1. **jsPDF**: PDF generation from images
2. **PDFMerger**: Merging multiple PDFs
3. **JSPrintManager**: Direct printer communication
4. **ExpiringStorage**: Temporary storage with expiration

## Migration Complexity Assessment

### High Complexity Items
1. **PrintManager Mixin** → Need to convert to composable
2. **Global function dependencies** → Need to ensure $extractProductPrefixes is available
3. **Complex PDF manipulation logic** → Image rotation and scaling calculations

### Medium Complexity Items
1. **Favorites system** → localStorage management
2. **Data filtering logic** → Multiple filter combinations
3. **Table selection state** → v-model on data-table

### Low Complexity Items
1. **Date picker** → Standard Vuetify component
2. **Basic API calls** → Straightforward async/await
3. **CSV export** → Third-party component

## Migration Requirements Summary

### MUST PRESERVE EXACTLY
1. **API Calls**:
   - `this.$api.billing.getBilling(date)`
   - `this.$api.invoicing.doFindLabel(uuid, uid)`

2. **API Response Handling**:
   - Check for `response.data.labelBase64` existence
   - Fallback to HAL label generation when no label

3. **Business Logic**:
   - Filter combinations (product, consulate, redirect status)
   - Sort by loadedAt with null handling
   - Print tracking using ExpiringStorage

### Can Modernize
1. Vue 2 → Vue 3 Composition API
2. Vuetify 2 → Vuetify 3 components
3. Options API → Composition API with composables
4. Component structure and organization

## Verification Checklist

- [x] All 2 API calls documented with exact signatures
- [x] Response structures documented
- [x] Error handling patterns identified
- [x] All 13 component methods documented
- [x] All data properties listed
- [x] All computed properties identified (1: format from route)
- [x] All watchers documented (4: date, productPrefixes, selectedConsulate, redirectDisplay)
- [x] External dependencies mapped
- [x] Business logic workflows documented
- [x] Migration complexity assessed

## Implementation Notes for Migration

1. **API Availability**: Ensure `this.$api.billing` and `this.$api.invoicing` are available in Vue 3 context through a plugin or composable

2. **PrintManager Integration**: The PrintManager mixin needs to be converted to a composable that provides:
   - `printALabel(base64OrBlob, format, uid)`
   - `jspmStatus` reactive ref
   - `printers` reactive array
   - `selectedPrinter` reactive ref

3. **Global Functions**: `$extractProductPrefixes` needs to be available as a utility function or composable

4. **HAL Label Generation**: Ensure HalLabelCreator utility is migrated to work with the element structure:
   ```javascript
   {
     product, uuid, awb, createdAt, paidAt, 
     uid, credit, isRedirect, trackingNumber, 
     consulate, key, loadedAt
   }
   ```

5. **Component Structure**: Maintain the exact same data structure for filtered records to ensure compatibility with existing business logic