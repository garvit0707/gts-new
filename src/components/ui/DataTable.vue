<template>
  <div v-if="separateHeader && showHeader">
    <Card class="p-3 mb-2">
      <div class="flex items-center gap-4">
        <!-- Icon Badge -->
        <div class="p-3 rounded-xl relative bg-primary dark:bg-gray-900  flex items-center justify-center h-12 w-12">
          <Icon :name="headerIcon" size="24"
            class="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2  text-accent-foreground" />
        </div>
        <!-- Header Text -->
        <div>
          <h1 class="text-xl font-semibold text-accent-background tracking-tight">
            {{ title }} </h1>
          <span v-if="subTitle.length > 0" class="text-sm text-muted-foreground">
            {{ subTitle }}
          </span>
        </div>
        <!-- Spacer -->
        <div class="flex-1"></div>
        <!-- Actions -->
        <div class="flex items-center gap-3">
          <!-- Refresh Button -->
          <Button v-if="showRefreshButton" variant="ghost" size="sm" @click="$emit('refresh')" class="hover-lift">
            <Icon name="refresh" size="18" :class="{ 'animate-spin': loading }" class="text-accent-foreground" />
          </Button>
        </div>
      </div>
    </Card>
  </div>

  <div class="data-table-wrapper" v-bind="attrs" :class="tableClass">
    <!-- HALO Table Header -->
    <div v-if="showHeader && !separateHeader" class="table-header">
      <div class="flex items-center leading-none text-accent-background">
        <Icon :name="headerIcon" size="18" class="mr-2" />
        <div class="flex items-start leading-none flex-col ">
          <div class="flex items-center justify-start">
            <span class="text-xl">{{ title }}</span>
            <Chip v-if="selectedCount > 0" size="small" variant="secondary" class="ml-2">
              {{ selectedCount }} selected
            </Chip>
            <Badge v-if="totalLength && totalLength > 0" variant="tonal" class="ml-2">{{ totalLength }}</Badge>
          </div>
          <p v-if="subTitle && subTitle.length>0" class="text-sm">{{ subTitle }}</p>
        </div>
      </div>
      <div class="table-actions">
        <Button v-if="showRefreshButton && loading" variant="ghost" size="sm" disabled class="opacity-50">
          <Icon name="mdi-loading" size="16" class="mr-1 animate-spin" />
          Loading
        </Button>
        <Button v-else-if="showRefreshButton" variant="ghost" size="sm" @click="$emit('refresh')" class="hover-lift">
          <Icon name="refresh" size="16" class="mr-1" />
          Refresh
        </Button>
        <Button v-if="exportable" variant="ghost" size="sm" @click="exportData" class="hover-lift">
          <Icon name="download" size="16" class="mr-1" />
          Export
        </Button>
        <Button v-if="importable" variant="ghost" size="sm" @click="$emit('import')" class="hover-lift">
          <Icon name="upload" size="16" class="mr-1" />
          Import
        </Button>
        <slot name="header-actions" />
      </div>
    </div>

    <!-- Search Section -->
    <div v-if="searchable" class="search-section px-4">
      <!-- Use HaloSearchInput if history key is provided -->
      <HaloSearchInput v-if="searchHistoryKey" v-model="searchQuery" :placeholder="searchPlaceholder"
        :history-key="searchHistoryKey" :loading="loading" @search-started="emit('search-started')"
        @search-ended="emit('search-ended')" @search-submit="handleSearchSubmit" @search-clear="emit('search-clear')" />
      <!-- Fallback to basic Input -->
      <Input v-else v-model="searchQuery" :placeholder="searchPlaceholder" class="w-full"
        @keyup.enter="handleSearchSubmit(searchQuery)">
      <template #prepend>
        <Icon name="mdi-magnify" size="16" />
      </template>
      </Input>
    </div>

    <!-- Stats Toolbar Slot -->
    <div v-if="$slots.stats && totalItems > 0" class="stats-toolbar ">
      <slot name="stats" :items="filteredItems" />
    </div>
    <Divider v-if="showHeader && searchable && ($slots.stats && totalItems > 0)" />

    <!-- Enhanced Loading State -->
    <HaloTableSkeleton v-if="loading" :rows="skeletonRows" :columns="headers.length"
      :animated="loadingType !== 'spinner'" :shimmer="loadingType === 'shimmer'" :show-header="false"
      :show-pagination="true" :selectable="selectable" />

    <!-- Empty State -->
    <div v-else-if="filteredItems.length === 0" class="flex flex-col items-center justify-center py-12">
      <svg class="w-12 h-12 text-muted-foreground mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="9" y1="3" x2="9" y2="21"></line>
        <line x1="15" y1="3" x2="15" y2="21"></line>
        <line x1="3" y1="9" x2="21" y2="9"></line>
        <line x1="3" y1="15" x2="21" y2="15"></line>
      </svg>
      <p class="text-sm text-muted-foreground">
        {{ searchQuery ? 'No results found' : 'No data available' }}
      </p>
    </div>

    <!-- Data Table -->
    <Table v-else class="px-3">
      <TableHeader>
        <TableRow>
          <!-- Selection Column -->
          <TableHead v-if="selectable" class="w-12">
            <Checkbox :modelValue="allSelected" @update:modelValue="toggleAllSelection" size="small" hideDetails />
          </TableHead>

          <!-- Header Columns -->
          <TableHead v-for="header in headers" :key="header.key" :class="[
            header.align === 'center' ? 'text-center' : header.align === 'right' ? 'text-right' : 'text-left',
            header.sortable ? 'cursor-pointer hover:bg-muted/50' : '',
            header.width ? `w-[${header.width}]` : ''
          ]" @click="header.sortable ?handleSort(header.key) : null">
            <div class="flex items-center space-x-1">
              <span>{{ header.title }}</span>
              <div v-if="header.sortable" class="flex flex-col">
                <svg :class="['w-3 h-3', getSortIcon(header.key) === 'asc' ? 'text-primary' : 'text-muted-foreground']"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="18,15 12,9 6,15"></polyline>
                </svg>
                <svg
                  :class="['w-3 h-3 -mt-1', getSortIcon(header.key) === 'desc' ? 'text-primary' : 'text-muted-foreground']"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="6,9 12,15 18,9"></polyline>
                </svg>
              </div>
            </div>
          </TableHead>

          <!-- Actions Column -->
          <TableHead v-if="$slots.actions" class="w-20 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        <template v-for="(item, index) in paginatedItems" :key="getItemKey(item, index)">
          <!-- Main Table Row -->
          <template v-if="$slots.item">
            <!-- Custom row slot - supports HaloCopyField and complex layouts -->
            <slot name="item" :item="item" :index="index" :isSelected="selectedItems.includes(getItemKey(item, index))"
              :toggleSelect="() => toggleItemSelection(getItemKey(item, index))" :isExpanded="expandedRows[index]"
              :toggleExpansion="() => handleRowClick(item, index)" />
          </template>
          <template v-else>
            <!-- Default row rendering -->
            <TableRow :class="[
              { 'bg-muted/30': selectedItems.includes(getItemKey(item, index)) },
              'hover:bg-muted/50 table-row-hover'
            ]" @click="handleRowClick(item, index)" @contextmenu="handleRowContextMenu($event, item, index)">
              <!-- Selection Column -->
              <TableCell v-if="selectable" class="compact-cell">
                <Checkbox :modelValue="selectedItems.includes(getItemKey(item, index))"
                  @update:modelValue="toggleItemSelection(getItemKey(item, index))" @click.stop size="small"
                  hideDetails />
              </TableCell>

              <!-- Data Columns -->
              <TableCell v-for="header in headers" :key="header.key" :class="[
                'compact-cell',
                header.align === 'center' ? 'text-center' : header.align === 'right' ? 'text-right' : 'text-left'
              ]">
                <slot :name="`item.${header.key}`" :item="item" :value="getNestedValue(item, header.key)"
                  :index="index">
                  <span v-if="header.format">
                    {{ header.format(getNestedValue(item, header.key), item) }}
                  </span>
                  <span v-else>
                    {{ getNestedValue(item, header.key) }}
                  </span>
                </slot>
              </TableCell>

              <!-- Actions Column -->
              <TableCell v-if="$slots.actions" class="compact-cell text-right">
                <slot name="actions" :item="item" :index="index" />
              </TableCell>
            </TableRow>
          </template>

          <!-- Expansion Row -->
          <TableRow v-if="expandedRows[index]" class="expansion-row">
            <TableCell :colspan="getColspan()" class="p-4">
              <div class="expansion-content">
                <slot name="expansion" :item="item" :index="index" :expanded="expandedRows[index]">
                  <pre class="text-xs overflow-x-auto">{{ JSON.stringify(item, null, 2) }}</pre>
                </slot>
              </div>
            </TableCell>
          </TableRow>
        </template>
      </TableBody>
    </Table>

    <!-- Pagination -->
    <div v-if="paginated && totalPages > 1" class="flex items-center justify-between p-4 border-t border-border">
      <div class="text-sm text-muted-foreground">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of
        {{ totalItems }} entries
      </div>

      <div class="flex items-center space-x-2">
        <Button variant="default" size="sm" :disabled="currentPage === 1"
          @click="currentPage = Math.max(1, currentPage - 1)">
          < </Button>

            <div class="flex items-center space-x-1">
              <Button v-for="page in visiblePages" :key="page" :variant="page === currentPage ? 'default' : 'outline'"
                :class="page === currentPage ? 'opacity-100' : ''" size="sm" @click="currentPage = page"
                class="w-8 h-8 p-0">
                {{ page }}
              </Button>
            </div>

            <Button variant="default" size="sm" :disabled="currentPage === totalPages"
              @click="currentPage = Math.min(totalPages, currentPage + 1)">
              >
            </Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, useSlots, useAttrs } from 'vue'
import { cn } from '~/lib/utils'
import { DateTime } from 'luxon'
import Table from './Table.vue'
import TableHeader from './TableHeader.vue'
import TableRow from './TableRow.vue'
import TableHead from './TableHead.vue'
import TableBody from './TableBody.vue'
import TableCell from './TableCell.vue'
import Button from './Button.vue'
import Input from './Input.vue'
import Badge from './Badge.vue'
import Icon from './Icon.vue'
import Chip from './Chip.vue'
import Divider from './Divider.vue'
import Checkbox from './Checkbox.vue'
import HaloSearchInput from './HaloSearchInput.vue'
import HaloTableSkeleton from './HaloTableSkeleton.vue'
import Card from './Card.vue'
import { useToast } from '~/composables/useToast'

// Disable automatic attribute inheritance since we have multiple root nodes
defineOptions({
  inheritAttrs: false
})

const attrs = useAttrs()

interface Header {
  key: string
  title: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  width?: string
  format?: (value: any, item: any) => string
}

interface Props {
  items: any[]
  headers: Header[]
  title?: string
  loading?: boolean
  searchable?: boolean
  selectable?: boolean
  paginated?: boolean
  itemsPerPage?: number
  showHeader?: boolean
  subTitle?: string
  separateHeader?: boolean
  itemKey?: string
  exportable?: boolean
  importable?: boolean
  exportType?: 'csv' | 'json'
  // HALO Design Props
  headerIcon?: string
  totalLength?: number
  expandable?: boolean
  selected?: any[]
  // Enhanced Search Props
  searchHistoryKey?: string
  searchPlaceholder?: string
  searchValue?: string
  externalSearch?: boolean
  // Enhanced Loading Props
  loadingType?: 'skeleton' | 'spinner' | 'shimmer'
  skeletonRows?: number
  // Header Controls Props
  showRefreshButton?: boolean,
  tableClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  headers: () => [],
  title: 'Items',
  subTitle: '',
  loading: false,
  searchable: true,
  selectable: false,
  paginated: true,
  itemsPerPage: 10,
  totalLength: 0,
  showHeader: true,
  separateHeader: false,
  itemKey: 'id',
  exportable: false,
  importable: false,
  exportType: 'csv', // added exportType prop with default 'csv'
  // HALO Design Defaults
  headerIcon: 'mdi-table',
  expandable: false,
  selected: () => [],
  // Enhanced Search Defaults
  searchHistoryKey: '',
  searchPlaceholder: 'Search...',
  searchValue: '',
  externalSearch: false,
  // Enhanced Loading Defaults
  loadingType: 'skeleton',
  skeletonRows: 5,
  // Header Controls Defaults
  showRefreshButton: true,
  tableClass: 'bg-card'
})

const toast = useToast()

const slots = useSlots()

const emit = defineEmits<{
  'update:selected': [items: any[]]
  'item-click': [item: any, index: number]
  'contextmenu': [event: MouseEvent, item: any, index: number]
  'refresh': []
  'import': []
  'search-started': []
  'search-ended': []
  'search-submit': [query: string]
  'search-clear': []
  'row-expanded': [data: { item: any, index: number, expanded: boolean }]
}>()

// State
const searchQuery = ref(props.searchValue || '')
const currentPage = ref(1)
const sortBy = ref<string | null>(null)
const sortDesc = ref(false)
const selectedItems = ref<(string | number)[]>([])
const expandedRows = ref<Record<number, boolean>>({})

// Computed
const filteredItems = computed(() => {
  let items = [...props.items]

  // Apply search filter only if not using external search
  if (searchQuery.value && props.searchable && !props.externalSearch) {
    const query = searchQuery.value.toLowerCase()
    items = items.filter(item =>
      props.headers.some(header =>
        String(getNestedValue(item, header.key)).toLowerCase().includes(query)
      )
    )
  }

  // Apply sorting
  if (sortBy.value) {
    items.sort((a, b) => {
      const aVal = getNestedValue(a, sortBy.value!)
      const bVal = getNestedValue(b, sortBy.value!)

      let comparison = 0
      if (aVal < bVal) comparison = -1
      if (aVal > bVal) comparison = 1

      return sortDesc.value ? -comparison : comparison
    })
  }

  return items
})

const totalItems = computed(() => filteredItems.value.length)

const totalPages = computed(() => {
  if (!props.paginated) return 1
  return Math.ceil(totalItems.value / props.itemsPerPage)
})

const paginatedItems = computed(() => {
  if (!props.paginated) return filteredItems.value

  const start = (currentPage.value - 1) * props.itemsPerPage
  const end = start + props.itemsPerPage
  return filteredItems.value.slice(start, end)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  const halfVisible = Math.floor(maxVisible / 2)

  let start = Math.max(1, currentPage.value - halfVisible)
  let end = Math.min(totalPages.value, start + maxVisible - 1)

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

const allSelected = computed(() => {
  return paginatedItems.value.length > 0 &&
    paginatedItems.value.every(item =>
      selectedItems.value.includes(getItemKey(item, 0))
    )
})

// HALO Design Computed Properties
const selectedCount = computed(() => selectedItems.value.length)

const getColspan = () => {
  let count = props.headers.length
  if (props.selectable) count++
  if (slots.actions) count++
  return count
}

// Methods
const getNestedValue = (obj: any, path: string) => {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

const getItemKey = (item: any, index: number) => {
  return getNestedValue(item, props.itemKey) || index
}

const handleSort = (key: string) => {
  if (sortBy.value === key) {
    sortDesc.value = !sortDesc.value
  } else {
    sortBy.value = key
    sortDesc.value = false
  }
}
watch(filteredItems, (newValue) => {
  currentPage.value = 1
})

const getSortIcon = (key: string) => {
  if (sortBy.value !== key) return null
  return sortDesc.value ? 'desc' : 'asc'
}

const toggleItemSelection = (key: string | number) => {
  const index = selectedItems.value.indexOf(key)
  if (index > -1) {
    selectedItems.value.splice(index, 1)
  } else {
    selectedItems.value.push(key)
  }

  // Don't emit here - let the watcher handle it to avoid loops
}

const toggleAllSelection = () => {
  if (allSelected.value) {
    // Deselect all current page items
    paginatedItems.value.forEach(item => {
      const key = getItemKey(item, 0)
      const index = selectedItems.value.indexOf(key)
      if (index > -1) {
        selectedItems.value.splice(index, 1)
      }
    })
  } else {
    // Select all current page items
    paginatedItems.value.forEach(item => {
      const key = getItemKey(item, 0)
      if (!selectedItems.value.includes(key)) {
        selectedItems.value.push(key)
      }
    })
  }

  // Don't emit here - let the watcher handle it to avoid loops
}

// HALO Design Methods
const handleRowClick = (item: any, index: number) => {
  if (props.expandable) {
    expandedRows.value[index] = !expandedRows.value[index]
    emit('row-expanded', { item, index, expanded: expandedRows.value[index] })
  }
  emit('item-click', item, index)
}

const handleSearchSubmit = (query: string) => {
  emit('search-submit', query)
}

const handleRowContextMenu = (event: MouseEvent, item: any, index: number) => {
  emit('contextmenu', event, item, index)
}

// Watch for search query changes to reset pagination
watch(searchQuery, () => {
  currentPage.value = 1
})

// Watch for external search value changes
watch(() => props.searchValue, (newValue) => {
  searchQuery.value = newValue || ''
})

// Watch for external selected changes (v-model support)
watch(() => props.selected, (newSelected) => {
  if (newSelected) {
    const newKeys = newSelected.map(item => getItemKey(item, 0))
    // Only update if the keys are actually different to avoid loops
    if (JSON.stringify(newKeys) !== JSON.stringify(selectedItems.value)) {
      selectedItems.value = newKeys
    }
  }
}, { immediate: true })

// Watch for internal selection changes and emit
watch(selectedItems, (newSelection) => {
  const selected = props.items.filter(item =>
    newSelection.includes(getItemKey(item, 0))
  )
  // Only emit if selection actually changed to avoid loops
  const currentKeys = (props.selected || []).map(item => getItemKey(item, 0))
  if (JSON.stringify(newSelection) !== JSON.stringify(currentKeys)) {
    emit('update:selected', selected)
  }
})

const exportData = () => {
  if (filteredItems.value.length === 0) return

  if (props.exportType === 'json') {
    // Export JSON
    const json = JSON.stringify(filteredItems.value, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${props.title.replace(/\s+/g, '_')}-${DateTime.now().toFormat('yyyy-MM-dd-HHmm')}.json`
    a.click()
    window.URL.revokeObjectURL(url)

    toast.success(`${props.title} data exported successfully as JSON`)
  } else {
    // Export CSV
    const headers = props.headers.map(h => h.title)
    const rows = filteredItems.value.map(item =>
      props.headers.map(header => {
        let value = getNestedValue(item, header.key)
        value = header.key === 'domain' && value === null ? 'global' : value
        if (header.format) {
          value = header.format(value, item)
        }
        // Convert boolean to Yes/No
        if (typeof value === 'boolean') {
          value = value ? 'Yes' : 'No'
        }
        // If value is null or undefined, make it empty string
        if (value == null) {
          value = ''
        }
        return value
      })
    )

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${props.title.replace(/\s+/g, '_')}-${DateTime.now().toFormat('yyyy-MM-dd-HHmm')}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast.success(`${props.title} data exported successfully as CSV`)
  }
}
</script>

<style scoped>
/* HALO Design System Styles */
.data-table-wrapper {
  @apply border border-border rounded-xl;
}

/* HALO Table Header */
.table-header {
  @apply flex items-center justify-between p-4 border-b border-border bg-muted/30;
  transition: all 0.3s ease;
}


.table-actions {
  @apply flex items-center space-x-2;
}

.hover-lift {
  transition: all 0.2s ease;
}

.hover-lift:hover {
  @apply shadow-sm -translate-y-0.5;
}

/* Search Section */
.search-section {
  @apply p-4 bg-muted/10 border-b border-border;
}

/* Stats Toolbar */
.stats-toolbar {
  @apply p-3 px-5 bg-muted/20 border-b border-border flex items-center justify-start gap-2;
}

/* Compact Table Styles */
.compact-cell {
  @apply py-2 px-2;
  height: 40px !important;
}

/* Row Hover Effects */
.table-row-hover {
  transition: all 0.2s ease;
}

.table-row-hover:hover {
  @apply bg-muted/50;
}

/* Action Button Visibility */
.table-row-hover .action-btn {
  @apply opacity-0 transition-opacity duration-200;
}

.table-row-hover:hover .action-btn {
  @apply opacity-100;
}

/* Expansion Row Styles */
.expansion-row {
  @apply bg-muted/10;
}

.expansion-content {
  @apply bg-background/95 rounded-lg p-4 text-sm;
  border: 1px solid rgba(var(--border) / 0.1);
}
</style>