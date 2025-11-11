<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="MRV Daily Transactions"
        description="Daily transaction reports and monitoring"
        iconName="mdi-receipt-text-outline"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="items.length > 0" variant="default">
            <Icon name="mdi-check-circle" size="14" class="mr-1" />
            {{ items.length}} transactions
          </Badge>
          <Badge v-if="lastUpdated" variant="secondary" class="text-xs">
            <Icon name="mdi-clock-outline" size="12" class="mr-1" />
            Updated: {{ formatTime(lastUpdated) }}
          </Badge>
        </div>
      </PageHeader>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Date Picker -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Date
          </label>
          <DatePicker
            v-model="date"
            placeholder="Select date..."
            type="date"
          />
        </div>

        <!-- Account -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Account
          </label>
          <Select
            v-model="account"
            :options="accountOptions"
            placeholder="Select account..."
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-6 flex justify-end gap-2">
          <Button
            @click="loadItems"
            :disabled="loading || !date || !account"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-magnify" size="16" class="mr-2" :class="{ 'animate-spin': loading }" />
            Search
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
      v-model:searchValue="search"
      title="Transactions"
      header-icon="mdi-table"
    >
      <template #item.transactionId="{ item }">
        <button
          @click="copyToClipboard(item.transactionId, 'Transaction ID')"
          class="text-sm font-medium text-primary hover:underline cursor-pointer flex items-center gap-1"
        >
          {{ item.transactionId }}
          <Icon name="mdi-content-copy" size="12" class="opacity-50" />
        </button>
      </template>

      <template #item.paymentReferenceNumber="{ item }">
        <button
          @click="copyToClipboard(item.paymentReferenceNumber, 'Reference')"
          class="text-sm font-medium text-primary hover:underline cursor-pointer flex items-center gap-1"
        >
          {{ item.paymentReferenceNumber }}
          <Icon name="mdi-content-copy" size="12" class="opacity-50" />
        </button>
      </template>

      <template #item.amount="{ item }">
        <Badge variant="default" class="bg-green-600">
          <Icon name="mdi-currency-usd" size="12" class="mr-1" />
          {{ formatCurrency(item.amount) }}
        </Badge>
      </template>

      <template #item.receiptsCreated="{ item }">
        <Badge :variant="item.receiptsCreated > 0 ? 'default' : 'outline'">
          <Icon :name="item.receiptsCreated > 0 ? 'mdi-receipt' : 'mdi-receipt-outline'" size="12" class="mr-1" />
          {{ item.receiptsCreated }}
        </Badge>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-receipt-text-outline" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No transactions found</h3>
          <p class="text-sm text-muted-foreground">
            {{ date && account ? 'Try selecting a different date or account' : 'Select a date and account to search' }}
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
import { useUtilApi } from '~/composables/api'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import DatePicker from '~/components/ui/DatePicker.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface TransactionItem {
  transactionId: string
  paymentReferenceNumber: string
  amount: number
  receiptsCreated: number
}

// Composables
const toast = useToast()
const { doTransactionsSearch: apiDoTransactionsSearch } = useUtilApi()

// State
const account = ref<string | null>(null)
const date = ref<string>(new Date().toISOString().split('T')[0])
const items = ref<TransactionItem[]>([])
const search = ref('')
const loading = ref(false)
const lastUpdated = ref<Date | null>(null)

const accountOptions = [
  { label: 'Cambodia (KHM)', value: 'KHM' },
  { label: 'Germany (DEU)', value: 'DEU' }
]

const headers = [
  { title: 'Transaction ID', key: 'transactionId', sortable: true },
  { title: 'Reference Number', key: 'paymentReferenceNumber', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true, align: 'end' },
  { title: 'Receipts', key: 'receiptsCreated', sortable: true, align: 'center' }
]

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-download',
    title: 'Export CSV',
    handler: () => exportToCSV(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => loadItems(),
    enabled: !!date.value && !!account.value && !loading.value,
    variant: 'default'
  },
  {
    icon: 'mdi-calendar-today',
    title: 'Go to Today',
    handler: () => goToToday(),
    enabled: true,
    variant: 'secondary'
  }
])

// Methods
const copyToClipboard = async (value: string, label: string = 'Value') => {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`${label} copied to clipboard`)
  } catch (err) {
    console.error('Failed to copy:', err)
    toast.error('Failed to copy to clipboard')
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount || 0)
}

const formatTime = (dateValue: Date) => {
  return dateValue.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadItems = async () => {
  if (!date.value || !account.value) {
    toast.error('Please select both date and account')
    return
  }

  loading.value = true

  try {
    const response = await apiDoTransactionsSearch(account.value, date.value)

    items.value = Array.isArray(response) ? response : []
    lastUpdated.value = new Date()

    if (items.value.length === 0) {
      toast.info('No transactions found for the selected criteria')
    } else {
      toast.success(`Found ${items.value.length} transactions`)
    }
  } catch (err) {
    console.error('Error loading transactions:', err)
    toast.error('Failed to load transactions')
  } finally {
    loading.value = false
  }
}

const exportToCSV = () => {
  if (items.value.length === 0) {
    toast.error('No data to export')
    return
  }

  try {
    const csvContent = [
      ['Transaction ID', 'Reference Number', 'Amount', 'Receipts Created', 'Date'].join(','),
      ...items.value.map(item => [
        `"${item.transactionId}"`,
        `"${item.paymentReferenceNumber}"`,
        item.amount || 0,
        item.receiptsCreated || 0,
        `"${date.value}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', `transactions_${account.value}_${date.value}.csv`)
    link.style.visibility = 'hidden'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success('CSV exported successfully')
  } catch (err) {
    console.error('Export error:', err)
    toast.error('Failed to export CSV')
  }
}

const goToToday = () => {
  date.value = new Date().toISOString().split('T')[0]
}

// Watchers
watch([() => date.value, () => account.value], () => {
  if (date.value && account.value) {
    loadItems()
  }
}, { deep: true })

// Lifecycle
onMounted(() => {
  if (accountOptions.length > 0 && !account.value) {
    account.value = accountOptions[0].value
  }
})
</script>
