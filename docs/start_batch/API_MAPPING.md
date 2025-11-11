# Start Batch Component - API Call Mapping

## 🎯 Overview
This document provides an exhaustive mapping of all API calls in the start_batch component and its dependencies. Each API call is documented with its exact signature, file location, line number, and migration pattern.

## ⚠️ CRITICAL MIGRATION RULE
**ALL API SIGNATURES MUST BE PRESERVED EXACTLY**. The migration only changes how we access the API client, not the method signatures or parameters.

## 📍 API Call Inventory

### Atlas API (`this.$api.atlas.*`)

#### 1. `doSearchInAtlas`
**Locations:**
- `start_batch.vue:287` - Initial applicant search
- `start_batch.vue:745` - Retry search with variations

**Current Signature:**
```javascript
await this.$api.atlas.doSearchInAtlas(
  [surname, givenname, "", passport, ceac_num, ""],  // Array of search params
  this.sort_by,                                       // Sort parameter
  this.ignore_atlas_status                            // Boolean flag
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.atlas.doSearchInAtlas(
  [surname, givenname, "", passport, ceac_num, ""],
  sort_by.value,
  ignore_atlas_status.value
)
```

#### 2. `doGenerateDocumentTracker`
**Locations:**
- `start_batch.vue:338` - Generate tracker for batch
- `process_passports_base.js:296-307` - Generate tracker after label creation

**Current Signature (start_batch.vue):**
```javascript
await this.$api.atlas.doGenerateDocumentTracker(
  uidBatchingFor,                 // String: UID
  this.batchRowIndexLookup[uid]   // Number: batch row index
)
```

**Current Signature (process_passports_base.js):**
```javascript
await this.$api.atlas.doGenerateDocumentTracker(
  applicantId,                    // String: Applicant ID
  refid,                          // String: Reference ID (UID)
  passportNumber,                 // String: Passport number
  gtsResponse.trackingNumber,     // String: Tracking number
  this.batch_id,                  // String: Batch ID
  newStatus,                      // String: Status ("Ready For Pickup" or "Origination Scan")
  db_record?.cart?.internal_code, // String: Internal product code
  this.isAtlas360,               // Boolean: Atlas 360 flag
  {},                            // Object: Applicant object (empty)
  this.isAcs                     // Boolean: ACS flag
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
// For start_batch.vue
await $api.atlas.doGenerateDocumentTracker(
  uidBatchingFor,
  batchRowIndexLookup.value[uid]
)

// For process_passports_base.js
await $api.atlas.doGenerateDocumentTracker(
  applicantId,
  refid,
  passportNumber,
  gtsResponse.trackingNumber,
  batch_id.value,
  newStatus,
  db_record?.cart?.internal_code,
  isAtlas360.value,
  {},
  isAcs.value
)
```

#### 3. `doUnbatchRecord`
**Location:** `start_batch.vue:368`

**Current Signature:**
```javascript
await this.$api.atlas.doUnbatchRecord(
  uid,                            // String: UID
  passport                        // String: Passport number
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.atlas.doUnbatchRecord(uid, passport)
```

#### 4. `doSearchVariationInAtlas`
**Location:** `start_batch.vue:486`

**Current Signature:**
```javascript
await this.$api.atlas.doSearchVariationInAtlas(
  surname,                        // String: Last name
  givenname,                      // String: First name
  passport                        // String: Passport number
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.atlas.doSearchVariationInAtlas(surname, givenname, passport)
```

#### 5. `ensureAcsPrefix`
**Location:** `acs_uid_mixin.js:15`

**Current Signature:**
```javascript
return this.$api.atlas.ensureAcsPrefix(
  uid,                           // String: UID
  this.isAcs                     // Boolean: ACS flag
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
return $api.atlas.ensureAcsPrefix(uid, isAcs.value)
```

### Search API (`this.$api.search.*`)

#### 1. `doSearch`
**Locations:**
- `process_passports_base.js:133-136` - Search with cache
- `process_passports_base.js:469` - Load applicant search
- `process_passports_base.js:518` - Primary applicant search
- `process_passports_base.js:578` - Other applicants search

**Current Signature:**
```javascript
await this.$api.search.doSearch(
  processedUid,                   // String: UID (may have ACS prefix)
  this.isAcs                      // Boolean: ACS flag
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.search.doSearch(processedUid, isAcs.value)
```

### Utility API (`this.$api.util.*`)

#### 1. `doSetupAWB`
**Location:** `process_passports_base.js:240-248`

**Current Signature:**
```javascript
await this.$api.util.doSetupAWB({
  applicant: applicant,           // Object: Full applicant object
  db_record,                      // Object: Database record
  paid: premium_applicant,        // Boolean: Payment status
  consulate: ourConsulate,        // String: Consulate code
  product_prefix: ourProductPrefix,// String: Product prefix
  country                         // String: Country (lowercase)
})
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.util.doSetupAWB({
  applicant: applicant,
  db_record,
  paid: premium_applicant,
  consulate: ourConsulate,
  product_prefix: ourProductPrefix,
  country
})
```

#### 2. `doProductLookup`
**Location:** `process_passports_base.js:641-645`

**Current Signature:**
```javascript
await this.$api.util.doProductLookup(
  this.consulate,                         // String: Consulate
  this.db_record.cart.internal_code,      // String: Internal code
  this.db_record.cart.selectedVariantId   // String: Variant ID
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.util.doProductLookup(
  consulate.value,
  db_record.value.cart.internal_code,
  db_record.value.cart.selectedVariantId
)
```

#### 3. `doListBucket`
**Location:** `BatchFileUpload.vue:132`

**Current Signature:**
```javascript
await this.$api.util.doListBucket(
  this.city                      // String: City parameter
)
```

**Migration Pattern:**
```typescript
const { $api } = useNuxtApp()
await $api.util.doListBucket(props.city)
```

## 🔄 Migration Patterns Summary

### 1. API Client Access
```typescript
// Old (Options API)
this.$api.serviceName.methodName()

// New (Composition API)
const { $api } = useNuxtApp()
$api.serviceName.methodName()
```

### 2. Reactive Property Access
```typescript
// Old (Options API)
this.propertyName

// New (Composition API)
propertyName.value  // for ref()
props.propertyName  // for props
```

### 3. Computed Property Access
```typescript
// Old (Options API computed)
this.computedName

// New (Composition API)
computedName.value
```

## 📋 API Call Checklist

### Atlas API
- [ ] `doSearchInAtlas` - 2 locations
- [ ] `doGenerateDocumentTracker` - 2 locations (different signatures!)
- [ ] `doUnbatchRecord` - 1 location
- [ ] `doSearchVariationInAtlas` - 1 location
- [ ] `ensureAcsPrefix` - 1 location

### Search API
- [ ] `doSearch` - 4 locations

### Utility API
- [ ] `doSetupAWB` - 1 location
- [ ] `doProductLookup` - 1 location
- [ ] `doListBucket` - 1 location

## ⚠️ Special Considerations

### 1. Different Method Signatures
The `doGenerateDocumentTracker` method has **different signatures** in different files:
- **start_batch.vue**: 2 parameters
- **process_passports_base.js**: 10 parameters

This suggests the API method might be overloaded or there are different versions. **MUST VERIFY** the actual API implementation.

### 2. External API Calls
The label generation in `process_passports_base.js:252-264` uses native `fetch`:
```javascript
result = await fetch(labelEndpoint, {
  method: "post",
  mode: "cors",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    uuid: hkey,
    admin_portal: true,
    refid,
    courier
  })
})
```

This should remain as `fetch` in the migration, not converted to an API service call.

### 3. Mixin Methods as API Wrappers
Some mixin methods wrap API calls:
- `processUid()` - Wraps `ensureAcsPrefix`
- `doSearchCache()` - Wraps `doSearch` with caching

These patterns should be preserved in composables.

### 4. Query Parameters
Many API behaviors depend on query parameters. Ensure all are properly migrated:
```typescript
// Old
this.$route.query.paramName

// New
const route = useRoute()
route.query.paramName
```

## 🔍 Verification Steps

1. **Count API Calls**: Total of 14 API call locations across all files
2. **Verify Signatures**: Each signature must match exactly after migration
3. **Test Each Path**: Every code path that triggers an API call must be tested
4. **Check Error Handling**: Ensure error handling is preserved for each call
5. **Validate Responses**: Response handling must remain identical

## 📝 Notes for Implementation

1. **Create Composables**: Convert mixins to composables maintaining exact API signatures
2. **Type Safety**: Add TypeScript types for all API parameters and responses
3. **Error Boundaries**: Implement proper error handling for each API call
4. **Loading States**: Ensure loading indicators work for all async operations
5. **Cache Logic**: Preserve the `searchCache` functionality in the migration