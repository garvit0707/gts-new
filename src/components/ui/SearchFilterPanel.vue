<template>
  <div class="search-filter-panel">
    <!-- Search Section -->
    <div v-if="searchable" class="search-section">
      <div class="search-input-wrapper">
        <Input
          v-model="internalSearchQuery"
          :placeholder="searchPlaceholder"
          class="w-full"
          @keyup.enter="applyFilters"
        >
          <template #prepend>
            <Icon name="mdi-magnify" size="16" />
          </template>
        </Input>
        <Button
          v-if="showSearchButton"
          variant="default"
          size="md"
          @click="applyFilters"
          :disabled="loading"
        >
          Search
        </Button>
      </div>
    </div>

    <!-- Filters Section -->
    <div v-if="filters.length > 0" class="filters-section">
      <div class="filters-grid" :class="filtersGridClass">
        <div
          v-for="filter in filters"
          :key="filter.key"
          class="filter-item"
          :class="filter.class"
        >
          <label v-if="filter.label" class="filter-label">
            {{ filter.label }}
            <span v-if="filter.required" class="text-destructive">*</span>
          </label>
          
          <!-- Text Input Filter -->
          <Input
            v-if="filter.type === 'text'"
            v-model="filterValues[filter.key]"
            :placeholder="filter.placeholder"
            :disabled="filter.disabled"
            @keyup.enter="applyFilters"
          />
          
          <!-- Select Filter -->
          <Select
            v-else-if="filter.type === 'select'"
            v-model="filterValues[filter.key]"
            :options="filter.options"
            :placeholder="filter.placeholder"
            :disabled="filter.disabled"
          />
          
          <!-- Multi-Select Filter -->
          <DropdownMultiSelect
            v-else-if="filter.type === 'multiselect'"
            v-model="filterValues[filter.key]"
            :items="filter.options"
            :placeholder="filter.placeholder"
            :disabled="filter.disabled"
            :multiple="true"
            :chips="true"
          />
          
          <!-- Date Filter -->
          <DatePicker
            v-else-if="filter.type === 'date'"
            v-model="filterValues[filter.key]"
            :placeholder="filter.placeholder"
            :disabled="filter.disabled"
            :type="filter.dateType || 'date'"
          />
          
          <!-- Date Range Filter -->
          <div v-else-if="filter.type === 'daterange'" class="flex gap-2">
            <DatePicker
              v-model="filterValues[`${filter.key}_from`]"
              placeholder="From"
              :disabled="filter.disabled"
            />
            <DatePicker
              v-model="filterValues[`${filter.key}_to`]"
              placeholder="To"
              :disabled="filter.disabled"
            />
          </div>
          
          <!-- Checkbox Filter -->
          <Checkbox
            v-else-if="filter.type === 'checkbox'"
            v-model="filterValues[filter.key]"
            :label="filter.checkboxLabel"
            :disabled="filter.disabled"
          />
          
          <!-- Switch Filter -->
          <div v-else-if="filter.type === 'switch'" class="flex items-center gap-2">
            <Switch
              v-model="filterValues[filter.key]"
              :id="`filter-${filter.key}`"
              :disabled="filter.disabled"
            />
            <label v-if="filter.switchLabel" :for="`filter-${filter.key}`" class="text-sm cursor-pointer">
              {{ filter.switchLabel }}
            </label>
          </div>
          
          <!-- Number Range Filter -->
          <div v-else-if="filter.type === 'numberrange'" class="flex gap-2">
            <Input
              v-model.number="filterValues[`${filter.key}_min`]"
              type="number"
              placeholder="Min"
              :disabled="filter.disabled"
            />
            <Input
              v-model.number="filterValues[`${filter.key}_max`]"
              type="number"
              placeholder="Max"
              :disabled="filter.disabled"
            />
          </div>
          
          <!-- Custom Filter Slot -->
          <slot
            v-else-if="filter.type === 'custom'"
            :name="`filter-${filter.key}`"
            :value="filterValues[filter.key]"
            :filter="filter"
            :update="(val: any) => filterValues[filter.key] = val"
          />
        </div>
      </div>
    </div>

    <!-- Actions Section -->
    <div v-if="showActions" class="filter-actions">
      <div class="filter-actions-left">
        <slot name="actions-left" />
      </div>
      <div class="filter-actions-right">
        <Button
          v-if="showClearButton"
          variant="outline"
          size="sm"
          @click="clearFilters"
          :disabled="!hasActiveFilters"
        >
          <Icon name="mdi-filter-remove" size="16" class="mr-1" />
          Clear
        </Button>
        <Button
          v-if="showApplyButton"
          variant="default"
          size="sm"
          @click="applyFilters"
          :disabled="loading"
        >
          <Icon name="mdi-check" size="16" class="mr-1" />
          Apply Filters
        </Button>
        <slot name="actions-right" />
      </div>
    </div>

    <!-- Active Filters Display -->
    <div v-if="showActiveFilters && activeFiltersList.length > 0" class="active-filters">
      <span class="text-sm text-muted-foreground mr-2">Active filters:</span>
      <div class="flex flex-wrap gap-2">
        <Chip
          v-for="activeFilter in activeFiltersList"
          :key="activeFilter.key"
          size="small"
          variant="secondary"
          closable
          @close="removeFilter(activeFilter.key)"
        >
          {{ activeFilter.label }}: {{ activeFilter.displayValue }}
        </Chip>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Input from '~/components/ui/Input.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Select from '~/components/ui/Select.vue'
import Checkbox from '~/components/ui/Checkbox.vue'
import Switch from '~/components/ui/Switch.vue'
import Chip from '~/components/ui/Chip.vue'
import DatePicker from '~/components/ui/DatePicker.vue'
import DropdownMultiSelect from '../DropdownMultiSelect.vue'

// Filter interface
interface Filter {
  key: string
  label?: string
  type: 'text' | 'select' | 'multiselect' | 'date' | 'daterange' | 'checkbox' | 'switch' | 'numberrange' | 'custom'
  placeholder?: string
  options?: any[]
  required?: boolean
  disabled?: boolean
  class?: string
  checkboxLabel?: string
  switchLabel?: string
  dateType?: 'date' | 'month' | 'year'
  defaultValue?: any
}

// Props
const props = withDefaults(defineProps<{
  filters?: Filter[]
  modelValue?: Record<string, any>
  
  // Search
  searchable?: boolean
  searchQuery?: string
  searchPlaceholder?: string
  showSearchButton?: boolean
  
  // UI
  loading?: boolean
  showActions?: boolean
  showApplyButton?: boolean
  showClearButton?: boolean
  showActiveFilters?: boolean
  autoApply?: boolean
  
  // Layout
  layout?: 'horizontal' | 'vertical' | 'grid'
  columns?: number
}>(), {
  filters: () => [],
  modelValue: () => ({}),
  searchable: true,
  searchPlaceholder: 'Search...',
  showSearchButton: false,
  loading: false,
  showActions: true,
  showApplyButton: true,
  showClearButton: true,
  showActiveFilters: false,
  autoApply: false,
  layout: 'horizontal',
  columns: 4
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: Record<string, any>]
  'update:searchQuery': [value: string]
  'apply': [filters: Record<string, any>, search: string]
  'clear': []
  'change': [filters: Record<string, any>]
}>()

// State
const internalSearchQuery = ref(props.searchQuery || '')
const filterValues = ref<Record<string, any>>({ ...props.modelValue })

// Initialize default values
props.filters.forEach(filter => {
  if (filter.defaultValue !== undefined && filterValues.value[filter.key] === undefined) {
    filterValues.value[filter.key] = filter.defaultValue
  }
})

// Computed
const filtersGridClass = computed(() => {
  if (props.layout === 'vertical') {
    return 'flex flex-col space-y-4'
  } else if (props.layout === 'grid') {
    return `grid grid-cols-1 md:grid-cols-${props.columns} gap-4`
  } else {
    return 'flex flex-wrap gap-4'
  }
})

const hasActiveFilters = computed(() => {
  return Object.keys(filterValues.value).some(key => {
    const value = filterValues.value[key]
    return value !== undefined && value !== null && value !== '' && 
           (Array.isArray(value) ? value.length > 0 : true)
  })
})

const activeFiltersList = computed(() => {
  const active: any[] = []
  
  Object.keys(filterValues.value).forEach(key => {
    const value = filterValues.value[key]
    if (value !== undefined && value !== null && value !== '' && 
        (Array.isArray(value) ? value.length > 0 : true)) {
      const filter = props.filters.find(f => f.key === key)
      if (filter) {
        active.push({
          key,
          label: filter.label || key,
          value,
          displayValue: formatFilterValue(value, filter)
        })
      }
    }
  })
  
  return active
})

// Methods
function formatFilterValue(value: any, filter: Filter): string {
  if (Array.isArray(value)) {
    return value.join(', ')
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }
  if (filter.type === 'select' && filter.options) {
    const option = filter.options.find(o => o.value === value)
    return option ? option.label || option.text || value : value
  }
  return value.toString()
}

function applyFilters() {
  emit('update:modelValue', filterValues.value)
  emit('update:searchQuery', internalSearchQuery.value)
  emit('apply', filterValues.value, internalSearchQuery.value)
}

function clearFilters() {
  filterValues.value = {}
  internalSearchQuery.value = ''
  
  // Reset to default values
  props.filters.forEach(filter => {
    if (filter.defaultValue !== undefined) {
      filterValues.value[filter.key] = filter.defaultValue
    }
  })
  
  emit('update:modelValue', filterValues.value)
  emit('update:searchQuery', '')
  emit('clear')
  
  if (props.autoApply) {
    applyFilters()
  }
}

function removeFilter(key: string) {
  delete filterValues.value[key]
  
  if (props.autoApply) {
    applyFilters()
  }
}

// Watch for changes
watch(() => props.modelValue, (newVal) => {
  filterValues.value = { ...newVal }
}, { deep: true })

watch(() => props.searchQuery, (newVal) => {
  internalSearchQuery.value = newVal || ''
})

// Auto-apply on change if enabled
if (props.autoApply) {
  watch(filterValues, () => {
    applyFilters()
  }, { deep: true })
  
  watch(internalSearchQuery, () => {
    applyFilters()
  })
}
</script>

<style scoped>
.search-filter-panel {
  @apply w-full space-y-4;
}

.search-section {
  @apply w-full;
}

.search-input-wrapper {
  @apply flex gap-2;
}

.filters-section {
  @apply w-full;
}

.filter-item {
  @apply flex flex-col gap-1;
}

.filter-label {
  @apply text-sm font-medium text-muted-foreground;
}

.filter-actions {
  @apply flex items-center justify-between pt-4 border-t border-border;
}

.filter-actions-left,
.filter-actions-right {
  @apply flex items-center gap-2;
}

.active-filters {
  @apply flex items-center flex-wrap pt-4 border-t border-border;
}
</style>