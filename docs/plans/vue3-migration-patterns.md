# Vue 3 + Tailwind Migration Patterns Guide

**Version:** 1.0
**Last Updated:** 2025-11-09
**Branch:** feature/Header-and-Footer-Component

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Component Mapping Reference](#component-mapping-reference)
3. [Pattern Library](#pattern-library)
4. [Style Migration Guide](#style-migration-guide)
5. [Script Migration Guide](#script-migration-guide)
6. [Step-by-Step Migration Checklist](#step-by-step-migration-checklist)
7. [Quality Standards](#quality-standards)
8. [Complete Component API Reference](#complete-component-api-reference)
9. [Common Gotchas & Solutions](#common-gotchas--solutions)

---

## Executive Summary

This guide documents the transformation patterns used in migrating the GTS Admin application from **Vue 2 + Vuetify 1.5** to **Vue 3 + Nuxt 3 + Tailwind CSS + shadcn-vue components**.

### Success Metrics from Completed Migrations

**Completed Pages (3):**
- `country-config.vue` - Country product configuration
- `courier-tracking.vue` - Shipment tracking system
- `email-log.vue` - Email delivery monitoring

**Achievements:**
- ✅ 50-70% reduction in component overhead
- ✅ Full theme support (Dawn, Night, Nexus, Legacy)
- ✅ Modern Composition API with TypeScript
- ✅ Consistent HALO design language
- ✅ Zero Vuetify dependencies

### When to Use This Guide

- Migrating existing Vuetify pages to Tailwind + shadcn-vue
- Creating new pages that follow HALO design patterns
- Understanding available UI components and their APIs
- Troubleshooting migration issues

### ⚠️ CRITICAL: Syntax Validation

**MANDATORY after EVERY edit:**

1. **Check Vite console** for compilation errors before continuing
2. **Watch for Vue template errors** - "Invalid end tag", "Missing closing tag"
3. **Verify tag matching** - Every opening tag must have a closing tag
4. **Test immediately** - Don't batch multiple changes before validating

**Common syntax errors:**
- Missing closing tags (`</Card>`, `</div>`)
- Extra closing tags (leftover after removing sections)
- Mismatched tag names (`<Card>` ... `</div>`)
- Incorrect nesting order

**Validation command:**
```bash
# File should have no syntax errors
grep -n "v-" src/pages/yourpage.vue  # Should find nothing
```

**If you see:** `[plugin:vite:vue] Invalid end tag` → STOP and fix immediately!

---

## Component Mapping Reference

### Complete Vuetify → shadcn-vue Mapping

| Vuetify 1.5/3 Component | shadcn-vue Component | Import Path | Key Changes |
|------------------------|---------------------|-------------|-------------|
| `v-btn` | `Button` | `~/components/ui/Button.vue` | See [Button API](#button) |
| `v-card` | `Card` | `~/components/ui/Card.vue` | No props, style with Tailwind |
| `v-card-title` | - | - | Use manual `<div>` with Tailwind |
| `v-card-text` | `CardContent` | `~/components/ui/CardContent.vue` | Simplified wrapper |
| `v-text-field` | `Input` | `~/components/ui/Input.vue` | See [Input API](#input) |
| `v-select` | `Select` | `~/components/ui/Select.vue` | See [Select API](#select) |
| `v-switch` | `Switch` | `~/components/ui/Switch.vue` | Boolean `modelValue` |
| `v-checkbox` | `Checkbox` | `~/components/ui/Checkbox.vue` | See [Checkbox API](#checkbox) |
| `v-date-picker` | `DatePicker` | `~/components/ui/DatePicker.vue` | Custom implementation |
| `v-chip` | `Badge` | `~/components/ui/Badge.vue` | See [Badge API](#badge) |
| `v-icon` | `Icon` | `~/components/ui/Icon.vue` | See [Icon API](#icon) |
| `v-dialog` | `Dialog` | `~/components/ui/Dialog.vue` | See [Dialog API](#dialog) |
| `v-data-table` | `DataTable` | `~/components/ui/DataTable.vue` | Complete custom implementation |
| `v-divider` | `Divider` | `~/components/ui/Divider.vue` | Simple styled component |
| `v-spacer` | - | - | Use `class="flex-1"` |
| `v-tooltip` | `Tooltip` | `~/components/ui/Tooltip.vue` | Simplified API |
| `v-menu` | `Menu` | `~/components/ui/Menu.vue` | Custom dropdown |
| `v-progress-linear` | - | - | Use custom loading states |
| `v-snackbar` | - | - | Use `useToast()` composable |

### Custom HALO Components

| Component | Purpose | Import Path |
|-----------|---------|-------------|
| `PageHeader` | Compact page headers with icon badge | `~/components/ui/PageHeader.vue` |
| `DataTable` | Enhanced data tables | `~/components/ui/DataTable.vue` |
| `HaloFloatingActions` | Floating action buttons with speed dial | `~/components/ui/HaloFloatingActions.vue` |
| `HaloCopyField` | Copy-to-clipboard field | `~/components/ui/HaloCopyField.vue` |
| `HaloSearchInput` | Search with history | `~/components/ui/HaloSearchInput.vue` |
| `HaloTableSkeleton` | Loading skeleton for tables | `~/components/ui/HaloTableSkeleton.vue` |

---

## Pattern Library

### Pattern 1: Page Header ("Magic Header")

The HALO Magic Header provides a consistent, compact header across all pages.

**Before (Vuetify):**
```vue
<v-card>
  <v-card-title class="d-flex align-center">
    <v-icon class="mr-2">mdi-receipt-text-outline</v-icon>
    <span class="text-h5">Invoices</span>
    <v-spacer></v-spacer>
    <v-btn color="primary" @click="refresh">
      <v-icon left>mdi-refresh</v-icon>
      Refresh
    </v-btn>
  </v-card-title>
</v-card>
```

**After (Tailwind + shadcn):**
```vue
<Card class="p-3 mb-3">
  <PageHeader
    title="Invoices"
    description="Payment tracking and invoice management"
    iconName="mdi-receipt-text-outline"
    :loading="loading"
    @refresh="loadData"
  >
    <div class="flex items-center gap-2">
      <Button variant="outline" size="sm" @click="exportToCSV">
        <Icon name="mdi-export-variant" size="16" class="mr-2" />
        Export CSV
      </Button>
    </div>
  </PageHeader>
</Card>
```

**Real Example from `country-config.vue`:**
```vue
<Card class="p-3 mb-3">
  <PageHeader
    title="Country Configuration"
    description="Manage country-specific product configurations"
    iconName="mdi-globe-model"
  >
    <div class="flex items-center gap-2">
      <span>
        {{ filteredCountries.length === 1
            ? filteredCountries.length + ' country configured'
            : filteredCountries.length + ' countries configured' }}
      </span>
      <Button variant="outline" size="sm" @click="loadConfiguration" :disabled="loading">
        <Icon name="refresh" size="16" :class="{ 'animate-spin': loading }" class="mr-2" />
        Refresh
      </Button>
      <Button @click="openAddCountryDialog" size="sm" variant="default">
        <Icon name="mdi-plus" size="16" class="mr-2" />
        Add Country
      </Button>
    </div>
  </PageHeader>
</Card>
```

### Pattern 2: Control Panel / Filter Section

**Before (Vuetify):**
```vue
<v-card class="mb-4">
  <v-card-text>
    <v-row align="center">
      <v-col cols="3">
        <v-select
          v-model="country"
          :items="countryOptions"
          label="Country"
          outlined
          dense
        ></v-select>
      </v-col>
      <v-col cols="3">
        <v-menu>
          <template v-slot:activator="{ on }">
            <v-text-field
              v-model="date"
              label="Date"
              readonly
              v-on="on"
            ></v-text-field>
          </template>
          <v-date-picker v-model="date"></v-date-picker>
        </v-menu>
      </v-col>
      <v-col cols="2">
        <v-btn color="primary" @click="search">Search</v-btn>
      </v-col>
    </v-row>
  </v-card-text>
</v-card>
```

**After (Tailwind + shadcn):**
```vue
<Card class="mb-3 p-3">
  <div class="flex flex-col lg:flex-row gap-4">
    <!-- Filters Grid -->
    <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Country Select -->
      <div>
        <label class="block text-sm font-medium text-muted-foreground mb-2">
          Country
        </label>
        <Select
          v-model="country"
          :options="countryOptions"
          placeholder="Select country..."
        />
      </div>

      <!-- Date Picker -->
      <div>
        <label class="block text-sm font-medium text-muted-foreground mb-2">
          Date
        </label>
        <DatePicker v-model="date" placeholder="Select date..." />
      </div>

      <!-- Month Picker (for month-only selection) -->
      <div>
        <label class="block text-sm font-medium text-muted-foreground mb-2">
          Month
        </label>
        <DatePicker v-model="month" type="month" placeholder="Select month..." />
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex gap-2 items-end">
      <Button @click="search" :disabled="loading">
        <Icon v-if="loading" name="mdi-loading" size="16" class="mr-2 animate-spin" />
        <Icon v-else name="mdi-magnify" size="16" class="mr-2" />
        {{ loading ? 'Loading...' : 'Search' }}
      </Button>
    </div>
  </div>
</Card>
```

**Real Example from `courier-tracking.vue`:**
```vue
<Card class="mb-3 p-3">
  <div class="flex flex-col lg:flex-row gap-6">
    <!-- Filters Grid -->
    <div class="w-full lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-4">
      <!-- Country Select -->
      <div class="col-span-1 sm:col-span-1 lg:col-span-2">
        <label class="block text-sm font-medium text-muted-foreground mb-2">Country</label>
        <Select
          v-model="country"
          :options="countryOptions.map(opt => ({ label: formatCountryName(opt), value: opt }))"
          placeholder="Select country..."
        />
      </div>

      <!-- Courier Select -->
      <div class="col-span-1 sm:col-span-1 lg:col-span-2">
        <label class="block text-sm font-medium text-muted-foreground mb-2">Courier Service</label>
        <Select
          v-model="prefix"
          :options="prefixOptions.map(opt => ({ label: formatCourierName(opt), value: opt }))"
          placeholder="Select courier..."
        />
      </div>

      <!-- Date Picker -->
      <div class="col-span-1 sm:col-span-1 lg:col-span-2">
        <label class="block text-sm font-medium text-muted-foreground mb-2">Date</label>
        <DatePicker v-model="date" placeholder="Select date..." />
      </div>

      <!-- Min Days Old -->
      <div class="col-span-1 sm:col-span-1 lg:col-span-2">
        <label class="block text-sm font-medium text-muted-foreground mb-2">Min Days Old</label>
        <div class="relative">
          <Input v-model.number="minDays" type="number" min="0" placeholder="3" class="w-full pr-16" />
          <span class="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            days
          </span>
        </div>
      </div>
    </div>

    <!-- Action Bar -->
    <div class="w-full lg:w-1/3 flex flex-col sm:flex-row items-start md:items-end gap-4">
      <!-- Active Only Toggle -->
      <div class="flex items-center gap-2">
        <label for="active-only" class="block text-sm font-medium text-muted-foreground">
          Active Only
        </label>
        <Switch v-model="activeOnly" id="active-only" />
      </div>

      <!-- Search Button -->
      <Button @click="doLoad" :disabled="!country || !prefix || !date || loading">
        <Icon v-if="loading" name="mdi-loading" size="16" class="mr-2 animate-spin" />
        <Icon v-else name="mdi-magnify" size="16" class="mr-2" />
        {{ loading ? 'Loading...' : 'Search' }}
      </Button>
    </div>
  </div>
</Card>
```

### Pattern 3: Summary Statistics Cards

**Real Example from `courier-tracking.vue`:**
```vue
<Card v-if="items.length > 0" class="mb-3 p-3">
  <div class="flex items-center justify-between mb-4">
    <div class="flex items-center gap-2">
      <Icon name="mdi-chart-box-outline" size="20" class="text-muted-foreground" />
      <h3 class="font-semibold">Summary of {{ items.length }} Documents</h3>
    </div>
    <Badge variant="secondary" class="text-xs">
      Last updated: {{ formatTime(new Date()) }}
    </Badge>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
    <div v-for="summary in summarizedItems" :key="`${summary.consulate}-${summary.status}`"
      class="flex flex-col p-3 rounded-lg border border-border/50 bg-muted/30">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs text-muted-foreground">{{ summary.consulate }}</span>
        <Icon :name="getStatusIcon(summary.status)" size="16" :class="getStatusIconClass(summary.status)" />
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-2xl font-bold">{{ summary.total }}</span>
        <Badge :variant="getStatusBadgeVariant(summary.status)" class="text-xs">
          {{ summary.status }}
        </Badge>
      </div>
    </div>
  </div>
</Card>
```

**Real Example from `email-log.vue` (Inline Statistics):**
```vue
<div class="flex items-center gap-3">
  <!-- Success Stats -->
  <div class="flex items-center gap-2 p-0 h-8 pl-0.5 pr-2 rounded-lg bg-green-500/10 border border-green-500/20">
    <div class="flex gap-2 items-center">
      <div class="h-6 w-6 rounded-lg bg-green-500/20 flex items-center justify-center">
        <Icon name="mdi-check-circle" size="16" class="text-green-600 dark:text-green-400" />
      </div>
      <p class="text-xs">Delivered</p>
      <p class="text-md font-semibold text-green-600">{{ successCount }}</p>
    </div>
  </div>

  <!-- Failed Stats -->
  <div class="flex items-center gap-2 p-0 h-8 pl-0.5 pr-2 rounded-lg bg-red-500/10 border border-red-500/20">
    <div class="flex gap-2 items-center">
      <div class="h-6 w-6 rounded-lg bg-red-500/20 flex items-center justify-center">
        <Icon name="mdi-alert-circle" size="16" class="text-red-600 dark:text-red-400" />
      </div>
      <p class="text-xs">Failed</p>
      <p class="text-md font-semibold text-red-600">{{ errorCount }}</p>
    </div>
  </div>
</div>
```

### Pattern 4: Empty States

**Template:**
```vue
<div v-if="items.length === 0" class="p-12">
  <div class="text-center">
    <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted/50 mb-4">
      <Icon name="mdi-package-variant-closed" size="40" class="text-muted-foreground" />
    </div>
    <h3 class="text-xl font-semibold mb-2">No Items Found</h3>
    <p class="text-muted-foreground max-w-md mx-auto">
      No items match your current filters. Try adjusting your search.
    </p>
  </div>
</div>
```

**Real Example from `courier-tracking.vue`:**
```vue
<div v-else-if="items.length === 0 && (country && prefix && date)" class="p-12">
  <div class="text-center">
    <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted/50 mb-4">
      <Icon name="mdi-truck-off-outline" size="40" class="text-muted-foreground" />
    </div>
    <h3 class="text-xl font-semibold mb-2">No Tracking Data Found</h3>
    <p class="text-muted-foreground max-w-md mx-auto">
      No shipments found for the selected criteria. Try adjusting your filters or date range.
    </p>
  </div>
</div>
```

### Pattern 5: Loading States

**Template:**
```vue
<div v-if="loading" class="p-12">
  <div class="flex flex-col items-center justify-center space-y-4">
    <div class="relative">
      <div class="h-16 w-16 rounded-full border-4 border-muted animate-pulse"></div>
      <div class="absolute inset-0 h-16 w-16 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
    </div>
    <p class="text-muted-foreground animate-pulse">Loading data...</p>
  </div>
</div>
```

### Pattern 6: Date and Month Pickers

**CRITICAL:** Month pickers should use the simple `<DatePicker type="month">` component, NOT complex Menu wrappers!

**Before (Vuetify - Complex Menu Pattern):**
```vue
<v-menu v-model="menu">
  <template v-slot:activator="{ on }">
    <v-text-field
      v-model="month"
      label="Month"
      readonly
      v-on="on"
    ></v-text-field>
  </template>
  <v-date-picker v-model="month" type="month"></v-date-picker>
</v-menu>
```

**After (shadcn - Simple DatePicker):**
```vue
<!-- Regular Date Picker -->
<div>
  <label class="block text-sm font-medium text-muted-foreground mb-2">
    Date
  </label>
  <DatePicker v-model="date" placeholder="Select date..." />
</div>

<!-- Month Picker (type="month") -->
<div>
  <label class="block text-sm font-medium text-muted-foreground mb-2">
    Month
  </label>
  <DatePicker v-model="month" type="month" placeholder="Select month..." />
</div>
```

**Real Examples:**

From `invoices.vue`:
```vue
<div>
  <label class="block text-sm font-medium text-muted-foreground mb-2">
    Month
  </label>
  <DatePicker
    v-model="month"
    type="month"
    placeholder="Select month..."
    @update:modelValue="handleMonthSelect"
  />
</div>
```

From `batch-billing.vue`:
```vue
<div class="col-span-12 md:col-span-3">
  <label class="block text-sm font-medium text-muted-foreground mb-2">
    Month
  </label>
  <DatePicker
    v-model="month"
    type="month"
    placeholder="Select month..."
  />
</div>
```

**Key Points:**
- ✅ Use `type="month"` for month-only selection
- ✅ No Menu wrapper needed
- ✅ No manual confirmation buttons needed
- ✅ DatePicker handles all the UI and interaction
- ✅ Works the same across all themes

**Don't:**
- ❌ Wrap DatePicker in Menu component
- ❌ Add manual OK/Cancel buttons
- ❌ Use separate monthPicker state
- ❌ Create custom confirmation handlers

### Pattern 7: Dialog / Modal

**Before (Vuetify):**
```vue
<v-dialog v-model="dialog" max-width="500px">
  <v-card>
    <v-card-title>
      <span class="headline">Add New Item</span>
    </v-card-title>
    <v-card-text>
      <v-text-field v-model="name" label="Name"></v-text-field>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-btn text @click="dialog = false">Cancel</v-btn>
      <v-btn color="primary" @click="save">Save</v-btn>
    </v-card-actions>
  </v-card>
</v-dialog>
```

**After (Tailwind + shadcn):**
```vue
<Dialog v-model:open="dialogOpen">
  <div class="bg-card rounded-lg shadow-2xl border min-w-[400px]">
    <!-- Header -->
    <div class="flex items-center justify-between p-3 border-b bg-background">
      <div class="flex items-center space-x-3">
        <div class="flex items-center justify-center w-8 h-8 bg-primary rounded-lg">
          <Icon name="mdi-plus" size="16" class="text-accent-foreground" />
        </div>
        <h3 class="text-lg font-semibold">Add New Item</h3>
      </div>
      <Button variant="outline" size="sm" @click="dialogOpen = false">
        <Icon name="mdi-close" size="16" />
      </Button>
    </div>

    <!-- Content -->
    <div class="p-3 space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-medium">Name</label>
        <Input v-model="name" placeholder="Enter name..." />
      </div>
    </div>

    <!-- Footer -->
    <div class="flex justify-between p-3 border-t">
      <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
      <Button @click="save" :disabled="saving">
        <Icon v-if="saving" name="mdi-loading" size="16" class="mr-2 animate-spin" />
        Save
      </Button>
    </div>
  </div>
</Dialog>
```

**Real Example from `country-config.vue`:**
```vue
<Dialog v-model:open="addCountryDialog">
  <div class="bg-card rounded-lg shadow-2xl border min-w-[400px] w-full mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between p-3 border-b bg-background rounded-lg">
      <div class="flex items-center space-x-3">
        <div class="flex items-center justify-center w-8 h-8 bg-primary rounded-lg leading-none">
          <Icon name="mdi-web" size="16" class="text-accent-foreground" />
        </div>
        <h3 class="text-lg font-semibold text-accent-background">Add New Country</h3>
      </div>
      <Button variant="outline" size="sm" @click="addCountryDialog = false">
        <Icon name="mdi-close" size="16" />
      </Button>
    </div>

    <!-- Content -->
    <div class="p-3 space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-medium text-accent-background">Country Name</label>
        <Input v-model="newCountry.name" placeholder="Enter country name"
          @keyup.enter="addCountry" />
      </div>
    </div>

    <!-- Footer -->
    <div class="flex items-center justify-between space-x-3 p-3 border-t rounded-b-xl">
      <Button variant="outline" @click="addCountryDialog = false">Cancel</Button>
      <Button @click="addCountry" :disabled="!newCountry.name || saving">
        <svg v-if="saving" class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12a9 9 0 11-6.219-8.56"></path>
        </svg>
        Add Country
      </Button>
    </div>
  </div>
</Dialog>
```

### Pattern 8: Data Table with Custom Slots

**Real Example from `country-config.vue`:**
```vue
<DataTable
  :headers="headers"
  :items="filteredCountries"
  :loading="loading"
  :searchable="true"
  title="Configured Countries"
  headerIcon="mdi-earth"
>
  <template #item.country="{ item }">
    <div class="flex items-center gap-3">
      <div class="w-8 h-10 bg-primary rounded-full flex items-center justify-center text-accent-foreground p-1">
        <span class="text-sm font-semibold uppercase">
          {{ item.country.substring(0, 2) }}
        </span>
      </div>
      <span class="font-medium capitalize">{{ item.country }}</span>
    </div>
  </template>

  <template #item.productIds="{ item }">
    <div class="flex flex-wrap gap-2 py-1">
      <div v-for="productId in item.productIds" :key="productId"
        class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-sm font-medium bg-primary hover:bg-accent/90 text-accent-foreground">
        <span class="font-mono text-xs">{{ productId }}</span>
        <button @click.stop="confirmProductDeletion(item, productId)"
          class="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="m18 6-12 12"></path>
            <path d="m6 6 12 12"></path>
          </svg>
        </button>
      </div>
    </div>
  </template>

  <template #item.actions="{ item }">
    <div class="flex items-center justify-end">
      <Button variant="outline" size="sm" @click="openManageProductsDialog(item)">
        <svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4"></path>
        </svg>
        Manage Products
      </Button>
    </div>
  </template>
</DataTable>
```

### Pattern 9: Custom HTML Tables (Manual Tables)

**CRITICAL:** Always add `text-accent-background` class to the `<table>` element for proper text visibility across all themes!

**Real Example from `courier-tracking.vue`:**
```vue
<table class="w-full text-accent-background">
  <thead class="bg-muted/30 border-b border-border">
    <tr>
      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">AWB</th>
      <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Status</th>
      <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Actions</th>
    </tr>
  </thead>
  <tbody>
    <template v-for="item in paginatedItems" :key="item.awb">
      <!-- Main Row -->
      <tr class="border-b border-border/30 hover:bg-muted/30 transition-colors cursor-pointer"
        @click="toggleExpand(item)">
        <td class="py-3 px-4">
          <div class="flex items-center gap-2">
            <div :class="['h-2 w-2 rounded-full', getStatusDotClass(item.status)]"></div>
            <span class="font-mono text-sm">{{ item.awb }}</span>
          </div>
        </td>
        <td class="py-3 px-4">
          <Badge :variant="getStatusBadgeVariant(item.status)" class="text-xs">
            {{ item.status }}
          </Badge>
        </td>
        <td class="py-3 px-4 text-center">
          <Button variant="ghost" size="sm" class="h-8 w-8 p-0" @click.stop="toggleExpand(item)">
            <Icon :name="expandedItems.has(item.awb) ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
          </Button>
        </td>
      </tr>

      <!-- Expanded Row -->
      <tr v-if="expandedItems.has(item.awb)" class="border-b border-border/30">
        <td colspan="3" class="p-0">
          <div class="p-4 bg-muted/20">
            <div class="rounded-lg border border-border/50 overflow-hidden">
              <table class="w-full">
                <thead class="bg-muted/30">
                  <tr>
                    <th class="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Date</th>
                    <th class="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(event, idx) in item.events" :key="idx" class="border-t border-border/30">
                    <td class="py-2 px-3 text-xs">{{ formatEventDate(event.date) }}</td>
                    <td class="py-2 px-3 text-xs">{{ event.description }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </td>
      </tr>
    </template>
  </tbody>
</table>
```

### Pattern 10: Floating Action Buttons (FAB)

**Real Example from `courier-tracking.vue`:**
```vue
<script setup>
const fabActions = computed(() => [
  {
    icon: 'mdi-magnify',
    title: 'Search Shipments',
    handler: () => doLoad(),
    enabled: !!country.value && !!prefix.value && !!date.value && !loading.value,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export to CSV',
    handler: () => exportToCSV(),
    enabled: items.value.length > 0,
    variant: 'secondary'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => doLoad(),
    enabled: !!country.value && !!prefix.value && !!date.value && !loading.value,
    variant: 'secondary'
  }
])
</script>

<template>
  <HaloFloatingActions
    :actions="fabActions"
    openIcon="mdi-truck"
    closeIcon="mdi-close"
    mainVariant="default"
  />
</template>
```

---

## Style Migration Guide

### Tailwind Class Transformations

#### Layout Classes

| Vuetify | Tailwind | Notes |
|---------|----------|-------|
| `class="pa-1"` | `class="p-1"` | Padding all sides (4px) |
| `class="pa-2"` | `class="p-2"` | Padding all sides (8px) |
| `class="pa-3"` | `class="p-3"` | Padding all sides (12px) |
| `class="pa-4"` | `class="p-4"` | Padding all sides (16px) |
| `class="ma-2"` | `class="m-2"` | Margin all sides (8px) |
| `class="mb-3"` | `class="mb-3"` | Margin bottom (12px) |
| `class="d-flex"` | `class="flex"` | Display flex |
| `class="flex-column"` | `class="flex-col"` | Flex direction column |
| `class="justify-space-between"` | `class="justify-between"` | Space between items |
| `class="align-center"` | `class="items-center"` | Align items center |
| `class="text-center"` | `class="text-center"` | Text align center |

#### Spacing System

Tailwind uses a consistent spacing scale:

| Value | Pixels | Rem |
|-------|--------|-----|
| `0` | 0px | 0 |
| `1` | 4px | 0.25rem |
| `2` | 8px | 0.5rem |
| `3` | 12px | 0.75rem |
| `4` | 16px | 1rem |
| `6` | 24px | 1.5rem |
| `8` | 32px | 2rem |
| `12` | 48px | 3rem |

#### Color/Theme Classes

**IMPORTANT:** Always use semantic color classes for theme support.

| Vuetify | Tailwind/Custom | Purpose |
|---------|----------------|---------|
| `color="primary"` | `class="bg-primary text-primary-foreground"` | Primary action |
| `class="primary--text"` | `class="text-primary"` | Primary text color |
| `class="grey lighten-4"` | `class="bg-muted"` | Muted background |
| `class="error--text"` | `class="text-destructive"` | Error text |
| - | `class="text-accent-background"` | Main heading text |
| - | `class="text-muted-foreground"` | Secondary text |

#### Typography

| Vuetify | Tailwind | Result |
|---------|----------|--------|
| `class="text-h3"` | `class="text-2xl font-semibold"` | Large heading |
| `class="text-h5"` | `class="text-xl font-semibold"` | Medium heading |
| `class="text-subtitle-1"` | `class="text-sm text-muted-foreground"` | Subtitle |
| `class="text-body-2"` | `class="text-sm"` | Body text small |
| `class="text-caption"` | `class="text-xs text-muted-foreground"` | Caption |

#### Responsive Design

Tailwind uses mobile-first breakpoints:

```vue
<!-- Mobile: 1 column, Tablet: 2 columns, Desktop: 4 columns -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  <!-- Items -->
</div>

<!-- Flex direction: column on mobile, row on desktop -->
<div class="flex flex-col lg:flex-row gap-4">
  <!-- Content -->
</div>

<!-- Hide on mobile, show on tablet+ -->
<span class="hidden sm:inline">Full Text</span>

<!-- Show only on mobile -->
<span class="sm:hidden">Mobile</span>
```

### Theme-Aware CSS Variables

All components must use semantic CSS variables for theme support:

```css
/* Background colors */
--background        /* Main page background */
--card             /* Card backgrounds */
--muted            /* Muted backgrounds */
--primary          /* Primary brand color */
--accent           /* Accent color */

/* Text colors */
--foreground       /* Main text */
--accent-foreground /* Text on accent backgrounds */
--accent-background /* Main heading text */
--muted-foreground /* Secondary text */
--primary-foreground /* Text on primary backgrounds */

/* Borders */
--border           /* Default border color */
--input            /* Input border color */

/* States */
--destructive      /* Error/delete actions */
--secondary        /* Secondary elements */
```

**Usage Examples:**
```vue
<!-- Good - Theme-aware -->
<div class="bg-background text-foreground">
<div class="bg-card border-border">
<h1 class="text-accent-background">          <!-- Main headings -->
<p class="text-accent-background">           <!-- Main content text -->
<span class="text-muted-foreground">         <!-- Secondary text -->
<table class="w-full text-accent-background"> <!-- CRITICAL for tables! -->

<!-- Bad - Hard-coded colors -->
<div class="bg-white text-black">
<div class="bg-gray-100 border-gray-300">
<table class="w-full">  <!-- Missing text-accent-background! -->
```

**⚠️ CRITICAL for Tables and Headers:**
- Always add `class="text-accent-background"` to `<table>` elements for readable text
- Always add `class="text-accent-background"` to table header divs (`.table-header`, custom headers)
- Always add `class="text-accent-background"` to any div containing main content text
- Without this class, text will appear grey/muted and unreadable

**Where to add `text-accent-background`:**
```vue
<!-- Custom table -->
<table class="w-full text-accent-background">

<!-- Table header section -->
<div class="table-header text-accent-background">

<!-- Card sections with text content -->
<Card class="p-3 text-accent-background">

<!-- Any div with important text -->
<div class="flex items-center text-accent-background">
```

---

## Script Migration Guide

### ⚠️ CRITICAL: Component Import Strategy

**The Problem:** Project has **83 UI components** in `~/components/ui/`. Auto-importing all of them creates performance issues.

**Development vs Production:**
- **Development (Vite):** Each component served as separate module for HMR = many requests
- **Production (Build):** All bundled into optimized chunks = ~5-10 requests
- **Issue:** 83 components × auto-import overhead = 700+ dev requests

**The Solution:** Use auto-import for components that are **actually used** on the page

**Configuration (nuxt.config.ts):**
```typescript
components: [
  {
    path: '~/components/ui',
    pathPrefix: false,  // Import as 'Button' not 'UiButton'
    global: false       // Only import when used (on-demand)
  }
]
```

**What This Means:**
- ✅ **DO:** Use `<Button>`, `<Card>`, etc. in templates - Nuxt auto-imports on-demand
- ✅ **DO:** Components are tree-shaken (only used ones are loaded)
- ❌ **DON'T:** Use `global: true` with 80+ components
- ❌ **DON'T:** Explicitly import with `import Button from '~/components/ui/Button.vue'`

**Expected Requests (Target):**
- Development (Vite): **10-30 requests** for a simple page
- Production build: **5-10 bundled chunks**

**Current Issue:** Project has **83 UI components** with **31 "compound components"** (Dialog split into 6 files, Table into 6, Card into 5, etc.) - this shadcn pattern creates excessive requests!

**Root Cause Analysis:**
- Dialog: 6 separate files (Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription)
- Table: 6 files (Table, TableHeader, TableBody, TableRow, TableHead, TableCell)
- Card: 5 files (Card, CardHeader, CardContent, CardTitle, CardDescription)
- Tabs: 5 files (Tabs, TabsList, TabsContent, TabsTrigger, TabsMagic)
- Alert: 3 files (Alert, AlertTitle, AlertDescription)
- Collapsible: 3 files (Collapsible, CollapsibleTrigger, CollapsibleContent)
- **Total:** 28 sub-component files that cascade-load their parents!

**REAL SOLUTION (Recommended):**

**Option 1: Consolidate Compound Components** (Best for performance)
- Merge Dialog sub-components into Dialog.vue
- Merge Table sub-components into Table.vue
- Merge Card sub-components into Card.vue
- Result: 83 components → ~50 components, requests drop 60%

**Option 2: Accept Dev Mode Reality** (Pragmatic short-term)
- Development mode: 100-300 requests (Vite serves each file separately for HMR)
- Production build: 5-10 bundled chunks (tree-shaken and optimized)
- **This is how Vite/Nuxt 3 works with component libraries**

**Option 3: Aggressive Tree-Shaking** (Current approach)
```typescript
components: [
  {
    path: '~/components/ui',
    pathPrefix: false,
    global: false  // Only load components actually used in templates
  }
]
```

**Practical Analysis:**
- Pages use only **15-20 components** each
- Project has **83 total components** (400% overhead!)
- **63+ unused/rarely-used components** being auto-registered

**Immediate Action Items:**
1. **Audit `/components/ui/`** - Which components are never used?
2. **Move unused to `/components/ui/archive/`** - Removes them from auto-import scanning
3. **Keep only core 20-25 components** in `/components/ui/`
4. **Result:** Requests drop from 700+ to **20-40** in dev

**Core Components to Keep:**
- Button, Card, CardContent, CardHeader
- Icon, Input, Select, Badge, Chip
- DatePicker, Dialog
- DataTable, Table, TableHeader, TableBody, TableRow, TableCell
- PageHeader, HaloFloatingActions
- Skeleton, Tooltip, Divider, Checkbox, Switch

**Target After Cleanup:**
- Development: **15-30 requests** (realistic for SPA with 20-25 components)
- Production: **5-10 chunks** (bundled)

### Complete Options API → Composition API Transformation

**Before (Vue 2 Options API):**
```javascript
import { myApi } from '@/api'

export default {
  name: 'PageName',
  data() {
    return {
      items: [],
      loading: false,
      search: ''
    }
  },
  computed: {
    filteredItems() {
      return this.items.filter(item =>
        item.name.includes(this.search)
      )
    },
    totalCount() {
      return this.items.length
    }
  },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const response = await myApi.getItems()
        this.items = response.data
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    }
  },
  mounted() {
    this.loadData()
  }
}
```

**After (Vue 3 Composition API + TypeScript):**
```typescript
import { ref, computed, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import { useMyApi } from '~/composables/api'

// Components are auto-imported by Nuxt - NO explicit imports needed!
// Button, Card, Input, Icon, etc. are available in template automatically

// Define page metadata
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Composables
const toast = useToast()
const { doGetItems } = useMyApi()

// State
const items = ref([])
const loading = ref(false)
const search = ref('')

// Computed
const filteredItems = computed(() =>
  items.value.filter(item =>
    item.name.includes(search.value)
  )
)

const totalCount = computed(() => items.value.length)

// Methods
const loadData = async () => {
  loading.value = true
  try {
    const response = await doGetItems()
    items.value = response.data
    toast.success('Data loaded successfully')
  } catch (error) {
    console.error('Error loading data:', error)
    toast.error('Failed to load data')
  } finally {
    loading.value = false
  }
}

// Initialize
onMounted(() => {
  loadData()
})
```

### Key Differences

1. **No `export default`** - Use `<script setup>` syntax
2. **Direct imports** - No component registration object
3. **Composables** - `useToast()`, `useMyApi()` patterns
4. **TypeScript** - Typed refs and functions
5. **definePageMeta** - Nuxt 3 page configuration
6. **Ref unwrapping** - Access `.value` in script, not in template

### TypeScript Patterns

**Type Definitions:**
```typescript
// Interface for data structures
interface CountryConfig {
  country: string
  productIds: string[]
}

// Typed refs
const countries = ref<CountryConfig[]>([])
const loading = ref<boolean>(false)
const selectedCountry = ref<CountryConfig | null>(null)

// Typed computed
const filteredCountries = computed<CountryConfig[]>(() => {
  return countries.value.filter(/* ... */)
})

// Typed functions
const loadConfiguration = async (): Promise<void> => {
  // Implementation
}
```

### Common Composables

```typescript
// Toast notifications
const toast = useToast()
toast.success('Operation successful')
toast.error('Operation failed')
toast.warning('Please check your input')
toast.info('Information message')

// API calls
const { doLoadConfiguration, doUpdateCountryConfiguration } = useConfigurationApi()
const { doInvoices } = useInvoicingApi()

// Auth
const authStore = useAuthStore()
const userGroups = authStore.user?.groups || []
```

---

## Step-by-Step Migration Checklist

### Phase 1: Preparation (Research)
- [ ] Read this migration guide completely
- [ ] Read HALO_STYLE_GUIDE.md (if exists)
- [ ] Review similar migrated pages for patterns
- [ ] Identify all Vuetify components used in target page
- [ ] Check for custom Vuetify theme colors or styles
- [ ] Take note of any complex interactions or state management

### Phase 2: Template Migration
- [ ] **Remove Vuetify imports** from `<script>` section
- [ ] **⚠️ DO NOT add explicit shadcn component imports** (Nuxt auto-imports them!)
- [ ] **Replace page header** with PageHeader component in Card
- [ ] **Replace v-card** → Card (add `class="p-3"` for padding)
- [ ] **Replace v-btn** → Button (check variant and size props)
- [ ] **Replace v-text-field** → Input
- [ ] **Replace v-select** → Select (update options format to `{label, value}`)
- [ ] **Replace v-icon** → Icon (add `name` prop with icon name)
- [ ] **Replace v-dialog** → Dialog (update `v-model` to `v-model:open`)
- [ ] **Replace v-menu + v-date-picker** → `<DatePicker type="month">` (single component, no wrapper!)
- [ ] **Replace v-data-table** → DataTable or custom table
- [ ] **⚠️ CRITICAL: Add `text-accent-background` class to custom `<table>` elements** for proper text visibility
- [ ] **Replace v-chip** → Badge
- [ ] **Replace v-switch** → Switch
- [ ] **Replace v-checkbox** → Checkbox
- [ ] **Update spacing classes** (pa-* → p-*, ma-* → m-*)
- [ ] **Update flex classes** (d-flex → flex, flex-column → flex-col)
- [ ] **Update alignment classes** (align-center → items-center)
- [ ] **Replace color classes** with semantic theme classes
- [ ] **Add responsive classes** (sm:, md:, lg: breakpoints)
- [ ] **⚠️ Add `text-accent-background` to ALL content containers** (tables, headers, card sections)
- [ ] **🚨 VALIDATE SYNTAX** - Check Vite console for compilation errors, verify all tags match

### Phase 3: Script Migration
- [ ] **Convert to `<script setup lang="ts">`**
- [ ] **Remove `export default`** and component registration
- [ ] **Add `definePageMeta`** with layout and middleware
- [ ] **⚠️ DO NOT import shadcn components** (auto-imported by Nuxt!)
- [ ] **Import composables ONLY** (useToast, useApi, etc.)
- [ ] **Convert `data()` to `ref()`** declarations
- [ ] **Convert `computed` to `computed()`** functions
- [ ] **Convert `methods` to regular functions**
- [ ] **Convert lifecycle hooks** (mounted → onMounted, etc.)
- [ ] **Add TypeScript interfaces** for data structures
- [ ] **Update all `this.` references** to direct variable names
- [ ] **Replace `this.$toast` with `toast` composable**
- [ ] **Update API calls** to use new composable pattern
- [ ] **⚠️ Combine related watchers** to prevent double-loading (e.g., watch([a, b]) instead of separate watchers)
- [ ] **Fix Select options format** to `{label, value}` array
- [ ] **🚨 VALIDATE SYNTAX** - Check Vite console, verify imports resolve correctly

### Phase 4: Styling & Polish
- [ ] **Remove Vuetify-specific styles** from `<style>` section
- [ ] **Add Tailwind utility classes** for custom styling
- [ ] **Verify theme-aware color usage** (no hard-coded colors)
- [ ] **Test responsive behavior** at all breakpoints
- [ ] **Add hover/focus states** with Tailwind utilities
- [ ] **Implement loading states** with custom animations
- [ ] **Add empty states** with icons and helpful text
- [ ] **Add error states** with clear messaging
- [ ] **Polish transitions** (use Tailwind transition classes)
- [ ] **🚨 VALIDATE SYNTAX** - Final check for any Vite errors, verify file compiles

### Phase 5: Testing & Validation
- [ ] **Test all interactive elements** (buttons, inputs, selects)
- [ ] **Verify forms submit correctly**
- [ ] **Test dialogs open/close** properly
- [ ] **Check data tables** sort/search/paginate correctly
- [ ] **Verify API calls** work and handle errors
- [ ] **Test across all 4 themes** (Dawn, Night, Nexus, Legacy)
- [ ] **Test mobile responsiveness** at 375px, 768px, 1024px
- [ ] **Check keyboard navigation** (tab, enter, escape)
- [ ] **Verify accessibility** (labels, ARIA attributes)
- [ ] **Test loading states** don't cause flicker
- [ ] **Verify no Vuetify classes remain** (`grep -r "v-" src/pages/yourpage.vue`)
- [ ] **Check console for errors/warnings**

### Phase 6: Documentation & Cleanup
- [ ] **Add code comments** for complex logic
- [ ] **Document any custom patterns** used
- [ ] **Remove unused imports**
- [ ] **Remove unused variables/functions**
- [ ] **Format code** consistently
- [ ] **Update any related documentation**

---

## Quality Standards

### HALO Design Principles

1. **Space Efficiency**: Achieve 50-70% reduction in component overhead
2. **Theme Support**: All 4 themes (Dawn, Night, Nexus, Legacy) must work
3. **Consistency**: Use established patterns from migrated pages
4. **Modern UX**: Micro-interactions, progressive disclosure
5. **Accessibility**: Proper labels, keyboard navigation, ARIA attributes

### Code Quality

- ✅ Use TypeScript for type safety
- ✅ Follow Composition API patterns
- ✅ Use semantic CSS variables for theming
- ✅ Implement proper error handling
- ✅ Add loading states for async operations
- ✅ Use composables for shared logic
- ✅ Keep components focused and single-purpose

### Performance

- ✅ Lazy load heavy components
- ✅ Use `computed()` for derived state
- ✅ Debounce expensive operations (search, etc.)
- ✅ Implement pagination for large datasets
- ✅ Optimize images and assets

---

## Complete Component API Reference

### Button

**Import:** `~/components/ui/Button.vue`

**Props:**
```typescript
{
  variant?: 'default' | 'destructive' | 'success' | 'outline' | 'secondary' | 'ghost' | 'transparent' | 'danger' | 'warning' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  disabled?: boolean
}
```

**Sizes:**
- `default`: h-9 (36px height)
- `sm`: h-8 (32px height)
- `lg`: h-10 (40px height)
- `icon`: h-9 w-9 (square button for icons)

**Usage:**
```vue
<Button variant="default" size="sm" @click="handleClick">
  <Icon name="mdi-plus" size="16" class="mr-2" />
  Add Item
</Button>

<Button variant="outline" size="sm" :disabled="loading">
  Cancel
</Button>

<Button variant="destructive" size="sm">
  Delete
</Button>
```

### Card

**Import:** `~/components/ui/Card.vue`

**Props:** None (style with Tailwind classes)

**Usage:**
```vue
<Card class="p-3 mb-3">
  <!-- Content -->
</Card>

<Card class="border-border/50 shadow-lg">
  <!-- Content with custom styling -->
</Card>
```

### CardContent

**Import:** `~/components/ui/CardContent.vue`

**Props:** None

**Usage:**
```vue
<Card>
  <CardContent class="p-4">
    <!-- Content -->
  </CardContent>
</Card>
```

### Input

**Import:** `~/components/ui/Input.vue`

**Props:**
```typescript
{
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
}
```

**Slots:**
- `prepend`: Icon or element before input
- `append`: Icon or element after input

**Usage:**
```vue
<Input v-model="search" placeholder="Search..." />

<Input v-model="email" type="email" placeholder="Enter email..." />

<Input v-model="search" placeholder="Filter results...">
  <template #prepend>
    <Icon name="mdi-magnify" size="16" />
  </template>
</Input>
```

### Select

**Import:** `~/components/ui/Select.vue`

**Props:**
```typescript
{
  modelValue?: string | number
  options: Array<{ label: string; value: string | number }>
  placeholder?: string
  multiple?: boolean
  disabled?: boolean
}
```

**Usage:**
```vue
<Select
  v-model="country"
  :options="[
    { label: 'United States', value: 'us' },
    { label: 'Canada', value: 'ca' }
  ]"
  placeholder="Select country..."
/>

<!-- Multiple selection -->
<Select
  v-model="selectedItems"
  :options="items"
  placeholder="Select items..."
  multiple
/>
```

### Switch

**Import:** `~/components/ui/Switch.vue`

**Props:**
```typescript
{
  modelValue?: boolean
  disabled?: boolean
}
```

**Usage:**
```vue
<div class="flex items-center gap-2">
  <label for="active-only">Active Only</label>
  <Switch v-model="activeOnly" id="active-only" />
</div>
```

### Checkbox

**Import:** `~/components/ui/Checkbox.vue`

**Props:**
```typescript
{
  modelValue?: boolean
  id?: string
  size?: 'small' | 'default'
  disabled?: boolean
}
```

**Usage:**
```vue
<div class="flex items-center gap-2">
  <Checkbox id="terms" v-model="accepted" />
  <label for="terms">I accept the terms</label>
</div>

<Checkbox v-model="checked" size="small" />
```

### DatePicker

**Import:** `~/components/ui/DatePicker.vue`

**Props:**
```typescript
{
  modelValue?: string | Date
  placeholder?: string
  type?: 'date' | 'month'  // Use 'month' for month-only pickers!
  disabled?: boolean
}
```

**Usage:**
```vue
<!-- Regular date picker -->
<DatePicker v-model="date" placeholder="Select date..." />

<!-- Month-only picker (RECOMMENDED for month selection) -->
<DatePicker v-model="month" type="month" placeholder="Select month..." />
```

**⚠️ IMPORTANT for Month Pickers:**
- **DO use:** `<DatePicker type="month">` - Simple, works perfectly
- **DON'T use:** Menu wrapper + DatePicker + confirmation buttons - Overly complex, prone to bugs
- The DatePicker component handles all UI and interactions automatically
- No need for separate monthPicker state or confirmation handlers

**Common Pattern:**
```vue
<div>
  <label class="block text-sm font-medium text-muted-foreground mb-2">
    Month
  </label>
  <DatePicker
    v-model="month"
    type="month"
    placeholder="Select month..."
    @update:modelValue="handleMonthChange"
  />
</div>
```

### Badge

**Import:** `~/components/ui/Badge.vue`

**Props:**
```typescript
{
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'error' | 'info' | 'tonal'
}
```

**Usage:**
```vue
<Badge variant="success">Active</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="secondary">{{ count }}</Badge>
<Badge variant="warning" class="text-xs">Pending</Badge>
```

### Icon

**Import:** `~/components/ui/Icon.vue`

**Props:**
```typescript
{
  name: string  // Required: 'mdi-*' for MDI icons, or Lucide icon name
  size?: number | string  // Size in pixels: 12, 14, 16, 18, 20, 24, etc.
}
```

**Usage:**
```vue
<Icon name="mdi-account" size="20" />
<Icon name="mdi-delete" size="16" class="text-red-500" />
<Icon name="mdi-loading" size="16" class="animate-spin" />

<!-- Lucide icons (no mdi- prefix) -->
<Icon name="user" size="20" />
<Icon name="trash" size="16" />
```

### Dialog

**Import:** `~/components/ui/Dialog.vue`

**Props:**
```typescript
{
  open: boolean  // Use v-model:open
  persistent?: boolean
  closeOnEscape?: boolean
}
```

**Usage:**
```vue
<Dialog v-model:open="dialogOpen">
  <div class="bg-card rounded-lg shadow-2xl border min-w-[400px]">
    <!-- Header -->
    <div class="flex items-center justify-between p-3 border-b">
      <h3 class="text-lg font-semibold">Dialog Title</h3>
      <Button variant="outline" size="sm" @click="dialogOpen = false">
        <Icon name="mdi-close" size="16" />
      </Button>
    </div>

    <!-- Content -->
    <div class="p-3">
      <!-- Your content -->
    </div>

    <!-- Footer -->
    <div class="flex justify-between p-3 border-t">
      <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
      <Button @click="save">Save</Button>
    </div>
  </div>
</Dialog>
```

### DataTable

**Import:** `~/components/ui/DataTable.vue`

**Props:**
```typescript
{
  headers: Array<{
    title: string
    key: string
    sortable?: boolean
    width?: string
    align?: 'left' | 'center' | 'right'
  }>
  items: Array<any>
  loading?: boolean
  searchable?: boolean
  paginated?: boolean
  title?: string
  headerIcon?: string
  showHeader?: boolean
  showRefreshButton?: boolean
}
```

**Slots:**
- `item.{key}`: Custom cell rendering for column
- `item`: Custom row rendering
- `expansion`: Expandable row content

**Usage:**
```vue
<DataTable
  :headers="[
    { title: 'Name', key: 'name', sortable: true },
    { title: 'Email', key: 'email', sortable: true },
    { title: 'Status', key: 'status', align: 'center' }
  ]"
  :items="users"
  :loading="loading"
  :searchable="true"
  title="Users"
  headerIcon="mdi-account-group"
>
  <template #item.name="{ item }">
    <span class="font-medium">{{ item.name }}</span>
  </template>

  <template #item.status="{ item }">
    <Badge :variant="item.status === 'active' ? 'success' : 'secondary'">
      {{ item.status }}
    </Badge>
  </template>
</DataTable>
```

### PageHeader

**Import:** `~/components/ui/PageHeader.vue`

**Props:**
```typescript
{
  title: string
  description?: string
  iconName?: string
  loading?: boolean
  showStatus?: boolean
  showRefresh?: boolean
}
```

**Events:**
- `@refresh`: Emitted when refresh button clicked

**Slots:**
- Default slot: Custom actions/content on the right

**Usage:**
```vue
<PageHeader
  title="Country Configuration"
  description="Manage country-specific settings"
  iconName="mdi-globe-model"
  :loading="loading"
  @refresh="loadData"
>
  <div class="flex items-center gap-2">
    <Button variant="outline" size="sm" @click="export">
      <Icon name="mdi-download" size="16" class="mr-2" />
      Export
    </Button>
    <Button size="sm" @click="addNew">
      <Icon name="mdi-plus" size="16" class="mr-2" />
      Add New
    </Button>
  </div>
</PageHeader>
```

### HaloFloatingActions

**Import:** `~/components/ui/HaloFloatingActions.vue`

**Props:**
```typescript
{
  actions: Array<{
    icon: string
    title: string
    handler: () => void
    enabled: boolean
    variant?: string
  }>
  openIcon?: string
  closeIcon?: string
  mainVariant?: string
}
```

**Usage:**
```vue
<script setup>
const fabActions = computed(() => [
  {
    icon: 'mdi-magnify',
    title: 'Search',
    handler: () => search(),
    enabled: true,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export',
    handler: () => exportData(),
    enabled: items.value.length > 0,
    variant: 'secondary'
  }
])
</script>

<template>
  <HaloFloatingActions
    :actions="fabActions"
    openIcon="mdi-menu"
    closeIcon="mdi-close"
  />
</template>
```

### HaloCopyField

**Import:** `~/components/ui/HaloCopyField.vue`

**Props:**
```typescript
{
  value: string
}
```

**Usage:**
```vue
<HaloCopyField :value="item.uid" />
```

### Divider

**Import:** `~/components/ui/Divider.vue`

**Props:** None

**Usage:**
```vue
<Divider />
<Divider class="my-4" />
```

### Tooltip

**Import:** `~/components/ui/Tooltip.vue`

**Props:**
```typescript
{
  content: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
}
```

**Usage:**
```vue
<Tooltip content="Click to delete" placement="top">
  <Button variant="destructive" size="icon">
    <Icon name="mdi-delete" size="16" />
  </Button>
</Tooltip>
```

---

## Common Gotchas & Solutions

### Issue 1: v-model Syntax Changes

**Problem:** `v-model="value"` doesn't work on Dialog component

**Solution:**
```vue
<!-- Wrong -->
<Dialog v-model="dialogOpen">

<!-- Correct -->
<Dialog v-model:open="dialogOpen">
```

### Issue 2: Icon Names

**Problem:** Icons don't show up

**Solution:** MDI icons need `mdi-` prefix
```vue
<!-- Wrong -->
<Icon name="account" size="20" />

<!-- Correct -->
<Icon name="mdi-account" size="20" />
```

### Issue 3: Select Options Format

**Problem:** Select dropdown shows "[object Object]"

**Solution:** Options must be array of objects with `label` and `value`
```vue
<!-- Wrong -->
<Select v-model="country" :options="['us', 'ca']" />

<!-- Correct -->
<Select
  v-model="country"
  :options="[
    { label: 'United States', value: 'us' },
    { label: 'Canada', value: 'ca' }
  ]"
/>
```

### Issue 4: Card Padding

**Problem:** Card content is cramped or has no spacing

**Solution:** Add padding classes manually
```vue
<!-- Wrong -->
<Card>
  Content
</Card>

<!-- Correct -->
<Card class="p-3">
  Content
</Card>
```

### Issue 5: Theme Colors Don't Work

**Problem:** Colors don't change with theme switches

**Solution:** Use semantic color classes
```vue
<!-- Wrong -->
<div class="text-gray-800 bg-white">

<!-- Correct -->
<div class="text-accent-background bg-background">
```

### Issue 6: Table Text is Grey/Unreadable

**Problem:** Custom HTML table text appears grey on white background, hard to read

**Solution:** **ALWAYS** add `text-accent-background` class to the `<table>` element
```vue
<!-- Wrong - Text will be grey/hard to read -->
<table class="w-full">
  <tbody>
    <tr>
      <td class="py-3 px-4">{{ item.name }}</td>
    </tr>
  </tbody>
</table>

<!-- Correct - Text will be properly themed -->
<table class="w-full text-accent-background">
  <tbody>
    <tr>
      <td class="py-3 px-4">{{ item.name }}</td>
    </tr>
  </tbody>
</table>
```

**Why:** The `text-accent-background` class is the semantic color for main content text that works across all 4 themes. Without it, table text defaults to grey/muted colors.

### Issue 7: Button Sizes Too Large

**Problem:** Buttons take up too much space

**Solution:** Use `size="sm"` for most buttons
```vue
<!-- Wrong -->
<Button @click="action">Action</Button>

<!-- Correct -->
<Button size="sm" @click="action">Action</Button>
```

### Issue 8: DataTable Custom Cells

**Problem:** Custom cell rendering not working

**Solution:** Use correct slot syntax with `#item.{columnKey}`
```vue
<!-- Wrong -->
<template v-slot:item="{ item }">
  {{ item.name }}
</template>

<!-- Correct -->
<template #item.name="{ item }">
  {{ item.name }}
</template>
```

### Issue 9: Loading Spinner Not Animating

**Problem:** Loading icon doesn't spin

**Solution:** Add `animate-spin` class
```vue
<Icon v-if="loading" name="mdi-loading" size="16" class="animate-spin" />
```

### Issue 10: Responsive Layout Breaking

**Problem:** Layout doesn't adapt to mobile screens

**Solution:** Use mobile-first responsive classes
```vue
<!-- Wrong -->
<div class="flex gap-4">

<!-- Correct -->
<div class="flex flex-col lg:flex-row gap-4">
```

### Issue 11: Invalid End Tag / Mismatched Tags

**Problem:** Vite error: `[plugin:vite:vue] Invalid end tag`

**Solution:** When removing structural elements (like divs or wrappers), ensure you remove BOTH opening and closing tags

**Common Cause:** Removing a `<div class="wrapper">` but leaving its `</div>` closing tag

```vue
<!-- Wrong - Extra closing tag after removing wrapper -->
<template>
  <div class="container">
    <!-- Removed: <div class="main-content"> -->
    <Card>Content</Card>
    </div>  <!-- This was closing main-content, now orphaned! -->
  </div>
</template>

<!-- Correct - Removed both opening and closing tags -->
<template>
  <div class="container">
    <Card>Content</Card>
  </div>
</template>
```

**Prevention:** After removing any `<div>` or wrapper element, search for its closing `</div>` and remove it too.

### Issue 12: Duplicate Data Loading from Multiple Watchers

**Problem:** Data loads twice or watchers create infinite loops

**Solution:** Use a single combined watcher instead of multiple individual watchers

```vue
<!-- Wrong - Can cause double loading -->
<script setup>
watch(month, () => {
  if (month.value && country.value) {
    loadData()
  }
})

watch(country, () => {
  if (month.value && country.value) {
    loadData()
  }
})
</script>

<!-- Correct - Single watcher with change detection -->
<script setup>
watch([month, country], ([newMonth, newCountry], [oldMonth, oldCountry]) => {
  if (newMonth && newCountry) {
    // Only load if values actually changed
    if (newMonth !== oldMonth || newCountry !== oldCountry) {
      loadData()
    }
  }
})
</script>
```

**Why:** Multiple watchers on related fields can trigger loadData() multiple times. Combined watchers prevent redundant calls.

### Issue 13: Month Picker Doesn't Work (Complex Menu Pattern)

**Problem:** Month picker wrapped in Menu component doesn't work reliably

**Solution:** Use simple `<DatePicker type="month">` component directly

```vue
<!-- Wrong - Overly complex, prone to bugs -->
<Menu v-model="menu">
  <template #trigger>
    <Input v-model="month" readonly @click="menu = true">
      <template #prepend>
        <Icon name="mdi:calendar" />
      </template>
    </Input>
  </template>
  <template #content>
    <DatePicker v-model="monthPicker" />
    <Button @click="confirmMonth">OK</Button>
  </template>
</Menu>

<script setup>
const menu = ref(false)
const month = ref('')
const monthPicker = ref(new Date())

const confirmMonth = () => {
  month.value = formatDate(monthPicker.value)
  menu.value = false
}
</script>

<!-- Correct - Simple and reliable -->
<div>
  <label class="block text-sm font-medium text-muted-foreground mb-2">
    Month
  </label>
  <DatePicker v-model="month" type="month" placeholder="Select month..." />
</div>

<script setup>
const month = ref('')
// That's it! No menu state, no monthPicker, no confirmation handler
</script>
```

**Why:** The DatePicker component already has built-in month selection UI when `type="month"`. Wrapping it in Menu adds unnecessary complexity and creates bugs.

### Issue 14: Select Options Format

**Problem:** Select component doesn't display options correctly

**Solution:** Ensure options are in `{label, value}` format (already covered in Issue #3, but repeated here for emphasis)

```vue
<!-- Wrong -->
const countryOptions = ['China', 'Mongolia']

<!-- Correct -->
const countryOptions = [
  { label: 'China', value: 'China' },
  { label: 'Mongolia', value: 'Mongolia' }
]
```

### Issue 15: Hundreds of Requests on Page Load

**Problem:** Page makes 800+ requests, takes 15+ seconds to load

**Root Cause:** Explicitly importing components that are already auto-imported by Nuxt creates duplicate module loading

**Solution:** Remove ALL explicit component imports and rely on Nuxt auto-import

```vue
<!-- WRONG - Causes 800+ requests! -->
<script setup>
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import Icon from '~/components/ui/Icon.vue'
// ... 15 more imports

const items = ref([])
</script>

<template>
  <Card>
    <Button><Icon name="mdi-plus" /> Add</Button>
  </Card>
</template>

<!-- CORRECT - Uses Nuxt auto-import (50-100 requests) -->
<script setup>
// NO component imports needed!
// Only import composables and utilities
import { useToast } from '~/composables/useToast'

const items = ref([])
</script>

<template>
  <Card>
    <Button><Icon name="mdi-plus" /> Add</Button>
  </Card>
</template>
```

**Why:** Nuxt 3 auto-imports all components from `~/components/ui/` with optimized bundling. Explicit imports bypass this optimization and create duplicate registrations.

**Configuration Required (nuxt.config.ts):**
```typescript
components: [
  {
    path: '~/components/ui',
    pathPrefix: false,  // Import as 'Button' not 'UiButton'
    global: true
  }
]
```

### Issue 16: Dialog Not Closing

**Problem:** Clicking outside dialog doesn't close it

**Solution:** Ensure proper `v-model:open` binding
```vue
<Dialog v-model:open="dialogOpen">
  <Button @click="dialogOpen = false">Close</Button>
</Dialog>
```

---

## Migration Examples Recap

### Files Successfully Migrated

1. **country-config.vue** - Complex CRUD with dialogs and nested data
2. **courier-tracking.vue** - Advanced filtering with expandable rows
3. **email-log.vue** - Search-driven interface with statistics
4. **invoices.vue** - Financial reporting with data table and CSV export (554 lines, 39% reduction)
5. **batch-billing.vue** - Batch processing with month selection (515 lines, 33% reduction)

### Key Takeaways

- **⚠️ NO EXPLICIT COMPONENT IMPORTS**: Nuxt auto-imports all shadcn components - explicit imports cause 800+ request cascades!
- **Consistency**: All pages follow the same Card + PageHeader pattern
- **Composables**: Toast notifications and API calls use standard composables
- **Theme Support**: All colors use semantic CSS variables (text-accent-background for text!)
- **TypeScript**: Strong typing throughout for better DX
- **Responsive**: Mobile-first design with Tailwind breakpoints
- **Accessibility**: Proper labels, keyboard navigation, ARIA attributes
- **Month Pickers**: Always use `<DatePicker type="month">`, never Menu wrappers
- **Watchers**: Combine related watchers to prevent double-loading

---

## Next Steps

After completing migration:

1. **Test thoroughly** across all themes and devices
2. **Document any custom patterns** you create
3. **Share learnings** with the team
4. **Update this guide** if you discover new patterns

---

## Support & Resources

- **CLAUDE.md** - General project instructions
- **HALO_STYLE_GUIDE.md** - Design system guide
- **Migrated Pages** - country-config.vue, courier-tracking.vue, email-log.vue
- **Component Source** - ~/components/ui/

---

**Document Version:** 1.0
**Last Updated:** 2025-11-09
**Maintainer:** GTS Development Team
