<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Monthly Billing Statements"
        description="MRV billing reports by month and product"
        iconName="mdi-file-document-multiple"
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
            v-model="productPrefixes"
            :options="prefixOptions"
            placeholder="Select products..."
            multiple
            searchable
          />
        </div>

        <!-- Paid Only Switch -->
        <div class="md:col-span-2">
          <div class="flex items-center gap-2 h-9">
            <Switch v-model="paid" id="paid-only" />
            <label for="paid-only" class="text-sm font-medium cursor-pointer">
              Paid Only
            </label>
          </div>
        </div>

        <!-- Actions -->
        <div class="md:col-span-4 flex justify-end gap-2">
          <Button
            @click="loadBilling"
            :disabled="!month"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" />
            Load
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="items"
      :headers="headers"
      :paginated="true"
      :itemsPerPage="25"
      title="Billing Summary"
      header-icon="mdi-table-large"
    >
      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-cash-off" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No billing data</h3>
          <p class="text-sm text-muted-foreground">
            {{ month ? 'No billing data found for this month' : 'Select a month to load data' }}
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useToast } from '~/composables/useToast'
import { useAtlasApi, useBillingApi } from '~/composables/api'
import { exportToCSV as exportUtil } from '~/utils/csv'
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
import Switch from '~/components/ui/Switch.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface BillingItem {
  rkey: string
  product: string
  totalCount: number
}

interface OriginalItem {
  rkey: string
  by_product: Record<string, Record<string, any>>
}

// Composables
const toast = useToast()
const { doMyBillingRoles } = useAtlasApi()
const { getBilling } = useBillingApi()

// State
const month = ref<string | null>(null)
const monthCount = ref(0)
const productPrefix = ref('')
const productPrefixes = ref<string[]>([])
const prefixOptions = ref<string[] | null>([])
const items = ref<BillingItem[]>([])
const original_items = ref<{ data?: { Items: OriginalItem[] } }>({})
const paid = ref(false)
const export_records = ref<any[]>([])

const headers = [
  { title: 'Day', key: 'rkey', sortable: true },
  { title: 'Product', key: 'product', sortable: true },
  { title: 'Total', key: 'totalCount', sortable: true }
]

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
    title: 'Refresh',
    handler: () => loadBilling(),
    enabled: month.value !== null,
    variant: 'default'
  }
])

// Methods
const stringStartsWithAnyArrayElement = (string: string, array: string[]) => {
  const lCaseString = string.toLowerCase()
  for (let i = 0; i < array.length; i++) {
    if (lCaseString.startsWith(array[i].toLowerCase())) {
      return true
    }
  }
  return false
}

const filter_items = async () => {
  items.value = []
  export_records.value = []
  monthCount.value = 0

  if (!original_items.value.data) return

  const searchPrefixes = productPrefixes.value.length === 0
    ? [productPrefix.value]
    : productPrefixes.value

  original_items.value.data.Items.forEach((day) => {
    const products = Object.keys(day.by_product)

    products.forEach((product) => {
      let totalCount = 0

      if (
        !productPrefix.value ||
        stringStartsWithAnyArrayElement(product, searchPrefixes)
      ) {
        Object.keys(day.by_product[product]).forEach((key) => {
          const lineItem = day.by_product[product][key]
          if (!paid.value || (paid.value && lineItem.paidAt)) {
            totalCount += 1

            let credit = true
            if (lineItem.credit !== undefined) {
              credit = lineItem.credit
            }

            export_records.value.push({
              product,
              awb: key,
              createdAt: day.rkey,
              paidAt: lineItem.paidAt,
              uid: lineItem.uid,
              credit,
              isRedirect: lineItem.isRedirect || false,
              consulate: lineItem.consulate,
            })
          }
        })

        monthCount.value += totalCount

        items.value.push({
          rkey: day.rkey,
          product,
          totalCount,
        })
      }
    })
  })
}

const exportToCSV = () => {
  exportUtil(export_records.value, `billing_${month.value}`)
  toast.success('Data exported successfully')
}

const loadBilling = async () => {
  if (!month.value) return

  try {
    original_items.value = await getBilling(month.value)
    filter_items()
    toast.success(`Loaded ${items.value.length} billing records`)
  } catch (error) {
    console.error('Error loading billing:', error)
    toast.error('Failed to load billing data')
  }
}

// Lifecycle
onMounted(async () => {
  try {
    const myRoles = await doMyBillingRoles()

    productPrefixes.value = []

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
watch(paid, () => {
  filter_items()
})

watch(month, async (val) => {
  if (val) {
    await loadBilling()
  }
})

watch(productPrefix, () => {
  filter_items()
})

watch(productPrefixes, () => {
  filter_items()
})
</script>
