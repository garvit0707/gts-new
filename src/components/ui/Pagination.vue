<template>
  <nav 
    class="pagination-wrapper" 
    role="navigation" 
    aria-label="Pagination Navigation"
  >
    <!-- Mobile compact view -->
    <div v-if="isMobile" class="pagination-mobile">
      <Button
        variant="outline"
        size="sm"
        :disabled="currentPage === 1"
        @click="goToPage(currentPage - 1)"
        aria-label="Previous page"
      >
        <Icon name="mdi-chevron-left" size="16" />
        Previous
      </Button>
      
      <span class="pagination-info">
        Page {{ currentPage }} of {{ totalPages }}
      </span>
      
      <Button
        variant="outline"
        size="sm"
        :disabled="currentPage === totalPages"
        @click="goToPage(currentPage + 1)"
        aria-label="Next page"
      >
        Next
        <Icon name="mdi-chevron-right" size="16" />
      </Button>
    </div>

    <!-- Desktop full pagination -->
    <div v-else class="pagination-desktop">
      <!-- Items per page selector -->
      <div v-if="showPageSize" class="pagination-page-size">
        <Select
          :modelValue="String(pageSize)"
          @update:modelValue="updatePageSize"
          :options="pageSizeOptions"
          class="w-20"
        />
        <span class="text-sm text-muted-foreground ml-2">items per page</span>
      </div>

      <!-- Page info -->
      <div class="pagination-info">
        <span class="text-sm text-muted-foreground">
          Showing {{ startItem }} to {{ endItem }} of {{ totalItems }} entries
        </span>
      </div>

      <!-- Navigation buttons -->
      <div class="pagination-nav">
        <!-- First page -->
        <Button
          v-if="showFirstLast"
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="goToPage(1)"
          aria-label="First page"
        >
          <Icon name="mdi-chevron-double-left" size="16" />
        </Button>

        <!-- Previous page -->
        <Button
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
          aria-label="Previous page"
        >
          <Icon name="mdi-chevron-left" size="16" />
        </Button>

        <!-- Page numbers -->
        <div class="pagination-pages">
          <template v-for="page in visiblePages" :key="page">
            <span v-if="page === '...'" class="pagination-ellipsis">
              ...
            </span>
            <Button
              v-else
              :variant="page === currentPage ? 'default' : 'outline'"
              size="sm"
              class="pagination-page"
              @click="goToPage(Number(page))"
              :aria-label="`Go to page ${page}`"
              :aria-current="page === currentPage ? 'page' : undefined"
            >
              {{ page }}
            </Button>
          </template>
        </div>

        <!-- Next page -->
        <Button
          variant="outline"
          size="sm"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
          aria-label="Next page"
        >
          <Icon name="mdi-chevron-right" size="16" />
        </Button>

        <!-- Last page -->
        <Button
          v-if="showFirstLast"
          variant="outline"
          size="sm"
          :disabled="currentPage === totalPages"
          @click="goToPage(totalPages)"
          aria-label="Last page"
        >
          <Icon name="mdi-chevron-double-right" size="16" />
        </Button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import Button from './Button.vue'
import Icon from './Icon.vue'
import Select from './Select.vue'

interface Props {
  /** Current page number (1-based) */
  currentPage: number
  /** Total number of items */
  totalItems: number
  /** Number of items per page */
  pageSize?: number
  /** Show page size selector */
  showPageSize?: boolean
  /** Show first/last buttons */
  showFirstLast?: boolean
  /** Maximum number of visible page buttons */
  maxVisiblePages?: number
  /** Available page sizes */
  pageSizes?: number[]
  /** Disable the pagination */
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
  showPageSize: true,
  showFirstLast: true,
  maxVisiblePages: 7,
  pageSizes: () => [5, 10, 25, 50, 100],
  disabled: false
})

const emit = defineEmits<{
  'update:currentPage': [page: number]
  'update:pageSize': [size: number]
  'pageChange': [page: number]
  'pageSizeChange': [size: number]
}>()

// Responsive breakpoint
const isMobile = ref(false)

// Computed properties
const totalPages = computed(() => Math.ceil(props.totalItems / props.pageSize))

const startItem = computed(() => {
  if (props.totalItems === 0) return 0
  return (props.currentPage - 1) * props.pageSize + 1
})

const endItem = computed(() => {
  const end = props.currentPage * props.pageSize
  return Math.min(end, props.totalItems)
})

const pageSizeOptions = computed(() => 
  props.pageSizes.map(size => ({
    label: String(size),
    value: String(size)
  }))
)

const visiblePages = computed(() => {
  const pages: (number | string)[] = []
  const maxVisible = props.maxVisiblePages
  const total = totalPages.value
  const current = props.currentPage

  if (total <= maxVisible) {
    // Show all pages if total is small
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // Complex pagination logic
    const halfVisible = Math.floor(maxVisible / 2)
    
    // Always show first page
    pages.push(1)
    
    let startPage = Math.max(2, current - halfVisible + 1)
    let endPage = Math.min(total - 1, current + halfVisible - 1)
    
    // Adjust if we're near the beginning
    if (current <= halfVisible) {
      endPage = maxVisible - 1
    }
    
    // Adjust if we're near the end
    if (current > total - halfVisible) {
      startPage = total - maxVisible + 2
    }
    
    // Add ellipsis after first page if needed
    if (startPage > 2) {
      pages.push('...')
    }
    
    // Add visible page range
    for (let i = startPage; i <= endPage; i++) {
      if (i > 1 && i < total) {
        pages.push(i)
      }
    }
    
    // Add ellipsis before last page if needed
    if (endPage < total - 1) {
      pages.push('...')
    }
    
    // Always show last page if not already included
    if (total > 1) {
      pages.push(total)
    }
  }
  
  return pages
})

// Methods
const goToPage = (page: number) => {
  if (props.disabled || page === props.currentPage) return
  if (page < 1 || page > totalPages.value) return
  
  emit('update:currentPage', page)
  emit('pageChange', page)
}

const updatePageSize = (sizeStr: string) => {
  const size = Number(sizeStr)
  if (props.disabled || size === props.pageSize) return
  
  // Calculate new page to maintain position
  const currentFirstItem = (props.currentPage - 1) * props.pageSize + 1
  const newPage = Math.ceil(currentFirstItem / size)
  
  emit('update:pageSize', size)
  emit('pageSizeChange', size)
  
  // Update page if necessary
  if (newPage !== props.currentPage) {
    emit('update:currentPage', newPage)
    emit('pageChange', newPage)
  }
}

// Responsive handling
const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.pagination-wrapper {
  @apply flex items-center justify-between;
}

.pagination-mobile {
  @apply flex items-center justify-between w-full;
}

.pagination-desktop {
  @apply flex items-center gap-4 w-full;
}

.pagination-page-size {
  @apply flex items-center;
}

.pagination-info {
  @apply text-sm text-muted-foreground whitespace-nowrap;
}

.pagination-nav {
  @apply flex items-center gap-1 ml-auto;
}

.pagination-pages {
  @apply flex items-center gap-1;
}

.pagination-page {
  @apply min-w-[2.25rem] h-9;
}

.pagination-ellipsis {
  @apply px-2 py-1 text-sm text-muted-foreground;
}

/* HALO Design System - Theme Support */
.theme-nexus .pagination-page[aria-current="page"] {
  @apply shadow-lg transform scale-105;
  box-shadow: 0 0 0 2px rgba(var(--primary-rgb), 0.2), 0 4px 12px rgba(var(--primary-rgb), 0.3);
}

.theme-night .pagination-wrapper {
  @apply text-gray-300;
}

.theme-legacy .pagination-page {
  @apply rounded-none;
}

/* Hover effects */
.pagination-page:hover:not([aria-current="page"]) {
  @apply transform scale-105 transition-transform duration-200;
}

/* Focus styles for accessibility */
.pagination-page:focus-visible {
  @apply ring-2 ring-primary ring-offset-2;
}

/* Loading state */
.pagination-wrapper[data-loading="true"] {
  @apply opacity-50 pointer-events-none;
}
</style>