<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="MRV Daily Errors"
        description="Payment error tracking and resolution"
        iconName="mdi-alert-circle"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="items.length > 0" variant="destructive">
            <Icon name="mdi-alert-circle" size="14" class="mr-1" />
            {{ items.length }} Errors
          </Badge>
          <Badge v-if="totalAmount > 0" variant="default">
            <Icon name="mdi-currency-usd" size="14" class="mr-1" />
            ${{ totalAmount.toFixed(2) }}
          </Badge>
          <Badge v-if="selected.length > 0" variant="default">
            <Icon name="mdi-checkbox-marked" size="14" class="mr-1" />
            {{ selected.length }} Selected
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
            Error Date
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
            @click="loadItems"
            :disabled="loading || !date || !account"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-magnify" size="16" class="mr-2" :class="{ 'animate-spin': loading }" />
            Search
          </Button>
          <Button
            v-if="selected.length > 0"
            @click="resolveSelected"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-check-circle" size="16" class="mr-2" />
            Resolve ({{ selected.length }})
          </Button>
          <Button
            v-if="items.length > 0"
            @click="exportErrors"
            variant="ghost"
            size="sm"
          >
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export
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
      :itemsPerPage="10"
      v-model:searchValue="search"
      v-model:selected="selected"
      selectable
      item-value="issuing_transaction_id"
      title="Error Reports"
      header-icon="mdi-table"
    >
      <template #item.issuing_transaction_id="{ item }">
        <button
          @click="copyToClipboard(item.issuing_transaction_id, 'Payment ID')"
          class="text-sm font-mono text-primary hover:underline cursor-pointer flex items-center gap-1"
        >
          {{ item.issuing_transaction_id }}
          <Icon name="mdi-content-copy" size="12" class="opacity-50" />
        </button>
      </template>

      <template #item.paymentReferenceNumber="{ item }">
        <button
          @click="copyToClipboard(item.paymentReferenceNumber, 'Reference Number')"
          class="text-sm font-mono text-primary hover:underline cursor-pointer flex items-center gap-1"
        >
          {{ item.paymentReferenceNumber }}
          <Icon name="mdi-content-copy" size="12" class="opacity-50" />
        </button>
      </template>

      <template #item.amount="{ item }">
        <Badge :variant="getAmountVariant(item.amount)">
          <Icon name="mdi-currency-usd" size="12" class="mr-1" />
          ${{ parseFloat(item.amount).toFixed(2) }}
        </Badge>
      </template>

      <template #item.receiptsCreated="{ item }">
        <Badge :variant="item.receiptsCreated > 0 ? 'default' : 'destructive'">
          <Icon :name="item.receiptsCreated > 0 ? 'mdi-check-circle' : 'mdi-close-circle'" size="12" class="mr-1" />
          {{ item.receiptsCreated }}
        </Badge>
      </template>

      <template #item.actions="{ item }">
        <div class="flex justify-end gap-1">
          <Button
            @click="viewErrorDetails(item)"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi-information" size="14" />
          </Button>
          <Button
            @click="resolveError(item)"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0 text-green-600 hover:text-green-700"
          >
            <Icon name="mdi-check-circle" size="14" />
          </Button>
          <Button
            @click="copyErrorDetails(item)"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi-content-copy" size="14" />
          </Button>
        </div>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-check-circle-outline" size="64" class="text-green-600" />
          <h3 class="text-lg font-semibold">No errors found</h3>
          <p class="text-sm text-muted-foreground">
            {{ date && account ? 'Great! No errors for the selected criteria' : 'Select a date and account to search' }}
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Error Details Dialog -->
    <Dialog v-model:open="detailsDialog">
      <div class="max-w-md mx-auto bg-card rounded-lg border border-destructive">
        <div class="flex items-center justify-between p-4 bg-destructive text-destructive-foreground border-b">
          <div class="flex items-center gap-2">
            <Icon name="mdi-alert-circle" size="20" />
            <h2 class="text-lg font-semibold">Error Details</h2>
          </div>
          <Button
            @click="detailsDialog = false"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0 text-destructive-foreground hover:bg-destructive-foreground/20"
          >
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div v-if="selectedError" class="p-6 space-y-4">
          <div>
            <label class="text-sm font-medium text-muted-foreground block mb-2">Payment ID</label>
            <Input
              :modelValue="selectedError.issuing_transaction_id"
              readonly
            />
          </div>

          <div>
            <label class="text-sm font-medium text-muted-foreground block mb-2">Reference Number</label>
            <Input
              :modelValue="selectedError.paymentReferenceNumber"
              readonly
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-muted-foreground block mb-2">Amount</label>
              <Input
                :modelValue="`$${parseFloat(selectedError.amount).toFixed(2)}`"
                readonly
              />
            </div>

            <div>
              <label class="text-sm font-medium text-muted-foreground block mb-2">Receipts Created</label>
              <Input
                :modelValue="selectedError.receiptsCreated.toString()"
                readonly
              />
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 p-4 border-t">
          <Button @click="detailsDialog = false" variant="ghost">
            Close
          </Button>
          <Button
            v-if="selectedError"
            @click="resolveError(selectedError)"
            variant="default"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-check-circle" size="16" class="mr-2" />
            Resolve Error
          </Button>
        </div>
      </div>
    </Dialog>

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
import Dialog from '~/components/ui/Dialog.vue'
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
interface ErrorItem {
  issuing_transaction_id: string
  paymentReferenceNumber: string
  amount: number
  receiptsCreated: number
}

// Composables
const toast = useToast()
const { doErrorsSearch } = useUtilApi()

// State
const loading = ref(false)
const date = ref<string>(new Date().toISOString().substr(0, 10))
const account = ref<string | null>(null)
const items = ref<ErrorItem[]>([])
const selected = ref<string[]>([])
const search = ref('')
const detailsDialog = ref(false)
const selectedError = ref<ErrorItem | null>(null)

const accountOptions = [
  { text: 'Cambodia (KHM)', value: 'KHM' },
  { text: 'Germany (DEU)', value: 'DEU' }
]

const headers = [
  { title: 'Payment ID', key: 'issuing_transaction_id', sortable: true },
  { title: 'Transaction Reference', key: 'paymentReferenceNumber', sortable: true },
  { title: 'Amount', key: 'amount', sortable: true },
  { title: 'Receipts Created', key: 'receiptsCreated', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'end', width: '120px' }
]

// Computed
const totalAmount = computed(() => {
  return items.value.reduce((sum, item) => sum + parseFloat(item.amount.toString()), 0)
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-magnify',
    title: 'Search Errors',
    handler: () => loadItems(),
    enabled: !!date.value && !!account.value && !loading.value,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export',
    handler: () => exportErrors(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-check-circle',
    title: 'Resolve Selected',
    handler: () => resolveSelected(),
    enabled: selected.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => loadItems(),
    enabled: !!date.value && !!account.value && !loading.value,
    variant: 'secondary'
  }
])

// Methods
const copyToClipboard = (value: string, label: string = 'Value') => {
  navigator.clipboard.writeText(value).then(() => {
    toast.success(`${label} copied to clipboard`)
  }).catch(() => {
    toast.error('Failed to copy to clipboard')
  })
}

const loadItems = async () => {
  if (!date.value || !account.value) {
    toast.error('Please select both date and account')
    return
  }

  loading.value = true
  try {
    const response = await doErrorsSearch(account.value, date.value)
    items.value = response || []

    if (items.value.length === 0) {
      toast.info('No errors found for the selected criteria')
    } else {
      toast.success(`Loaded ${items.value.length} error records`)
    }

    selected.value = []
  } catch (error: any) {
    console.error('Error loading data:', error)
    toast.error(error?.response?.data?.message || 'Error loading error data')
    items.value = []
  } finally {
    loading.value = false
  }
}

const getAmountVariant = (amount: number | string): 'default' | 'secondary' | 'destructive' => {
  const amt = parseFloat(amount.toString())
  if (amt >= 100) return 'destructive'
  if (amt >= 50) return 'secondary'
  return 'default'
}

const viewErrorDetails = (item: ErrorItem) => {
  selectedError.value = { ...item }
  detailsDialog.value = true
}

const resolveError = async (item: ErrorItem) => {
  try {
    toast.success(`Error ${item.issuing_transaction_id} marked as resolved`)

    // Remove from items
    const index = items.value.findIndex(i => i.issuing_transaction_id === item.issuing_transaction_id)
    if (index !== -1) {
      items.value.splice(index, 1)
    }

    // Remove from selection
    selected.value = selected.value.filter(id => id !== item.issuing_transaction_id)

    // Close dialog if open
    if (detailsDialog.value) {
      detailsDialog.value = false
      selectedError.value = null
    }
  } catch (error: any) {
    console.error('Error resolving error:', error)
    toast.error('Failed to resolve error')
  }
}

const resolveSelected = async () => {
  if (selected.value.length === 0) return

  const errors = items.value.filter(item => selected.value.includes(item.issuing_transaction_id))

  try {
    for (const error of errors) {
      await resolveError(error)
    }
    toast.success(`Resolved ${errors.length} errors`)
  } catch (error: any) {
    console.error('Error resolving selected errors:', error)
    toast.error('Failed to resolve selected errors')
  }
}

const copyErrorDetails = (item: ErrorItem) => {
  const details = {
    paymentId: item.issuing_transaction_id,
    reference: item.paymentReferenceNumber,
    amount: item.amount,
    receiptsCreated: item.receiptsCreated
  }

  const detailsText = Object.entries(details)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')

  copyToClipboard(detailsText, 'Error details')
}

const exportErrors = () => {
  try {
    const dataToExport = selected.value.length > 0
      ? items.value.filter(item => selected.value.includes(item.issuing_transaction_id))
      : items.value

    const csvContent = [
      ['Payment ID', 'Reference Number', 'Amount', 'Receipts Created', 'Date'].join(','),
      ...dataToExport.map(item => [
        item.issuing_transaction_id,
        item.paymentReferenceNumber,
        item.amount,
        item.receiptsCreated,
        date.value
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `mrv_daily_errors_${account.value}_${date.value}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast.success(`Exported ${dataToExport.length} error records`)
  } catch (error) {
    console.error('Export Error:', error)
    toast.error('Error exporting records')
  }
}

// Initialize
onMounted(() => {
  const today = new Date()
  date.value = today.toISOString().substr(0, 10)
})
</script>
