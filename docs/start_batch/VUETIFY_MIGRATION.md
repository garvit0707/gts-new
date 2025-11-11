# Start Batch Component - Vuetify 2 to 3 Migration Guide

## 🎯 Overview
This document maps all Vuetify 2 components used in the start_batch component to their Vuetify 3 equivalents, including syntax changes and migration patterns.

## 📋 Component Migration Map

### Layout Components

#### Grid System
**Vuetify 2:**
```vue
<v-container fluid>
  <v-layout row wrap>
    <v-flex xs12 sm6 md4>
```

**Vuetify 3:**
```vue
<v-container fluid>
  <v-row>
    <v-col cols="12" sm="6" md="4">
```

**Locations:**
- `start_batch.vue`: Main layout structure
- `BatchTable.vue:64-67`: Expandable row content
- `BatchToolbar.vue`: Multiple flex instances

#### Specific Grid Migrations

**BatchToolbar.vue flex to col conversions:**
- `<v-flex xs5 sm2>` → `<v-col cols="5" sm="2">`
- `<v-flex xs2 sm1>` → `<v-col cols="2" sm="1">`
- `<v-flex xs3 sm2>` → `<v-col cols="3" sm="2">`

**BatchTable.vue flex to col conversion:**
- `<v-flex lg4 md6 sm6>` → `<v-col lg="4" md="6" sm="6">`

### Data Display Components

#### v-data-table
**Vuetify 2:**
```vue
<v-data-table
  :headers="headers"
  :items="applicants"
  :rows-per-page-items="[10, 25, 50, { text: 'All', value: -1 }]"
  :expand="true"
  class="elevation-1"
  item-key="index"
>
  <template slot="items" slot-scope="props">
    <tr @click="props.expanded = !props.expanded">
  </template>
  <template v-slot:expand="props">
```

**Vuetify 3:**
```vue
<v-data-table
  :headers="headers"
  :items="applicants"
  :items-per-page-options="[10, 25, 50, { title: 'All', value: -1 }]"
  :expanded="expanded"
  class="elevation-1"
  item-value="index"
>
  <template v-slot:item="{ item, internalItem }">
    <tr @click="toggleExpand(internalItem.value)">
  </template>
  <template v-slot:expanded-row="{ item, columns }">
```

**Key Changes:**
- `rows-per-page-items` → `items-per-page-options`
- `text` → `title` in options
- `item-key` → `item-value`
- `slot="items"` → `v-slot:item`
- `props.expanded` → Managed expansion state
- `v-slot:expand` → `v-slot:expanded-row`

#### v-chip
**Vuetify 2:**
```vue
<v-chip color="green" text-color="white">
```

**Vuetify 3:**
```vue
<v-chip color="green" text="white">
```

**Locations:**
- `BatchTable.vue:22-58`: Category chips

#### v-card Components
**Vuetify 2:**
```vue
<v-card-title primary-title>
```

**Vuetify 3:**
```vue
<v-card-title>
```

**Note:** Remove `primary-title` prop

### Form Components

#### v-select
**Vuetify 2:**
```vue
<v-select
  v-model="selectedS3File"
  :items="s3Files"
  label="Select file from S3"
  return-object
>
```

**Vuetify 3:** No changes needed for basic usage

#### File Input
**HTML file input remains the same:**
```vue
<input type="file" @change="handleFileUpload" ref="myFiles" />
```

### Navigation Components

#### v-menu
**Vuetify 2:**
```vue
<v-menu offset-y>
  <v-btn slot="activator">
```

**Vuetify 3:**
```vue
<v-menu>
  <template v-slot:activator="{ props }">
    <v-btn v-bind="props">
```

**Locations:**
- `BatchToolbar.vue:31-58`: Batch By menu
- `BatchToolbar.vue:61-108`: Export menu

#### v-list Components
**Vuetify 2:**
```vue
<v-list>
  <v-list-tile @click="handleClick">
    <v-list-tile-title>Title</v-list-tile-title>
    <v-list-tile-content>
      <v-list-tile-title>Content</v-list-tile-title>
    </v-list-tile-content>
  </v-list-tile>
</v-list>
```

**Vuetify 3:**
```vue
<v-list>
  <v-list-item @click="handleClick">
    <v-list-item-title>Title</v-list-item-title>
    <v-list-item-subtitle>Content</v-list-item-subtitle>
  </v-list-item>
</v-list>
```

**Conversions:**
- `v-list-tile` → `v-list-item`
- `v-list-tile-title` → `v-list-item-title`
- `v-list-tile-content` → Remove wrapper
- Nested `v-list-tile-title` → `v-list-item-subtitle`

### Action Components

#### v-btn
**Vuetify 2:**
```vue
<v-btn flat dark class="white--text primary">
```

**Vuetify 3:**
```vue
<v-btn variant="flat" color="primary">
```

**Changes:**
- `flat` → `variant="flat"`
- Remove redundant `dark` and text color classes when using `color`

### Feedback Components

#### v-dialog
**Vuetify 2:**
```vue
<v-dialog v-model="visible" hide-overlay persistent width="400">
```

**Vuetify 3:**
```vue
<v-dialog v-model="visible" persistent width="400">
```

**Note:** `hide-overlay` is no longer needed

#### v-snackbar
Component remains mostly the same in Vuetify 3

#### v-progress-linear
Component remains the same in Vuetify 3

### Icon Changes

#### v-icon
**Vuetify 2:**
```vue
<v-icon>refresh</v-icon>
<v-icon>print</v-icon>
<v-icon>arrow_drop_down</v-icon>
<v-icon>star</v-icon>
<v-icon>check_circle</v-icon>
```

**Vuetify 3:**
```vue
<v-icon>mdi-refresh</v-icon>
<v-icon>mdi-printer</v-icon>
<v-icon>mdi-menu-down</v-icon>
<v-icon>mdi-star</v-icon>
<v-icon>mdi-check-circle</v-icon>
```

**Icon Mapping:**
- `refresh` → `mdi-refresh`
- `print` → `mdi-printer`
- `arrow_drop_down` → `mdi-menu-down`
- `star` → `mdi-star`
- `check_circle` → `mdi-check-circle`

## 🔄 Slot Syntax Updates

### Old Slot Syntax
```vue
<template slot="activator">
<template slot="items" slot-scope="props">
```

### New Slot Syntax
```vue
<template v-slot:activator="{ props }">
<template v-slot:item="{ item }">
```

## 📊 Component Usage Summary

### By File

**start_batch.vue:**
- v-container, v-row, v-col (grid system)
- v-card, v-card-text
- v-snackbar
- Various child components

**BatchToolbar.vue:**
- v-toolbar
- v-btn (multiple variants)
- v-menu (2 instances)
- v-list, v-list-item
- v-divider
- v-icon
- v-spacer

**BatchTable.vue:**
- v-data-table (with expansion)
- v-chip (multiple colors)
- v-card, v-card-title, v-card-text, v-card-actions
- v-list, v-list-item
- v-btn
- v-icon

**BatchFileUpload.vue:**
- v-select
- v-btn
- v-icon

**LoadingDialog.vue:**
- v-dialog
- v-card, v-card-text
- v-progress-linear

## 🎨 HALO Design System Integration

When migrating, apply HALO patterns:

### Compact Density
```vue
<!-- Add density="compact" to all applicable components -->
<v-select density="compact">
<v-btn density="compact">
<v-data-table density="compact">
```

### Theme Classes
```vue
<!-- Add theme-specific classes -->
<v-card class="halo-card">
<v-toolbar class="halo-toolbar">
```

### Floating Action Button
Replace the toolbar actions with a FAB speed dial:
```vue
<HaloFab :actions="fabActions" />
```

## ⚠️ Breaking Changes to Watch

1. **Data Table Expansion**: Requires state management
2. **Menu Activators**: New template syntax required
3. **List Components**: Complete rename of components
4. **Icon Names**: All icons need `mdi-` prefix
5. **Grid System**: Complete change from flex to col

## 📝 Migration Checklist

### Components
- [ ] Convert all `v-flex` to `v-col`
- [ ] Update `v-data-table` props and slots
- [ ] Fix all `v-menu` activators
- [ ] Rename all `v-list-tile` components
- [ ] Update all icon names with `mdi-` prefix
- [ ] Add `density="compact"` throughout
- [ ] Apply HALO theme classes

### Props
- [ ] `rows-per-page-items` → `items-per-page-options`
- [ ] `item-key` → `item-value`
- [ ] `text-color` → `text` 
- [ ] `flat` → `variant="flat"`
- [ ] Remove `primary-title` from cards
- [ ] Remove `hide-overlay` from dialogs

### Slots
- [ ] Update all slot syntax to v-slot
- [ ] Fix slot scope variable names
- [ ] Update expansion slot names

### State Management
- [ ] Implement managed expansion for data table
- [ ] Convert refs for Composition API
- [ ] Update event handlers

## 🔧 Helper Functions

### Data Table Expansion Management
```typescript
const expanded = ref<string[]>([])

const toggleExpand = (id: string) => {
  const index = expanded.value.indexOf(id)
  if (index > -1) {
    expanded.value.splice(index, 1)
  } else {
    expanded.value.push(id)
  }
}
```

### Menu Activator Pattern
```vue
<v-menu>
  <template v-slot:activator="{ props: menuProps }">
    <v-btn v-bind="menuProps">
      Open Menu
    </v-btn>
  </template>
  <v-list>
    <!-- menu content -->
  </v-list>
</v-menu>
```