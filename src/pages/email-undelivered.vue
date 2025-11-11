<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Undelivered Email Reminders"
        description="Email reminders for documents ready for pickup"
        iconName="mdi-email-alert"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="items.length > 0" variant="default" class="bg-amber-600">
            <Icon name="mdi-email-fast" size="14" class="mr-1" />
            {{ items.length }} Pending
          </Badge>
        </div>
      </PageHeader>
    </Card>

    <!-- Statistics Cards -->
    <div v-if="items.length > 0" class="mb-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
            <Icon name="mdi-account-multiple" size="24" class="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ totalApplicants }}</div>
            <div class="text-xs text-muted-foreground">Ready For Pickup</div>
          </div>
        </div>
      </Card>

      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-900 flex items-center justify-center">
            <Icon name="mdi-email-fast" size="24" class="text-red-600 dark:text-red-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ items.length }}</div>
            <div class="text-xs text-muted-foreground">To Email</div>
          </div>
        </div>
      </Card>

      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
            <Icon name="mdi-package-variant" size="24" class="text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ uniqueAwbs }}</div>
            <div class="text-xs text-muted-foreground">Unique AWBs</div>
          </div>
        </div>
      </Card>

      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center">
            <Icon name="mdi-calendar-clock" size="24" class="text-green-600 dark:text-green-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ avgWaitingDays }}</div>
            <div class="text-xs text-muted-foreground">Avg. Days Waiting</div>
          </div>
        </div>
      </Card>
    </div>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Country -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Country
          </label>
          <Select
            v-model="consulate"
            :options="consulateOptions"
            placeholder="Select country..."
          />
        </div>

        <!-- AWB Prefix -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            AWB Prefix
          </label>
          <Input
            v-model="filterPrefix"
            placeholder="Filter by AWB prefix..."
            clearable
          />
        </div>

        <!-- End Date -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Ending Date
          </label>
          <Input
            v-model="endDate"
            type="date"
            :max="yesterday"
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-3 flex justify-end gap-2">
          <Button
            v-if="items.length < 1"
            @click="doFindDocumentTrackers"
            :disabled="loadingApplicants"
            variant="default"
            size="sm"
          >
            <Icon name="mdi-cloud-download" size="16" class="mr-2" :class="{ 'animate-spin': loadingApplicants }" />
            Load
          </Button>

          <Button
            v-else
            @click="doSaveReminders"
            :disabled="savingReminders"
            variant="default"
            size="sm"
            class="bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-cloud-upload" size="16" class="mr-2" :class="{ 'animate-spin': savingReminders }" />
            {{ savingReminders ? 'Sending...' : 'Send Reminders' }}
          </Button>

          <Button
            v-if="items.length > 0"
            @click="clearResults"
            variant="destructive"
            size="sm"
          >
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="filteredItems"
      :headers="headers"
      :loading="loadingApplicants"
      :searchable="true"
      :paginated="true"
      :itemsPerPage="25"
      v-model:searchValue="search"
      title="Document Trackers"
      header-icon="mdi-table"
    >
      <template #item.uid="{ item }">
        <code class="text-xs bg-muted px-2 py-1 rounded">{{ item.Contact__r?.UID__c || 'N/A' }}</code>
      </template>

      <template #item.passport="{ item }">
        <code class="text-xs bg-muted px-2 py-1 rounded">{{ item.Contact__r?.Passport_Number__c || 'N/A' }}</code>
      </template>

      <template #item.awb="{ item }">
        <Badge variant="default" class="text-xs">
          <Icon name="mdi-package" size="12" class="mr-1" />
          {{ item.AWB__c }}
        </Badge>
      </template>

      <template #item.created="{ item }">
        <span class="text-sm text-muted-foreground">{{ formatDate(item.CreatedDate) }}</span>
      </template>

      <template #item.ready="{ item }">
        <Badge :variant="getWaitingDaysVariant(item.Date_Time_Ready_For_Pick_Up__c)" class="text-xs">
          {{ formatDate(item.Date_Time_Ready_For_Pick_Up__c) }}
          <span class="ml-1">({{ getWaitingDays(item.Date_Time_Ready_For_Pick_Up__c) }}d)</span>
        </Badge>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon :name="consulate ? 'mdi-package-variant-closed' : 'mdi-earth'" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">
            {{ consulate ? 'No Undelivered Documents' : 'Select a Country' }}
          </h3>
          <p class="text-sm text-muted-foreground">
            {{ consulate
              ? 'All documents have been delivered or no documents match your criteria'
              : 'Choose a country to search for undelivered documents'
            }}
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
      :timeout="timeout"
      location="top-right"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useToast } from '~/composables/useToast'
import { useUtilApi, useAtlasApi } from '~/composables/api'
import { useAuthStore } from '~/stores/auth'
import { DateTime } from 'luxon'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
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

// Types
interface Contact {
  UID__c: string
  Passport_Number__c: string
  Email?: string
}

interface DocumentTracker {
  Id: string
  AWB__c: string
  CreatedDate: string
  Date_Time_Ready_For_Pick_Up__c: string
  Contact__r: Contact
  applicants?: any[]
}

// Composables
const toast = useToast()
const { doSaveReminders: apiDoSaveReminders } = useUtilApi()
const { doFindDocumenTrackers } = useAtlasApi()
const authStore = useAuthStore()

// State
const loadingApplicants = ref(false)
const savingReminders = ref(false)
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')
const timeout = ref(5000)
const search = ref('')
const consulate = ref('')
const filterPrefix = ref('')
const endDate = ref(DateTime.now().toISODate())
const yesterday = DateTime.now().minus({ days: 1 }).toISODate()
const beginDate = '2022-08-12' // When good data became available
const items = ref<DocumentTracker[]>([])
const totalApplicants = ref(0)

const headers = [
  { title: 'UID', key: 'uid', sortable: true },
  { title: 'Passport Number', key: 'passport', sortable: true },
  { title: 'AWB', key: 'awb', sortable: true },
  { title: 'Created Date', key: 'created', sortable: true },
  { title: 'Ready For Pickup', key: 'ready', sortable: true }
]

// Computed
const consulateOptions = computed(() => {
  const adminResults = [
    'Denmark',
    'Germany',
    'Austria',
    'Australia',
    'Norway',
    'Sweden',
    'Switzerland',
    'Czech Republic'
  ]

  const groups = authStore.user?.['cognito:groups'] || []
  const formattedGroups = groups.map((name: string) => {
    const lowerAndSpaces = name.toLowerCase().replace(/_/g, ' ')
    return lowerAndSpaces
      .split(' ')
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  })

  if (formattedGroups.includes('Admin')) {
    return adminResults.sort()
  } else {
    return formattedGroups.sort()
  }
})

const filteredItems = computed(() => {
  if (!search.value) return items.value

  const searchTerm = search.value.toLowerCase()
  return items.value.filter(
    (item) =>
      item.Contact__r?.UID__c?.toLowerCase().includes(searchTerm) ||
      item.Contact__r?.Passport_Number__c?.toLowerCase().includes(searchTerm) ||
      item.AWB__c?.toLowerCase().includes(searchTerm)
  )
})

const uniqueAwbs = computed(() => {
  const awbs = new Set(items.value.map((item) => item.AWB__c))
  return awbs.size
})

const avgWaitingDays = computed(() => {
  if (items.value.length === 0) return 0
  const totalDays = items.value.reduce((sum, item) => {
    return sum + getWaitingDays(item.Date_Time_Ready_For_Pick_Up__c)
  }, 0)
  return Math.round(totalDays / items.value.length)
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-cloud-upload',
    title: 'Send Email Reminders',
    handler: () => doSaveReminders(),
    enabled: items.value.length > 0 && !savingReminders.value,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => doFindDocumentTrackers(),
    enabled: !!consulate.value && !loadingApplicants.value,
    variant: 'secondary'
  },
  {
    icon: 'mdi-close',
    title: 'Clear Results',
    handler: () => clearResults(),
    enabled: items.value.length > 0,
    variant: 'destructive'
  }
])

// Methods
const formatDate = (dateStr: string) => {
  if (!dateStr) return 'N/A'
  try {
    return DateTime.fromISO(dateStr).toFormat('MMM d, yyyy')
  } catch {
    return dateStr
  }
}

const getWaitingDays = (readyDate: string) => {
  if (!readyDate) return 0
  try {
    const ready = DateTime.fromISO(readyDate)
    const today = DateTime.now()
    return Math.floor(today.diff(ready, 'days').days)
  } catch {
    return 0
  }
}

const getWaitingDaysVariant = (readyDate: string): 'default' | 'secondary' | 'destructive' => {
  const days = getWaitingDays(readyDate)
  if (days > 14) return 'destructive'
  if (days > 7) return 'secondary'
  return 'default'
}

const clearResults = () => {
  items.value = []
  totalApplicants.value = 0
  search.value = ''
  toast.info('Results cleared')
}

const doSaveReminders = async () => {
  if (items.value.length === 0) {
    toast.warning('No items to send reminders for')
    return
  }

  savingReminders.value = true
  const targetArray = items.value.map((element) => element.AWB__c)

  try {
    await apiDoSaveReminders(targetArray)
    toast.success(`Email reminders queued for ${targetArray.length} AWBs`)

    setTimeout(() => {
      clearResults()
    }, 2000)
  } catch (error) {
    console.error('Error saving reminders:', error)
    toast.error('Error sending email reminders')
  } finally {
    savingReminders.value = false
  }
}

const doFindDocumentTrackers = async () => {
  if (!consulate.value) {
    toast.warning('Please select a country')
    return
  }

  clearResults()
  loadingApplicants.value = true

  try {
    const response = await doFindDocumenTrackers(consulate.value, endDate.value)

    if (!response.data || response.data.length === 0) {
      toast.info('No undelivered documents found')
      return
    }

    totalApplicants.value = response.data.length

    for (const element of response.data) {
      if (element.Date_Time_Ready_For_Pick_Up__c < beginDate) {
        continue
      }

      if (filterPrefix.value && element.AWB__c) {
        if (!element.AWB__c.toLowerCase().startsWith(filterPrefix.value.toLowerCase())) {
          continue
        }
      }

      element.applicants = []
      items.value.push(element)
    }

    toast.success(`Found ${items.value.length} undelivered documents`)
  } catch (error) {
    console.error('Error finding document trackers:', error)
    toast.error('Error loading document trackers')
  } finally {
    loadingApplicants.value = false
  }
}

// Watchers
watch([() => endDate.value, () => consulate.value, () => filterPrefix.value], () => {
  clearResults()
})
</script>
