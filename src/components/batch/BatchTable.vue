<template>
  <div class="batch-table-container">
    <!-- Table Header -->
    <div class="flex items-center justify-between p-4 bg-gray-50 border-b">
      <span class="text-sm text-gray-600">
        {{ items.length }} applicant{{ items.length !== 1 ? 's' : '' }}
      </span>
      <div v-if="allowViewToggle" class="flex space-x-1">
        <button
          :class="['px-3 py-1 text-sm border rounded', viewMode === 'table' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300']"
          @click="viewMode = 'table'"
        >
          Table
        </button>
        <button
          :class="['px-3 py-1 text-sm border rounded', viewMode === 'grid' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300']"
          @click="viewMode = 'grid'"
        >
          Grid
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="p-4">
      <div v-for="i in 5" :key="i" class="animate-pulse">
        <div class="h-12 bg-gray-200 rounded mb-2"></div>
      </div>
    </div>

    <!-- No Data State -->
    <div v-else-if="items.length === 0" class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
      </svg>
      <p class="text-gray-500">No data available</p>
    </div>

    <!-- Table View -->
    <div v-else-if="viewMode === 'table'" class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-for="header in headers"
              :key="header.key"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              {{ header.title }}
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="(item, index) in paginatedItems" :key="index">
            <td
              v-for="header in headers"
              :key="header.key"
              class="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
            >
              <div v-if="header.key === 'actions'" class="flex space-x-2">
                <button
                  class="text-blue-600 hover:text-blue-900"
                  @click="$emit('editItem', item, index)"
                >
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  class="text-red-600 hover:text-red-900"
                  @click="$emit('deleteItem', item, index)"
                >
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              <div v-else-if="header.key === 'status'">
                <span
                  :class="['inline-flex px-2 py-1 text-xs font-semibold rounded-full', getStatusClasses(item[header.key])]"
                >
                  {{ item[header.key] || 'Pending' }}
                </span>
              </div>
              <div v-else>
                {{ item[header.key] || '-' }}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Grid View -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      <div
        v-for="(item, index) in paginatedItems"
        :key="index"
        class="bg-white border rounded-lg p-4 shadow-sm"
      >
        <div v-for="header in headers" :key="header.key" class="mb-2">
          <div v-if="header.key === 'actions'" class="flex space-x-2">
            <button
              class="text-blue-600 hover:text-blue-900"
              @click="$emit('editItem', item, index)"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              class="text-red-600 hover:text-red-900"
              @click="$emit('deleteItem', item, index)"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
          <div v-else-if="header.key === 'status'">
            <span class="text-xs font-medium">{{ header.title }}: </span>
            <span
              :class="['inline-flex px-2 py-1 text-xs font-semibold rounded-full', getStatusClasses(item[header.key])]"
            >
              {{ item[header.key] || 'Pending' }}
            </span>
          </div>
          <div v-else>
            <span class="text-xs font-medium">{{ header.title }}: </span>
            <span class="text-sm">{{ item[header.key] || '-' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="flex items-center justify-between px-4 py-3 bg-white border-t">
      <div class="flex items-center space-x-2">
        <span class="text-sm text-gray-700">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, items.length) }} of {{ items.length }} entries
        </span>
      </div>
      <div class="flex items-center space-x-2">
        <button
          :disabled="currentPage === 1"
          class="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed"
          @click="currentPage--"
        >
          Previous
        </button>
        <span class="text-sm text-gray-700">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <button
          :disabled="currentPage === totalPages"
          class="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed"
          @click="currentPage++"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface TableHeader {
  title: string
  key: string
  sortable?: boolean
  width?: string
  align?: 'start' | 'center' | 'end'
}

interface Props {
  items: any[]
  headers?: TableHeader[]
  loading?: boolean
  itemsPerPage?: number
  itemsPerPageOptions?: (number | { title: string; value: number })[]
  allowViewToggle?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  headers: () => [
    { title: 'ID', key: 'id' },
    { title: 'Name', key: 'name' },
    { title: 'Status', key: 'status' },
    { title: 'Actions', key: 'actions', sortable: false }
  ],
  loading: false,
  itemsPerPage: 25,
  itemsPerPageOptions: () => [10, 25, 50, 100],
  allowViewToggle: false
})

watch(
  () => props.items,
  (newVal, oldVal) => {
    console.log("first render");
    console.log('Items updated:', { newVal, oldVal });
  },
  { immediate: true }
);
// Emits
defineEmits<{
  editItem: [item: any, index: number]
  deleteItem: [item: any, index: number]
}>()

// Local state
const viewMode = ref('table')
const currentPage = ref(1)

// Computed properties
const totalPages = computed(() => Math.ceil(props.items.length / props.itemsPerPage))

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * props.itemsPerPage
  const end = start + props.itemsPerPage
  return props.items.slice(start, end)
})

// Watch for items changes to reset pagination
watch(() => props.items, () => {
  currentPage.value = 1
})

const getStatusClasses = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'completed':
    case 'success':
      return 'bg-green-100 text-green-800'
    case 'pending':
    case 'processing':
      return 'bg-yellow-100 text-yellow-800'
    case 'failed':
    case 'error':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
</script>

<style scoped>
.batch-table :deep(.v-table__wrapper) {
  border-radius: 8px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.batch-table :deep(th) {
  font-weight: 600 !important;
  font-size: 0.75rem !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
</style>