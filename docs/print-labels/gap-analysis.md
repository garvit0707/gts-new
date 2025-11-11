# Print Labels Component - Gap Analysis

## Overview

This document analyzes the gap between the requirements (Vue2 implementation) and the current Vue3/Nuxt3 implementation of the print-labels component.

## Current Implementation Status

The current implementation at `/src/pages/print-labels.vue` only implements **Label Queue Printing** functionality - less than 10% of the original features.

## API Compatibility ✅

### Verified Available Resources:
1. **API Composables** 
   - ✅ `useBillingApi` - Contains `getBilling(month)` method
   - ✅ `useInvoicingApi` - Contains `doFindLabel(uuid, uid)` method

2. **Utilities**
   - ✅ `useGlobalFunctions` - Contains `$extractProductPrefixes` method
   - ✅ `ExpiringStorage` - Available at `/src/utils/expiring-storage.ts`
   - ✅ `HalLabelCreator` - Available at `/src/utils/labels/hal_label_creator.ts`

3. **Print Manager**
   - ✅ `usePrintManager` - Composable exists and provides printer functionality

## Critical Missing Features (100% Required)

### 1. ❌ Billing Data Display
**Current**: No billing data fetching or display
**Required**: 
- Must call `getBilling(date)` from API
- Display billing records in data table
- Show UUID, UID, redirect status, AWB, consulate, product

### 2. ❌ Date Filtering
**Current**: No date picker
**Required**: 
- Date picker to filter billing records
- Default to current date
- Trigger API call on date change

### 3. ❌ Product Prefix Filtering
**Current**: No product filtering
**Required**:
- Multi-select dropdown for product prefixes
- Extract prefixes using `$extractProductPrefixes()`
- Filter displayed records by selected prefixes

### 4. ❌ Favorites Management System
**Current**: No favorites functionality
**Required**:
- Save product prefix selections as named favorites
- Load/apply saved favorites
- Set default favorite
- Delete favorites
- Visual indicator when favorite is active

### 5. ❌ Consulate Filtering
**Current**: No consulate filter
**Required**:
- Single-select dropdown for consulates
- Extract consulates from billing data
- Filter records by selected consulate

### 6. ❌ Redirect Status Toggle
**Current**: No redirect filtering
**Required**:
- Three-way toggle: All / Redirects / No Redirects
- Filter records based on `isRedirect` field

### 7. ❌ CSV Export
**Current**: No CSV export
**Required**:
- Export filtered records as CSV
- Use vue-json-to-csv or similar component

### 8. ❌ PDF Download with Merging
**Current**: No download functionality
**Required**:
- Download selected/all labels as merged PDF
- Call `doFindLabel()` for each record
- Merge PDFs using pdf-merger-js
- Handle image-to-PDF conversion

### 9. ❌ Print Tracking with ExpiringStorage
**Current**: Uses ExpiringStorage but for wrong purpose
**Required**:
- Track which labels have been printed
- Hide checkboxes for printed labels
- Prevent duplicate printing

### 10. ❌ Copy to Clipboard
**Current**: No clipboard functionality
**Required**:
- Click UUID/UID to copy to clipboard
- Visual feedback on copy

## Component Dependencies Missing

### 1. ❌ DropdownMultiSelect Component
**Status**: Not found in components directory
**Action**: Need to create or find alternative multi-select component

### 2. ❌ VueJsonToCsv Component
**Status**: Not imported
**Action**: Install vue-json-excel3 or similar

### 3. ❌ PDFMerger
**Status**: Not imported
**Action**: Install pdf-merger-js/browser

### 4. ❌ jsPDF
**Status**: Available in usePrintManager but not in page
**Action**: Import for image-to-PDF conversion

## Data Flow Issues

### Current Flow (Wrong):
```
Component Mounted → Load labels from IndexedDB → Display for printing
```

### Required Flow:
```
Component Created → Call getBilling(date) → Extract prefixes → Apply filters → Display records
User Changes Filter → Re-filter data → Update display
User Clicks Print/Download → Call doFindLabel() for each → Process labels
```

## Implementation Priority

### Phase 1: Core Data Display (CRITICAL)
1. Implement billing data fetching
2. Add date picker
3. Display billing records in table
4. Add basic filtering

### Phase 2: Filtering Features
1. Add product prefix multi-select
2. Add consulate filter
3. Add redirect status toggle
4. Implement favorites system

### Phase 3: Export Features  
1. Add CSV export
2. Implement PDF download with merging
3. Add print tracking

### Phase 4: UI Enhancements
1. Add copy to clipboard
2. Apply HALO design system
3. Add loading states
4. Add error handling

## File Structure Changes Required

```
/src/pages/print-labels.vue
  - Complete rewrite preserving only print manager integration
  
/src/components/ui/
  - Add DropdownMultiSelect.vue or use alternative
  
/src/composables/
  - Use existing useBillingApi
  - Use existing useInvoicingApi
  - Use existing useGlobalFunctions
```

## API Integration Requirements

### Exact API Calls to Preserve:
```javascript
// 1. Get billing data
const billingApi = useBillingApi()
const response = await billingApi.getBilling(date)

// 2. Find label for printing/downloading
const invoicingApi = useInvoicingApi()
const label = await invoicingApi.doFindLabel(uuid, uid)
```

## Testing Requirements

1. Verify billing data loads correctly
2. Test all filter combinations
3. Verify favorites persistence
4. Test print functionality
5. Test PDF download and merging
6. Test CSV export
7. Verify no duplicate printing

## Conclusion

The current implementation is missing **90% of required functionality**. The component needs a complete rewrite while preserving:
- Print manager integration
- API call signatures
- Business logic for filtering and sorting

**Recommendation**: Start fresh with the requirements document as the guide, using the current implementation only for print manager reference.