<template>
  <div class="base-data-table">
    <!-- Table Header with Title and Actions -->
    <div v-if="title || $slots['header-actions']" class="table-header">
      <div class="table-title">
        <Icon v-if="headerIcon" :name="headerIcon" size="16" class="mr-2" />
        <span v-if="title">{{ title }}</span>
        <Chip v-if="selectedCount > 0" size="small" variant="secondary" class="ml-2">
          {{ selectedCount }} selected
        </Chip>
      </div>
      <div class="table-actions">
        <slot name="header-actions">
          <Button
            v-if="refreshable"
            variant="ghost"
            size="sm"
            @click="$emit('refresh')"
            class="hover-lift"
            :disabled="loading"
          >
            <Icon :name="loading ? 'mdi-loading' : 'mdi-refresh'" size="16" class="mr-1" :class="loading && 'animate-spin'" />
            {{ loading ? 'Loading' : 'Refresh' }}
          </Button>
        </slot>
      </div>
    </div>

    <!-- Search and Filters Section -->
    <div v-if="searchable || $slots.filters" class="search-filters-section">
      <div v-if="searchable" class="search-wrapper">
        <slot name="search">
          <Input
            v-model="internalSearchQuery"
            :placeholder="searchPlaceholder"
            class="w-full"
            @keyup.enter="handleSearch"
          >
            <template #prepend>
              <Icon name="mdi-magnify" size="16" />
            </template>
          </Input>
        </slot>
      </div>
      <div v-if="$slots.filters" class="filters-wrapper">
        <slot name="filters" />
      </div>
    </div>

    <!-- Stats Bar -->
    <div v-if="$slots.stats && totalItems > 0" class="stats-toolbar">
      <slot name="stats" :items="processedData" />
    </div>

    <Divider v-if="title || searchable || $slots.filters || $slots.stats" />

    <!-- Loading State -->
    <div v-if="loading && !data.length" class="loading-state">
      <slot name="loading">
        <div class="p-8">
          <div v-for="i in skeletonRows" :key="i" class="skeleton-row mb-2">
            <div class="h-12 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>
      </slot>
    </div>

    <!-- Empty State -->
    <div v-else-if="!loading && processedData.length === 0" class="empty-state">
      <slot name="empty">
        <div class="text-center py-12">
          <Icon :name="emptyIcon" size="48" class="text-muted-foreground mx-auto mb-4" />
          <p class="text-muted-foreground mb-4">{{ emptyMessage }}</p>
          <slot name="empty-action">
            <Button v-if="refreshable" variant="outline" size="sm" @click="$emit('refresh')">
              Try Again
            </Button>
          </slot>
        </div>
      </slot>
    </div>

    <!-- Data Table -->
    <div v-else class="table-container overflow-x-auto">
      <table class="w-full">
        <thead class="bg-muted/30 border-b border-border">
          <tr>
            <!-- Selection Column -->
            <th v-if="selectable" class="w-12 text-left py-3 px-4">
              <Checkbox
                :modelValue="allSelected"
                @update:modelValue="toggleAllSelection"
                size="small"
              />
            </th>
            
            <!-- Expandable Column -->
            <th v-if="expandable" class="w-12"></th>
            
            <!-- Data Columns -->
            <th
              v-for="column in columns"
              :key="column.key"
              :class="[
                'py-3 px-4 font-medium text-sm text-muted-foreground',
                column.align === 'center' ? 'text-center' : column.align === 'right' ? 'text-right' : 'text-left',
                column.sortable && 'cursor-pointer hover:bg-muted/50',
                column.width && `w-[${column.width}]`
              ]"
              @click="column.sortable ? handleSort(column.key) : null"
            >
              <div class="flex items-center" :class="column.align === 'right' && 'justify-end'">
                <span>{{ column.title }}</span>
                <div v-if="column.sortable" class="ml-1 flex flex-col">
                  <Icon 
                    name="mdi-chevron-up" 
                    size="12" 
                    :class="sortBy === column.key && sortOrder === 'asc' ? 'text-primary' : 'text-muted-foreground/50'"
                  />
                  <Icon 
                    name="mdi-chevron-down" 
                    size="12" 
                    :class="sortBy === column.key && sortOrder === 'desc' ? 'text-primary' : 'text-muted-foreground/50'"
                    class="-mt-1"
                  />
                </div>
              </div>
            </th>
            
            <!-- Actions Column -->
            <th v-if="$slots.actions" class="w-20 text-right py-3 px-4 font-medium text-sm text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        
        <tbody>
          <template v-for="(item, index) in paginatedData" :key="getItemKey(item, index)">
            <!-- Main Row -->
            <tr
              :class="[
                'border-b border-border/30 hover:bg-muted/30 transition-colors',
                isSelected(item) && 'bg-muted/30',
                clickable && 'cursor-pointer'
              ]"
              @click="handleRowClick(item, index)"
              @contextmenu.prevent="handleRowContextMenu($event, item, index)"
            >
              <!-- Selection Cell -->
              <td v-if="selectable" class="py-3 px-4">
                <Checkbox
                  :modelValue="isSelected(item)"
                  @update:modelValue="toggleSelection(item)"
                  @click.stop
                />
              </td>
              
              <!-- Expandable Cell -->
              <td v-if="expandable" class="py-3 px-4">
                <Button
                  variant="ghost"
                  size="sm"
                  class="h-6 w-6 p-0"
                  @click.stop="toggleExpansion(item)"
                >
                  <Icon 
                    :name="isExpanded(item) ? 'mdi-chevron-down' : 'mdi-chevron-right'"
                    size="16"
                    class="transition-transform duration-200"
                    :class="isExpanded(item) && 'rotate-0'"
                  />
                </Button>
              </td>
              
              <!-- Data Cells -->
              <td
                v-for="column in columns"
                :key="column.key"
                :class="[
                  'py-3 px-4',
                  column.align === 'center' ? 'text-center' : column.align === 'right' ? 'text-right' : 'text-left'
                ]"
              >
                <slot :name="`item.${column.key}`" :item="item" :value="getNestedValue(item, column.key)" :index="index">
                  {{ formatValue(getNestedValue(item, column.key), column) }}
                </slot>
              </td>
              
              <!-- Actions Cell -->
              <td v-if="$slots.actions" class="py-3 px-4 text-right">
                <slot name="actions" :item="item" :index="index" />
              </td>
            </tr>
            
            <!-- Expansion Row -->
            <tr v-if="expandable && isExpanded(item)" :key="`${getItemKey(item, index)}-expansion`">
              <td :colspan="totalColumns" class="p-0">
                <div class="bg-muted/10 border-b border-border/30">
                  <div class="p-4">
                    <slot name="expansion" :item="item" :index="index">
                      <pre class="text-xs overflow-x-auto">{{ JSON.stringify(item, null, 2) }}</pre>
                    </slot>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="paginate && totalPages > 1" class="pagination-wrapper p-4 border-t border-border/50">
      <div class="flex items-center justify-between">
        <p class="text-sm text-muted-foreground">
          Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ processedData.length }} results
        </p>
        <div class="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            @click="currentPage--"
            :disabled="currentPage === 1"
          >
            <Icon name="mdi-chevron-left" size="16" />
          </Button>
          
          <div class="flex items-center gap-1">
            <Button
              v-for="page in visiblePages"
              :key="page"
              variant="outline"
              size="sm"
              @click="currentPage = page"
              :class="currentPage === page && 'bg-primary text-primary-foreground'"
            >
              {{ page }}
            </Button>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            @click="currentPage++"
            :disabled="currentPage === totalPages"
          >
            <Icon name="mdi-chevron-right" size="16" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { get } from 'lodash-es'

// Import UI components
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import Checkbox from '~/components/ui/Checkbox.vue'
import Chip from '~/components/ui/Chip.vue'
import Divider from '~/components/ui/Divider.vue'

// Define column interface
interface Column {
  key: string
  title: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  width?: string
  formatter?: (value: any) => string
}

// Props
const props = withDefaults(defineProps<{
  // Data
  data: any[]
  columns: Column[]
  itemKey?: string | ((item: any) => string)
  
  // Features
  loading?: boolean
  selectable?: boolean
  expandable?: boolean
  searchable?: boolean
  paginate?: boolean
  refreshable?: boolean
  clickable?: boolean
  
  // Selection
  modelValue?: any[] // v-model for selected items
  
  // Search
  searchQuery?: string
  searchPlaceholder?: string
  searchKeys?: string[] // Keys to search in
  externalSearch?: boolean // If true, emit search event instead of internal filtering
  
  // Pagination
  pageSize?: number
  
  // UI
  title?: string
  headerIcon?: string
  emptyMessage?: string
  emptyIcon?: string
  skeletonRows?: number
}>(), {
  itemKey: 'id',
  loading: false,
  selectable: false,
  expandable: false,
  searchable: false,
  paginate: true,
  refreshable: true,
  clickable: false,
  searchPlaceholder: 'Search...',
  searchKeys: () => [],
  externalSearch: false,
  pageSize: 10,
  emptyMessage: 'No data available',
  emptyIcon: 'mdi-magnify',
  skeletonRows: 5
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: any[]]
  'refresh': []
  'search': [query: string]
  'row-click': [item: any, index: number]
  'row-context-menu': [event: MouseEvent, item: any, index: number]
  'sort': [key: string, order: 'asc' | 'desc']
}>()

// State
const internalSearchQuery = ref(props.searchQuery || '')
const currentPage = ref(1)
const sortBy = ref<string | null>(null)
const sortOrder = ref<'asc' | 'desc'>('asc')
const expandedItems = ref<Set<any>>(new Set())
const internalSelected = ref<any[]>(props.modelValue || [])

// Watch for external selected changes
watch(() => props.modelValue, (newVal) => {
  internalSelected.value = newVal || []
})

// Computed
const selectedCount = computed(() => internalSelected.value.length)

const totalColumns = computed(() => {
  let count = props.columns.length
  if (props.selectable) count++
  if (props.expandable) count++
  if (props.$slots.actions) count++
  return count
})

const totalItems = computed(() => props.data.length)

// Process data (filter and sort)
const processedData = computed(() => {
  let result = [...props.data]
  
  // Apply search filter if not external
  if (props.searchable && !props.externalSearch && internalSearchQuery.value) {
    const query = internalSearchQuery.value.toLowerCase()
    result = result.filter(item => {
      if (props.searchKeys.length > 0) {
        // Search in specified keys
        return props.searchKeys.some(key => {
          const value = getNestedValue(item, key)
          return value && value.toString().toLowerCase().includes(query)
        })
      } else {
        // Search in all string values
        return Object.values(item).some(value => 
          value && value.toString().toLowerCase().includes(query)
        )
      }
    })
  }
  
  // Apply sorting
  if (sortBy.value) {
    result.sort((a, b) => {
      const aVal = getNestedValue(a, sortBy.value!)
      const bVal = getNestedValue(b, sortBy.value!)
      
      if (aVal === bVal) return 0
      
      const comparison = aVal > bVal ? 1 : -1
      return sortOrder.value === 'asc' ? comparison : -comparison
    })
  }
  
  return result
})

// Pagination
const totalPages = computed(() => {
  if (!props.paginate) return 1
  return Math.ceil(processedData.value.length / props.pageSize)
})

const startIndex = computed(() => {
  if (!props.paginate) return 0
  return (currentPage.value - 1) * props.pageSize
})

const endIndex = computed(() => {
  if (!props.paginate) return processedData.value.length
  return Math.min(startIndex.value + props.pageSize, processedData.value.length)
})

const paginatedData = computed(() => {
  if (!props.paginate) return processedData.value
  return processedData.value.slice(startIndex.value, endIndex.value)
})

const visiblePages = computed(() => {
  const pages: number[] = []
  const maxVisible = 5
  const halfVisible = Math.floor(maxVisible / 2)
  
  let start = Math.max(1, currentPage.value - halfVisible)
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

const allSelected = computed(() => {
  if (processedData.value.length === 0) return false
  return processedData.value.every(item => isSelected(item))
})

// Methods
function getItemKey(item: any, index: number): string {
  if (typeof props.itemKey === 'function') {
    return props.itemKey(item)
  }
  return item[props.itemKey] || index.toString()
}

function getNestedValue(obj: any, path: string): any {
  return get(obj, path)
}

function formatValue(value: any, column: Column): string {
  if (column.formatter) {
    return column.formatter(value)
  }
  if (value === null || value === undefined) {
    return '-'
  }
  return value.toString()
}

function handleSort(key: string) {
  if (sortBy.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = key
    sortOrder.value = 'asc'
  }
  emit('sort', key, sortOrder.value)
}

function handleSearch() {
  if (props.externalSearch) {
    emit('search', internalSearchQuery.value)
  }
  // Reset to first page when searching
  currentPage.value = 1
}

function isSelected(item: any): boolean {
  const key = getItemKey(item, 0)
  return internalSelected.value.some(selected => getItemKey(selected, 0) === key)
}

function toggleSelection(item: any) {
  const key = getItemKey(item, 0)
  const index = internalSelected.value.findIndex(selected => getItemKey(selected, 0) === key)
  
  if (index > -1) {
    internalSelected.value.splice(index, 1)
  } else {
    internalSelected.value.push(item)
  }
  
  emit('update:modelValue', internalSelected.value)
}

function toggleAllSelection(value: boolean) {
  if (value) {
    internalSelected.value = [...processedData.value]
  } else {
    internalSelected.value = []
  }
  emit('update:modelValue', internalSelected.value)
}

function isExpanded(item: any): boolean {
  const key = getItemKey(item, 0)
  return expandedItems.value.has(key)
}

function toggleExpansion(item: any) {
  const key = getItemKey(item, 0)
  if (expandedItems.value.has(key)) {
    expandedItems.value.delete(key)
  } else {
    expandedItems.value.add(key)
  }
}

function handleRowClick(item: any, index: number) {
  if (props.clickable) {
    emit('row-click', item, index)
  }
}

function handleRowContextMenu(event: MouseEvent, item: any, index: number) {
  emit('row-context-menu', event, item, index)
}

// Reset page when data changes
watch(() => props.data, () => {
  currentPage.value = 1
})

// Update search query from prop
watch(() => props.searchQuery, (newVal) => {
  internalSearchQuery.value = newVal || ''
})
</script>

<style scoped>
.base-data-table {
  @apply w-full;
}

.table-header {
  @apply flex items-center justify-between p-4;
}

.table-title {
  @apply flex items-center font-semibold text-lg;
}

.table-actions {
  @apply flex items-center gap-2;
}

.search-filters-section {
  @apply px-4 pb-4 space-y-4;
}

.stats-toolbar {
  @apply px-4 pb-4 flex items-center gap-2;
}

.loading-state,
.empty-state {
  @apply w-full;
}

.table-container {
  @apply w-full;
}

.hover-lift {
  @apply transition-all duration-200 hover:-translate-y-0.5;
}

.skeleton-row {
  @apply w-full;
}
</style>