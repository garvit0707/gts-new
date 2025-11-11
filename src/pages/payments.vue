<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Payments"
        description="Monthly payment tracking and export"
        iconName="mdi-cash-multiple"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Button
            v-if="month && export_records.length > 0"
            @click="exportToCSV"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-export-variant" size="16" class="mr-2" />
            Export
            <Badge variant="secondary" class="ml-2">{{ monthCount }}</Badge>
          </Button>
        </div>
      </PageHeader>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Month Picker -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Month
          </label>
          <DatePicker
            v-model="month"
            placeholder="Select month..."
            type="month"
          />
        </div>

        <!-- Product Prefix -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Product Prefix
          </label>
          <Input
            v-if="!prefixOptions"
            v-model="productPrefix"
            placeholder="Filter by prefix..."
            clearable
          />
          <Select
            v-else
            v-model="productPrefix"
            :options="prefixOptions"
            placeholder="Select prefix..."
            clearable
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-6 flex justify-end gap-2">
          <Button
            @click="loadPayments"
            :disabled="loading || !month"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" :class="{ 'animate-spin': loading }" />
            Refresh
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="items"
      :headers="headers"
      :loading="loading"
      :paginated="true"
      :itemsPerPage="10"
      title="Payment Summary"
      header-icon="mdi-table-large"
    >
      <template #item.rkey="{ item }">
        <span class="text-sm">{{ item.rkey }}</span>
      </template>

      <template #item.product="{ item }">
        <span class="text-sm">{{ item.product }}</span>
      </template>

      <template #item.totalCount="{ item }">
        <span class="text-sm text-right">{{ item.totalCount.toLocaleString() }}</span>
      </template>

      <template #item.totalAmount="{ item }">
        <span class="text-sm font-medium text-right">${{ item.totalAmount.toFixed(2) }}</span>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-cash-off" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No payment data</h3>
          <p class="text-sm text-muted-foreground">
            {{ month ? 'No payment data found' : 'Select a month to load data' }}
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Stats Toolbar -->
    <Card v-if="items.length > 0" class="mt-3 p-3">
      <div class="flex items-center gap-2 flex-wrap">
        <Badge variant="default">
          <Icon name="mdi-calendar" size="14" class="mr-1" />
          {{ formatMonth(month) }}
        </Badge>
        <Badge variant="default">
          <Icon name="mdi-receipt" size="14" class="mr-1" />
          {{ monthCount }} Transactions
        </Badge>
        <Badge variant="default" class="bg-green-600">
          <Icon name="mdi-cash" size="14" class="mr-1" />
          ${{ totalAmount.toFixed(2) }}
        </Badge>
      </div>
    </Card>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useToast } from '~/composables/useToast'
import { useInvoicingApi, useAtlasApi } from '~/composables/api'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import DatePicker from '~/components/ui/DatePicker.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface PaymentItem {
  rkey: string
  product: string
  totalCount: number
  totalAmount: number
}

interface ExportRecord {
  product: string
  amount: number
  uuid: string
}

// Composables
const toast = useToast()
const { doPayments: apiDoPayments } = useInvoicingApi()
const { doMyBillingRoles: apiDoMyBillingRoles } = useAtlasApi()

// State
const month = ref<string | null>(null)
const monthCount = ref(0)
const productPrefix = ref('')
const prefixOptions = ref<string[] | null>([])
const items = ref<PaymentItem[]>([])
const original_items = ref<any>({})
const export_records = ref<ExportRecord[]>([])
const fileName = ref('exported_payments.csv')
const loading = ref(false)

const headers = [
  { title: 'Day', key: 'rkey', sortable: true },
  { title: 'Product', key: 'product', sortable: true },
  { title: 'Transactions', key: 'totalCount', sortable: true, align: 'end' },
  { title: 'Amount', key: 'totalAmount', sortable: true, align: 'end' }
]

// Computed
const totalAmount = computed(() => {
  return items.value.reduce((sum, item) => sum + item.totalAmount, 0)
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-download',
    title: 'Export CSV',
    handler: () => exportToCSV(),
    enabled: month.value !== null && export_records.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh Data',
    handler: () => loadPayments(),
    enabled: month.value !== null && !loading.value,
    variant: 'default'
  },
  {
    icon: 'mdi-filter-remove',
    title: 'Clear Filters',
    handler: () => clearFilters(),
    enabled: !!productPrefix.value,
    variant: 'destructive'
  }
])

// Methods
const filter_items = () => {
  items.value = []
  export_records.value = []
  monthCount.value = 0

  if (!original_items.value.data) return

  original_items.value.data.Items.forEach((day: any) => {
    const products = Object.keys(day.by_product)

    products.forEach((product) => {
      let totalCount = 0
      let totalAmount = 0.0

      // Check if product matches prefix filter
      if (
        !productPrefix.value ||
        product.toLowerCase().startsWith(productPrefix.value.toLowerCase())
      ) {
        // Process each line item in the product
        Object.keys(day.by_product[product]).forEach((key) => {
          const lineItem = day.by_product[product][key]
          totalCount += 1
          totalAmount += parseFloat(lineItem.amount)

          // Add to export records
          export_records.value.push({
            product,
            amount: lineItem.amount,
            uuid: lineItem.uuid,
          })
        })

        monthCount.value += totalCount

        // Add to display items
        items.value.push({
          rkey: day.rkey,
          product,
          totalAmount,
          totalCount,
        })
      }
    })
  })
}

const exportToCSV = () => {
  const data = export_records.value
  const filename = fileName.value

  // Create CSV content
  const csvContent = convertToCSV(data)

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  toast.success('Data exported successfully')
}

const convertToCSV = (data: any[]) => {
  if (!data.length) return ''

  const headers = Object.keys(data[0])
  const csvHeaders = headers.join(',')

  const csvRows = data.map(row =>
    headers.map(header => {
      const value = row[header]
      return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
    }).join(',')
  )

  return [csvHeaders, ...csvRows].join('\n')
}

const loadPayments = async () => {
  if (!month.value) return

  loading.value = true
  try {
    original_items.value = await apiDoPayments(month.value)
    filter_items()
    toast.success(`Loaded ${items.value.length} payment records`)
  } catch (error) {
    console.error('Error loading payments:', error)
    toast.error('Failed to load payment data')
  } finally {
    loading.value = false
  }
}

const clearFilters = () => {
  productPrefix.value = ''
  filter_items()
}

const formatMonth = (monthString: string | null) => {
  if (!monthString) return ''
  const date = new Date(monthString + '-01')
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
}

// Lifecycle
onMounted(async () => {
  try {
    // Preserve exact API call as it was before
    const myRoles = await apiDoMyBillingRoles()

    if (myRoles === 'admin') {
      prefixOptions.value = null
      productPrefix.value = ''
    } else {
      prefixOptions.value = myRoles.productPrefixes
    }
  } catch (error) {
    console.error('Error loading billing roles:', error)
    toast.error('Failed to load billing roles')
  }
})

// Watchers
watch(month, async (val) => {
  if (!val) return
  await loadPayments()
})

watch(productPrefix, () => {
  filter_items()
})
</script>
