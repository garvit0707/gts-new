# HAL Optimized Component - Requirements Documentation

## Component Overview

The `hal_optimized.vue` component is a comprehensive document management interface for HAL (Hold At Location) operations. It serves as the central hub for managing documents across multiple cities/locations with advanced search, filtering, and reporting capabilities.

### Purpose
- Manage HAL documents across multiple city locations
- Track document reservations and appointments
- Provide metrics and analytics for document processing
- Enable physical bin location tracking
- Support multi-user access with admin capabilities

### Technology Stack
- Vue 2.x with Options API
- Vuetify 1.5 for UI components
- Vuex for state management
- External libraries: vue-json-to-csv, jspdf, jspdf-autotable

## Complete Feature Inventory

### 1. City/Location Management
- **Multi-city support** with dropdown selection
- **Smart city search** with country display (format: "City, Country")
- **Favorite city** functionality for quick access
- **Country configuration** per city (admin only)
- **Auto-selection** when only one city is available

### 2. Document Search & Filtering
- **Universal search** across multiple fields:
  - Passport number
  - UID
  - HAL number (tracking number)
  - Pickup code
  - Name (partial match)
- **Debounced search** (300ms delay) for performance
- **Reserved items filter** toggle
- **Sort options**: Created At, Name
- **Auto-focus search** on keypress when no input is focused

### 3. Document Display & Management
- **Grid layout** with responsive columns (lg3, md4, sm6, xs12)
- **Pagination options**:
  - Load More button (50 items initially, +50 per click, max 200)
  - Traditional pagination (optional)
- **Performance optimizations**:
  - Pre-computed searchable text
  - Object freezing for immutability
  - Virtual key generation for items without tracking numbers
- **Item removal** with bin management integration

### 4. Reservations Management
- **Reservation tracking** by UID or surname
- **Expandable details** showing original HAL cards
- **Pickup code display** and management
- **Data table** with selection capabilities

### 5. Appointments Integration
- **Conditional display** based on location requirements
- **Daily appointment loading** for current date
- **Searchable appointment list**
- **Integration** with scheduling system

### 6. Metrics & Reporting
- **Daily document counts** with date range selection
- **Detailed metrics view** toggle showing:
  - Same day rate
  - Documents without appointments
  - Appointment rates
  - Unique UIDs
- **Export options**:
  - Copy to clipboard
  - Export to CSV
  - Print to PDF with aging analysis

### 7. Returns Without Appointments (Admin Only)
- **Date range selection** for analysis
- **Automatic search** on dialog open (last 7 days)
- **Detailed return information**:
  - UID
  - Tracking number
  - Return date/time
  - Created date/time
  - Days to return calculation
- **Export capabilities** (clipboard and CSV)

### 8. Physical Bin Management
- **Location tracking** for documents
- **Bin assignment** and removal
- **Visual indicators** on HAL cards
- **Integration** with BinManager mixin

### 9. Data Export & Printing
- **CSV export** for HAL data (filtered)
- **PDF generation** with document aging analysis
- **Clipboard copy** for metrics tables
- **Custom filename** generation with timestamps

### 10. UI/UX Features
- **Loading states** for all async operations
- **Error messages** and user feedback
- **Tooltips** for icon buttons
- **Visual feedback** for successful searches (green highlight)
- **Item count displays** (available, filtered, paginated)
- **Tab navigation** between HAL, Reservations, and Appointments

## API Endpoints Documentation

### 1. Load HAL Documents
```javascript
this.$api.util.doLoadHal()
```
- **Method**: GET (assumed)
- **Purpose**: Loads all HAL documents from database
- **Response**: 
  ```javascript
  {
    data: [{
      rkey: "cityName",
      country: "countryName",
      atlas360: boolean,
      isAppointmentRequired: boolean,
      HAL[trackingNumber]: {
        trackingNumber: string,
        passportNumber: string,
        uid: string,
        pickupCode: string,
        name1: string,
        createdAt: datetime,
        isReserved: boolean,
        // ... other document fields
      }
    }]
  }
  ```

### 2. Update Country Name
```javascript
this.$api.configuration.updateCountryName({
  rkey: string,      // city name
  country: string,   // country name (lowercase)
  hkey: "hal"       // fixed value
})
```
- **Method**: POST/PUT (assumed)
- **Purpose**: Updates country name for a city

### 3. Get Metrics
```javascript
this.$api.util.doGetMetrics(
  countryName,       // string (lowercase)
  city,             // string
  startDate,        // YYYY-MM-DD format
  endDate,          // YYYY-MM-DD format
  showDetailed      // boolean
)
```
- **Method**: GET (assumed)
- **Response**:
  ```javascript
  {
    data: {
      values: [{
        date: string,
        city: string,
        sum: number,
        details: {
          withAppointment: number,
          withoutAppointment: number,
          appointmentRate: string,
          sameDayReturns: number,
          notSameDayReturns: number,
          sameDayRate: string,
          uniqueUIDs: number,
          documentTypes: { hal: number }
        }
      }]
    }
  }
  ```

### 4. Get Reservations
```javascript
this.$api.util.doGetReservations(city)
```
- **Method**: GET (assumed)
- **Parameters**: city name
- **Response**:
  ```javascript
  {
    data: {
      [key]: {
        uid: string,
        surname: string,
        pickupCode: string,
        profile: { profileImage: string },
        deleteAt: datetime,
        // ... other reservation fields
      }
    }
  }
  ```

### 5. Get Appointments
```javascript
this.$api.scheduling.doAppointmentsForDay(
  cityName,         // string (capitalized)
  dateStr          // YYYY-MM-DD format
)
```
- **Method**: GET (assumed)
- **Response**: Array of appointments or wrapped in data property
  ```javascript
  [{
    id: string,
    uid: string,
    date: string,
    time: string,
    // ... other appointment fields
  }]
  ```

### 6. Get HAL Returns
```javascript
this.$api.util.doGetHalReturns(
  city,             // string
  startDate,        // YYYY-MM-DD format
  endDate,          // YYYY-MM-DD format
  appointmentFilter // boolean (false for without appointments)
)
```
- **Method**: GET (assumed)
- **Response**:
  ```javascript
  {
    data: {
      items: [{
        uid: string,
        trackingNumber: string,
        returnedAt: datetime,
        createdAt: datetime
      }]
    }
  }
  ```

### 7. Bin Management (from mixin)
```javascript
// List bins for a city
listBins(city) // Returns object with trackingNumber -> location mapping

// Remove from bin
removeFromBin(trackingNumber, location)
```

## Data Flow & State Management

### Component State
```javascript
{
  // Core data
  items: [],                    // Current city's HAL items
  itemsByCity: {},             // All items grouped by city
  reservations: [],            // Current city's reservations
  appointments: [],            // Current day's appointments
  
  // UI state
  city: "",                    // Selected city name
  selectedCityOption: null,    // Selected city for autocomplete
  prefix: "",                  // Search term
  sortBy: "Created At",        // Sort option
  showReserved: false,         // Filter toggle
  tab: null,                   // Active tab index
  
  // Loading states
  isLoadingCityData: false,
  isLoadingHalData: false,
  isLoadingMore: false,
  loadingReturnsWithoutAppointments: false,
  
  // Pagination
  itemsPerPage: 50,
  currentPage: 1,
  usePagination: false,
  
  // City metadata
  countryNames: {},
  hasCountryDefined: {},
  hasAppointmentRequired: {},
  atlas360ByCity: {},
  
  // Dialogs
  dialog: false,               // Country setting dialog
  metricsDialog: false,        // Metrics dialog
  returnsWithoutAppointmentsDialog: false
}
```

### Vuex Store Integration
- **State Access**: `this.$store.state.favoriteCity`
- **Mutations**: 
  - `setFavoriteCity(cityName)`
  - `clearFavoriteCity()`

### Data Flow Sequence
1. **Component Mount**:
   - Call `init()` to load all HAL data
   - Process data by city
   - Load favorite city if exists

2. **City Selection**:
   - Update bin information
   - Load city-specific items
   - Load reservations
   - Load appointments (if required)
   - Update UI flags

3. **Search/Filter**:
   - Computed properties filter items
   - Pagination resets
   - UI updates reactively

4. **Data Modification**:
   - Item removal updates bins
   - Arrays recreated (frozen objects)
   - UI refreshes

## Component Dependencies

### Child Components
1. **VWidget**
   - Container component for consistent styling
   - Props: `title`, `content-bg`
   - Slot: `widget-content`

2. **HalCard**
   - Main display component for HAL documents
   - Props:
     - `hal`: Document object
     - `city`: City name
     - `index`: City index
     - `day`: Day index object
     - `atlas360`: Boolean flag
     - `showReserved`: Boolean filter
   - Events:
     - `@removed`: Emitted when item is removed

3. **HalReservationCard** (imported but unused)

4. **Order** (imported but unused)

### Mixins
- **BinManager**: Provides physical location tracking
  - Methods: `listBins()`, `removeFromBin()`

### External Libraries
- **vue-json-to-csv**: CSV export functionality
- **jspdf**: PDF generation
- **jspdf-autotable**: Table generation in PDFs

### Plugin Dependencies
- **$api**: API service for backend communication
- **$toast**: Toast notification service
- **$isAdmin()**: Permission checking method
- **$vuetify**: Vuetify instance

## Event Handling & User Interactions

### Keyboard Events
- **Global keypress**: Auto-focuses search field when typing
- **Escape prevention**: Doesn't interfere with dialogs/menus

### Click Events
- City selection
- Search field interactions
- Sort option changes
- Filter toggles
- Tab navigation
- Button actions (refresh, print, export)
- Card removal
- Dialog interactions

### Reactive Updates
- Search with debouncing
- Real-time filtering
- Pagination updates
- Loading state transitions

## Performance Optimizations

1. **Search Performance**:
   - Pre-computed `_searchableText` on items
   - 300ms debounced search
   - Computed property caching

2. **Rendering Performance**:
   - Pagination limits initial render to 50 items
   - Object freezing after initialization
   - Proper `:key` bindings for efficient updates

3. **Data Management**:
   - City-based data segregation
   - Lazy loading of appointments
   - Conditional reservation loading

4. **Memory Optimization**:
   - Maximum 200 items displayed
   - Frozen objects prevent mutations
   - Cleanup in `beforeDestroy`

## Error Handling Patterns

1. **API Error Handling**:
   - Try-catch blocks on all API calls
   - User feedback via toast notifications
   - Console logging for debugging
   - Loading state management in finally blocks

2. **Data Validation**:
   - Null/undefined checks
   - Response format flexibility
   - Default values for missing data
   - Trim validation for user inputs

3. **UI Protection**:
   - Button disabling when data unavailable
   - Empty state messages
   - Loading indicators
   - Graceful degradation

## Accessibility Features

- Loading indicators with descriptive text
- Tooltips for all icon buttons
- Keyboard navigation support
- High contrast visual feedback
- Screen reader compatible via Vuetify
- Focus management for search
- Clear error messages

## Security Considerations

- Admin-only features properly gated
- Country configuration restricted
- No sensitive data in client state
- API authentication assumed (not visible in component)

## Migration Considerations for Vue 3

1. **Composition API Conversion**:
   - Convert data() to reactive/ref
   - Convert methods to functions
   - Convert computed to computed()
   - Convert watch to watch/watchEffect

2. **Vuetify 3 Updates**:
   - Update component syntax
   - Review slot syntax changes
   - Update event handlers
   - Review theme integration

3. **Performance Improvements**:
   - Consider using shallowRef for large arrays
   - Implement virtual scrolling
   - Use suspense for async components

4. **Modern Patterns**:
   - TypeScript integration
   - Composables for reusable logic
   - Better error boundaries
   - Improved state management with Pinia