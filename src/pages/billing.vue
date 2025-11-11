<template>
  <div class="min-h-screen bg-background">
    <!-- Enhanced Header Section -->
    <Card class="mb-3 p-3">
      <PageHeader title="Billing Management" description="Monthly billing data and export management"
        iconName="mdi-credit-card-outline" :showStatus="false" :showRefresh="false">
        <div v-if="items.length > 0" class="">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <h3 class="font-semibold text-accent-background">Billing Records ({{ filteredItems.length }})</h3>
              <Badge variant="secondary" class="ml-2">{{ monthCount }} total</Badge>
            </div>
          </div>
        </div>
      </PageHeader>
    </Card>
    <!-- Control Panel -->
    <Card class="mb-3 p-3">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        <div class="col-span-12 lg:col-span-4 lg:col-span-2 ">
          <label class="text-sm font-medium text-muted-foreground block">Month</label>
          <DatePicker v-model="month" placeholder="Select month..." type="month" />
        </div>
        <!-- Product Prefixes with Favorites -->
        <ProductPrefixSelector
          v-model="productPrefixes"
          :prefixOptions="prefixOptions"
          storageKey="billing_product_prefix_favorites"
        />
        <div class="col-span-12 lg:col-span-1 lg:col-span-1 flex items-start flex-col gap-2 text-accent-background">
          <label for="paid-only" class="text-sm font-medium text-accent-background cursor-pointer mb-[-3px]">
            Paid Only
          </label>
          <Switch v-model="paid" id="paid-only" class='mb-[4px]' />
        </div>
        <div class="col-span-12 lg:col-span-2 lg:col-span-1 w-fit justify-self-start">
          <!-- month && export_records.length > 0 -->
          <Button v-if="true" variant="default" size="sm" @click="exportToCSV" class="h-9">
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export All Records
            <!-- <Badge variant="secondary" class="ml-2">{{ monthCount }}</Badge> -->
          </Button>
        </div>
      </div>
    </Card>
    <DataTable :items="filteredItems" :show-header="false" :headers="tableHeaders" :loading="loading" :searchable="true"
      :paginated="true" :itemsPerPage="itemsPerPage" v-model:searchValue="search" v-model:selected="selectedItems" />
    <!-- Floating Action Buttons -->
    <HaloFloatingActions :actions="fabActions" openIcon="mdi-credit-card" closeIcon="mdi-close" mainVariant="default" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import { DateTime } from 'luxon'
import { useBillingData } from "../composables/useBillingData"
import { useGlobalFunctions } from "../composables/useGlobalFunctions"

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import ProductPrefixSelector from '~/components/ProductPrefixSelector.vue'

// Define layout
definePageMeta({
  layout: 'dashboard'
})

const toast = useToast()
const {
  fetchBillingDataForMonth,
  processBillingData,
  stringStartsWithAnyArrayElement,
} = useBillingData()
const { $extractProductPrefixes } = useGlobalFunctions()

// State
const loading = ref(false)
const month = ref(null)
const monthCount = ref(0)
const productPrefixes = ref([])
const prefixOptions = ref([])
const items = ref([])
const original_items = ref([])
const paid = ref(false)
const export_records = ref([])
const search = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(25)
const selectedItems = ref([])
const isFiltering = ref(false)

// Computed
const filteredItems = computed(() => {
  let filtered = items.value

  if (search.value) {
    const searchLower = search.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.rkey?.toLowerCase().includes(searchLower) ||
      item.product?.toLowerCase().includes(searchLower)
    )
  }

  return filtered
})

const tableHeaders = [
  { key: 'rkey', title: 'Day', sortable: true, align: 'left' },
  { key: 'product', title: 'Product', sortable: true, align: 'left' },
  { key: 'totalCount', title: 'Total', sortable: true, align: 'centre' }
]

const totalPages = computed(() => Math.ceil(filteredItems.value.length / itemsPerPage.value))

const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage.value, filteredItems.value.length))

const paginatedItems = computed(() => 
  filteredItems.value.slice(startIndex.value, endIndex.value)
)

const visiblePages = computed(() => {
  const pages = []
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

// Floating Action Button Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-download',
    title: 'Export CSV',
    handler: () => exportToCSV(),
    enabled: items.value.length > 0 && !!month.value,
    variant: 'default'
  },
  // {
  //   icon: 'mdi-star',
  //   title: 'Manage Favorites',
  //   handler: () => showFavoritesMenu.value = !showFavoritesMenu.value,
  //   enabled: productPrefixes.value.length > 0,
  //   variant: 'secondary'
  // },
  {
    icon: 'mdi-filter-remove',
    title: 'Clear Filters',
    handler: () => clearFilters(),
    enabled: !!search.value || !!paid.value,
    variant: 'destructive'
  }
])

// Methods
const formatMonthDisplay = (monthStr) => {
  if (!monthStr) return ''
  // Handle monthStr in "YYYY-MM" format
  if (/^\d{4}-\d{2}$/.test(monthStr)) {
    return DateTime.fromFormat(monthStr, 'yyyy-MM').toFormat('MMMM yyyy')
  }
  return DateTime.fromISO(monthStr).toFormat('MMMM yyyy')
}

const clearFilters = () => {
  search.value = ''
  paid.value = false
  currentPage.value = 1
}

const exportToCSV = () => {
  if (export_records.value.length === 0) return
  
  const headers = [
    'Product',
    'AWB',
    'Created At',
    'Paid At',
    'UID',
    'Credit',
    'Is Redirect',
    'Consulate',
    'Surcharge Amount'
  ]
  const rows = export_records.value.map(item => [
    item.product,
    item.awb,
    item.createdAt,
    item.paidAt ?? '',         // safe if missing
    item.uid,
    item.credit ? 'Yes' : 'No', // make boolean readable
    item.isRedirect ? 'Yes' : 'No',
    item.consulate,
    item.surchargeAmount
  ])

  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `billing-${month.value}-${DateTime.now().toFormat('yyyy-MM-dd-HHmm')}.csv`
  a.click()
  window.URL.revokeObjectURL(url)
  
  toast.success('Billing data exported successfully')
}


const filter_items = async () => {
  if (isFiltering.value) return
  isFiltering.value = true

  try {
    // Use the composable's processBillingData method to handle the data
    if (!original_items.value || original_items.value.length === 0) {
      items.value = []
      export_records.value = []
      monthCount.value = 0
      return
    }

    // When no prefixes selected, show all data
    const searchPrefixes = productPrefixes.value || []

    const processed = processBillingData(
      original_items.value,
      searchPrefixes,
      paid.value
    )

    items.value = processed.displayItems
    export_records.value = processed.exportRecords
    monthCount.value = processed.metrics.total

    // Reset pagination when filtering
    currentPage.value = 1
  } finally {
    isFiltering.value = false
  }
}



// Lifecycle
onMounted(() => {
  // No favorites loading here, handled by component
})

// Watchers
watch(paid, () => {
  filter_items()
})

watch(month, async (val) => {
  if (!val) return
  loading.value = true
  prefixOptions.value = []
  items.value = []
  original_items.value = []
  export_records.value = []
  search.value = ''
  selectedItems.value = []

  try {
    // Use the composable's fetchBillingDataForMonth method
    original_items.value = await fetchBillingDataForMonth(`${val.split('-')[0]}-${val.split('-')[1]}`)
    // Extract available products with full information (verbose mode)
    prefixOptions.value = $extractProductPrefixes(original_items.value, true)

    // Reset productPrefixes to empty array after setting prefixOptions to avoid reactivity loops
    productPrefixes.value = []

    filter_items()

    if (items.value.length === 0) {
      toast.info(`No billing data found for ${formatMonthDisplay(val)}`)
    } else {
      toast.success(`Loaded ${items.value.length} billing records for ${formatMonthDisplay(val)}`)
    }
  } catch (error) {
    console.error('Error loading billing data:', error)
    toast.error('Failed to load billing data')
  } finally {
    loading.value = false
  }
})

watch(productPrefixes, (val) => {
  filter_items()
})

watch(search, () => {
  currentPage.value = 1
})
</script>

<style scoped>
/* Smooth transitions */
table {
  @apply w-full;
}

tbody tr {
  @apply transition-all duration-200;
}

tbody tr:hover {
  @apply bg-muted/30;
}

/* Custom scrollbar */
.overflow-x-auto::-webkit-scrollbar {
  height: 8px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  @apply bg-muted/20 rounded;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  @apply bg-muted-foreground/20 rounded hover:bg-muted-foreground/30;
}

/* Dropdown transition */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}
</style>