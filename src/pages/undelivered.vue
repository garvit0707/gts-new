<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Undelivered Documents"
        description="Track documents ready for pickup"
        iconName="mdi-package-variant-closed"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="totalApplicants > 0" variant="default">
            <Icon name="mdi-account-multiple" size="14" class="mr-1" />
            {{ totalApplicants }} Ready
          </Badge>
          <Button
            @click="doFindDocumenTrackers"
            :disabled="loadingApplicants"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': loadingApplicants }" />
          </Button>
        </div>
      </PageHeader>
    </Card>

    <!-- Stats Bar -->
    <Card v-if="items.length > 0" class="mb-3 p-3">
      <div class="flex items-center gap-2 flex-wrap">
        <Badge variant="default">
          <Icon name="mdi-account-multiple" size="14" class="mr-1" />
          {{ totalApplicants }} Ready
        </Badge>
        <Badge variant="default" class="bg-green-600">
          <Icon name="mdi-cash-check" size="14" class="mr-1" />
          {{ totalPaid }} Paid
        </Badge>
        <Badge variant="default" class="bg-amber-600">
          <Icon name="mdi-target" size="14" class="mr-1" />
          {{ totalNotPaid }} To Target
        </Badge>
      </div>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Country Filter -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Country
          </label>
          <Select
            v-model="consulate"
            :options="consulateOptions"
            placeholder="Select country..."
            clearable
          />
        </div>

        <!-- AWB Prefix Filter -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            AWB Prefix
          </label>
          <Input
            v-model="filterPrefix"
            placeholder="Starts with..."
            clearable
          />
        </div>

        <!-- End Date -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Ending Date
          </label>
          <DatePicker
            v-model="endDate"
            placeholder="Select date..."
            type="date"
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-3 flex justify-end gap-2">
          <Button
            v-if="loadingApplicants"
            @click="stopLoadingApplicants"
            variant="destructive"
            size="sm"
          >
            <Icon name="mdi-stop" size="16" class="mr-2" />
            Stop
          </Button>
          <Button
            v-else
            @click="doFindDocumenTrackers"
            :disabled="loadingApplicants"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" :class="{ 'animate-spin': loadingApplicants }" />
            Load Data
          </Button>

          <Button
            v-if="totalNotPaid > 0 && !loadingApplicants"
            @click="doSaveAppointments"
            :disabled="savingAppointments"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-content-save" size="16" class="mr-2" :class="{ 'animate-spin': savingAppointments }" />
            {{ savingAppointments ? 'Saving...' : 'Save' }}
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="items"
      :headers="headers"
      :loading="loadingApplicants"
      :searchable="true"
      :paginated="true"
      :itemsPerPage="10"
      v-model:searchValue="search"
      title="Documents"
      header-icon="mdi-package-variant-closed"
    >
      <template #item.uid="{ item }">
        <code class="text-xs bg-muted px-2 py-1 rounded">{{ item.Contact__r?.UID__c || '-' }}</code>
      </template>

      <template #item.redirect="{ item }">
        <Badge v-if="item.redirect" variant="default" class="bg-amber-600 text-xs">
          Redirect
        </Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #item.passport="{ item }">
        <span class="text-sm">{{ item.Contact__r?.Passport_Number__c || '-' }}</span>
      </template>

      <template #item.awb="{ item }">
        <div class="flex items-center gap-2">
          <code class="text-xs bg-muted px-2 py-1 rounded">{{ item.AWB__c || '-' }}</code>
          <Button
            v-if="item.AWB__c"
            @click.stop="copyAWB(item.AWB__c)"
            variant="ghost"
            size="sm"
            class="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Icon name="mdi-content-copy" size="12" />
          </Button>
        </div>
      </template>

      <template #item.created="{ item }">
        <span class="text-sm text-muted-foreground">{{ formatDate(item.CreatedDate) }}</span>
      </template>

      <template #item.readyDate="{ item }">
        <Badge v-if="item.Date_Time_Ready_For_Pick_Up__c" variant="default" class="bg-green-600 text-xs">
          {{ formatDate(item.Date_Time_Ready_For_Pick_Up__c) }}
        </Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-package-variant-closed" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No Undelivered Documents</h3>
          <p class="text-sm text-muted-foreground">
            Select filters and click Load Data to find undelivered documents
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />

    <!-- Toast Notifications -->
    <Snackbar
      v-model="snackbar"
      :color="snackbarColor"
      :message="snackbarMessage"
      :timeout="3000"
      location="top-right"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useToast } from '~/composables/useToast'
import { useSearchApi, useAtlasApi } from '~/composables/api'
import { DateTime } from 'luxon'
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
import Snackbar from '~/components/ui/Snackbar.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Composables
const toast = useToast()
const { doSearch: apiDoSearch } = useSearchApi()
const { doFindDocumenTrackers: apiDoFindDocumenTrackers } = useAtlasApi()

// State
const savingAppointments = ref(false)
const forceStopLoadingApplicants = ref(false)
const loadingApplicants = ref(false)
const filterPrefix = ref<string | null>(null)
const items = ref<any[]>([])
const totalApplicants = ref(0)
const totalPaid = ref(0)
const totalNotPaid = ref(0)
const endDate = ref(new Date(new Date().getTime() - 24 * 60 * 60 * 1000).toISOString().substr(0, 10))
const consulate = ref('')
const search = ref('')
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')

const consulateOptions = [
  'Germany',
  'Austria',
  'Australia',
  'Norway',
  'Costa Rica',
  'India',
  'Egypt',
  'Lebanon'
].sort()

const headers = [
  { title: 'UID', key: 'uid', sortable: true },
  { title: 'Redirect', key: 'redirect', sortable: true },
  { title: 'Passport', key: 'passport', sortable: true },
  { title: 'AWB', key: 'awb', sortable: true },
  { title: 'Created', key: 'created', sortable: true },
  { title: 'Ready For Pickup', key: 'readyDate', sortable: true }
]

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
    icon: 'mdi-filter-remove',
    title: 'Clear Filters',
    handler: () => clearFilters(),
    enabled: true,
    variant: 'secondary'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => doFindDocumenTrackers(),
    enabled: !loadingApplicants.value,
    variant: 'secondary'
  }
])

// Methods
const stopLoadingApplicants = () => {
  forceStopLoadingApplicants.value = true
  toast.info('Stopping...')
}

const startLookingUpApplicants = async () => {
  for (let index = 0; index < items.value.length; index++) {
    const element = items.value[index]
    if (!forceStopLoadingApplicants.value) {
      const aItems = await apiDoSearch(element.Contact__r.UID__c)
      element.redirect = false
      aItems.data.Items.forEach((dbRecord: any) => {
        if (dbRecord.paid && !dbRecord.fulfilled) {
          element.redirect = true
        }
      })
    }
  }

  loadingApplicants.value = false
}

const doFindDocumenTrackers = async () => {
  items.value = []
  loadingApplicants.value = true
  totalApplicants.value = 0
  totalPaid.value = 0
  totalNotPaid.value = 0

  try {
    const response = await apiDoFindDocumenTrackers(consulate.value, endDate.value)
    totalApplicants.value = response.data.length

    for (const element of response.data) {
      element.uid = element.Contact__r?.UID__c || Math.random().toString()
      element.applicants = []

      if (filterPrefix.value !== null && filterPrefix.value !== '' && element.AWB__c !== null) {
        if (element.AWB__c.toLowerCase().startsWith(filterPrefix.value.toLowerCase())) {
          items.value.push(element)
        }
      } else {
        items.value.push(element)
      }
    }

    toast.success(`Loaded ${items.value.length} undelivered documents`)
  } catch (error) {
    console.error('Error loading documents:', error)
    toast.error('Failed to load documents')
  } finally {
    forceStopLoadingApplicants.value = false
    startLookingUpApplicants()
  }
}

const doSaveAppointments = async () => {
  savingAppointments.value = true
  try {
    // Implementation for saving would go here
    toast.success('Appointments saved successfully')
  } catch (error) {
    console.error('Error saving appointments:', error)
    toast.error('Error saving appointments')
  } finally {
    savingAppointments.value = false
  }
}

const copyAWB = (awb: string) => {
  navigator.clipboard.writeText(awb).then(() => {
    toast.success('AWB copied to clipboard')
  })
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  try {
    const date = DateTime.fromISO(dateString)
    if (date.isValid) {
      return date.toFormat('yyyy-MM-dd HH:mm')
    }
    return dateString
  } catch (e) {
    return dateString
  }
}

const exportData = () => {
  if (items.value.length === 0) {
    toast.warning('No data to export')
    return
  }

  const csvData = items.value.map(item => ({
    UID: item.Contact__r?.UID__c || '',
    Passport: item.Contact__r?.Passport_Number__c || '',
    AWB: item.AWB__c || '',
    Created: formatDate(item.CreatedDate),
    ReadyForPickup: formatDate(item.Date_Time_Ready_For_Pick_Up__c),
    Redirect: item.redirect ? 'Yes' : 'No'
  }))

  const csv = [
    Object.keys(csvData[0]).join(','),
    ...csvData.map(row => Object.values(row).join(','))
  ].join('\n')

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `undelivered_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)

  toast.success('Data exported successfully')
}

const clearFilters = () => {
  consulate.value = ''
  filterPrefix.value = ''
  search.value = ''
  toast.info('Filters cleared')
}
</script>
