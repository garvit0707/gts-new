<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Invoices"
        description="Payment tracking and invoice management"
        iconName="mdi-receipt-text-outline"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Button
            v-if="month && items.length > 0"
            @click="exportToCSV"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-export-variant" size="16" class="mr-2" />
            Export CSV
            <Badge variant="secondary" class="ml-2">{{ items.length }}</Badge>
          </Button>
        </div>
      </PageHeader>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Country -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Country *
          </label>
          <Select
            v-model="country"
            :options="countryOptions"
            placeholder="Select country..."
          />
        </div>

        <!-- Month -->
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

        <!-- Stats -->
        <div v-if="items.length > 0" class="md:col-span-6 flex flex-wrap gap-2 justify-end">
          <Badge variant="default">
            <Icon name="mdi-cash" size="14" class="mr-1" />
            Total: ${{ totalAmount }}
          </Badge>
          <Badge v-if="hasLiabilities" variant="default" class="bg-amber-600">
            <Icon name="mdi-alert-circle-outline" size="14" class="mr-1" />
            Liabilities: ${{ totalLiabilities }}
          </Badge>
          <Badge v-if="hasEarnings" variant="default" class="bg-green-600">
            <Icon name="mdi-trending-up" size="14" class="mr-1" />
            Earned: ${{ totalEarned }}
          </Badge>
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
      v-model:searchValue="search"
      title="Invoice Records"
      header-icon="mdi-table"
    >
      <template #item.rkey="{ item }">
        <span class="font-medium text-sm">{{ item.rkey }}</span>
      </template>

      <template #item.amount="{ item }">
        <Badge variant="default" class="text-xs">
          ${{ item.amount.toFixed(2) }}
        </Badge>
      </template>

      <template #item.fulfilled="{ item }">
        <Icon
          :name="item.fulfilled ? 'mdi-check-circle' : 'mdi-clock-outline'"
          :size="16"
          :class="item.fulfilled ? 'text-green-600' : 'text-amber-600'"
        />
      </template>

      <template #item.labelsCreated="{ item }">
        <div class="flex items-center gap-2">
          <span class="text-sm">{{ item.labelsCreated }}</span>
          <Badge v-if="item.outstandingLabels > 0" variant="default" class="bg-amber-600 text-xs">
            {{ item.outstandingLabels }} pending
          </Badge>
        </div>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-receipt-text-off" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No Invoices Found</h3>
          <p class="text-sm text-muted-foreground">
            {{ !country ? 'Select a country to view invoices' :
               !month ? 'Select a month to view invoices' :
               'No invoices found for the selected period' }}
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Footer Stats -->
    <Card v-if="items.length > 0" class="mt-3 p-3">
      <div class="flex items-center gap-3 flex-wrap text-sm text-muted-foreground">
        <div class="flex items-center gap-1.5">
          <Icon name="mdi-sigma" size="14" />
          <span>{{ items.length }} records</span>
        </div>
        <div class="flex items-center gap-1.5">
          <Icon name="mdi-cash" size="14" />
          <span>${{ totalAmount }} total</span>
        </div>
        <div v-if="fulfilledCount > 0" class="flex items-center gap-1.5 text-green-600">
          <Icon name="mdi-check" size="14" />
          <span>{{ fulfilledCount }} fulfilled</span>
        </div>
        <div v-if="pendingCount > 0" class="flex items-center gap-1.5 text-amber-600">
          <Icon name="mdi-clock" size="14" />
          <span>{{ pendingCount }} pending</span>
        </div>
      </div>
    </Card>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />

    <!-- Toast Notifications -->
    <Snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :message="snackbar.text"
      :timeout="3000"
      location="top-right"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import { useInvoicingApi } from '~/composables/api'
import { useAuthStore } from '~/stores/auth'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import DatePicker from '~/components/ui/DatePicker.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'
import Snackbar from '~/components/ui/Snackbar.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface InvoiceItem {
  rkey: string
  uids: string
  uuids?: string[]
  transactionId: string
  amount: number
  uuid: string
  labelsCreated: number
  fulfilled: boolean
  quantity?: number
  outstandingLabels?: number
  liabilities?: number
  earnedAmount?: number
}

// Composables
const toast = useToast()
const { doInvoices } = useInvoicingApi()
const authStore = useAuthStore()

// State
const month = ref<string | null>(null)
const country = ref('')
const countryOptions = ref<string[]>([])
const items = ref<InvoiceItem[]>([])
const loading = ref(false)
const search = ref('')

const snackbar = ref({
  show: false,
  text: '',
  color: 'success'
})

const headers = [
  { title: 'Invoice ID', key: 'rkey', align: 'start', sortable: true },
  { title: 'UIDs', key: 'uids', sortable: true },
  { title: 'Transaction ID', key: 'transactionId', sortable: true },
  { title: 'Amount', key: 'amount', align: 'end', sortable: true },
  { title: 'GTS ID', key: 'uuid', sortable: true },
  { title: 'Labels Created', key: 'labelsCreated', align: 'center', sortable: true },
  { title: 'Status', key: 'fulfilled', align: 'center', sortable: true }
]

// Computed
const totalAmount = computed(() => {
  const total = items.value.reduce((acc, curr) => acc + (curr?.amount || 0), 0)
  return total.toFixed(2)
})

const totalEarned = computed(() => {
  const total = items.value.reduce((acc, curr) => acc + (curr?.earnedAmount || 0), 0)
  return total.toFixed(2)
})

const totalLiabilities = computed(() => {
  const total = items.value.reduce((acc, curr) => acc + (curr?.liabilities || 0), 0)
  return total.toFixed(2)
})

const hasLiabilities = computed(() => {
  return items.value.some(item => (item?.liabilities || 0) > 0)
})

const hasEarnings = computed(() => {
  return items.value.some(item => (item?.earnedAmount || 0) > 0)
})

const fulfilledCount = computed(() => {
  return items.value.filter(item => item.fulfilled).length
})

const pendingCount = computed(() => {
  return items.value.filter(item => !item.fulfilled).length
})

const fileName = computed(() => {
  if (!country.value || !month.value) return 'invoices.csv'
  const monthStr = month.value.replace('-', '_')
  return `invoices_${country.value}_${monthStr}.csv`
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-file-excel',
    title: 'Export to Excel',
    handler: () => exportToCSV(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-printer',
    title: 'Print Invoices',
    handler: () => printInvoices(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh Data',
    handler: () => init(),
    enabled: !!country.value && !!month.value && !loading.value,
    variant: 'secondary'
  }
])

// Methods
const init = async () => {
  if (!country.value || !month.value) return

  loading.value = true
  try {
    const invoiceResponse = await doInvoices(country.value, month.value)

    items.value = invoiceResponse.data.Items.map((e: any) => {
      try {
        const labelsCreated = e.labelsCreated || 0
        const quantity = e.quantity || 1
        const pricePerLabel = (e.amount / quantity).toFixed(2)

        e.uids = e.uuids ? e.uuids.join(',') : ''
        e.outstandingLabels = quantity - labelsCreated
        e.liabilities = parseFloat(pricePerLabel) * e.outstandingLabels
        e.earnedAmount = parseFloat(pricePerLabel) * labelsCreated

        return e
      } catch (error) {
        e.uids = ''
        return e
      }
    })

    toast.success(`Loaded ${items.value.length} invoices`)
  } catch (error) {
    console.error('Error loading invoices:', error)
    toast.error('Failed to load invoices')
  } finally {
    loading.value = false
  }
}

const exportToCSV = () => {
  if (!items.value.length) return

  const data = items.value.map(item => ({
    'Invoice ID': item.rkey,
    'UIDs': item.uids,
    'Transaction ID': item.transactionId,
    'Amount': item.amount.toFixed(2),
    'GTS ID': item.uuid,
    'Labels Created': item.labelsCreated,
    'Fulfilled': item.fulfilled ? 'Yes' : 'No',
    'Outstanding Labels': item.outstandingLabels || 0,
    'Liabilities': (item.liabilities || 0).toFixed(2),
    'Earned Amount': (item.earnedAmount || 0).toFixed(2)
  }))

  const csvContent = convertToCSV(data)
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', fileName.value)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  toast.success(`Exported ${items.value.length} invoices`)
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

const printInvoices = () => {
  window.print()
}

// Lifecycle
onMounted(() => {
  const userGroups = authStore.user?.['cognito:groups'] || []
  countryOptions.value = [...userGroups].sort()

  if (countryOptions.value.length === 1) {
    country.value = countryOptions.value[0]
  }
})

// Watchers
watch(country, (val) => {
  if (val && month.value) {
    init()
  }
})

watch(month, (val) => {
  if (val && country.value) {
    init()
  }
})
</script>