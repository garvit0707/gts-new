# EMAIL TEMPLATES COMPONENT MIGRATION REQUIREMENTS

## Component Overview
**Original Path**: `/front_end/pages/email_templates.vue`  
**Nuxt 3 Path**: `/nuxt3-migration/src/pages/email-templates.vue`  
**Component Name**: email-templates  
**Purpose**: Manage email templates with EJS template editing, preview, and configuration storage  
**Business Critical Level**: HIGH - Email communications are critical for customer interaction

**Migration Status**: A Nuxt 3 version already exists at `/nuxt3-migration/src/pages/email-templates.vue` with modern UI using HALO design system. This document analyzes the original Vue 2 component for reference.

## Current Architecture Analysis

### Vue 2 Options API Structure
- **Layout**: dashboard
- **Components Used**:
  - `VWidget` - Custom widget wrapper
  - `DropdownMultiSelect` - Template type selector
  - `vueJsonEditor` - JSON editor (imported but not used in template)
  - Local components (Order)
- **Mixins**: `emailTemplatesDataSimple` (empty mixin, only provides comments about using `$isAdmin()` and `$getUserRoles()`)
- **Data Properties**: 46 reactive properties managing UI state, editing, validation
- **Methods**: 29 methods for CRUD operations, validation, import/export
- **Watchers**: 4 watchers for template selection and edit tracking
- **Computed**: 2 computed properties (formTitle, canSave)

### Critical API Dependencies

#### 1. Configuration API
```javascript
// EXACT API CALL - DO NOT MODIFY
this.$api.configuration.doLoadConfiguration(
  `${this.prefix.value}${SUFFIX}`,  // hkey prefix
  this.filterPrefix                   // rkey filter
)
// Returns: { data: Array<ConfigurationItem> }

// EXACT API CALL - DO NOT MODIFY  
this.$api.configuration.doUpdateConfiguration(this.editedItem)
// Payload: { hkey, rkey, subject, template, domain, version? }
// Returns: { data: boolean } or throws 403/ConditionalCheckFailedException
```

#### 2. Admin Authentication
```javascript
this.$isAdmin() // Global auth check for import/export features
```

**Note**: In Nuxt 3 migration, use the auth store:
```typescript
import { useAuthStore } from '~/stores/auth'
const authStore = useAuthStore()

// Use the store's isAdmin computed property
const isAdmin = authStore.isAdmin

// OR define locally as done in existing Nuxt 3 pages:
const isAdmin = computed(() => {
  const userGroups = authStore.user?.['cognito:groups'] || []
  return userGroups.includes('admin') || userGroups.includes('Admin')
})
```

### State Management Requirements

#### Local Component State
```javascript
// UI State
loading: boolean
dialog: boolean
snackbar: boolean
snackbar_message: string
snackbar_color: string
timeout: number

// Template Editor State
editorMode: 'edit' | 'preview'
templateValid: boolean
templateError: string | null
previewContent: string
previewError: string | null
showVariableHelp: boolean
variablesPanelExpanded: boolean

// Cursor/Editor Tracking
cursorPosition: number
cursorLine: number
cursorColumn: number
lastScrollPosition: number

// Change Tracking
originalItem: object | null
hasChanges: boolean

// Form Data
editedItem: {
  hkey: string
  rkey: string  
  subject: string
  template: string
  domain: string | null
  updatedAt?: string
  updatedBy?: string
  version?: number
}

// List Data
items: Array<ConfigurationItem>
selectedItems: Array<ConfigurationItem>
search: string

// Template Configuration
prefix: TemplateOption
prefixOptions: Array<TemplateOption>
filterPrefix: string
templateVariables: Array<string> | null
domains: Array<string> | null
```

### Complex UI Interactions

#### 1. Template Editor Features
- **Dual Mode**: Edit mode with syntax highlighting, Preview mode with EJS rendering
- **Variable Insertion**: Click-to-insert variables at cursor position
- **Cursor Tracking**: Real-time line/column display
- **Template Validation**: Live EJS syntax validation with error feedback
- **Quick Inserts**: Logic blocks, if statements, for loops
- **Format Function**: Auto-format template content

#### 2. Change Detection System
- Tracks original vs edited values
- Prevents save without changes
- Validates template syntax before enabling save
- Shows last updated info (user, timestamp)

#### 3. Import/Export System
- Admin-only feature
- Bulk import from JSON files
- Export selected or all templates
- Progress feedback per record
- Error handling with detailed messages

### Migration Strategy

#### Phase 1: Setup and Structure
1. Create new Nuxt 3 page component with Composition API
2. Use existing `useConfigurationApi` composable (already implemented at `~/composables/api/useConfigurationApi.ts`)
3. Create `useEmailTemplateEditor` composable for editor logic
4. No need to port `emailTemplatesDataSimple` mixin (it's empty)

#### Phase 2: State Management with Composition API
```typescript
// useEmailTemplates.ts
export const useEmailTemplates = () => {
  // UI State
  const loading = ref(false)
  const dialog = ref(false)
  const snackbar = reactive({
    show: false,
    message: '',
    color: 'green'
  })

  // Template Editor State  
  const editorState = reactive({
    mode: 'edit',
    valid: true,
    error: null,
    previewContent: '',
    previewError: null
  })

  // Form Management
  const { 
    editedItem, 
    originalItem, 
    hasChanges, 
    checkForChanges 
  } = useFormTracking()

  // API Integration
  const { doLoadConfiguration, doUpdateConfiguration } = useConfigurationApi()

  return {
    // Expose all needed refs and methods
  }
}
```

#### Phase 3: Template Editor Composable
```typescript
// useTemplateEditor.ts
export const useTemplateEditor = () => {
  const cursorPosition = ref({ line: 1, column: 1 })
  const templateTextarea = ref<HTMLTextAreaElement>()
  
  const insertVariable = (variable: string) => {
    insertText(`<%= ${variable} %>`)
  }
  
  const insertText = (text: string, cursorOffset = 0) => {
    // Port cursor manipulation logic
  }

  const validateTemplate = (template: string) => {
    // Port EJS validation
  }

  return {
    cursorPosition,
    insertVariable,
    insertText,
    validateTemplate
  }
}
```

#### Phase 4: Import/Export Composable
```typescript
// useTemplateImportExport.ts
export const useTemplateImportExport = () => {
  const exportRecords = (items: ConfigurationItem[]) => {
    // Port export logic
  }

  const importRecords = async (files: FileList) => {
    // Port import logic with progress tracking
  }

  return { exportRecords, importRecords }
}
```

### Validation Requirements

#### 1. Template Validation
- **EJS Syntax**: Validate template renders without errors
- **Variable Usage**: Check all variables exist in mock data
- **Required Fields**: hkey, rkey, subject must be non-empty
- **Domain Validation**: If domains array exists, selection required

#### 2. Permission Validation  
- **Save Permission**: Handle 403 errors gracefully
- **Version Conflicts**: Handle ConditionalCheckFailedException
- **Admin Features**: Import/Export only for admin users

### Testing Requirements

#### Unit Tests
1. Template validation logic (EJS rendering)
2. Change detection system
3. Cursor position calculations
4. Import/Export data transformations
5. Mock data generation

#### Integration Tests
1. API calls with error scenarios
2. File upload/download functionality
3. Template preview generation
4. Permission handling

#### E2E Tests
1. Complete template CRUD workflow
2. Import/Export cycle
3. Editor interactions (insert, format, validate)
4. Error recovery scenarios

### Performance Considerations

1. **Debounced Validation**: 500ms delay on template input
2. **Lazy Preview**: Only render preview when mode switches
3. **Efficient Change Detection**: Compare only on relevant field changes
4. **Progress Indicators**: Show loading states during API calls

### Accessibility Requirements

1. **Keyboard Navigation**: Full keyboard support in editor
2. **Screen Reader**: Labels for all form fields
3. **Focus Management**: Maintain focus after insertions
4. **Error Announcements**: Accessible error messages

### Risk Assessment

**High Risk Areas**:
1. EJS template rendering security
2. Cursor position maintenance during text manipulation
3. Import validation and error handling
4. Version conflict resolution

**Mitigation Strategies**:
1. Sandbox EJS rendering in preview mode
2. Comprehensive cursor position testing
3. Validate imports before processing
4. Clear user feedback on conflicts

### Additional Notes

1. **Constants**: SUFFIX = "__template", CONFIGURATION = "_configuration"
2. **External Dependencies**: 
   - luxon for date formatting
   - EJS for template rendering (must be available globally)
3. **Style Preservation**: Complex scoped styles for editor layout must be migrated
4. **Mobile Responsiveness**: Special handling for editor on small screens

## Migration Summary

### Key Differences from Vue 2 to Nuxt 3

1. **API Integration**: 
   - Vue 2: Uses `this.$api.configuration` methods
   - Nuxt 3: Uses `useConfigurationApi()` composable with destructured methods

2. **State Management**:
   - Vue 2: Options API with data() properties
   - Nuxt 3: Composition API with ref() and reactive()

3. **Authentication**:
   - Vue 2: Global `this.$isAdmin()` helper
   - Nuxt 3: `useAuthStore()` with computed isAdmin property

4. **Template Refs**:
   - Vue 2: `this.$refs.templateTextarea`
   - Nuxt 3: `const templateTextarea = ref<any>(null)`

5. **Lifecycle Hooks**:
   - Vue 2: `created()` method
   - Nuxt 3: `onMounted()` from Vue composition API

### Critical Features to Preserve

1. **Exact API Compatibility**: All API calls must maintain exact same structure
2. **Template Validation**: EJS syntax validation with error handling
3. **Cursor Position Management**: Complex textarea manipulation logic
4. **Change Detection**: Track modifications to enable/disable save button
5. **Import/Export**: Admin-only bulk operations with progress tracking
6. **Preview Mode**: Real-time EJS template rendering with mock data

### Implementation Priority

1. ✅ Core CRUD operations (Load, Update configuration)
2. ✅ Template editor with syntax highlighting
3. ✅ Variable insertion and cursor management
4. ✅ EJS validation and preview
5. ✅ Import/Export functionality
6. ✅ Admin permission checks
7. ✅ Error handling and user feedback