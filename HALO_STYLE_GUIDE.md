# HALO Design System Style Guide (v3.0 - Modernized)

## Overview

This style guide defines the modern, compact design system for the HALO admin interface using **Vue 3 + shadcn-vue + Tailwind CSS**. All UI implementations must follow these patterns to ensure consistency, maintainability, and proper theme support across all four HALO themes.

## 🚨 CRITICAL: Modern CSS Approach

**DO NOT hardcode theme colors!** Use CSS custom properties that automatically adapt:

```scss
/* ✅ CORRECT - Modern CSS Variables */
.magic-header {
  background: linear-gradient(135deg, rgba(var(--primary) / 0.03) 0%, transparent 100%);
  border: 1px solid rgba(var(--primary) / 0.1);
  color: rgb(var(--foreground));
}

/* ❌ WRONG - Hardcoded Theme Colors */
.v-theme--haloDawn .magic-header {
  background: rgba(25, 118, 210, 0.03);
  color: #0D47A1;
}
```

## Core Design Principles

### 1. **Reusable Components First**
- Use existing components: PageHeader, DataTable, HaloFloatingActions
- NEVER duplicate component logic
- Check `/src/components/ui/` before creating new components

### 2. **Space Efficiency**
- Target 50-70% space reduction
- Use Tailwind spacing: `p-3`, `p-4`, `gap-3`
- Compact forms with `density="compact"`

### 3. **CSS Variables Over Hardcoding**
- Use `rgba(var(--primary) / opacity)` for theme colors
- Use Tailwind utilities: `bg-background`, `text-foreground`
- Themes adapt automatically - no theme-specific CSS blocks

### 4. **Modern Micro-Interactions**
- Subtle transforms: `hover:translateY(-1px)`
- Quick transitions: `0.2s - 0.3s`
- Professional, not flashy

## Available Reusable Components

### PageHeader Component
**Use this instead of creating custom headers!**

```vue
<template>
  <Card class="mb-3 p-3">
    <PageHeader
      title="Your Page Title"
      description="Page description"
      iconName="mdi-icon-name"
      :showStatus="false"
      :showRefresh="false"
    >
      <template #default>
        <!-- Optional header actions -->
        <Button @click="export">Export</Button>
      </template>
    </PageHeader>
  </Card>
</template>
```

### DataTable Component
**Use this for all tables - handles pagination, search, sorting**

```vue
<template>
  <DataTable
    :items="items"
    :headers="headers"
    :loading="loading"
    :searchable="true"
    :paginated="true"
    :itemsPerPage="25"
    v-model:searchValue="search"
    v-model:selected="selectedItems"
    title="Table Title"
    header-icon="mdi-table"
  >
    <!-- Custom column templates if needed -->
    <template #item.customColumn="{ item }">
      <Badge>{{ item.value }}</Badge>
    </template>
  </DataTable>
</template>
```

### HaloFloatingActions Component
**Use for floating action buttons - standardized across app**

```vue
<template>
  <HaloFloatingActions
    :actions="fabActions"
    openIcon="mdi-menu"
    closeIcon="mdi-close"
    mainVariant="default"
  />
</template>

<script setup>
const fabActions = computed(() => [
  {
    icon: 'mdi-download',
    title: 'Export CSV',
    handler: () => exportData(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => loadData(),
    enabled: true,
    variant: 'secondary'
  }
])
</script>
```

### DatePicker Component
**Use for date/month selection**

```vue
<template>
  <DatePicker
    v-model="selectedDate"
    placeholder="Select date..."
    type="date"  <!-- or type="month" -->
  />
</template>
```

## Standard Page Template

**Use this structure for ALL new pages:**

```vue
<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Page Title"
        description="Brief description"
        iconName="mdi-icon"
        :showStatus="false"
        :showRefresh="false"
      />
    </Card>

    <!-- Control Panel (filters, actions) -->
    <Card class="mb-3 p-3">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Form controls -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Filter
          </label>
          <Select v-model="filter" :options="options" />
        </div>

        <!-- Actions -->
        <div class="md:col-span-3">
          <Button @click="loadData" variant="default" size="sm">
            <Icon name="mdi-refresh" size="16" class="mr-2" />
            Load Data
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Display -->
    <DataTable
      :items="items"
      :headers="headers"
      :loading="loading"
      :searchable="true"
    />

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Card from '~/components/ui/Card.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Select from '~/components/ui/Select.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import DataTable from '~/components/ui/DataTable.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// State
const items = ref([])
const loading = ref(false)
const filter = ref('')

// Data loading
const loadData = async () => {
  loading.value = true
  try {
    // API call
  } finally {
    loading.value = false
  }
}

// FAB actions
const fabActions = computed(() => [
  {
    icon: 'mdi-download',
    title: 'Export',
    handler: () => exportData(),
    enabled: items.value.length > 0,
    variant: 'default'
  }
])
</script>
```

## Modern CSS Architecture

### Use Tailwind Utilities

```vue
<template>
  <!-- ✅ GOOD - Tailwind classes -->
  <div class="bg-background text-foreground p-4 rounded-lg border border-border">
    <h2 class="text-lg font-semibold mb-2">Title</h2>
    <p class="text-sm text-muted-foreground">Description</p>
  </div>

  <!-- ❌ BAD - Custom CSS for everything -->
  <div class="custom-card">
    <h2 class="custom-title">Title</h2>
    <p class="custom-description">Description</p>
  </div>
</template>

<style scoped>
/* Only add custom CSS when Tailwind can't handle it */
.custom-animation {
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}
</style>
```

### CSS Custom Properties (Modern Theming)

```scss
/* ✅ Use these CSS variables - they adapt to all themes automatically */
--primary         /* Primary theme color */
--foreground      /* Main text color */
--background      /* Page background */
--muted          /* Muted background */
--muted-foreground /* Muted text */
--border         /* Border color */
--accent         /* Accent background */

/* Example usage */
.magic-header {
  background: linear-gradient(135deg,
    rgba(var(--primary) / 0.03) 0%,
    transparent 100%
  );
  border: 1px solid rgba(var(--primary) / 0.1);
  color: rgb(var(--foreground));
}

.magic-header:hover {
  background: rgba(var(--primary) / 0.05);
}

/* Opacity syntax with CSS variables */
rgba(var(--primary) / 0.1)   /* 10% opacity */
rgba(var(--primary) / 0.5)   /* 50% opacity */
rgb(var(--foreground))       /* Full opacity */
```

### Standard Animations

```scss
/* Border Beam Effect - Use on headers */
.border-beam::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 1px;
  width: 100px;
  background: linear-gradient(90deg,
    transparent,
    rgba(var(--primary) / 0.5),
    transparent
  );
  animation: borderBeam 3s linear infinite;
}

@keyframes borderBeam {
  0% { transform: translateX(-100px); }
  100% { transform: translateX(calc(100vw + 100px)); }
}

/* Pop-in Animation - Use for chips, badges */
@keyframes popIn {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }
  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}
```

## Component Styling Patterns

### PageHeader Custom Styles (when needed)

```scss
/* Only add this if you need custom header styling */
.magic-header {
  background: linear-gradient(135deg,
    rgba(var(--primary) / 0.03) 0%,
    rgba(var(--primary) / 0.05) 100%
  );
  border: 1px solid rgba(var(--primary) / 0.1);
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.magic-header::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 1px;
  width: 100px;
  background: linear-gradient(90deg,
    transparent,
    rgba(var(--primary) / 0.5),
    transparent
  );
  animation: borderBeam 3s linear infinite;
}

.icon-badge {
  width: 32px;
  height: 32px;
  background: rgba(var(--primary) / 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.magic-header:hover .icon-badge {
  transform: rotate(360deg);
  background: rgba(var(--primary) / 0.15);
}
```

### DataTable Hover Effects

```scss
/* Custom table hover (only if needed) */
tbody tr {
  transition: all 0.2s ease;
}

tbody tr:hover {
  background: rgba(var(--primary) / 0.04);
  transform: translateY(-1px);
}
```

## Import Pattern (Standard Order)

```vue
<script setup>
// 1. Vue imports
import { ref, computed, watch, onMounted } from 'vue'

// 2. Nuxt/Router imports
import { useToast } from '~/composables/useToast'
import { useRoute } from 'vue-router'

// 3. UI Component imports (alphabetical)
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'

// 4. Page metadata
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// 5. Composables
const toast = useToast()

// 6. State
const items = ref([])
const loading = ref(false)
</script>
```

## Best Practices Checklist

### ✅ DO:
- Use PageHeader, DataTable, HaloFloatingActions components
- Use CSS custom properties: `rgba(var(--primary) / 0.1)`
- Use Tailwind utilities: `bg-background`, `text-foreground`
- Use computed properties for FAB actions
- Import only what you need
- Keep component files under 500 lines
- Use TypeScript interfaces for data structures
- Test all themes (themes auto-adapt with CSS variables)

### ❌ DON'T:
- Create duplicate header/table components
- Hardcode theme colors (no more `.v-theme--haloDawn` blocks!)
- Use inline styles when Tailwind classes exist
- Mix Vuetify and shadcn-vue unnecessarily
- Create FABs manually - use HaloFloatingActions
- Skip TypeScript types
- Forget page metadata (layout, middleware)

## Migration Checklist

When migrating a page:

1. ✅ Check for existing reusable components
2. ✅ Use PageHeader instead of custom headers
3. ✅ Use DataTable instead of custom v-data-table
4. ✅ Use HaloFloatingActions for FABs
5. ✅ Replace hardcoded colors with CSS variables
6. ✅ Use Tailwind utilities for layout
7. ✅ Keep custom CSS minimal (animations only)
8. ✅ Remove theme-specific CSS blocks
9. ✅ Add proper TypeScript types
10. ✅ Test in browser (themes adapt automatically)

## Component Library Quick Reference

```typescript
// Available in /src/components/ui/
Alert, Badge, Button, ButtonGroup, Card, CardContent, CardHeader
Checkbox, Chip, DataTable, DatePicker, Dialog, Divider
Icon, Input, Label, Menu, PageHeader, Progress, RadioGroup
Select, Skeleton, Snackbar, Switch, Tabs, Tooltip

// HALO Specific Components
HaloFloatingActions, HaloContextMenu, HaloCopyField, HaloSearchInput, HaloTableSkeleton

// Use these - don't create duplicates!
```

## Spacing System (Tailwind)

```scss
p-1   // 0.25rem (4px)
p-2   // 0.5rem  (8px)
p-3   // 0.75rem (12px)
p-4   // 1rem    (16px)
p-5   // 1.25rem (20px)
p-6   // 1.5rem  (24px)

gap-2  // 8px between grid/flex items
gap-3  // 12px
gap-4  // 16px

mb-2   // margin-bottom: 8px
mb-3   // margin-bottom: 12px
mb-4   // margin-bottom: 16px
```

## Version History

- **v1.0** (2024-01): Initial HALO Design System with Vuetify
- **v2.0** (2025-01): Compact layout system with Magic UI
- **v3.0** (2025-02): Modern CSS variables, shadcn-vue, reusable components

---

**Remember**: This is a living document. The patterns shown here are ACTUALLY USED in production (billing.vue, configuration.vue). Follow these, don't invent new patterns!
