# Trends Component Migration Requirements

## Component Overview
**Component**: `trends.vue`  
**Location**: `/home/fatboy/development/gts/admin/front_end/pages/trends.vue`  
**Purpose**: Billing trends visualization and analysis with product/consulate filtering  
**Migration Type**: Vue 2 (Options API) → Vue 3 (Composition API) with Vuetify 3

## 🚨 CRITICAL API PRESERVATION REQUIREMENTS

### API Architecture Overview
The component uses a plugin-based API injection system that MUST be preserved exactly:

1. **$api Object Structure**
   - Injected at: `/plugins/repository.js:109` via `inject("api", services)`
   - Lazy-loaded service instances
   - Services: billing, atlas, search, cognito, scheduling, surcharge, invoicing, util, configuration

2. **$apiClient Configuration**
   - Injected at: `/plugins/axios.js:48` via `inject("apiClient", api)`
   - Base URL: `process.env.applicationsURL`
   - Headers: Authorization (from $auth.strategy.idToken.get()), X-User-View-Mode

### Exact API Calls to Preserve

#### 1. Atlas Service Calls
```javascript
// Line 1066 in trends.vue
const myRoles = await this.$api.atlas.doMyBillingRoles();
```
**Endpoint**: `POST ${process.env.searchAtlasUrl}/my_prefixes`  
**Headers**: Authorization token from auth strategy  
**Returns**: User's billing role data

#### 2. Billing Service Calls
```javascript
// Line 17 in billingData.js (used by trends.vue)
const billingData = await this.$api.billing.getBilling(targetMonth, useCache);
```
**Endpoint**: `POST /billing`  
**Payload**: `{ month: targetMonth }`  
**Returns**: Compressed JSON billing data (automatically decompressed)  
**Caching**: Optional caching support via useCache parameter

### Environment Variables
- `process.env.applicationsURL` - Base URL for billing API
- `process.env.searchAtlasUrl` - Base URL for Atlas API

## Current Component Architecture

### Dependencies
1. **Mixins**
   - `billingDataMixin` from `/mixins/billingData.js`
   - Provides: `fetchBillingDataForMonth()`, `getCachedBillingData()`, helper methods

2. **Components**
   - `TrendChart` from `/components/charts/TrendChart.vue`
   - `VWidget` from `/components/VWidget.vue`

3. **External Libraries**
   - Vuetify 2.x components
   - Vue 2.x Options API

### Data Structure
```javascript
data() {
  return {
    monthRangeMenu: false,
    dateRange: ["2024-01", "2024-10"], // Example range
    myRoles: [],
    activeProducts: ["all"],
    activeConsulates: ["all"],
    chartData: null,
    chartId: "trendChart",
    chartOptions: { /* Chart configuration */ },
    loading: false,
    selectedTab: 0,
    noDataMessage: ""
  }
}
```

### Key Methods
1. **fetchMyRoles()** - Fetches user billing roles from Atlas API
2. **prepareChartData()** - Processes billing data for chart visualization
3. **updateChart()** - Updates chart with new data based on filters

### Computed Properties
- **selectedProducts** - Filtered products based on active selection
- **selectedConsulates** - Filtered consulates based on active selection
- **dateRangeFormatted** - Human-readable date range display

## Migration Requirements

### 1. API Layer Preservation ✅
**REQUIREMENT**: NO changes to API calls, endpoints, or parameters
- Keep `this.$api.atlas.doMyBillingRoles()` exactly as-is
- Keep `this.$api.billing.getBilling()` exactly as-is
- Preserve all service method signatures
- Maintain plugin injection system compatibility

### 2. Component Structure Migration
**FROM**: Vue 2 Options API
```javascript
export default {
  mixins: [billingDataMixin],
  data() { return { ... } },
  computed: { ... },
  methods: { ... },
  mounted() { ... }
}
```

**TO**: Vue 3 Composition API
```javascript
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBillingData } from '@/composables/billingData'
// Preserve API access pattern
const { $api } = useNuxtApp()
</script>
```

### 3. Vuetify Migration
**Components to Update**:
- `v-card` → Vuetify 3 syntax
- `v-select` → Updated props and slots
- `v-date-picker` (month picker mode) → New date picker API
- `v-tabs` → Updated structure
- `v-progress-linear` → Minor prop changes
- `v-chip-group` → Selection binding changes

### 4. Mixin to Composable Conversion
Convert `billingDataMixin` to a composable while preserving:
- All method signatures
- API call patterns
- Data processing logic
- Caching behavior

### 5. Chart Component Update
- Maintain canvas-based rendering
- Preserve chart configuration structure
- Update lifecycle hooks for Vue 3

## Testing Requirements

### API Call Verification
1. Verify `doMyBillingRoles()` returns same data structure
2. Verify `getBilling()` parameters and response handling
3. Ensure auth headers are properly attached
4. Test caching behavior consistency

### Functional Testing
1. Date range selection functionality
2. Product/consulate filtering
3. Chart data updates
4. Tab navigation
5. Loading states
6. Error handling

### Visual Testing
1. Chart rendering accuracy
2. Responsive layout behavior
3. Theme compatibility (if applicable)

## Migration Complexity Assessment

**Overall Complexity**: MEDIUM-HIGH

### Factors:
1. **API Preservation** (HIGH): Critical requirement adds constraints
2. **Mixin Conversion** (MEDIUM): Standard pattern migration
3. **Vuetify Update** (MEDIUM): Well-documented migration path
4. **Chart Integration** (LOW): Minimal changes needed
5. **State Management** (MEDIUM): Convert to reactive refs/computed

### Risk Areas:
1. **Date Picker API Changes**: Month picker mode has different API in Vuetify 3
2. **Plugin Injection Pattern**: Must ensure Nuxt 3 compatibility with $api access
3. **Chip Group Selection**: v-model behavior differs in Vuetify 3

## Implementation Checklist

- [ ] Create composable from billingDataMixin
- [ ] Convert component to Composition API
- [ ] Update Vuetify components to v3 syntax
- [ ] Preserve all API calls exactly
- [ ] Migrate lifecycle hooks (mounted → onMounted)
- [ ] Update chart component for Vue 3
- [ ] Test API integration thoroughly
- [ ] Verify data filtering logic
- [ ] Validate chart rendering
- [ ] Test responsive behavior
- [ ] Document any behavioral changes

## Notes

1. The `$api` object is a critical integration point that must work identically in the migrated version
2. The component relies on compressed JSON responses that are automatically decompressed
3. Auth token injection via axios interceptors must be preserved
4. The month picker functionality is essential for the date range selection
5. Chart data transformation logic is complex and must be preserved exactly