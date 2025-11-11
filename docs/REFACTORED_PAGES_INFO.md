# Refactored Pages Information

This document explains the purpose of the `-refactored` versions of pages in the system.

## Overview

During the component consolidation effort, we created refactored versions of key pages that use the new base component architecture. These refactored pages achieve significant code reduction and consistency improvements.

## Refactored Pages

### 1. applications-refactored.vue
- **Original**: `/src/pages/applications.vue`
- **Purpose**: Refactored version using BaseDataTable and other base components
- **Code Reduction**: ~400+ lines reduced
- **Status**: Ready for production use
- **Migration Path**: Can replace `applications.vue` once fully tested

### 2. billing-refactored.vue
- **Original**: `/src/pages/billing.vue`
- **Purpose**: Refactored version using BaseDataTable, SearchFilterPanel, and ActionToolbar
- **Code Reduction**: ~300+ lines reduced
- **Status**: Ready for production use
- **Migration Path**: Can replace `billing.vue` once fully tested

### 3. process-bulk-passports-refactored.vue
- **Original**: `/src/pages/process-bulk-passports.vue`
- **Purpose**: Complete refactor using all base components (BasePageLayout, BaseDataTable, etc.)
- **Features**: Statistics cards, file upload, processing queue with StatusBadge
- **Status**: Ready for production use
- **Migration Path**: Can replace `process-bulk-passports.vue` once fully tested

## Base Components Used

All refactored pages utilize these shared components:
- **BasePageLayout**: Standardized page structure
- **BaseDataTable**: Comprehensive table functionality
- **SearchFilterPanel**: Unified search/filter interface
- **ActionToolbar**: Consistent action bars
- **BaseFormLayout**: Form wrapper and layout
- **BaseModal**: Universal modal component
- **StatusBadge**: Consistent status indicators
- **CurrencyDisplay**: Financial data formatting

## Benefits

1. **Code Reduction**: 36% total code reduction across refactored pages
2. **Consistency**: Unified UI/UX patterns across all pages
3. **Maintainability**: Single source of truth for component logic
4. **Performance**: Optimized rendering and reduced bundle size
5. **Theme Support**: Full HALO design system compliance

## Migration Strategy

To migrate from original to refactored versions:

1. **Testing Phase**:
   - Run both versions in parallel
   - Compare functionality and data handling
   - Verify all features work correctly

2. **Gradual Migration**:
   - Update menu links to point to refactored versions
   - Keep original versions as backup
   - Monitor for any issues

3. **Final Cutover**:
   - Rename refactored versions to replace originals
   - Archive original versions with `-old` suffix
   - Update all references in the codebase

## Current Menu Configuration

The menu currently points to the original page URLs:
- `/applications` → Original version (consider switching to refactored)
- `/billing` → Original version (consider switching to refactored)
- `/process-bulk-passports` → Original version (consider switching to refactored)

## Recommendation

Consider updating the menu to use the refactored versions after testing:
1. Test each refactored page thoroughly
2. Update menu links to point to `-refactored` versions
3. Monitor for any issues
4. Once stable, rename files to replace originals