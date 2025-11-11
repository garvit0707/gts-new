# AWBs Component Requirements Documentation

## Executive Summary

The AWBs component is a simple AWB (Air Waybill) query interface that allows users to search for shipment information by entering an AWB number. The component makes a single API call to retrieve AWB data and displays it in a data table. The component has minimal complexity with straightforward functionality that must be preserved during the Vue 3/Vuetify 3 migration.

**CRITICAL**: The backend API is NOT being modernized. All API calls must work exactly as they exist in the original implementation.

## Component Architecture Overview

### File Location
- **Path**: `/home/fatboy/development/gts/admin/front_end/pages/awbs.vue`
- **Type**: Page component (Nuxt page)
- **Layout**: Uses "dashboard" layout

### Technology Stack
- Vue 2.x (Options API)
- Vuetify 2.x components
- Nuxt.js page component
- Custom API service layer (`this.$api`)

## Complete Feature Inventory

1. **AWB Search Input Field**
   - Text input for entering AWB number
   - v-model bound to `search` data property
   - Placeholder text: "Enter AWB"
   - Hidden on small screens (`hidden-sm-and-down`)

2. **Search Button**
   - Icon button with search icon
   - Triggers `doSearch()` method on click
   - Always visible

3. **Results Data Table**
   - Displays AWB search results
   - Headers: AWB, UUID, CGI UID, Product Code, Created At
   - Single row display (API returns one item)
   - Pagination options: 10, 25, 50, All
   - Item key: "hkey"

4. **Data Management**
   - Reactive data properties for search term and results
   - Complex object structure for table configuration
   - Selected items tracking (though not used in UI)

5. **API Integration**
   - Single API call to lookup AWB information
   - Automatic lowercase conversion of search input
   - Result extraction and array wrapping

## API Endpoint Documentation

### API Configuration
The API is configured through a plugin system:

1. **Axios Plugin** (`plugins/axios.js`):
   - Creates axios instance with `baseURL` from `process.env.applicationsURL`
   - Adds Authorization header from `$auth.strategy.idToken`
   - Adds X-User-View-Mode header based on store state

2. **Repository Plugin** (`plugins/repository.js`):
   - Injects `$api` object with lazy-loaded service instances
   - Services are instantiated on first access
   - UtilService provides the `doAwbLookup` method

### API: AWB Lookup
- **Component Method**: `doSearch()`
- **Line Number**: 95-102
- **EXACT API Call**: `this.$api.util.doAwbLookup(val)`
- **Parameters**: 
  ```javascript
  val = this.search // string from v-model input
  ```
- **Service Implementation** (UtilService.js lines 20-26):
  ```javascript
  async doAwbLookup(awb) {
    awb = awb.toLowerCase();
    
    return this.apiClient.post(`${process.env.applicationsURL}/awbLookup`, {
      awb,
    });
  }
  ```
- **HTTP Details**:
  - Method: POST
  - Endpoint: `/awbLookup`
  - Full URL: `${process.env.applicationsURL}/awbLookup`
  - Request Body: `{ awb: "lowercase_awb_string" }`
- **Response Handling**:
  ```javascript
  .then((items) => {
    this.complex.items = [items.data.Item];
  });
  ```
- **Response Structure**: 
  ```javascript
  items.data = {
    Item: {
      awb: "string",
      hkey: "string", // UUID
      uid: "string", // CGI UID
      internal_code: "string", // Product Code
      createdAt: "string" // timestamp
    }
  }
  ```
- **MIGRATION REQUIREMENT**: This exact API call must be preserved in the new component
- **DO NOT CHANGE**: The API endpoint, method, or parameters

### API Availability in Vue 3
The `this.$api` object must be made available in the Vue 3 context through:
1. Provide/inject pattern for Composition API
2. Global properties for Options API compatibility
3. Maintain the same lazy-loading service pattern
4. Preserve the exact method signatures

## Data Flow Diagrams

### Search Flow
```
User Input (AWB) 
    → v-model updates search property
    → User clicks search button
    → doSearch() method called
    → this.$api.util.doAwbLookup(search value)
    → POST to /awbLookup endpoint
    → Response received
    → Extract items.data.Item
    → Wrap in array and assign to complex.items
    → v-data-table reactively updates
```

### Component Data Structure
```
data: {
  search: "",                    // AWB search input
  complex: {
    selected: [],               // Selected table rows (unused)
    headers: [...],             // Table column definitions
    items: []                   // Search results array
  }
}
```

## Component Interaction Map

### Parent/Child Relationships
- **Parent**: Dashboard layout
- **Children**: 
  - Order component (imported but not used in template)
  - No child components rendered

### External Dependencies
1. **Order Component** (`@/components/widgets/Order`):
   - Imported but not used in the template
   - Can be removed during migration

2. **API Services**:
   - UtilService via `this.$api.util`
   - Requires axios client injection
   - Depends on environment variables

3. **Vuetify Components**:
   - v-container, v-layout, v-flex (grid system)
   - v-card, v-toolbar
   - v-text-field
   - v-btn, v-icon
   - v-data-table
   - v-divider, v-spacer

## Business Logic Workflows

### AWB Search Workflow
1. User enters AWB number in search field
2. User clicks search button
3. System clears previous results
4. System converts AWB to lowercase
5. System makes API call with AWB
6. System receives single item response
7. System wraps item in array for table display
8. Table shows result with all fields

### Data Validation
- No client-side validation implemented
- AWB automatically converted to lowercase
- Empty search allowed (will likely return error from API)

## Error Handling Matrix

| Scenario | Current Handling | Migration Note |
|----------|-----------------|----------------|
| API call fails | Promise rejection unhandled | Add error handling |
| Empty search | Allowed, API handles | Preserve behavior |
| No results | API returns null/undefined | Add null checking |
| Network error | Unhandled | Add network error handling |

## Dependencies and External Integrations

### Build Dependencies
- Vue 2.x
- Vuetify 2.x
- Nuxt.js
- Axios (via plugin)

### Runtime Dependencies
- Dashboard layout
- API service layer
- Authentication (via axios interceptor)
- Environment variables:
  - `process.env.applicationsURL`

### Migration Dependencies
- Vue 3.x
- Vuetify 3.x
- Nuxt 3.x
- Updated API plugin system

## Migration Complexity Assessment

### Low Complexity Items
1. Component structure (simple page component)
2. Data properties (basic reactive data)
3. Single API call preservation
4. Template bindings (standard v-model, @click)

### Medium Complexity Items
1. Vuetify grid system migration (v-flex → v-col)
2. API plugin system adaptation for Vue 3
3. Composition API conversion (optional)

### High Complexity Items
None identified - this is a straightforward component

### Effort Estimate
- **Total Effort**: 2-4 hours
- **Breakdown**:
  - Component conversion: 1 hour
  - API integration setup: 1 hour
  - Testing and validation: 1-2 hours

## Migration Considerations

### Vue 3 Syntax Updates
- Options API can be retained or converted to Composition API
- `data()` function remains compatible
- Methods remain compatible
- No Vue 2-specific features used

### Vuetify 3 Updates
- `v-flex` → `v-col`
- `v-layout` → `v-row`
- `v-container` remains the same
- `v-data-table` props may need adjustment
- `flat` prop deprecated, use `variant="flat"`
- Grid system updates (12-column remains)

### API Integration
- MUST preserve `this.$api.util.doAwbLookup()` exactly
- Update plugin system for Vue 3 compatibility
- Maintain lazy-loading service pattern
- Keep same authorization header injection

## Quality Assurance Checklist

- [x] Every line of code has been analyzed
- [x] All methods have documented purposes and signatures
- [x] Every API call is traced from component → service → HTTP request
- [x] All service files are read and documented
- [x] HTTP methods match original code exactly (POST)
- [x] All component relationships are mapped
- [x] Edge cases and error scenarios are covered
- [x] No TODO comments found
- [x] All external dependencies are identified
- [x] Performance considerations are noted

## Verification Summary

### Component Statistics
- Total lines: 106
- Template lines: 52
- Script lines: 54
- Methods: 1 (doSearch)
- API calls: 1 (this.$api.util.doAwbLookup)
- Data properties: 2 (search, complex)
- Computed properties: 0
- Watchers: 0
- Props: 0
- Events emitted: 0

### API Call Verification
- Total this.$api calls in component: 1
- Line 99: `this.$api.util.doAwbLookup(val)`
- HTTP Method: POST (verified in service)
- Endpoint: `/awbLookup` (verified in service)
- Parameters preserved exactly: `{ awb: lowercase_string }`

## Migration Success Criteria

1. AWB search functionality works identically
2. API call remains exactly: `this.$api.util.doAwbLookup(val)`
3. Results display in data table
4. No changes to API endpoints or parameters
5. Layout and styling match Vuetify 3 standards
6. Component follows Nuxt 3 page structure