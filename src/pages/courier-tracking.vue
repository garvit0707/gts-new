<template>
  <div class="min-h-screen ">
    <!-- Enhanced Header Section -->
    <!-- Summary Statistics (visible when items loaded) -->
    <Card class="mb-3 p-3">
      <PageHeader :title="`Courier Tracking System`"
        description="Monitor shipments and track delivery status in real-time" iconName="mdi-truck-delivery"
        :loading="isRefreshing" @refresh="refreshCalendar" :showStatus="false" :showRefresh="false">
     
      </PageHeader>
    </Card>
    <Card class="mb-3 p-3">
      <div class="flex flex-col lg:flex-row gap-6 space-between">
        <!-- Filters Grid -->
        <div class="w-full lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-4">
          <!-- Country Select -->
          <div class="col-span-1 sm:col-span-1 lg:col-span-2">
            <label class="block text-sm font-medium text-muted-foreground mb-2">Country</label>
            <Select v-model="country"
              :options="countryOptions.map(opt => ({ label: formatCountryName(opt), value: opt }))"
              placeholder="Select country..." class="w-full" />
          </div>

          <!-- Courier Select -->
          <div class="col-span-1 sm:col-span-1 lg:col-span-2">
            <label class="block text-sm font-medium text-muted-foreground mb-2">Courier Service</label>
            <Select v-model="prefix"
              :options="prefixOptions.map(opt => ({ label: formatCourierName(opt), value: opt }))"
              placeholder="Select courier..." class="w-full" />
          </div>

          <!-- Date Picker -->
          <div class="col-span-1 sm:col-span-1 lg:col-span-2">
            <label class="block text-sm font-medium text-muted-foreground mb-2">Date</label>
            <DatePicker v-model="date" placeholder="Select date..." class="w-full" />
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
        <div class="w-full lg:w-1/3 flex flex-col sm:flex-row lg:flex-row items-start md:items-end gap-4">
          <!-- Active Only -->
          <div class="flex items-center gap-2 w-full sm:w-auto mb-2">
            <label for="active-only" class="block text-sm font-medium text-muted-foreground">
              Active Only
            </label>
            <Switch v-model="activeOnly" id="active-only" />
          </div>

          <!-- Filters Dropdown -->
          <div class="relative w-full sm:w-auto">
            <Button variant="outline" size="sm" class="h-9 flex items-center w-full sm:w-auto"
              @click="showFiltersDropdown = !showFiltersDropdown">
              <Icon name="mdi-filter-variant" size="16" class="mr-2" />
              Filters
              <Badge v-if="activeFilterCount > 0" variant="secondary" class="ml-2 rounded-full text-xs">
                {{ activeFilterCount }}
              </Badge>
            </Button>

            <Transition name="dropdown">
              <div v-if="showFiltersDropdown"
                class="absolute top-full mt-2 left-0 w-60 bg-background border border-border rounded-lg shadow-lg p-4 z-50">
                <h4 class="font-medium text-sm mb-3 text-accent-background">Advanced Filters</h4>
                <div class="space-y-2">
                  <div v-for="item in filterItems" :key="item.label" class="flex items-center gap-2">
                    <Checkbox :id="item.label" v-model="item.value" />
                    <label :for="item.label" class="text-sm font-medium cursor-pointer flex-1 text-accent-background">
                      {{ item.label }}
                    </label>
                  </div>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Search Button -->
          <Button @click="doLoad" :disabled="!country || !prefix || !date || loading" variant="default" size="sm"
            class="h-9 flex items-center w-full sm:w-auto">
            <Icon v-if="loading" name="mdi-loading" size="16" class="mr-2 animate-spin" />
            <Icon v-else name="mdi-magnify" size="16" class="mr-2" />
            {{ loading ? 'Loading...' : 'Search' }}
          </Button>

          <!-- Export Button -->
          <Button v-if="items.length > 0" variant="outline" size="sm" @click="exportToCSV"
            class="h-9 flex items-center w-full sm:w-auto">
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

    </Card>
 <Card v-if="items.length > 0" class="mb-3 p-3 text-accent-background">
    <div >
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <Icon name="mdi-chart-box-outline" size="20" class="text-muted-foreground leading-none" />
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
        </div>
    </Card>


      <!-- Data Table -->
      <Card class="border-border/50 shadow-lg">

        <!-- Table Header -->
        <div v-if="items.length > 0" class="p-4 pt-2 border-b border-border/50 bg-muted/30 text-accent-background">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Icon name="mdi-table" size="20" class="text-muted-foreground leading-none" />
              <h3 class="font-semibold">Tracking Results ({{ filteredItems.length }})</h3>
            </div>
            <div class="w-64">
              <Input v-model="searchQuery" placeholder="Filter results..." class="h-9">
              <template #prepend>
                <Icon name="mdi-filter-outline" size="16" />
              </template>
              </Input>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="p-12">
          <div class="flex flex-col items-center justify-center space-y-4">
            <div class="relative">
              <div class="h-16 w-16 rounded-full border-4 border-muted animate-pulse"></div>
              <div
                class="absolute inset-0 h-16 w-16 rounded-full border-4 border-primary border-t-transparent animate-spin">
              </div>
            </div>
            <p class="text-muted-foreground animate-pulse">Loading tracking data...</p>
          </div>
        </div>

        <!-- Empty State -->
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

        <!-- Initial State -->
        <div v-else-if="items.length === 0" class="p-12">
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted/50 mb-4">
              <Icon name="mdi-truck-delivery-outline" size="40" class="text-muted-foreground" />
            </div>
            <h3 class="text-xl font-semibold mb-2">Ready to Track</h3>
            <p class="text-muted-foreground max-w-md mx-auto">
              Select a country, courier service, and date to begin tracking shipments.
            </p>
          </div>
        </div>

        <!-- Data Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-accent-background">
            <thead class="bg-muted/30 border-b border-border">
              <tr>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">AWB</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">UID</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Status</th>
                <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Error</th>
                <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Active</th>
                <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Inbound</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Consulate</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Days</th>
                <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="item in paginatedItems" :key="item.awb">
                <tr class="border-b border-border/30 hover:bg-muted/30 transition-colors cursor-pointer"
                  :class="{ 'bg-red-500/5': item.isErrorState }" @click="toggleExpand(item)">
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2">
                      <div :class="[
                        'h-2 w-2 rounded-full',
                        getStatusDotClass(item.status)
                      ]"></div>
                      <span class="font-mono text-sm">{{ item.awb }}</span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-sm"><HaloCopyField :value=" item.uid "/></td>
                  <td class="py-3 px-4">
                    <Badge :variant="getStatusBadgeVariant(item.status)" class="text-xs">
                      {{ item.status }}
                    </Badge>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <Icon v-if="item.isErrorState" name="mdi-alert-circle" size="16" class="text-red-500" />
                    <Icon v-else name="mdi-check-circle" size="16" class="text-green-500" />
                  </td>
                  <td class="py-3 px-4 text-center">
                    <Icon v-if="item.hasActivity" name="mdi-check" size="16" class="text-green-500" />
                    <Icon v-else name="mdi-minus" size="16" class="text-muted-foreground" />
                  </td>
                  <td class="py-3 px-4 text-center">
                    <Badge v-if="item.isInbound" variant="secondary" class="text-xs">IN</Badge>
                    <Badge v-else variant="outline" class="text-xs">OUT</Badge>
                  </td>
                  <td class="py-3 px-4 text-sm">{{ item.consulate }}</td>
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-medium">{{ item.days }}</span>
                      <Button v-if="item.days > 7 && item.originalRkey && item.status?.toLowerCase() !== 'delivered'"
                        variant="ghost" size="sm" class="h-7 w-7 p-0" @click.stop="handleClear(item)">
                        <Icon name="mdi-delete-outline" size="16" class="" />
                      </Button>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <Button variant="ghost" size="sm" class="h-8 w-8 p-0" @click.stop="toggleExpand(item)">
                      <Icon :name="expandedItems.has(item.awb) ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
                    </Button>
                  </td>
                </tr>

                <!-- Expanded Events Row -->
                <tr v-if="expandedItems.has(item.awb)" class="border-b border-border/30">
                  <td colspan="9" class="p-0">
                    <div class="p-4 bg-muted/20">
                      <div class="rounded-lg border border-border/50 overflow-hidden">
                        <table class="w-full">
                          <thead class="bg-muted/30">
                            <tr>
                              <th class="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Date</th>
                              <th class="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Type</th>
                              <th class="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Error</th>
                              <th class="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Description
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="(event, idx) in item.events" :key="idx" class="border-t border-border/30">
                              <td class="py-2 px-3 text-xs">{{ formatEventDate(event.event?.activityDateStr) }}</td>
                              <td class="py-2 px-3">
                                <Badge variant="outline" class="text-xs">{{ event.type }}</Badge>
                              </td>
                              <td class="py-2 px-3 text-xs text-red-600">{{ event.event?.error || '-' }}</td>
                              <td class="py-2 px-3 text-xs">{{ event.event?.status?.description || '-' }}</td>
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
        </div>

        <!-- Pagination -->
        <div v-if="filteredItems.length > itemsPerPage" class="p-4 border-t border-border/50">
          <div class="flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ filteredItems.length }} results
            </p>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" @click="currentPage--" :disabled="currentPage === 1">
                <Icon name="mdi-chevron-left" size="16" />
              </Button>
              <div class="flex items-center gap-1">
                <Button v-for="page in visiblePages" :key="page" variant="outline" size="sm" @click="currentPage = page"
                  :class="currentPage === page && 'bg-primary text-primary-foreground'">
                  {{ page }}
                </Button>
              </div>
              <Button variant="outline" size="sm" @click="currentPage++" :disabled="currentPage === totalPages">
                <Icon name="mdi-chevron-right" size="16" />
              </Button>
            </div>
          </div>
        </div>

      </Card>

      <!-- Floating Action Buttons -->
      <HaloFloatingActions :actions="fabActions" openIcon="mdi-truck" closeIcon="mdi-close" mainVariant="default" />
 
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useConfigurationApi } from '~/composables/api'
import { useToast } from '~/composables/useToast'
import { DateTime } from 'luxon'
import { useAuthStore } from '~/stores/auth'

// Components are auto-imported by Nuxt from ~/components/ui/

// Define layout
definePageMeta({
  layout: 'dashboard'
  // middleware: 'auth' // Temporarily disabled for testing
})

const toast = useToast()
const authStore = useAuthStore()
const { doLoadConfiguration, doDelete } = useConfigurationApi()

// State
const loading = ref(false)
const items = ref([])
const originalItems = ref({})
const expandedItems = ref(new Set())
const searchQuery = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(25)
const showFiltersDropdown = ref(false)

// Filters
const country = ref('')
const prefix = ref(null)
const date = ref(null)
const minDays = ref(3)
const activeOnly = ref(true)

// Filter items configuration
const filterItems = ref([
  { label: 'All', value: true, filterFunc: (element) => true },
  { label: 'Inbound', value: false, filterFunc: (element) => element.isInbound },
  { label: 'Outbound', value: false, filterFunc: (element) => !element.isInbound },
  { label: 'All Errors', value: false, filterFunc: (element) => element.isErrorState },
  { 
    label: 'Address Errors', 
    value: false, 
    filterFunc: (element) => {
      if (element.events) {
        return element.events.some(event => event.event?.subType === 'Address Correction')
      }
      return false
    }
  }
])

// Options
const countryOptions = computed(() => {
  const groups = authStore.user?.groups || []
  return groups.map(group => group.replace(/_/g, ' '))
})

const prefixOptions = ref([
  'ups', 'dhl', 'suxess', 'fan', 'fan2', 'hal', 
  'swiss_post', 'postnord', 'sapx', 'sfexpress_hk', 
  'aramex', 'citipack', 'qatar_post', 'gl_net', 'ups_turkey'
])

const mappedVendorOptions = {
  'hong kong': 'sfexpress_hk',
  'indonesia': 'sapx',
  'switzerland': 'swiss_post',
  'austria': 'suxess',
  'sweden': 'postnord',
  'sri lanka': 'citipack',
  'romania': 'gl_net',
  'turkey': 'ups_turkey',
  'turkiye': 'ups_turkey',
  'united arab emirates': 'aramex',
  'uae': 'aramex'
}

// Computed
const activeFilterCount = computed(() => 
  filterItems.value.filter(item => item.value && item.label !== 'All').length
)

const summarizedItems = computed(() => {
  const resultObjects = {}
  
  items.value.forEach(element => {
    const key = `${element.consulate}${element.status}`
    
    if (key in resultObjects) {
      resultObjects[key].total += 1
    } else {
      resultObjects[key] = {
        consulate: element.consulate,
        status: element.status,
        total: 1
      }
    }
  })
  
  return Object.values(resultObjects)
})

const filteredItems = computed(() => {
  let filtered = items.value

  if (searchQuery.value) {
    const search = searchQuery.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.awb?.toLowerCase().includes(search) ||
      item.uid?.toLowerCase().includes(search) ||
      item.status?.toLowerCase().includes(search) ||
      item.consulate?.toLowerCase().includes(search)
    )
  }

  return filtered
})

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
  },
  {
    icon: 'mdi-filter-remove',
    title: 'Clear Filters',
    handler: () => clearAllFilters(),
    enabled: activeFilterCount.value > 0 || !!searchQuery.value,
    variant: 'destructive'
  }
])

// Methods
const formatCountryName = (name) => {
  return name.split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatCourierName = (name) => {
  const nameMap = {
    'ups': 'UPS',
    'dhl': 'DHL',
    'suxess': 'Suxess',
    'fan': 'FAN',
    'fan2': 'FAN 2',
    'hal': 'HAL',
    'swiss_post': 'Swiss Post',
    'postnord': 'PostNord',
    'sapx': 'SAPX',
    'sfexpress_hk': 'SF Express HK',
    'aramex': 'Aramex',
    'citipack': 'CitiPack',
    'qatar_post': 'Qatar Post',
    'gl_net': 'GL Net',
    'ups_turkey': 'UPS Turkey'
  }
  return nameMap[name] || name
}

const formatDate = (date) => {
  if (!date) return ''
  return DateTime.fromJSDate(date).toFormat('MMM dd, yyyy')
}

const formatTime = (date) => {
  if (!date) return ''
  return DateTime.fromJSDate(date).toFormat('h:mm a')
}

const formatEventDate = (dateStr) => {
  if (!dateStr) return '-'
  try {
    return DateTime.fromISO(dateStr).toFormat('MMM dd, h:mm a')
  } catch {
    return dateStr
  }
}

const getStatusIcon = (status) => {
  const statusLower = status?.toLowerCase() || ''
  if (statusLower === 'delivered') return 'mdi-check-circle'
  if (statusLower === 'in-transit') return 'mdi-truck-delivery'
  if (statusLower === 'pending') return 'mdi-clock-outline'
  if (statusLower === 'failed') return 'mdi-alert-circle'
  return 'mdi-circle-outline'
}

const getStatusIconClass = (status) => {
  const statusLower = status?.toLowerCase() || ''
  if (statusLower === 'delivered') return 'text-green-500'
  if (statusLower === 'in-transit') return 'text-blue-500'
  if (statusLower === 'pending') return 'text-amber-500'
  if (statusLower === 'failed') return 'text-red-500'
  return 'text-muted-foreground'
}

const getStatusDotClass = (status) => {
  const statusLower = status?.toLowerCase() || ''
  if (statusLower === 'delivered') return 'bg-green-500'
  if (statusLower === 'in-transit') return 'bg-blue-500'
  if (statusLower === 'pending') return 'bg-amber-500'
  if (statusLower === 'failed') return 'bg-red-500'
  return 'bg-gray-400'
}

const getStatusBadgeVariant = (status) => {
  const statusLower = status?.toLowerCase() || ''
  if (statusLower === 'delivered') return 'success'
  if (statusLower === 'in-transit') return 'default'
  if (statusLower === 'pending') return 'warning'
  if (statusLower === 'failed') return 'destructive'
  return 'secondary'
}

const toggleExpand = (item) => {
  if (expandedItems.value.has(item.awb)) {
    expandedItems.value.delete(item.awb)
  } else {
    expandedItems.value.add(item.awb)
  }
}

const filterItemsData = () => {
  items.value = []
  
  if (!originalItems.value) return
  
  for (let [key, value] of Object.entries(originalItems.value)) {
    const activeOnlyCheck = !activeOnly.value || value.hasActivity
    
    const optionsCheck = filterItems.value.some(criteria => {
      if (criteria.value) {
        return criteria.filterFunc(value)
      }
      return false
    })
    
    if (value.days >= minDays.value && activeOnlyCheck && optionsCheck) {
      items.value.push({
        awb: value.trackingNumber || key,
        ...value
      })
    }
  }
  
  // Reset pagination when filtering
  currentPage.value = 1
}

const doLoad = async () => {
  if (!country.value || !date.value || !prefix.value) {
    toast.warning('Please select country, courier, and date')
    return
  }
  
  items.value = []
  loading.value = true
  
  let rkey = '_tracking'
  if (country.value && country.value !== 'admin') {
    rkey += `_${country.value.replace(/ /g, '_')}`
  }
  console.log(date.value)
  try {
    const dateStr = date.value || DateTime.fromJSDate(date.value).toFormat('yyyy-MM-dd')
    const records = await doLoadConfiguration(prefix.value, dateStr, rkey)
    originalItems.value = records.data || {}
    filterItemsData()
    
    if (items.value.length === 0) {
      toast.info('No tracking data found for the selected criteria')
    } else {
      toast.success(`Loaded ${items.value.length} tracking records`)
    }
  } catch (error) {
    console.error('Error loading tracking data:', error)
    items.value = []
    toast.error('Failed to load tracking data')
  } finally {
    loading.value = false
  }
}

const handleClear = async (item) => {
  const confirmed = await new Promise((resolve) => {
    if (confirm(`Are you sure you want to stop tracking AWB ${item.awb}?`)) {
      resolve(true)
    } else {
      resolve(false)
    }
  })
  
  if (confirmed) {
    try {
      await doDelete(item.originalHkey, item.originalRkey)
      toast.success(`Stopped tracking AWB ${item.awb}`)
      doLoad() // Reload data
    } catch (error) {
      console.error('Error clearing record:', error)
      toast.error('Failed to stop tracking')
    }
  }
}

const clearAllFilters = () => {
  searchQuery.value = ''
  filterItems.value.forEach(item => {
    if (item.label !== 'All') {
      item.value = false
    }
  })
  filterItems.value[0].value = true // Set 'All' to true
  filterItemsData()
}

const exportToCSV = () => {
  if (items.value.length === 0) return
  
  const headers = ['AWB', 'UID', 'Status', 'Error', 'Active', 'Inbound', 'Consulate', 'Days']
  const rows = items.value.map(item => [
    item.awb,
    item.uid,
    item.status,
    item.isErrorState ? 'Yes' : 'No',
    item.hasActivity ? 'Yes' : 'No',
    item.isInbound ? 'Yes' : 'No',
    item.consulate,
    item.days
  ])
  
  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `courier-tracking-${DateTime.now().toFormat('yyyy-MM-dd-HHmm')}.csv`
  a.click()
  window.URL.revokeObjectURL(url)
  
  toast.success('Tracking data exported successfully')
}

// Watchers
watch(country, (val) => {
  const mappedVendor = mappedVendorOptions[val?.toLowerCase()]
  if (mappedVendor) {
    prefix.value = mappedVendor
  }
  if (val && prefix.value && date.value) {
    doLoad()
  }
})

watch(date, () => {
  if (country.value && prefix.value && date.value) {
    doLoad()
  }
})

watch(prefix, () => {
  if (country.value && prefix.value && date.value) {
    doLoad()
  }
})

watch(minDays, () => filterItemsData())
watch(activeOnly, () => filterItemsData())
watch(filterItems, () => filterItemsData(), { deep: true })

// Initialize
onMounted(() => {
  // Remove unused vendor options based on available countries
  for (const country in mappedVendorOptions) {
    if (!countryOptions.value.includes(country)) {
      const unusedVendor = mappedVendorOptions[country]
      prefixOptions.value = prefixOptions.value.filter(vendor => vendor !== unusedVendor)
    }
  }
})
</script>

<style scoped>
/* Smooth transitions */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  transform: translateY(-10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(10px);
  opacity: 0;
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

/* Table enhancements */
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
</style>