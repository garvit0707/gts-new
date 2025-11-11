# Menu URL Updates - Summary

This document summarizes the menu URL updates made to fix incorrect paths and ensure consistency with the actual page files.

## URL Convention Changes

All URLs have been updated from snake_case to kebab-case to match the actual Vue file naming:

### Configuration Section
- ❌ `/configurations/surcharge` → ✅ `/surcharge`

### Batch Processing Section
- ❌ `/create_batch` → ✅ `/create-batch`
- ❌ `/start_batch` → ✅ `/start-batch`
- ❌ `/start_batch_v0` → ✅ `/start-batch-v0`
- ❌ `/process_passports` → ✅ `/process-passports`
- ❌ `/process_bulk_passports` → ✅ `/process-bulk-passports`

### Print Labels Section
- ❌ `/print_labels` → ✅ `/print-labels`
- ❌ `/print_div_labels` → ✅ `/print-div-labels`

### Status & Tracking
- ❌ `/status_updater` → ✅ `/status-updater`
- ❌ `/courier_tracking` → ✅ `/courier-tracking`

### Finance Section
- ❌ `/scheduling_management` → ✅ `/scheduling-management`
- ❌ `/process_and_sort` → ✅ `/process-and-sort`

### Email Applicants Section
- ❌ `/email_undelivered` → ✅ `/email-undelivered`

### Fee Transfer Section (MRV)
- ❌ `/mrv/daily_transactions` → ✅ `/mrv/daily-transactions`
- ❌ `/mrv/daily_errors` → ✅ `/mrv/daily-errors`

### Hold At Location
- ❌ `/hal` → ✅ `/hal-optimized` (deprecated, disabled)

## Dynamic Menu Items (Consulates)

All dynamic menu items for consulates have been updated to use kebab-case URLs:
- All `/start_batch` paths → `/start-batch`
- All `/status_updater` paths → `/status-updater`
- All `/process_passports` paths → `/process-passports`
- All `/process_bulk_passports` paths → `/process-bulk-passports`
- All `/scheduling_management` paths → `/scheduling-management`
- All `/process_and_sort` paths → `/process-and-sort`
- All `/create_batch` paths → `/create-batch`
- All `/start_batch_v0` paths → `/start-batch-v0`

## Refactored Pages

The following pages have refactored versions available but the menu still points to the original versions:

| Page | Current URL | Refactored Version Available |
|------|------------|----------------------------|
| Applications | `/applications` | `applications-refactored.vue` |
| Billing | `/billing` | `billing-refactored.vue` |
| Process Bulk Passports | `/process-bulk-passports` | `process-bulk-passports-refactored.vue` |

### Recommendation
Consider testing and switching to the refactored versions which use the new base component architecture and achieve 30-40% code reduction.

## Pages Status

### ✅ Working Pages (URLs Fixed)
- All batch processing pages
- All passport processing pages
- Configuration pages
- Finance pages
- Email management pages

### ⚠️ Deprecated Pages
- Hold At Location (Deprecated) - marked as disabled, points to `/hal-optimized`

### 📝 Pages with Refactored Versions
- Applications (refactored version ready)
- Billing (refactored version ready)
- Process Bulk Passports (refactored version ready)

## Next Steps

1. **Test Refactored Pages**: Thoroughly test the refactored versions
2. **Update Menu Links**: Once tested, update menu to use refactored versions
3. **Archive Old Versions**: Rename old versions with `-old` suffix
4. **Update Documentation**: Update all documentation to reflect new URLs

## Benefits of These Changes

1. **Consistency**: All URLs now follow kebab-case convention
2. **Maintainability**: URLs match actual file names
3. **No 404 Errors**: All menu items now point to existing pages
4. **Clear Migration Path**: Refactored pages ready for gradual adoption