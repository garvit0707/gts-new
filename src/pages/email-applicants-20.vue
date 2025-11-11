<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Email Applicants 2.0"
        description="Upload CSV and target unpaid applicants"
        iconName="mdi-email-fast-outline"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="totalApplicants > 0" variant="default">
            <Icon name="mdi-account-group" size="14" class="mr-1" />
            {{ totalApplicants }} Applicants
          </Badge>
        </div>
      </PageHeader>
    </Card>

    <!-- Statistics Cards -->
    <div v-if="totalApplicants > 0" class="mb-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
            <Icon name="mdi-account-group" size="24" class="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ totalApplicants }}</div>
            <div class="text-xs text-muted-foreground">Total Applicants</div>
          </div>
        </div>
      </Card>

      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
            <Icon name="mdi-truck-delivery" size="24" class="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ totalPremiumDelivery }}</div>
            <div class="text-xs text-muted-foreground">Premium Delivery</div>
          </div>
        </div>
      </Card>

      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
            <Icon name="mdi-store" size="24" class="text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ totalPickup }}</div>
            <div class="text-xs text-muted-foreground">Pick Up</div>
          </div>
        </div>
      </Card>

      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-lg" :class="totalNotPaid > 0 ? 'bg-orange-100 dark:bg-orange-900' : 'bg-green-100 dark:bg-green-900'">
            <Icon :name="totalNotPaid > 0 ? 'mdi-target' : 'mdi-check-circle'" size="24"
              :class="totalNotPaid > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'"
              class="w-full h-full flex items-center justify-center"
            />
          </div>
          <div>
            <div class="text-2xl font-semibold">{{ totalPaid }} / {{ totalNotPaid }}</div>
            <div class="text-xs text-muted-foreground">Paid / Not Paid</div>
          </div>
        </div>
      </Card>
    </div>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Country Selection -->
        <div class="md:col-span-4">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Country
          </label>
          <Select
            v-model="consulate"
            :options="consulateOptions"
            placeholder="Select country..."
          />
        </div>

        <!-- CSV Upload -->
        <div class="md:col-span-4">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            CSV File
          </label>
          <input
            type="file"
            accept=".csv"
            @change="handleFileUpload"
            :disabled="loadingApplicants"
            class="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 disabled:opacity-60"
          />
        </div>

        <!-- Actions -->
        <div class="md:col-span-4 flex justify-end gap-2">
          <Button
            v-if="loadingApplicants"
            @click="stopLoadingApplicants"
            variant="destructive"
            size="sm"
            class="h-9"
          >
            <Icon name="mdi-stop" size="16" class="mr-2" />
            Stop
          </Button>

          <Button
            v-if="totalNotPaid > 0 && !loadingApplicants"
            @click="doMySaveAppointments"
            :disabled="savingAppointments"
            variant="default"
            size="sm"
            class="h-9 bg-green-600 hover:bg-green-700"
          >
            <Icon name="mdi-cloud-upload" size="16" class="mr-2" :class="{ 'animate-spin': savingAppointments }" />
            {{ savingAppointments ? 'Saving...' : 'Save Targets' }}
          </Button>

          <Button
            v-if="items.length > 0"
            @click="resetValues"
            variant="ghost"
            size="sm"
            class="h-9"
          >
            <Icon name="mdi-refresh" size="16" />
          </Button>
        </div>
      </div>
    </Card>

    <!-- Data Table with Expandable Rows -->
    <Card v-if="items.length > 0">
      <div class="border-b border-border px-4 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Icon name="mdi-table" size="20" class="text-muted-foreground" />
            <h3 class="text-base font-semibold">Applicants</h3>
            <Badge variant="secondary">{{ items.length }}</Badge>
          </div>
          <Input
            v-model="search"
            placeholder="Search applicants..."
            class="w-64"
          />
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="border-b bg-muted/30">
            <tr>
              <th class="w-10 px-4 py-3 text-left text-xs font-medium text-muted-foreground"></th>
              <th class="px-4 py-3 text-left text-xs font-medium text-muted-foreground">UID</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Email</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Delivery Type</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Paid</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Target</th>
            </tr>
          </thead>
          <tbody v-if="!loadingApplicants" class="divide-y">
            <template v-for="item in filteredItems" :key="item.uid">
              <tr
                @click="expandedRows[item.uid] = !expandedRows[item.uid]"
                class="cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <td class="px-4 py-3">
                  <Icon
                    :name="expandedRows[item.uid] ? 'mdi-chevron-down' : 'mdi-chevron-right'"
                    size="16"
                    class="text-muted-foreground"
                  />
                </td>
                <td class="px-4 py-3">
                  <code class="text-xs bg-muted px-2 py-1 rounded">{{ item.uid }}</code>
                </td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ item.email }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getDeliveryVariant(item.deliveryType)">
                    {{ item.deliveryType }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="item.paid ? 'default' : 'destructive'" class="text-xs">
                    {{ item.paid ? 'Yes' : 'No' }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Icon
                    :name="item.target ? 'mdi-target' : 'mdi-check-circle'"
                    size="16"
                    :class="item.target ? 'text-amber-600' : 'text-green-600'"
                  />
                </td>
              </tr>

              <!-- Expanded Row -->
              <tr v-if="expandedRows[item.uid]" class="bg-muted/30">
                <td colspan="6" class="px-4 py-4">
                  <div class="rounded-lg border bg-card p-4">
                    <h4 class="text-sm font-semibold mb-3">Applicant Details</h4>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div class="flex items-center gap-2">
                        <span class="text-muted-foreground min-w-[120px]">UID:</span>
                        <code class="text-xs">{{ item.uid }}</code>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="text-muted-foreground min-w-[120px]">Email:</span>
                        <span>{{ item.email }}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="text-muted-foreground min-w-[120px]">Delivery Type:</span>
                        <span>{{ item.deliveryType }}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="text-muted-foreground min-w-[120px]">Country:</span>
                        <span>{{ item.country }}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="text-muted-foreground min-w-[120px]">Appointment Date:</span>
                        <span>{{ formatDate(item.appointmentDate) }}</span>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
          <tbody v-else>
            <tr v-for="i in 5" :key="i">
              <td colspan="6" class="px-4 py-3">
                <Skeleton class="h-8 w-full" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loadingApplicants && items.length === 0" class="p-12 text-center">
        <Icon name="mdi-email-outline" size="64" class="text-muted-foreground mb-3" />
        <h3 class="text-lg font-semibold mb-2">No Applicants Loaded</h3>
        <p class="text-sm text-muted-foreground">Upload a CSV file to begin processing</p>
      </div>
    </Card>

    <!-- Empty State -->
    <Card v-else class="p-12">
      <div class="flex flex-col items-center justify-center text-center space-y-3">
        <Icon name="mdi-file-upload-outline" size="64" class="text-muted-foreground" />
        <h3 class="text-lg font-semibold">Upload CSV File</h3>
        <p class="text-sm text-muted-foreground max-w-md">
          Select a country and upload a CSV file containing UID and appointment date columns
        </p>
      </div>
    </Card>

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
import { ref, computed, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import { useAtlasApi, useSearchApi, useUtilApi } from '~/composables/api'
import { useAuthStore } from '~/stores/auth'
import { DateTime } from 'luxon'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'
import Skeleton from '~/components/ui/Skeleton.vue'
import Snackbar from '~/components/ui/Snackbar.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface Applicant {
  uid: string
  email: string
  deliveryType: string
  paid: number | boolean
  target: boolean
  appointmentDate: Date | string
  country: string
  Request__c?: string
  applicants?: any[]
}

// Composables
const toast = useToast()
const { doSearchInAtlas } = useAtlasApi()
const { doSearch } = useSearchApi()
const { doSaveAppointments } = useUtilApi()
const authStore = useAuthStore()

// State
const loadingApplicants = ref(false)
const savingAppointments = ref(false)
const forceStopLoadingApplicants = ref(false)
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')
const timeout = ref(5000)
const search = ref('')
const expandedRows = ref<Record<string, boolean>>({})

const consulate = ref('')
const appointments = ref<any[]>([])
const items = ref<Applicant[]>([])
const totalApplicants = ref(0)
const totalPaid = ref(0)
const totalNotPaid = ref(0)
const totalPickup = ref(0)
const totalPremiumDelivery = ref(0)

// Computed
const consulateOptions = computed(() => {
  const adminResults = [
    'Australia',
    'Indonesia',
    'Philippines',
    'Germany',
    'Sweden',
    'Denmark',
    'Austria',
    'Norway',
    'Poland',
    'Serbia'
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

  const query = search.value.toLowerCase()
  return items.value.filter(item =>
    item.uid.toLowerCase().includes(query) ||
    item.email.toLowerCase().includes(query) ||
    item.deliveryType.toLowerCase().includes(query)
  )
})

// Methods
const getDeliveryVariant = (option: string): 'default' | 'secondary' | 'outline' => {
  if (option?.includes('Premium')) return 'default'
  if (option?.includes('Pick')) return 'secondary'
  return 'outline'
}

const formatDate = (date: Date | string) => {
  if (!date) return '-'
  try {
    const dt = typeof date === 'string' ? DateTime.fromISO(date) : DateTime.fromJSDate(date)
    return dt.toLocaleString(DateTime.DATETIME_MED)
  } catch {
    return String(date)
  }
}

const showMessage = (message: string, color: string = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

const stopLoadingApplicants = () => {
  forceStopLoadingApplicants.value = true
  showMessage('Stopping applicant loading...', 'info')
}

const resetValues = () => {
  items.value = []
  totalApplicants.value = 0
  totalPaid.value = 0
  totalNotPaid.value = 0
  totalPickup.value = 0
  totalPremiumDelivery.value = 0
  appointments.value = []
  expandedRows.value = {}
}

const waitSeconds = (seconds: number): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), seconds * 1000)
  })
}

const chunk = <T,>(array: T[], size: number): T[][] => {
  const chunkedArray: T[][] = []
  for (let i = 0; i < array.length; i += size) {
    chunkedArray.push(array.slice(i, i + size))
  }
  return chunkedArray
}

const isWithinLastTwoWeeks = (isoDateString: string): boolean => {
  const dateToCheck = new Date(isoDateString)
  const currentDate = new Date()
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(currentDate.getDate() - 30)

  return dateToCheck >= thirtyDaysAgo && dateToCheck <= currentDate
}

const parseDateString = (dateString: string): Date => {
  const [datePart, timePart] = dateString.split(' ')
  const [month, day, year] = datePart.split('-').map(Number)
  const [hours, minutes] = timePart.split(':').map(Number)

  return new Date(year, month - 1, day, hours, minutes)
}

const parseCSV = (csvContent: string) => {
  const lines = csvContent.split('\n')
  const parsedData = lines.slice(1).map((line) => {
    const [uid, appointmentDateStr] = line
      .split(',')
      .map((field) => field.trim())

    let appointmentDate = null
    if (appointmentDateStr) {
      appointmentDate = parseDateString(appointmentDateStr)
    }

    return { uid, appointment_date: appointmentDate }
  })

  return parsedData.filter((row) => row.uid && row.appointment_date)
}

const processRequestAtlas = async (items: any[]) => {
  if (forceStopLoadingApplicants.value) return {}

  const atlasResponses: Record<string, any> = {}
  const uids = items.map(({ uid }) => uid)

  try {
    const response = await doSearchInAtlas(uids, 'uid', true)

    if (response.data && response.data.applicants) {
      for (const element of response.data.applicants) {
        atlasResponses[element.applicant.UID__c] = element

        if (element.applicant.Document_Delivery_Option__c === 'Premium Delivery') {
          totalPremiumDelivery.value += 1
        } else {
          totalPickup.value += 1
        }
      }
    }

    return atlasResponses
  } catch (error) {
    console.error('Error processing Atlas request:', error)
    return atlasResponses
  }
}

const processRequestHalo = async (batches: any[][]) => {
  if (forceStopLoadingApplicants.value) return {}

  const haloResponses: Record<string, number> = {}

  for (const items of batches) {
    const promises: Promise<void>[] = []

    for (const { uid } of items) {
      promises.push(
        doSearch(uid).then((response) => {
          let totalPaid = 0

          if (response.data.Items) {
            response.data.Items.forEach((element: any) => {
              if (element.paid && !element.fulfilled && element.cart) {
                totalPaid += 1
              } else if (element?.product?.product?.paid_offline) {
                totalPaid += 1
              } else if (element.paid && element.fulfilledAt) {
                if (isWithinLastTwoWeeks(element.fulfilledAt)) {
                  totalPaid += 1
                }
              }
            })
          }

          haloResponses[uid] = totalPaid

          if (totalPaid) {
            totalPaid.value += 1
          } else {
            totalNotPaid.value += 1
          }
        })
      )
    }

    await Promise.all(promises)
  }

  return haloResponses
}

const processRequest = (
  appointments: any[],
  atlasResponses: Record<string, any>,
  haloResponses: Record<string, number>
) => {
  if (forceStopLoadingApplicants.value) return

  const appointmentDates: Record<string, Date> = {}

  appointments.forEach(({ uid, appointment_date }) => {
    appointmentDates[uid] = appointment_date
  })

  for (const [uid, atlasResponse] of Object.entries(atlasResponses)) {
    if (import.meta.env.DEV) {
      atlasResponse.applicant.Email = 'jbjw23@gmail.com'
    }

    const paid = haloResponses[uid] > 0
    const deliveryType = atlasResponse.applicant.Document_Delivery_Option__c

    items.value.push({
      Request__c: `${uid}_atlas360`,
      uid,
      paid: paid ? 1 : 0,
      deliveryType,
      email: atlasResponse.applicant.Email,
      appointmentDate: appointmentDates[uid],
      country: consulate.value,
      target: !paid
    })
  }
}

const doMySaveAppointments = async () => {
  savingAppointments.value = true

  const targetArray: any[] = []

  items.value.forEach((element) => {
    if (element.target) {
      const dateTime = `${element.appointmentDate.toDateString()} ${element.appointmentDate.toLocaleTimeString('en-US')}`
      element.appointmentDate = dateTime
      element.applicants = [{ ...element }]

      targetArray.push(element)
    }
  })

  if (targetArray.length === 0) {
    toast.info('No targets to save')
    savingAppointments.value = false
    return
  }

  try {
    const batches = chunk(targetArray, 200)

    for (let index = 0; index < batches.length; index++) {
      const array = batches[index]

      await doSaveAppointments(array)

      if (index < batches.length - 1) {
        await waitSeconds(5)
      }
    }

    toast.success(`Successfully saved ${targetArray.length} target appointments`)
    resetValues()
  } catch (error) {
    console.error('Error saving appointments:', error)
    toast.error('Error saving appointments')
  } finally {
    savingAppointments.value = false
  }
}

const handleFileUpload = async (event: Event) => {
  if (!consulate.value) {
    toast.warning('Please select a country first')
    return
  }

  resetValues()

  const files = (event.target as HTMLInputElement).files
  const file = files?.[0]

  if (file && file.type === 'text/csv') {
    loadingApplicants.value = true

    const fileReader = new FileReader()
    fileReader.onload = async (e) => {
      try {
        const csvContent = e.target?.result as string
        appointments.value = parseCSV(csvContent)

        totalApplicants.value = appointments.value.length

        if (totalApplicants.value === 0) {
          toast.warning('No valid appointments found in CSV')
          loadingApplicants.value = false
          return
        }

        const batches = chunk(appointments.value, 10)

        const [atlasResponses, haloResponses] = await Promise.all([
          processRequestAtlas(appointments.value),
          processRequestHalo(batches)
        ])

        processRequest(appointments.value, atlasResponses, haloResponses)

        toast.success(`Loaded ${items.value.length} applicants`)
      } catch (error) {
        console.error('Error processing file:', error)
        toast.error('Error processing file')
      } finally {
        loadingApplicants.value = false
      }
    }

    fileReader.onerror = () => {
      toast.error('Error reading file')
      loadingApplicants.value = false
    }

    fileReader.readAsText(file)
  } else {
    toast.warning('Please upload a valid CSV file')
  }
}

// Lifecycle
onMounted(() => {
  const groups = authStore.user?.['cognito:groups'] || []
  if (groups.length === 1 && !groups.includes('Admin')) {
    consulate.value = consulateOptions.value[0]
  }
})
</script>
