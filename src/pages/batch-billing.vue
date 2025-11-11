<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="p-3 mb-3">
      <PageHeader
        title="Batch Billing"
        description="Process AWB batch billing"
        iconName="mdi-file-document-multiple"
        :loading="loading"
        @refresh="loadData"
      >
        <div class="flex items-center gap-2">
          <span v-if="items.length > 0" class="text-sm text-muted-foreground">
            {{ items.length }} {{ items.length === 1 ? 'record' : 'records' }}
          </span>
        </div>
      </PageHeader>
    </Card>
      <!-- Compact Control Panel -->
      <Card class="mb-4 control-panel">
        <CardContent class="p-4">
          <div class="grid grid-cols-12 gap-4 items-center">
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
            
            <div class="col-span-12 md:col-span-3">
              <Select
                v-model="country"
                :options="countryOptions"
                label="Country/Consulate"
                placeholder="Select country"
              >
                <template #prepend>
                  <Icon name="mdi:earth" />
                </template>
              </Select>
            </div>
            
            <div class="col-span-12 md:col-span-6 flex justify-end gap-2">
              <Button
                color="primary"
                size="sm"
                @click="loadData"
                :loading="loading"
                :disabled="!month || !country"
                class="action-btn"
              >
                <Icon name="mdi:database-search" class="mr-2" />
                Load Data
              </Button>
              
              <Divider orientation="vertical" class="h-8 mx-2" />
              
              <VueJsonToCsv 
                :json-data="items" 
                :csv-title="fileName"
                :fileName="fileName"
                class="csv-export-wrapper"
              >
                <Button
                  color="success"
                  size="sm"
                  :disabled="items.length === 0"
                >
                  <Icon name="mdi:export" class="mr-2" />
                  Export CSV
                  <Badge
                    v-if="items.length > 0"
                    variant="error"
                    class="ml-1"
                  >
                    {{ count }}
                  </Badge>
                </Button>
              </VueJsonToCsv>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Enhanced Data Table -->
      <Card class="data-table-card">
        <div class="table-header text-accent-background">
          <div class="table-title">
            <Icon name="mdi:table" size="small" class="mr-2" />
            <span>Batch Records</span>
            <Chip
              size="sm"
              variant="secondary"
              class="ml-2"
            >
              {{ count }}
            </Chip>
          </div>
          <Input
            v-model="search"
            placeholder="Search records..."
            class="table-search"
          >
            <template #prepend>
              <Icon name="mdi:magnify" />
            </template>
          </Input>
        </div>
        
        <DataTable
          :headers="headers"
          :items="filteredItems"
          :search="search"
          :items-per-page-options="itemsPerPageOptions"
          :loading="loading"
          item-value="uid"
          density="compact"
          hover
        >
          <template v-slot:loading>
            <div class="p-8">
              <Skeleton v-for="i in 10" :key="i" class="h-12 mb-2" />
            </div>
          </template>
          
          <template v-slot:no-data>
            <div class="text-center py-8">
              <Icon name="mdi:file-document-outline" size="48" class="text-muted-foreground" />
              <p class="text-muted-foreground mt-2">No batch billing records found</p>
              <p class="text-sm text-muted-foreground">Select month and country, then click "Load Data"</p>
            </div>
          </template>
          
          <template v-slot:bottom>
            <div class="px-4 py-2 flex items-center gap-2">
              <Chip size="sm" variant="secondary">
                <Icon name="mdi:sigma" size="sm" class="mr-1" />
                Total: {{ count }}
              </Chip>
              <Chip size="sm" variant="secondary" v-if="month && country">
                <Icon name="mdi:calendar" size="sm" class="mr-1" />
                {{ formatMonth(month) }}
              </Chip>
              <Chip size="sm" variant="secondary" v-if="country">
                <Icon name="mdi:map-marker" size="sm" class="mr-1" />
                {{ country }}
              </Chip>
            </div>
          </template>
        </DataTable>
      </Card>

    <!-- Floating Action Button with Speed Dial -->
    <div class="floating-actions">
      <transition name="fab-scale">
        <div v-show="speedDialOpen" class="speed-dial-actions">
          <Tooltip text="Refresh Data" side="left">
            <Button
              size="icon"
              color="primary"
              @click="loadData"
              :disabled="!month || !country"
              class="speed-dial-btn w-10 h-10"
            >
              <Icon name="mdi:refresh" />
            </Button>
          </Tooltip>
          <Tooltip text="Export CSV" side="left">
            <Button
              size="icon"
              color="success"
              @click="exportData"
              :disabled="items.length === 0"
              class="speed-dial-btn w-10 h-10"
            >
              <Icon name="mdi:download" />
            </Button>
          </Tooltip>
          <Tooltip text="Advanced Filter" side="left">
            <Button
              size="icon"
              color="warning"
              @click="showFilterDialog"
              class="speed-dial-btn w-10 h-10"
            >
              <Icon name="mdi:filter" />
            </Button>
          </Tooltip>
        </div>
      </transition>
      <Button
        size="icon"
        :color="speedDialOpen ? 'error' : 'primary'"
        @click="speedDialOpen = !speedDialOpen"
        class="fab-main w-14 h-14"
      >
        <Icon :name="speedDialOpen ? 'mdi:close' : 'mdi:dots-vertical'" />
      </Button>
    </div>

    <!-- Advanced Filter Dialog -->
    <Dialog v-model="filterDialog" :max-width="500">
      <Card>
        <CardHeader>
          <div class="flex items-center text-lg font-semibold">
            <Icon name="mdi:filter-variant" class="mr-2" />
            Advanced Filters
          </div>
        </CardHeader>
        <CardContent>
          <Input
            v-model="filters.uid"
            label="UID"
            class="mb-3"
          />
          <Input
            v-model="filters.batchId"
            label="Batch ID"
            class="mb-3"
          />
          <DatePicker
            v-model="filters.dateRange"
            label="Date Range"
          />
        </CardContent>
        <div class="p-3 flex justify-end gap-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            @click="clearFilters"
          >
            Clear
          </Button>
          <Button
            color="primary"
            size="sm"
            @click="applyFilters"
          >
            Apply
          </Button>
        </div>
      </Card>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import VueJsonToCsv from '~/components/VueJsonToCsv.vue'
import { useBillingApi } from '~/composables/api'
import { useToast } from '~/composables/useToast'
import { DateTime } from 'luxon'

// Components are auto-imported by Nuxt from ~/components/ui/
// No explicit imports needed for: Button, Card, Icon, DatePicker, Select, etc.

// Define page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const toast = useToast()

// Types
interface BatchBillingItem {
  uid: string
  batch_id: string
  country: string
  createdAt: string
}

interface Filters {
  uid: string
  batchId: string
  dateRange: string[]
}

// Composables
const { getBatchBilling } = useBillingApi()

// State
const loading = ref(false)
const month = ref(new Date().toISOString().substring(0, 7))
const country = ref('')
const countryOptions = [
  { label: 'China', value: 'China' },
  { label: 'Mongolia', value: 'Mongolia' }
]
const items = ref<BatchBillingItem[]>([])
const fileName = ref('batch_billing_export.csv')
const search = ref('')
const speedDialOpen = ref(false)
const filterDialog = ref(false)
const filters = ref<Filters>({
  uid: '',
  batchId: '',
  dateRange: []
})

const itemsPerPageOptions = ref([
  { value: 10, title: '10' },
  { value: 25, title: '25' },
  { value: 50, title: '50' },
  { value: -1, title: 'All' }
])

const headers = ref([
  { title: 'UID', key: 'uid', sortable: true },
  { title: 'Batch ID', key: 'batch_id', sortable: true },
  { title: 'Country', key: 'country', sortable: true },
  { title: 'Date', key: 'createdAt', sortable: true }
])

// Computed
const count = computed(() => items.value.length)

const filteredItems = computed(() => {
  let filtered = items.value

  // Apply advanced filters
  if (filters.value.uid) {
    filtered = filtered.filter(item => 
      item.uid.toLowerCase().includes(filters.value.uid.toLowerCase())
    )
  }
  
  if (filters.value.batchId) {
    filtered = filtered.filter(item => 
      item.batch_id.toLowerCase().includes(filters.value.batchId.toLowerCase())
    )
  }

  return filtered
})

const formatMonth = (monthStr: string) => {
  if (!monthStr) return ''
  return DateTime.fromISO(monthStr).toFormat('MMMM yyyy')
}

// Methods
const loadData = async () => {
  if (!month.value || !country.value) {
    toast.warning('Please select both month and country')
    return
  }

  loading.value = true
  items.value = []

  try {
    // Make 4 sequential calls with suffixes 0-3
    for (let i = 0; i < 4; i++) {
      const monthWithSuffix = `${month.value}-${i}`
      const response = await getBatchBilling(
        monthWithSuffix,
        country.value
      )
      if (response.data && response.data.Items) {
        items.value = [...items.value, ...response.data.Items]
      }
    }

    // Update filename with month and country
    fileName.value = `batch_billing_${country.value}_${month.value}.csv`

    if (items.value.length === 0) {
      toast.info('No batch billing records found for the selected period')
    } else {
      toast.success(`Loaded ${items.value.length} batch billing records`)
    }
  } catch (error) {
    console.error('Error loading batch billing data:', error)
    toast.error('Failed to load batch billing data')
  } finally {
    loading.value = false
  }
}


const exportData = () => {
  // Trigger the VueJsonToCsv export
  const exportBtn = document.querySelector('.csv-export-wrapper button') as HTMLButtonElement
  if (exportBtn) {
    exportBtn.click()
  }
  speedDialOpen.value = false
}

const showFilterDialog = () => {
  filterDialog.value = true
  speedDialOpen.value = false
}

const clearFilters = () => {
  filters.value = {
    uid: '',
    batchId: '',
    dateRange: []
  }
}

const applyFilters = () => {
  filterDialog.value = false
}

// Watchers - only load when both values are present
watch([month, country], ([newMonth, newCountry], [oldMonth, oldCountry]) => {
  if (newMonth && newCountry) {
    // Only load if values actually changed
    if (newMonth !== oldMonth || newCountry !== oldCountry) {
      loadData()
    }
  }
})

// Lifecycle
onMounted(() => {
  // Data will be loaded when both month and country are selected
})
</script>

<style scoped>
/* Minimal styles - most styling done via Tailwind classes */
</style>