<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Unbatched Records"
        :description="`View and manage records that haven't been batched yet ${country ? '- ' + country : ''}`"
        iconName="mdi-package-variant-remove"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="items.length > 0" variant="default">
            <Icon name="mdi-database" size="14" class="mr-1" />
            {{ items.length }} Records
          </Badge>
          <Button
            @click="init"
            :disabled="loading"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': loading }" />
          </Button>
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

        <!-- Country Filter -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Country
          </label>
          <Select
            v-model="country"
            :options="countryOptions"
            placeholder="All countries"
            clearable
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-6 flex justify-end gap-2">
          <Button
            @click="init"
            :disabled="loading || !date"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" :class="{ 'animate-spin': loading }" />
            Load
          </Button>
          <Button
            v-if="items.length > 0"
            @click="handleExport"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export CSV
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
      title="Unbatched Records"
      header-icon="mdi-table"
    >
      <template #item.surname="{ item }">
        <span class="text-sm">{{ item.surname || '-' }}</span>
      </template>

      <template #item.country="{ item }">
        <Badge variant="default" class="text-xs">
          {{ item.country }}
        </Badge>
      </template>

      <template #item.batch_id="{ item }">
        <code class="text-xs font-mono bg-muted px-2 py-1 rounded">{{ item.batch_id }}</code>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-package-variant-remove" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No unbatched records found</h3>
          <p class="text-sm text-muted-foreground">
            {{ country ? `No records found for ${country}` : 'Select a date and country to view records' }}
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
import { useAtlasApi } from '~/composables/api'
import { useCsvExport } from '~/composables/useCsvExport'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import DatePicker from '~/components/ui/DatePicker.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'

// Types
interface UnbatchedItem {
  surname?: string
  uid?: string
  country: string
  batch_id: string
}

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Composables
const toast = useToast()
const { doLoadUnbatched } = useAtlasApi()
const { exportToCSV } = useCsvExport()

// State
const loading = ref(false)
const search = ref('')
const date = ref(new Date().toISOString().substring(0, 10))
const original_items = ref<UnbatchedItem[]>([])
const items = ref<UnbatchedItem[]>([])
const countryOptions = ref<string[]>([])
const country = ref('')

const headers = [
  { title: 'Last Name', key: 'surname', sortable: true },
  { title: 'Country', key: 'country', sortable: true },
  { title: 'Batch Id', key: 'batch_id', sortable: true }
]

// Computed
const filename = computed(() => {
  let filename = `unbatched_${date.value}`
  if (country.value) {
    filename += `_${country.value}`
  }
  return filename
})

const filteredItems = computed(() => {
  if (!search.value) return items.value

  const searchTerm = search.value.toLowerCase()
  return items.value.filter(item =>
    (item.surname?.toLowerCase().includes(searchTerm)) ||
    (item.country?.toLowerCase().includes(searchTerm)) ||
    (item.batch_id?.toLowerCase().includes(searchTerm))
  )
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-refresh',
    title: 'Refresh Data',
    handler: () => init(),
    enabled: !!date.value && !loading.value,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export CSV',
    handler: () => handleExport(),
    enabled: items.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-filter-remove',
    title: 'Clear Country Filter',
    handler: () => clearCountryFilter(),
    enabled: !!country.value,
    variant: 'destructive'
  }
])

// Methods
const handleExport = () => {
  exportToCSV(items.value, filename.value)
  toast.success('Data exported successfully')
}

const clearCountryFilter = () => {
  country.value = ''
}

const init = async () => {
  if (!date.value) return

  loading.value = true
  items.value = []

  try {
    const response = await doLoadUnbatched(date.value)
    console.log('Unbatched response:', response)
    original_items.value = response.data?.results || []

    country.value = ''
    const tempArray: string[] = []

    for (const element of original_items.value) {
      if (element.country) {
        tempArray.push(element.country)
      }
    }

    countryOptions.value = [...new Set(tempArray)].sort()
    filterItems()

    toast.success(`Loaded ${original_items.value.length} unbatched records`)
  } catch (error: any) {
    console.error('Error loading unbatched data:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to load unbatched data'
    toast.error(errorMessage)
    original_items.value = []
    countryOptions.value = []
    items.value = []
  } finally {
    loading.value = false
  }
}

const filterItems = () => {
  if (country.value) {
    items.value = original_items.value.filter(
      (item) => item.country === country.value
    )
  } else {
    items.value = original_items.value
  }
}

// Watchers
watch(date, async (val) => {
  if (val) {
    await init()
  }
})

watch(country, (val) => {
  if (val !== undefined) {
    filterItems()
  }
})

// Lifecycle
onMounted(() => {
  init()
})
</script>
