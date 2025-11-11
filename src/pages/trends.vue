<template>
  <div class="trends-page">
    <!-- Ultra-Compact Magic Header -->
    <div class="magic-header">
      <div class="header-content">
        <div class="icon-badge">
          <v-icon size="20">mdi-chart-line</v-icon>
        </div>
        <div class="header-text">
          <h1 class="header-title">Billing Trends</h1>
          <span class="header-subtitle">Analyze payment trends over time</span>
        </div>
        <v-spacer />
        <div class="header-actions">
          <v-btn
            icon
            size="small"
            variant="text"
            @click="refreshData"
            :loading="loading"
          >
            <v-icon>mdi-refresh</v-icon>
            <v-tooltip activator="parent" location="bottom">Refresh</v-tooltip>
          </v-btn>
        </div>
      </div>
    </div>

    <!-- Date Range Control Panel -->
    <v-card class="control-panel mb-3" elevation="1">
      <v-card-text class="pa-3">
        <v-row align="center" dense>
          <v-col cols="12" sm="4" md="3">
            <v-menu
              v-model="startMenu"
              :close-on-content-click="false"
              transition="scale-transition"
              max-width="290px"
              location="bottom"
            >
              <template v-slot:activator="{ props }">
                <v-text-field
                  v-bind="props"
                  label="Start Month"
                  v-model="formattedStartMonth"
                  prepend-inner-icon="mdi-calendar-start"
                  readonly
                  clearable
                  density="compact"
                  variant="outlined"
                  hide-details
                  @click:clear="clearStartMonth"
                ></v-text-field>
              </template>
              <v-card>
                <v-date-picker
                  v-model="startMonth"
                  type="month"
                  @update:model-value="onStartMonthSelect"
                  color="primary"
                ></v-date-picker>
              </v-card>
            </v-menu>
          </v-col>

          <v-col cols="12" sm="4" md="3">
            <v-menu
              v-model="endMenu"
              :close-on-content-click="false"
              transition="scale-transition"
              max-width="290px"
              location="bottom"
            >
              <template v-slot:activator="{ props }">
                <v-text-field
                  v-bind="props"
                  label="End Month"
                  v-model="formattedEndMonth"
                  prepend-inner-icon="mdi-calendar-end"
                  readonly
                  clearable
                  density="compact"
                  variant="outlined"
                  hide-details
                  @click:clear="clearEndMonth"
                ></v-text-field>
              </template>
              <v-card>
                <v-date-picker
                  v-model="endMonth"
                  type="month"
                  @update:model-value="onEndMonthSelect"
                  color="primary"
                ></v-date-picker>
              </v-card>
            </v-menu>
          </v-col>

          <v-spacer class="d-none d-md-block" />

          <v-col cols="12" sm="4" md="2">
            <v-btn
              color="primary"
              @click="loadTrendsData"
              :disabled="!canLoadData"
              :loading="loading"
              variant="flat"
              block
              size="small"
            >
              <v-icon start>mdi-chart-bar</v-icon>
              Load Trends
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Collapsible Filters -->
    <v-expansion-panels v-model="filtersExpanded" class="mb-3">
      <v-expansion-panel elevation="1">
        <v-expansion-panel-title>
          <div class="d-flex align-center">
            <v-icon size="small" class="mr-2">mdi-filter-outline</v-icon>
            <span class="text-body-2 font-weight-medium">Filters</span>
            <v-chip
              v-if="activeFilterCount > 0"
              size="x-small"
              variant="tonal"
              color="primary"
              class="ml-2"
            >
              {{ activeFilterCount }} active
            </v-chip>
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-row dense class="pa-2">
            <!-- Products Filter -->
            <v-col cols="12" md="4">
              <v-autocomplete
                v-model="selectedProducts"
                :items="availableProducts"
                label="Select Products"
                placeholder="Start typing..."
                chips
                multiple
                clearable
                closable-chips
                density="compact"
                variant="outlined"
                hide-details
                :disabled="!productsLoaded"
                :loading="!productsLoaded && dataLoaded"
              >
                <template v-slot:prepend-item>
                  <v-list-item
                    @click="toggleAllProducts"
                    density="compact"
                  >
                    <template v-slot:prepend>
                      <v-icon
                        :color="allProductsSelected ? 'primary' : ''"
                        size="small"
                      >
                        {{ allProductsIcon }}
                      </v-icon>
                    </template>
                    <v-list-item-title>
                      {{ allProductsSelected ? "Deselect All" : "Select All" }}
                    </v-list-item-title>
                  </v-list-item>
                  <v-divider class="mb-2"></v-divider>
                </template>
              </v-autocomplete>
            </v-col>

            <!-- Consulates Filter -->
            <v-col cols="12" md="4">
              <v-autocomplete
                v-model="selectedConsulates"
                :items="availableConsulates"
                label="Select Consulates"
                placeholder="Start typing..."
                chips
                multiple
                clearable
                closable-chips
                density="compact"
                variant="outlined"
                hide-details
                :disabled="!consulatesLoaded"
                :loading="!consulatesLoaded && dataLoaded"
              >
                <template v-slot:prepend-item>
                  <v-list-item
                    @click="toggleAllConsulates"
                    density="compact"
                  >
                    <template v-slot:prepend>
                      <v-icon
                        :color="allConsulatesSelected ? 'primary' : ''"
                        size="small"
                      >
                        {{ allConsulatesIcon }}
                      </v-icon>
                    </template>
                    <v-list-item-title>
                      {{ allConsulatesSelected ? "Deselect All" : "Select All" }}
                    </v-list-item-title>
                  </v-list-item>
                  <v-divider class="mb-2"></v-divider>
                </template>
              </v-autocomplete>
            </v-col>

            <!-- Paid Only Filter -->
            <v-col cols="12" md="4">
              <v-switch
                v-model="paid"
                label="Paid Records Only"
                density="compact"
                color="primary"
                hide-details
              ></v-switch>
            </v-col>
          </v-row>

          <!-- Selected Filters Summary -->
          <v-slide-y-transition>
            <div
              v-if="selectedProducts.length > 0 || selectedConsulates.length > 0"
              class="selected-filters mt-3"
            >
              <div class="text-caption text-medium-emphasis mb-1">Active Filters:</div>
              <v-chip-group>
                <v-chip
                  v-for="product in selectedProducts"
                  :key="`product-${product}`"
                  size="x-small"
                  closable
                  @click:close="removeSelectedProduct(product)"
                >
                  <v-icon start size="x-small">mdi-package-variant</v-icon>
                  {{ product }}
                </v-chip>
                <v-chip
                  v-for="consulate in selectedConsulates"
                  :key="`consulate-${consulate}`"
                  size="x-small"
                  closable
                  @click:close="removeSelectedConsulate(consulate)"
                >
                  <v-icon start size="x-small">mdi-office-building</v-icon>
                  {{ consulate }}
                </v-chip>
              </v-chip-group>
            </div>
          </v-slide-y-transition>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <!-- Loading State -->
    <v-progress-linear
      v-if="loading"
      indeterminate
      color="primary"
      class="mb-3"
    ></v-progress-linear>

    <!-- Metrics Summary Cards -->
    <v-slide-y-transition>
      <v-row v-if="dataLoaded && !loading" dense class="mb-3">
        <v-col cols="12" md="4">
          <v-card elevation="1" class="metric-card">
            <v-card-text class="pa-3">
              <div class="metric-label">Total Records</div>
              <div class="metric-value">{{ metrics.total.toLocaleString() }}</div>
              <v-icon class="metric-icon">mdi-file-document-multiple</v-icon>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="4">
          <v-card elevation="1" class="metric-card">
            <v-card-text class="pa-3">
              <div class="metric-label">Paid Records</div>
              <div class="metric-value">
                {{ metrics.paidCount.toLocaleString() }}
                <span class="metric-percent">({{ percentPaid }}%)</span>
              </div>
              <v-icon class="metric-icon">mdi-cash-check</v-icon>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" md="4">
          <v-card elevation="1" class="metric-card">
            <v-card-text class="pa-3">
              <div class="metric-label">Redirects</div>
              <div class="metric-value">
                {{ metrics.redirectCount.toLocaleString() }}
                <span class="metric-percent">({{ percentRedirects }}%)</span>
              </div>
              <v-icon class="metric-icon">mdi-redirect</v-icon>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-slide-y-transition>

    <!-- Chart Area -->
    <v-slide-y-transition>
      <v-card v-if="dataLoaded && !loading" elevation="1" class="mb-3">
        <v-card-text class="pa-4">
          <trend-chart
            :chart-data="chartData"
            :chart-type="chartType"
            title="Monthly Trends"
          />
        </v-card-text>
      </v-card>
    </v-slide-y-transition>

    <!-- Data Table -->
    <v-slide-y-transition>
      <v-card v-if="dataLoaded && !loading" elevation="1" class="data-table-card">
        <div class="table-header">
          <div class="table-title">
            <v-icon size="small" class="mr-2">mdi-table</v-icon>
            <span>Trend Details</span>
            <v-chip size="x-small" variant="tonal" class="ml-2">
              {{ trendItems.length }}
            </v-chip>
          </div>
          <v-text-field
            v-model="tableSearch"
            density="compact"
            variant="outlined"
            hide-details
            placeholder="Search..."
            prepend-inner-icon="mdi-magnify"
            clearable
            class="table-search"
          />
        </div>
        <v-data-table
          :headers="trendHeaders"
          :items="trendItems"
          :search="tableSearch"
          :items-per-page-options="itemsPerPageOptions"
          density="compact"
          class="trend-table"
        >
          <template v-slot:item="{ item }">
            <tr :class="{ 'table-header-row': item.isHeader }">
              <td>{{ item.month }}</td>
              <td v-if="selectedProducts.length > 0">
                <strong v-if="item.isHeader">{{ item.product }}</strong>
                <span v-else>{{ item.product }}</span>
              </td>
              <td class="text-right">{{ item.total.toLocaleString() }}</td>
              <td class="text-right">
                {{ item.paid.toLocaleString() }}
                <span class="text-medium-emphasis">({{ item.paidPercent }}%)</span>
              </td>
              <td class="text-right">
                {{ item.redirects.toLocaleString() }}
                <span class="text-medium-emphasis">({{ item.redirectPercent }}%)</span>
              </td>
            </tr>
          </template>
        </v-data-table>
      </v-card>
    </v-slide-y-transition>

    <!-- Empty State -->
    <v-card v-if="!dataLoaded && !loading" elevation="1" class="text-center pa-8">
      <v-icon size="64" color="primary" class="mb-4">mdi-chart-timeline</v-icon>
      <h3 class="text-h6 mb-2">No Data Loaded</h3>
      <p class="text-body-2 text-medium-emphasis">
        Select a date range and click "Load Trends" to visualize billing metrics over time.
      </p>
    </v-card>

    <!-- Floating Action Button -->
    <div class="floating-actions">
      <transition name="fab-scale">
        <div v-show="fabOpen" class="speed-dial-actions">
          <v-btn
            size="small"
            icon
            color="primary"
            @click="exportToCSV"
            :disabled="!dataLoaded"
          >
            <v-icon>mdi-file-export</v-icon>
            <v-tooltip activator="parent" location="left">Export Data</v-tooltip>
          </v-btn>
          <v-btn
            size="small"
            icon
            color="primary"
            @click="toggleChartType"
            :disabled="!dataLoaded"
          >
            <v-icon>{{ chartType === 'bar' ? 'mdi-chart-line' : 'mdi-chart-bar' }}</v-icon>
            <v-tooltip activator="parent" location="left">
              Switch to {{ chartType === 'bar' ? 'Line' : 'Bar' }} Chart
            </v-tooltip>
          </v-btn>
          <v-btn
            size="small"
            icon
            color="primary"
            @click="resetFilters"
          >
            <v-icon>mdi-filter-off</v-icon>
            <v-tooltip activator="parent" location="left">Reset Filters</v-tooltip>
          </v-btn>
        </div>
      </transition>
      <v-btn
        icon
        size="large"
        color="primary"
        class="fab-main"
        @click="fabOpen = !fabOpen"
      >
        <v-icon>{{ fabOpen ? 'mdi-close' : 'mdi-dots-vertical' }}</v-icon>
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import TrendChart from '~/components/charts/TrendChart.vue'
import { useBillingData } from '~/composables/useBillingData'
import { useAtlasApi } from '~/composables/api'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Composables
const { 
  getMonthsInRange, 
  fetchBillingDataForMonth, 
  processBillingData,
  stringStartsWithAnyArrayElement 
} = useBillingData()
const { doMyBillingRoles } = useAtlasApi()

// Helper function to format date to YYYY-MM
const formatDateToYYYYMM = (date: Date | string | null): string | null => {
  if (!date) return null
  
  let dateObj: Date
  if (date instanceof Date) {
    dateObj = date
  } else if (typeof date === 'string') {
    // If already in YYYY-MM format, return as is
    if (/^\d{4}-\d{2}$/.test(date)) {
      return date
    }
    // Try to parse other date formats
    dateObj = new Date(date)
  } else {
    return null
  }
  
  if (isNaN(dateObj.getTime())) {
    return null
  }
  
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

// State
const loading = ref(false)
const dataLoaded = ref(false)
const startMonth = ref<string | null>(null)
const endMonth = ref<string | null>(null)
const startMenu = ref(false)
const endMenu = ref(false)
const productPrefix = ref('')
const productPrefixes = ref<string[]>([])
const prefixOptions = ref<string[] | null>([])
const paid = ref(false)
const originalItems = ref<any[]>([])
const filtersExpanded = ref<number | undefined>(undefined)
const selectedProducts = ref<string[]>([])
const availableProducts = ref<string[]>([])
const productsLoaded = ref(false)
const selectedConsulates = ref<string[]>([])
const availableConsulates = ref<string[]>([])
const consulatesLoaded = ref(false)
const tableSearch = ref('')
const fabOpen = ref(false)

// Metrics state
const metrics = ref({
  total: 0,
  paidCount: 0,
  redirectCount: 0,
})

// Chart state
const chartData = ref({
  labels: [] as string[],
  datasets: [] as any[],
})

// Table state
const trendItems = ref<any[]>([])
const trendHeaders = ref([
  { title: 'Month', key: 'month', align: 'start' as const },
  { title: 'Total Records', key: 'total', align: 'end' as const },
  { title: 'Paid Records', key: 'paid', align: 'end' as const },
  { title: 'Redirects', key: 'redirects', align: 'end' as const },
])

const itemsPerPageOptions = ref([
  { value: 10, title: '10' },
  { value: 25, title: '25' },
  { value: 50, title: '50' },
  { value: -1, title: 'All' }
])

// Computed
const formattedStartMonth = computed(() => {
  if (!startMonth.value) return ''
  
  // Handle both Date objects and string formats
  let dateObj: Date
  if (startMonth.value instanceof Date) {
    dateObj = startMonth.value
  } else if (typeof startMonth.value === 'string') {
    const [year, month] = startMonth.value.split('-')
    dateObj = new Date(parseInt(year), parseInt(month) - 1, 1)
  } else {
    return ''
  }
  
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
})

const formattedEndMonth = computed(() => {
  if (!endMonth.value) return ''
  
  // Handle both Date objects and string formats
  let dateObj: Date
  if (endMonth.value instanceof Date) {
    dateObj = endMonth.value
  } else if (typeof endMonth.value === 'string') {
    const [year, month] = endMonth.value.split('-')
    dateObj = new Date(parseInt(year), parseInt(month) - 1, 1)
  } else {
    return ''
  }
  
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
})

const canLoadData = computed(() => {
  if (!startMonth.value || !endMonth.value) return false
  
  try {
    const startStr = formatDateToYYYYMM(startMonth.value)
    const endStr = formatDateToYYYYMM(endMonth.value)
    return startStr && endStr && startStr <= endStr
  } catch (error) {
    console.error('[Trends] Date validation error:', error)
    return false
  }
})

const percentPaid = computed(() => {
  return metrics.value.total
    ? ((metrics.value.paidCount / metrics.value.total) * 100).toFixed(1)
    : '0.0'
})

const percentRedirects = computed(() => {
  return metrics.value.total
    ? ((metrics.value.redirectCount / metrics.value.total) * 100).toFixed(1)
    : '0.0'
})

const allProductsSelected = computed(() => {
  return (
    selectedProducts.value.length > 0 &&
    selectedProducts.value.length === availableProducts.value.length
  )
})

const allProductsIcon = computed(() => {
  if (allProductsSelected.value) return 'mdi-close-box'
  if (selectedProducts.value.length > 0) return 'mdi-minus-box'
  return 'mdi-checkbox-blank-outline'
})

const allConsulatesSelected = computed(() => {
  return (
    selectedConsulates.value.length > 0 &&
    selectedConsulates.value.length === availableConsulates.value.length
  )
})

const allConsulatesIcon = computed(() => {
  if (allConsulatesSelected.value) return 'mdi-close-box'
  if (selectedConsulates.value.length > 0) return 'mdi-minus-box'
  return 'mdi-checkbox-blank-outline'
})

const activeFilterCount = computed(() => {
  let count = 0
  if (selectedProducts.value.length > 0) count++
  if (selectedConsulates.value.length > 0) count++
  if (paid.value) count++
  return count
})

// Methods
const loadTrendsData = async () => {
  if (!startMonth.value || !endMonth.value) {
    return
  }

  loading.value = true
  originalItems.value = []
  let allData: any[] = []

  try {
    // Convert dates to YYYY-MM format
    const startMonthStr = formatDateToYYYYMM(startMonth.value)
    const endMonthStr = formatDateToYYYYMM(endMonth.value)
    
    if (!startMonthStr || !endMonthStr) {
      console.error('Invalid date format')
      return
    }

    // Get list of months between start and end dates
    const months = getMonthsInRange(startMonthStr, endMonthStr)

    // Fetch data for each month
    for (const month of months) {
      const monthData = await fetchBillingDataForMonth(month)
      allData = [...allData, ...monthData]
    }

    // Load available products for selection
    loadAvailableProducts(allData)

    // Load available consulates for selection
    loadAvailableConsulates(allData)

    // Store original data
    originalItems.value = allData

    // Process the data with filters
    processFilteredData()

    dataLoaded.value = true
  } catch (error) {
    console.error('Error loading trends data:', error)
  } finally {
    loading.value = false
  }
}

const processFilteredData = () => {
  // Clone original data for filtering
  let filteredData = [...originalItems.value]

  // Apply specific product filter if any products are selected
  if (selectedProducts.value.length > 0) {
    filteredData = filteredData.map((day) => {
      // Clone the day but filter products
      const filteredDay = {
        ...day,
        by_product: {} as Record<string, any>,
      }

      // Only include selected products
      Object.keys(day.by_product || {}).forEach((product) => {
        if (selectedProducts.value.includes(product)) {
          filteredDay.by_product[product] = day.by_product[product]
        }
      })

      return filteredDay
    })
  }

  // Apply consulate filter if any consulates are selected
  if (selectedConsulates.value.length > 0) {
    filteredData = filteredData.map((day) => {
      const newDay = {
        ...day,
        by_product: {} as Record<string, any>,
      }

      Object.keys(day.by_product || {}).forEach((product) => {
        // Filter each product's records based on consulate
        const filteredRecords: Record<string, any> = {}

        Object.keys(day.by_product[product] || {}).forEach((key) => {
          const record = day.by_product[product][key]
          if (
            record.consulate &&
            selectedConsulates.value.includes(record.consulate)
          ) {
            filteredRecords[key] = record
          }
        })

        // Only include product if there are any matching records
        if (Object.keys(filteredRecords).length > 0) {
          newDay.by_product[product] = filteredRecords
        }
      })

      return newDay
    })
  }

  // Apply prefix or paid filters using the existing processBillingData method
  const processed = processBillingData(
    filteredData,
    prefixOptions.value ? productPrefixes.value : productPrefix.value,
    paid.value
  )

  // Update metrics and visualizations
  metrics.value = processed.metrics
  chartData.value = prepareMonthlyChartData(filteredData)
  trendItems.value = prepareMonthlyTableData(filteredData)
}

const prepareMonthlyChartData = (data: any[]) => {
  // Group data by month and product
  let dataByMonth: Record<string, any> = {}
  let dataByProductAndMonth: Record<string, Record<string, any>> = {}

  // Pre-initialize months for consistent data
  data.forEach((day) => {
    const month = day.rkey.substring(0, 7)
    if (!dataByMonth[month]) {
      dataByMonth[month] = { total: 0, paid: 0, redirects: 0 }
    }
  })

  // Collect data by month and by product
  data.forEach((day) => {
    const month = day.rkey.substring(0, 7)

    const searchPrefixes =
      prefixOptions.value && productPrefixes.value.length > 0
        ? productPrefixes.value
        : productPrefix.value
        ? [productPrefix.value]
        : []

    Object.keys(day.by_product || {}).forEach((product) => {
      // Apply product prefix filter if specified
      if (
        searchPrefixes.length === 0 ||
        stringStartsWithAnyArrayElement(product, searchPrefixes)
      ) {
        // Initialize product data if needed
        if (!dataByProductAndMonth[product]) {
          dataByProductAndMonth[product] = {}
        }

        // Initialize month data for this product
        if (!dataByProductAndMonth[product][month]) {
          dataByProductAndMonth[product][month] = {
            total: 0,
            paid: 0,
            redirects: 0,
          }
        }

        Object.keys(day.by_product[product] || {}).forEach((key) => {
          const record = day.by_product[product][key]

          // Apply paid filter
          if (!paid.value || (paid.value && record.paidAt)) {
            // Update overall stats
            dataByMonth[month].total++

            if (record.paidAt) {
              dataByMonth[month].paid++
            }

            if (record.isRedirect) {
              dataByMonth[month].redirects++
            }

            // Update product-specific stats
            dataByProductAndMonth[product][month].total++

            if (record.paidAt) {
              dataByProductAndMonth[product][month].paid++
            }

            if (record.isRedirect) {
              dataByProductAndMonth[product][month].redirects++
            }
          }
        })
      }
    })
  })

  // Sort months chronologically
  const sortedMonths = Object.keys(dataByMonth).sort()

  // Prepare datasets for the chart
  let datasets = []

  // If specific products are selected, show data for each product
  if (selectedProducts.value.length > 0) {
    // Check for products that have no paid items and exclude them
    const productsWithPaid = selectedProducts.value.filter((product) => {
      // Check if product has at least one month with paid records
      return Object.values(dataByProductAndMonth[product] || {}).some(
        (monthData: any) => monthData.paid > 0
      )
    })

    // Create datasets for each selected product
    productsWithPaid.forEach((product, index) => {
      // Paid % dataset for this product
      const paidData = sortedMonths.map((month) => {
        const productMonthData = dataByProductAndMonth[product]?.[month]
        if (!productMonthData || productMonthData.total === 0) return 0
        return (
          (productMonthData.paid / productMonthData.total) *
          100
        ).toFixed(1)
      })

      // Only add paid dataset if there is at least one non-zero value
      if (paidData.some((val) => parseFloat(val as string) > 0)) {
        datasets.push({
          label: `${product} - Paid %`,
          data: paidData,
        })
      }

      // Redirect % dataset for this product
      const redirectData = sortedMonths.map((month) => {
        const productMonthData = dataByProductAndMonth[product]?.[month]
        if (!productMonthData || productMonthData.total === 0) return 0
        return (
          (productMonthData.redirects / productMonthData.total) *
          100
        ).toFixed(1)
      })

      // Only add redirect dataset if there is at least one non-zero value
      if (redirectData.some((val) => parseFloat(val as string) > 0)) {
        datasets.push({
          label: `${product} - Redirect %`,
          borderDash: [5, 5], // Make these dashed lines to distinguish
          data: redirectData,
        })
      }
    })

    // Add relative market share dataset when exactly two products are selected
    if (selectedProducts.value.length === 2) {
      // Get the two products
      const product1 = selectedProducts.value[0]
      const product2 = selectedProducts.value[1]

      // Create a dataset for relative market share (product1 vs product2)
      const comparisonData = sortedMonths.map((month) => {
        const p1Data = dataByProductAndMonth[product1]?.[month]
        const p2Data = dataByProductAndMonth[product2]?.[month]

        if (
          !p1Data ||
          !p2Data ||
          p1Data.total === 0 ||
          p2Data.total === 0
        ) {
          return 50 // Equal market share when no data
        }

        const totalRecords = p1Data.total + p2Data.total
        return ((p1Data.total / totalRecords) * 100).toFixed(1)
      })

      // Add dataset for product comparison
      datasets.push({
        label: `${product1} vs ${product2} (%)`,
        pointStyle: 'triangle',
        borderDash: [10, 5],
        fill: false,
        data: comparisonData,
        // Group this dataset separately
        yAxisID: 'comparison',
      })
    }
  } else {
    // Default datasets (overall stats) when no specific products are selected
    datasets = [
      {
        label: 'Paid %',
        data: sortedMonths.map((month) => {
          const monthData = dataByMonth[month]
          return monthData.total > 0
            ? ((monthData.paid / monthData.total) * 100).toFixed(1)
            : 0
        }),
      },
      {
        label: 'Redirect %',
        data: sortedMonths.map((month) => {
          const monthData = dataByMonth[month]
          return monthData.total > 0
            ? ((monthData.redirects / monthData.total) * 100).toFixed(1)
            : 0
        }),
      },
    ]
  }

  return {
    labels: sortedMonths,
    datasets: datasets,
  }
}

const prepareMonthlyTableData = (data: any[]) => {
  // Group data by month and by product
  let dataByMonth: Record<string, any> = {}
  let dataByProductAndMonth: Record<string, Record<string, any>> = {}

  // Initialize data structures
  data.forEach((day) => {
    const month = day.rkey.substring(0, 7)
    if (!dataByMonth[month]) {
      dataByMonth[month] = { total: 0, paid: 0, redirects: 0 }
    }
  })

  // Process the data by month and by product
  data.forEach((day) => {
    const month = day.rkey.substring(0, 7)

    const searchPrefixes =
      prefixOptions.value && productPrefixes.value.length > 0
        ? productPrefixes.value
        : productPrefix.value
        ? [productPrefix.value]
        : []

    Object.keys(day.by_product || {}).forEach((product) => {
      // Apply product prefix filter if specified
      if (
        searchPrefixes.length === 0 ||
        stringStartsWithAnyArrayElement(product, searchPrefixes)
      ) {
        // Initialize product data if needed
        if (!dataByProductAndMonth[product]) {
          dataByProductAndMonth[product] = {}
        }

        // Initialize month data for this product
        if (!dataByProductAndMonth[product][month]) {
          dataByProductAndMonth[product][month] = {
            total: 0,
            paid: 0,
            redirects: 0,
          }
        }

        Object.keys(day.by_product[product] || {}).forEach((key) => {
          const record = day.by_product[product][key]

          // Apply paid filter
          if (!paid.value || (paid.value && record.paidAt)) {
            // Update overall stats for the month
            dataByMonth[month].total++

            if (record.paidAt) {
              dataByMonth[month].paid++
            }

            if (record.isRedirect) {
              dataByMonth[month].redirects++
            }

            // Update product-specific stats for the month
            dataByProductAndMonth[product][month].total++

            if (record.paidAt) {
              dataByProductAndMonth[product][month].paid++
            }

            if (record.isRedirect) {
              dataByProductAndMonth[product][month].redirects++
            }
          }
        })
      }
    })
  })

  // Prepare table data
  const sortedMonths = Object.keys(dataByMonth).sort()
  let tableData: any[] = []

  // If specific products are selected, show details for each product
  if (selectedProducts.value.length > 0) {
    // First, add an overview row for each month
    sortedMonths.forEach((month) => {
      const monthData = dataByMonth[month]
      tableData.push({
        month: month,
        product: 'All Selected Products',
        total: monthData.total,
        paid: monthData.paid,
        paidPercent:
          monthData.total > 0
            ? ((monthData.paid / monthData.total) * 100).toFixed(1)
            : '0.0',
        redirects: monthData.redirects,
        redirectPercent:
          monthData.total > 0
            ? ((monthData.redirects / monthData.total) * 100).toFixed(1)
            : '0.0',
        isHeader: true,
      })

      // Then add rows for each selected product in this month
      selectedProducts.value.forEach((product) => {
        const productMonthData = dataByProductAndMonth[product]?.[month]
        if (productMonthData && productMonthData.total > 0) {
          tableData.push({
            month: month,
            product: product,
            total: productMonthData.total,
            paid: productMonthData.paid,
            paidPercent: (
              (productMonthData.paid / productMonthData.total) *
              100
            ).toFixed(1),
            redirects: productMonthData.redirects,
            redirectPercent: (
              (productMonthData.redirects / productMonthData.total) *
              100
            ).toFixed(1),
            isHeader: false,
          })
        }
      })
    })

    // Update the table headers to include product column
    trendHeaders.value = [
      { title: 'Month', key: 'month', align: 'start' as const },
      { title: 'Product', key: 'product', align: 'start' as const },
      { title: 'Total Records', key: 'total', align: 'end' as const },
      { title: 'Paid Records', key: 'paid', align: 'end' as const },
      { title: 'Redirects', key: 'redirects', align: 'end' as const },
    ]
  } else {
    // Default table for all products (just by month)
    tableData = sortedMonths.map((month) => {
      const monthData = dataByMonth[month]
      return {
        month,
        product: '',
        total: monthData.total,
        paid: monthData.paid,
        paidPercent:
          monthData.total > 0
            ? ((monthData.paid / monthData.total) * 100).toFixed(1)
            : '0.0',
        redirects: monthData.redirects,
        redirectPercent:
          monthData.total > 0
            ? ((monthData.redirects / monthData.total) * 100).toFixed(1)
            : '0.0',
      }
    })

    // Reset the headers (no product column needed)
    trendHeaders.value = [
      { title: 'Month', key: 'month', align: 'start' as const },
      { title: 'Total Records', key: 'total', align: 'end' as const },
      { title: 'Paid Records', key: 'paid', align: 'end' as const },
      { title: 'Redirects', key: 'redirects', align: 'end' as const },
    ]
  }

  return tableData
}

// Product selection methods
const toggleAllProducts = () => {
  if (allProductsSelected.value) {
    selectedProducts.value = []
  } else {
    selectedProducts.value = [...availableProducts.value]
  }
}

const removeSelectedProduct = (product: string) => {
  selectedProducts.value = selectedProducts.value.filter(
    (p) => p !== product
  )
}

const loadAvailableProducts = (data: any[]) => {
  productsLoaded.value = false

  // Extract unique product names from the data
  const productSet = new Set<string>()
  data.forEach((day) => {
    Object.keys(day.by_product || {}).forEach((product) => {
      productSet.add(product)
    })
  })

  availableProducts.value = [...productSet].sort()
  productsLoaded.value = true
}

// Consulate selection methods
const toggleAllConsulates = () => {
  if (allConsulatesSelected.value) {
    selectedConsulates.value = []
  } else {
    selectedConsulates.value = [...availableConsulates.value]
  }
}

const removeSelectedConsulate = (consulate: string) => {
  selectedConsulates.value = selectedConsulates.value.filter(
    (c) => c !== consulate
  )
}

const loadAvailableConsulates = (data: any[]) => {
  consulatesLoaded.value = false
  const consulateSet = new Set<string>()

  // Extract unique consulate names from the data
  data.forEach((day) => {
    Object.keys(day.by_product || {}).forEach((product) => {
      Object.values(day.by_product[product] || {}).forEach((record: any) => {
        if (record.consulate) {
          consulateSet.add(record.consulate)
        }
      })
    })
  })

  availableConsulates.value = [...consulateSet].sort()
  consulatesLoaded.value = true
}

// Date picker methods
const clearStartMonth = () => {
  startMonth.value = null
}

const clearEndMonth = () => {
  endMonth.value = null
}

const onStartMonthSelect = () => {
  startMenu.value = false
}

const onEndMonthSelect = () => {
  endMenu.value = false
}

// Action methods
const refreshData = () => {
  if (dataLoaded.value) {
    loadTrendsData()
  }
}

const resetFilters = () => {
  selectedProducts.value = []
  selectedConsulates.value = []
  paid.value = false
  if (dataLoaded.value) {
    processFilteredData()
  }
}

const exportToCSV = () => {
  if (!dataLoaded.value || trendItems.value.length === 0) {
    const { $toast } = useNuxtApp()
    if ($toast) {
      $toast.warning('No data available to export')
    }
    return
  }

  try {
    // Prepare data for export
    const exportData = trendItems.value.map(item => {
      const baseData = {
        Month: item.month,
        'Total Records': item.total,
        'Paid Records': item.paid,
        'Paid Percentage': `${item.paidPercent}%`,
        'Redirects': item.redirects,
        'Redirect Percentage': `${item.redirectPercent}%`
      }
      
      // Add product column if products are selected
      if (selectedProducts.value.length > 0) {
        return {
          ...baseData,
          Product: item.product,
          'Is Header': item.isHeader ? 'Yes' : 'No'
        }
      }
      
      return baseData
    })

    // Create CSV content
    const headers = Object.keys(exportData[0])
    const csvContent = [
      headers.join(','),
      ...exportData.map(row => 
        headers.map(header => {
          const value = row[header]
          // Escape values that contain commas or quotes
          return typeof value === 'string' && (value.includes(',') || value.includes('"'))
            ? `"${value.replace(/"/g, '""')}"`
            : value
        }).join(',')
      )
    ].join('\n')

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      
      // Generate filename with date range
      const startStr = formatDateToYYYYMM(startMonth.value) || 'unknown'
      const endStr = formatDateToYYYYMM(endMonth.value) || 'unknown'
      const filename = `billing-trends-${startStr}-to-${endStr}.csv`
      
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Show success message
      const { $toast } = useNuxtApp()
      if ($toast) {
        $toast.success(`Exported ${exportData.length} records to ${filename}`)
      }
    }
  } catch (error) {
    console.error('[Trends] CSV export error:', error)
    const { $toast } = useNuxtApp()
    if ($toast) {
      $toast.error('Failed to export data. Please try again.')
    }
  }
}

// Chart type state
const chartType = ref<'bar' | 'line'>('bar')

const toggleChartType = () => {
  chartType.value = chartType.value === 'bar' ? 'line' : 'bar'
  
  // Update chart data with new type
  if (dataLoaded.value) {
    // Trigger chart re-render by updating the chart data reference
    const currentData = chartData.value
    chartData.value = {
      ...currentData,
      _chartType: chartType.value // Add type hint for TrendChart component
    }
  }
  
  const { $toast } = useNuxtApp()
  if ($toast) {
    $toast.info(`Switched to ${chartType.value} chart`)
  }
}

// Lifecycle
onMounted(async () => {
  // Set default date range first
  const now = new Date()
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  
  startMonth.value = previousMonth
  endMonth.value = currentMonth
  
  try {
    const myRoles = await doMyBillingRoles()

    productPrefixes.value = []

    if (myRoles === 'admin') {
      prefixOptions.value = null
      productPrefix.value = ''
    } else if (myRoles && myRoles.productPrefixes) {
      prefixOptions.value = myRoles.productPrefixes
    } else {
      // Fallback for development/testing
      prefixOptions.value = null
      productPrefix.value = ''
      console.warn('[Trends] Using fallback product prefixes due to unexpected API response:', myRoles)
    }
  } catch (error) {
    console.error('[Trends] Error loading billing roles:', error)
    
    // Development fallback - allow all products
    prefixOptions.value = null
    productPrefix.value = ''
    
    // Show user-friendly message
    const { $toast } = useNuxtApp()
    if ($toast) {
      $toast.warning('Could not load user permissions. Using default access level.')
    }
  }
})

// Watchers
watch(paid, () => {
  if (dataLoaded.value) {
    processFilteredData()
  }
})

watch(productPrefix, () => {
  if (dataLoaded.value) {
    processFilteredData()
  }
})

watch(productPrefixes, () => {
  if (dataLoaded.value) {
    processFilteredData()
  }
})

watch(selectedProducts, () => {
  if (dataLoaded.value) {
    processFilteredData()
  }
})

watch(selectedConsulates, () => {
  if (dataLoaded.value) {
    processFilteredData()
  }
})
</script>

<style scoped lang="scss">
.trends-page {
  padding: 16px;
  max-width: 1400px;
  margin: 0 auto;
}

// Magic Header (44px height)
.magic-header {
  position: relative;
  background: linear-gradient(135deg, rgba(var(--v-theme-primary-base), 0.03) 0%, rgba(var(--v-theme-primary-base), 0.05) 100%);
  border: 1px solid rgba(var(--v-theme-primary-base), 0.1);
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(
      45deg,
      transparent,
      rgba(255, 255, 255, 0.1),
      transparent
    );
    transform: rotate(45deg) translateX(-100%);
    transition: transform 0.6s ease;
  }
  
  &:hover::before {
    transform: rotate(45deg) translateX(100%);
  }
  
  .header-content {
    display: flex;
    align-items: center;
    gap: 12px;
    position: relative;
    z-index: 1;
  }
  
  .icon-badge {
    width: 32px;
    height: 32px;
    background: rgba(var(--v-theme-primary-base), 0.1);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    
    &:hover {
      transform: rotate(360deg);
      background: rgba(var(--v-theme-primary-base), 0.15);
    }
  }
  
  .header-text {
    flex: 1;
    
    .header-title {
      font-size: 1.25rem;
      font-weight: 600;
      line-height: 1.2;
      margin: 0;
    }
    
    .header-subtitle {
      font-size: 0.875rem;
      opacity: 0.7;
      line-height: 1.2;
    }
  }
}

// Control Panel
.control-panel {
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

// Metric Cards
.metric-card {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  .metric-label {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    opacity: 0.7;
    margin-bottom: 4px;
  }
  
  .metric-value {
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.2;
  }
  
  .metric-percent {
    font-size: 0.875rem;
    font-weight: 400;
    opacity: 0.7;
    margin-left: 4px;
  }
  
  .metric-icon {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 32px;
    opacity: 0.1;
  }
}

// Data Table
.data-table-card {
  overflow: hidden;
  
  .table-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid rgba(var(--v-theme-primary-base), 0.1);
    background: rgba(var(--v-theme-primary-base), 0.02);
    
    .table-title {
      display: flex;
      align-items: center;
      font-size: 0.875rem;
      font-weight: 500;
    }
    
    .table-search {
      max-width: 300px;
    }
  }
}

.trend-table {
  :deep(.v-data-table__td) {
    padding: 8px 12px !important;
    font-size: 0.875rem;
  }
  
  :deep(.v-data-table__th) {
    padding: 8px 12px !important;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .table-header-row {
    background: rgba(var(--v-theme-primary-base), 0.05);
    font-weight: 500;
  }
}

// Selected Filters
.selected-filters {
  padding: 8px;
  background: rgba(var(--v-theme-primary-base), 0.02);
  border-radius: 4px;
}

// Floating Action Button
.floating-actions {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 100;
  
  .speed-dial-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 8px;
    align-items: center;
  }
  
  .fab-main {
    background: linear-gradient(135deg, rgba(var(--v-theme-primary-base), 0.9) 0%, rgba(var(--v-theme-primary-base), 1) 100%);
    box-shadow: 0 4px 12px rgba(var(--v-theme-primary-base), 0.3);
    
    &:hover {
      transform: rotate(90deg);
    }
  }
}

// Animations
.fab-scale-enter-active,
.fab-scale-leave-active {
  transition: all 0.3s ease;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  opacity: 0;
  transform: scale(0) translateY(20px);
}

// Theme-specific styles
.v-theme--haloDawn {
  .magic-header {
    background: linear-gradient(135deg, rgba(25, 118, 210, 0.03) 0%, rgba(25, 118, 210, 0.05) 100%);
    border-color: rgba(25, 118, 210, 0.1);
  }
  
  .header-title {
    color: #0D47A1;
  }
  
  .icon-badge {
    background: rgba(25, 118, 210, 0.1);
    color: #1976D2;
  }
}

.v-theme--haloNight {
  .magic-header {
    background: linear-gradient(135deg, rgba(21, 101, 192, 0.1) 0%, rgba(21, 101, 192, 0.15) 100%);
    border-color: rgba(144, 202, 249, 0.2);
  }
  
  .header-title {
    color: #90CAF9;
  }
  
  .icon-badge {
    background: rgba(144, 202, 249, 0.15);
    color: #64B5F6;
  }
}

.v-theme--haloNexus {
  .magic-header {
    background: linear-gradient(135deg, rgba(0, 137, 123, 0.03) 0%, rgba(0, 137, 123, 0.05) 100%);
    border-color: rgba(0, 137, 123, 0.1);
  }
  
  .header-title {
    color: #00695C;
  }
  
  .icon-badge {
    background: rgba(0, 137, 123, 0.1);
    color: #00897B;
  }
}

.v-theme--haloLegacy {
  .magic-header {
    background: linear-gradient(135deg, rgba(57, 73, 171, 0.03) 0%, rgba(57, 73, 171, 0.05) 100%);
    border-color: rgba(57, 73, 171, 0.1);
  }
  
  .header-title {
    color: #283593;
  }
  
  .icon-badge {
    background: rgba(57, 73, 171, 0.1);
    color: #3949AB;
  }
}

// Mobile responsiveness
@media (max-width: 600px) {
  .trends-page {
    padding: 12px;
  }
  
  .magic-header {
    padding: 8px 12px;
    
    .header-subtitle {
      display: none;
    }
  }
  
  .table-search {
    max-width: 200px;
  }
  
  .floating-actions {
    bottom: 16px;
    right: 16px;
  }
  
  .metric-value {
    font-size: 1.25rem;
  }
}
</style>