<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="AWB Generation Errors"
        description="Track and analyze shipment generation errors"
        iconName="mdi-alert-circle-outline"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="errorCount > 0" variant="destructive">
            <Icon name="mdi-alert" size="14" class="mr-1" />
            {{ errorCount }} Errors
          </Badge>
          <Button
            v-if="selectedDate && export_records.length > 0"
            @click="exportToCSV"
            variant="default"
            size="sm"
            class="bg-red-600 hover:bg-red-700"
          >
            <Icon name="mdi-export-variant" size="16" class="mr-2" />
            Export
            <Badge variant="secondary" class="ml-2">{{ errorCount }}</Badge>
          </Button>
        </div>
      </PageHeader>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Date Selection -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Date
          </label>
          <Input
            v-model="selectedDate"
            type="date"
          />
        </div>

        <!-- Product Prefix with Favorites -->
        <div class="md:col-span-6">
          <ProductPrefixSelector
            v-model="productPrefixes"
            :prefixOptions="prefixOptions"
            storageKey="error_product_prefix_favorites"
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-3 flex justify-end">
          <Button
            @click="fetchErrorData"
            :disabled="!selectedDate || loading"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" :class="{ 'animate-spin': loading }" />
            {{ loading ? 'Loading...' : 'Refresh' }}
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="items"
      :headers="headers"
      :loading="loading"
      :searchable="true"
      :paginated="true"
      :itemsPerPage="25"
      title="Error Records"
      header-icon="mdi-alert-circle"
    >
      <template #item.createdAt="{ item }">
        <span class="text-sm text-muted-foreground">{{ formatDate(item.createdAt) }}</span>
      </template>

      <template #item.internal_code="{ item }">
        <Badge variant="default" class="text-xs">{{ item.internal_code }}</Badge>
      </template>

      <template #item.errorCode="{ item }">
        <Badge :variant="getErrorVariant(item.errorCode)" class="text-xs">
          {{ item.errorCode }}
        </Badge>
      </template>

      <template #item.errorMessage="{ item }">
        <div class="max-w-[300px] truncate text-sm" :title="item.errorMessage">
          {{ item.errorMessage }}
        </div>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-check-circle-outline" size="64" class="text-green-600" />
          <h3 class="text-lg font-semibold">No Errors Found</h3>
          <p class="text-sm text-muted-foreground">
            {{ selectedDate ? 'Great! No AWB generation errors for this date.' : 'Select a date to check for errors' }}
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import ProductPrefixSelector from '~/components/ProductPrefixSelector.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface ErrorRecord {
  createdAt: string
  internal_code: string
  consulate: string
  uid: string
  uuid: string
  courier: string
  errorCode: string
  errorMessage: string
  country: string
}

// Composables
const toast = useToast()
const { $api } = useNuxtApp()

// State
const loading = ref(false)
const selectedDate = ref(new Date().toISOString().substring(0, 10)) // Today
const errorCount = ref(0)
const productPrefixes = ref<string[]>([])
const prefixOptions = ref<any[]>([])
const items = ref<ErrorRecord[]>([])
const original_items = ref<ErrorRecord[]>([])
const export_records = ref<any[]>([])

const headers = [
  { title: 'Date', key: 'createdAt', sortable: true },
  { title: 'Product', key: 'internal_code', sortable: true },
  { title: 'Consulate', key: 'consulate', sortable: true },
  { title: 'UID', key: 'uid', sortable: true },
  { title: 'Courier', key: 'courier', sortable: true },
  { title: 'Error Code', key: 'errorCode', sortable: true },
  { title: 'Error Message', key: 'errorMessage', sortable: false }
]

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-file-export',
    title: 'Export CSV',
    handler: () => exportToCSV(),
    enabled: export_records.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => fetchErrorData(),
    enabled: !!selectedDate.value && !loading.value,
    variant: 'secondary'
  }
])

// Methods
const fetchErrorData = async () => {
  if (!selectedDate.value) return

  loading.value = true
  original_items.value = []

  try {
    // No caching - errors should be fresh
    const response = await $api.billing.getErrors(selectedDate.value, false)

    if (response.data && response.data.Items) {
      original_items.value = response.data.Items

      // Extract unique products for filter
      const uniqueProducts = [...new Set(response.data.Items.map((e: ErrorRecord) => e.internal_code))]
      prefixOptions.value = uniqueProducts.map(p => ({ text: p, value: p }))
    }

    filter_items()
    toast.success(`Loaded ${original_items.value.length} error records`)
  } catch (error) {
    console.error(`Error loading error data for ${selectedDate.value}:`, error)
    toast.error('Failed to load error data')
  } finally {
    loading.value = false
  }
}

const filter_items = () => {
  if (!original_items.value || original_items.value.length === 0) {
    items.value = []
    export_records.value = []
    errorCount.value = 0
    return
  }

  const searchPrefixes = productPrefixes.value || []
  let filtered = original_items.value

  // Filter by product prefix if any selected
  if (searchPrefixes.length > 0) {
    filtered = original_items.value.filter(error =>
      stringStartsWithAnyArrayElement(error.internal_code, searchPrefixes)
    )
  }

  items.value = filtered
  errorCount.value = filtered.length

  // Prepare export records
  export_records.value = filtered.map(error => ({
    date: formatDate(error.createdAt),
    product: error.internal_code,
    consulate: error.consulate,
    uid: error.uid,
    uuid: error.uuid,
    courier: error.courier,
    errorCode: error.errorCode,
    errorMessage: error.errorMessage,
    country: error.country
  }))
}

const formatDate = (isoString: string) => {
  if (!isoString) return ''
  return isoString.substring(0, 19).replace('T', ' ')
}

const getErrorVariant = (errorCode: string): 'default' | 'secondary' | 'destructive' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive'> = {
    'COURIER_ERROR': 'destructive',
    'VARIANT_CONFIG_MISSING': 'secondary',
    'PAYMENT_REQUIRED': 'default',
    'UNKNOWN': 'secondary'
  }
  return variantMap[errorCode] || 'secondary'
}

const stringStartsWithAnyArrayElement = (string: string, array: string[]) => {
  if (!string || !array || array.length === 0) return false

  const lCaseString = string.toLowerCase()
  for (let i = 0; i < array.length; i++) {
    try {
      if (array[i] && lCaseString.startsWith(array[i].toLowerCase())) {
        return true
      }
    } catch (error) {
      // ignore
    }
  }
  return false
}

const exportToCSV = () => {
  if (export_records.value.length === 0) return

  const csv = [
    Object.keys(export_records.value[0]).join(','),
    ...export_records.value.map(row =>
      Object.values(row).map(v => `"${v}"`).join(',')
    )
  ].join('\n')

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `awb_errors_${selectedDate.value}.csv`
  a.click()
  URL.revokeObjectURL(url)

  toast.success('Errors exported successfully')
}

// Watchers
watch(selectedDate, async (val) => {
  if (val) {
    await fetchErrorData()
  }
})

watch(productPrefixes, () => {
  filter_items()
})

// Lifecycle
onMounted(() => {
  fetchErrorData() // Auto-load today's errors
})
</script>
