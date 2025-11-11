<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Daily Settlements"
        description="MRV financial reporting and settlement tracking"
        iconName="mdi-bank-transfer"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="items.length > 0" variant="default">
            {{ items.length }} Settlements
          </Badge>
          <Badge v-if="totalAmount > 0" variant="default" class="bg-green-600">
            <Icon name="mdi-currency-usd" size="14" class="mr-1" />
            {{ formatCurrency(totalAmount) }}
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
            clearable
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-6 flex justify-end gap-2">
          <Button
            @click="loadSettlements"
            :disabled="loading || !date || !account"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-magnify" size="16" class="mr-2" :class="{ 'animate-spin': loading }" />
            Search
          </Button>
          <Button
            v-if="items.length > 0"
            @click="exportData"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="filteredItems"
      :headers="headers"
      :loading="loading"
      :searchable="true"
      :paginated="true"
      :itemsPerPage="10"
      v-model:searchValue="search"
      v-model:selected="selected"
      selectable
      title="Settlements"
      header-icon="mdi-table-large"
    >
      <template #item.date="{ item }">
        <span class="text-sm font-medium">{{ formatDate(item.date) }}</span>
      </template>

      <template #item.account="{ item }">
        <Badge :variant="getAccountVariant(item.account)">
          {{ item.account }}
        </Badge>
      </template>

      <template #item.settlementAmount="{ item }">
        <span
          class="text-sm font-bold"
          :class="item.settlementAmount > 0 ? 'text-green-600' : item.settlementAmount < 0 ? 'text-red-600' : ''"
        >
          {{ formatCurrency(item.settlementAmount) }}
        </span>
      </template>

      <template #item.transactionCount="{ item }">
        <Badge variant="outline" class="text-xs">
          {{ item.transactionCount }}
        </Badge>
      </template>

      <template #item.status="{ item }">
        <Badge :variant="getStatusVariant(item.status)">
          <Icon :name="getStatusIcon(item.status)" size="12" class="mr-1" />
          {{ item.status }}
        </Badge>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-bank-off" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No settlements found</h3>
          <p class="text-sm text-muted-foreground">
            Try adjusting your search criteria
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useToast } from '~/composables/useToast'
import { useUtilApi } from '~/composables/api'
import { DateTime } from 'luxon'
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
interface SettlementItem {
  settlementId: string
  date: string
  account: string
  settlementAmount: number
  transactionCount: number
  status: string
}

// Composables
const toast = useToast()
const { doSettlementsSearch } = useUtilApi()

// State
const account = ref<string | null>(null)
const date = ref<string>(new Date().toISOString().split('T')[0])
const items = ref<SettlementItem[]>([])
const selected = ref<SettlementItem[]>([])
const accountOptions = ['KHM', 'DEU']
const loading = ref(false)
const search = ref('')

const headers = [
  { title: 'Date', key: 'date', sortable: true },
  { title: 'Account', key: 'account', sortable: true },
  { title: 'Settlement Amount', key: 'settlementAmount', sortable: true },
  { title: 'Transaction Count', key: 'transactionCount', sortable: true },
  { title: 'Status', key: 'status', sortable: true }
]

// Computed
const filteredItems = computed(() => {
  if (!search.value) return items.value

  const searchTerm = search.value.toLowerCase()
  return items.value.filter(item =>
    item.account.toLowerCase().includes(searchTerm) ||
    item.status.toLowerCase().includes(searchTerm) ||
    item.date.toLowerCase().includes(searchTerm) ||
    item.settlementAmount.toString().includes(searchTerm)
  )
})

const totalAmount = computed(() => {
  return items.value.reduce((sum, item) => sum + item.settlementAmount, 0)
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-download',
    title: 'Export Data',
    handler: () => exportData(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => loadSettlements(),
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
const loadSettlements = async () => {
  if (!date.value || !account.value) {
    toast.error('Please select both date and account')
    return
  }

  loading.value = true
  try {
    const response = await doSettlementsSearch(account.value, date.value)

    items.value = Array.isArray(response) ? response : []

    toast.success(`Loaded ${items.value.length} settlement records`)
  } catch (error) {
    console.error('Error loading settlements:', error)
    items.value = []
    toast.error('Error loading settlement data')
  } finally {
    loading.value = false
  }
}

const exportData = () => {
  try {
    const dataToExport = selected.value.length > 0 ? selected.value : items.value
    const csvContent = convertToCSV(dataToExport)
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `settlements_${date.value}_${account.value || 'all'}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    toast.success(`Exported ${dataToExport.length} records`)
  } catch (error) {
    console.error('Export error:', error)
    toast.error('Error exporting data')
  }
}

const convertToCSV = (data: SettlementItem[]): string => {
  if (!data.length) return ''

  const headers = Object.keys(data[0])
  const csvHeaders = headers.join(',')

  const csvRows = data.map(row =>
    headers.map(header => {
      const value = (row as any)[header]
      return typeof value === 'string' && value.includes(',') ? `"${value}"` : value
    }).join(',')
  )

  return [csvHeaders, ...csvRows].join('\n')
}

const formatDate = (dateString: string): string => {
  if (!dateString) return '-'
  try {
    return DateTime.fromISO(dateString).toFormat('MMM dd, yyyy')
  } catch {
    return dateString
  }
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount)
}

const getAccountVariant = (account: string): 'default' | 'secondary' => {
  return account === 'KHM' ? 'default' : 'secondary'
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'Completed': 'default',
    'Pending': 'outline',
    'Failed': 'destructive',
    'Processing': 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusIcon = (status: string): string => {
  const icons: Record<string, string> = {
    'Completed': 'mdi-check-circle',
    'Pending': 'mdi-clock-outline',
    'Failed': 'mdi-alert-circle',
    'Processing': 'mdi-loading'
  }
  return icons[status] || 'mdi-information'
}

const goToToday = () => {
  date.value = new Date().toISOString().split('T')[0]
}

// Watchers
watch([() => date.value, () => account.value], () => {
  if (date.value && account.value) {
    loadSettlements()
  }
}, { immediate: true })
</script>
