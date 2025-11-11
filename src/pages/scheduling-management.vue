<template>
  <ClientOnly v-if="route.query.consulate">
    <Card class="mb-3 p-3">
      <PageHeader :title="`Scheduling Management`" description="Manage appointment slots and availability"
        iconName="mdi-calendar-clock" :loading="isRefreshing" @refresh="refreshCalendar" :showStatus="false"
        :showRefresh="false">
        <div class="flex items-center justify-center leading-none gap-2">
          <Select v-if="!cityFromUrl" v-model="cityName" :options="cityOptions" placeholder="Select City"
            @update:model-value="onCityChanged" class-name="w-[300px]" />
          <Button v-else variant="default" class=" leading-none" @click="router.push('/dashboard')">
            <Icon name="mdi-backburger" size="16" class="mr-2" />
            City : {{ cityName }}
          </Button>
          <Button @click="refreshCalendar" :disabled="isRefreshing" variant="default">
            <Icon name="refresh" size="18" :class="{ 'animate-spin': isRefreshing }" class="text-accent-foreground" />
          </Button>
        </div>
      </PageHeader>
    </Card>
    <div>
      <!-- Calendar Card -->
      <div v-show="cityName" class="bg-card shadow-lg rounded-lg ">
        <div class="p-4">
          <!-- Custom Calendar Header -->
          <div class="fc-header-toolbar mb-4">
            <div class="flex justify-between items-center w-full">
              <!-- Left: Navigation buttons -->


              <!-- Center: Title -->
              <div class=" text-xl font-semibold text-accent-background gap-3">
                <p>{{ calendarTitle }}</p>
                <Chip v-if="infoMessage" size="small" variant="outline"
                  class="mr-2 leading-none rounded  border-primary">
                  {{ infoMessage
                  }}
                </Chip>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <Button @click="setViewType('monthly')" :variant="viewType === 'monthly' ? 'default' : 'outline'"
                    size="sm" class="leading-none">
                    <Icon name="mdi-calendar-month" size="16" class="mr-2" />
                    Month
                  </Button>
                  <Button @click="setViewType('weekly')" :variant="viewType === 'weekly' ? 'default' : 'outline'"
                    size="sm" class="leading-none">
                    <Icon name="mdi-calendar-week" size="16" class="mr-2" />
                    Week
                  </Button>
                  <Divider orientation="vertical" />
                  <Button @click="handleToday" variant="default" size="sm" class="leading-none">
                    <Icon name="mdi-calendar-today" size="16" class="mr-2" />
                    Today
                  </Button>
                  <Divider orientation="vertical" />
                  <Button @click="handlePrev" variant="outline" size="sm" class="leading-none">
                    <Icon name="mdi-chevron-left" size="16" />
                  </Button>
                  <Button @click="handleNext" variant="outline" size="sm" class="leading-none">
                    <Icon name="mdi-chevron-right" size="16" />
                  </Button>

                </div>
              </div>
            </div>
          </div>
          <FullCalendar ref="fullCalendar" :options="calendarOptions" />
          <!-- Right-Click Context Menu -->
          <div v-if="contextMenu.visible"
            class="fixed bg-background border rounded-lg shadow-lg z-50 min-w-[200px] max-h-[300px] overflow-y-auto"
            :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px', maxWidth: '250px' }">
            <ul v-if="contextMenu.visible && viewType === 'weekly' && contextMenu.time" class="">
              <li v-if="contextMenu.time && viewType === 'weekly'"
                @click="editSlotAtTime(contextMenu.date, contextMenu.time)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Edit Allocation at {{ contextMenu.time }}
              </li>
              <li v-if="contextMenu.time && viewType === 'weekly'"
                @click="deleteSlotAtTime(contextMenu.date, contextMenu.time)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Delete Slot at {{ contextMenu.time }}
              </li>
            </ul>
            <ul v-else class="">
              <li @click="openAllocation(contextMenu.date)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Open Allocation
              </li>

              <li @click="appointmentsOnDay(contextMenu.date)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Entry List
              </li>
              <li @click="blockDay(contextMenu.date)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Block Day
              </li>
              <li @click="unblockDay(contextMenu.date)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Unblock Day
              </li>

              <li @click="deleteSlots(contextMenu.date)"
                class="px-4 py-2 text-sm cursor-pointer text-accent-background hover:bg-primary hover:text-accent-foreground transition-colors rounded-lg">
                Delete All Slots {{ viewType === "weekly" && contextMenu.time ? "for Day" : "" }}
              </li>
            </ul>
          </div>
        </div>
      </div>
      <!-- City Not Selected Done  -->
      <div v-if="!cityName" class="bg-card shadow-md rounded-lg p-8 text-center">
        <Icon name="mdi-calendar-blank" size="64" class="text-accent-background mb-4" />
        <h3 class="text-xl font-semibold mb-2 text-accent-background">No City Selected</h3>
        <p class="text-muted-foreground">Please select a city to view the scheduling calendar.</p>
      </div>
    </div>

    <!-- Open Allocation Dialog Done-->
    <div v-if="openAllocationDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-background rounded-lg shadow-xl max-w-md w-full mx-4">
        <div class="p-3">
          <h2 class="text-xl font-semibold mb-4 border-b pb-3">Open Allocation for {{ openAllocationForm.date }}</h2>
          <form ref="allocationForm">
            <div class="mb-4">
              <label class="block text-sm font-medium text-accent-background mb-2">Start Time (HH:mm)</label>
              <Input v-model="openAllocationForm.startTime" type="text" required class="w-full" />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-accent-background mb-2">End Time (HH:mm)</label>
              <Input v-model="openAllocationForm.endTime" type="text" required class="w-full" />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-accent-background mb-2">Interval (minutes)</label>
              <Input v-model="openAllocationForm.intervalMinutes" type="number" required class="w-full" />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-accent-background mb-2">Capacity Max</label>
              <Input v-model="openAllocationForm.capacityMax" type="number" required class="w-full" />
            </div>
          </form>
        </div>
        <div class="flex justify-between gap-3 p-4 border-t">
          <Button variant="outline" @click="closeAllocationDialog">Cancel</Button>
          <Button @click="submitOpenAllocation">Submit</Button>
        </div>
      </div>
    </div>

    <!-- Edit Slot Dialog editSlotDialog-->
    <div v-if="editSlotDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ">
      <div class="bg-card rounded-lg shadow-xl max-w-md w-full mx-4 border">
        <div class="p-3">
          <h2 class="text-xl font-semibold mb-4 border-b pb-3">
            Edit Slot for {{ editSlotForm.date }} at {{ editSlotForm.time }}
          </h2>
          <div class="mb-4 bg-background rounded-lg flex justify-between items-start p-3">
            <div class="text-sm text-accent-background leading-none flex items-center">
              <Icon name="mdi-alert-circle-outline" size="16" class="text-accent-background mr-2" />
              <strong>Current Status:</strong>
            </div>
            <div class="mt-6">
              <div>Used: {{ editSlotForm.currentUsed }} / {{ editSlotForm.currentCapacity }}</div>
              <div v-if="editSlotForm.currentUsed > 0" class="mt-2 text-warning">
                Minimum allocation: {{ editSlotForm.currentUsed }} (slots in use)
              </div>
            </div>
          </div>
          <form>
            <div class="mb-4">
              <label class="block text-sm font-medium text-accent-background mb-2">New Allocation</label>
              <Input type="number" v-model.number="editSlotForm.allocation" :min="editSlotForm.currentUsed || 1"
                required />
              <p v-if="allocationError" class="text-red-600 text-sm mt-1">{{ allocationError }}</p>
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-accent-background mb-2">Duration (minutes)</label>
              <Input type="number" v-model.number="editSlotForm.duration" min="15" step="15" required />
            </div>
          </form>
        </div>
        <div class="flex justify-between gap-3 p-4 border-t">
          <Button variant="danger" @click="editSlotDialog = false">Cancel</Button>
          <Button variant="default" :disabled="!isEditSlotValid" @click="submitEditSlot">Update</Button>
        </div>
      </div>
    </div>
  </ClientOnly>
  <div v-else id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Select a Consulate to Schedule management`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants"></PageHeader>
    </Card>
    <Card class="p-3">
      <ConsulateSelector :isDirect="true" />
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useSchedulingApi } from '~/composables/api'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { CalendarOptions, CalendarApi, DateInput } from '@fullcalendar/core'
import { definePageMeta } from '#imports'

// Components are auto-imported by Nuxt from ~/components/ui/

const router = useRouter()

// Page meta
definePageMeta({
  layout: 'dashboard',

})

// Types
interface ContextMenu {
  visible: boolean
  x: number
  y: number
  date: string | null
  time: string | null
}

interface OpenAllocationForm {
  date: string
  startTime: string
  endTime: string
  intervalMinutes: number
  capacityMax: number
}

interface Slot {
  date: string
  time: string
  endTime?: string
  capacityMax: number
  capacityUsed: number
}

interface DayAggregation {
  [key: string]: {
    used: number
    totalCapacity: number
  }
}

interface SchedulingResponse {
  slots?: Slot[]
  dayAggregation?: DayAggregation
  blockedDays?: string[]
}

// Composables
const route = useRoute()
const {
  doOpenDay,
  doAppointmentsForDay,
  doBlockDay,
  doUnblockDay,
  doDeleteSlots,
  doDeleteSlotAtTime,
  doMonthlyAdminView
} = useSchedulingApi()

// Refs
const fullCalendar = ref<InstanceType<typeof FullCalendar>>()
const allocationForm = ref()

// State
const cityName = ref('')
const cityOptions = ref<string[]>([
  'Atlanta',
  'Boston',
  'Chicago',
  'Dallas',
  'Houston',
  'Los Angeles',
  'Miami',
  'New York',
  'San Francisco',
  'Washington DC'
])
const cityFromUrl = ref(false)
const viewType = ref<'monthly' | 'weekly'>('monthly')
const contextMenu = ref<ContextMenu>({
  visible: false,
  x: 0,
  y: 0,
  date: null,
  time: null
})
const openAllocationDialog = ref(false)
const openAllocationForm = ref<OpenAllocationForm>({
  date: '',
  startTime: '09:00',
  endTime: '17:00',
  intervalMinutes: 15,
  capacityMax: 25,
})
const infoMessage = ref('')
const isRefreshing = ref(false)
const currentSlots = ref<Slot[]>([])

// New reactive state for edit slot dialog and form
const editSlotDialog = ref(false)
const editSlotForm = ref({
  date: '',
  time: '',
  allocation: 1,
  duration: 15,
  slotId: null as string | null,
  currentCapacity: 0,
  currentUsed: 0,
})

const allocationError = computed(() => {
  if (editSlotForm.value.allocation < editSlotForm.value.currentUsed) {
    return `Cannot allocate fewer than ${editSlotForm.value.currentUsed} slots (currently in use)`
  }
  return ''
})

const isEditSlotValid = computed(() => {
  return (
    editSlotForm.value.allocation >= editSlotForm.value.currentUsed &&
    editSlotForm.value.allocation > 0 &&
    editSlotForm.value.duration >= 15
  )
})



// Methods - Define all functions first before using them in calendarOptions
const onCityChanged = () => {
  refreshCalendar()
}

const formatDate = (dateObj: Date): string => {
  const yyyy = dateObj.getFullYear()
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0')
  const dd = String(dateObj.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const formatYearMonth = (dateObj: Date): string => {
  const yyyy = dateObj.getFullYear()
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0')
  return `${yyyy}-${mm}`
}

const showContextMenu = (evt: MouseEvent, dateStr: string, timeStr: string | null = null) => {
  const menuWidth = 200 // min-w-[200px]
  const menuHeight = 250 // approximate height of menu items

  // Get viewport dimensions
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  // Use mouse click coordinates directly relative to viewport
  let x = evt.clientX
  let y = evt.clientY

  // Adjust position to keep menu within viewport bounds
  // Check if menu would go off the right edge
  if (x + menuWidth > viewportWidth) {
    x = viewportWidth - menuWidth - 10 // 10px padding from right edge
  }

  // Check if menu would go off the bottom edge
  if (y + menuHeight > viewportHeight) {
    y = viewportHeight - menuHeight - 10 // 10px padding from bottom edge
  }

  // Ensure menu doesn't go off the left edge
  if (x < 10) {
    x = 10 // 10px padding from left edge
  }

  // Ensure menu doesn't go off the top edge
  if (y < 10) {
    y = 10 // 10px padding from top edge
  }

  contextMenu.value = {
    visible: true,
    x,
    y,
    date: dateStr,
    time: timeStr
  }

  evt.preventDefault()
}

const handleDayCellDidMount = (arg: any) => {
  arg.el.addEventListener('contextmenu', (evt: MouseEvent) => {
    evt.preventDefault()
    evt.stopPropagation()
    const isoDate = formatDate(arg.date)
    showContextMenu(evt, isoDate)
  })
}

const handleSlotLabelDidMount = (arg: any) => {
  if (viewType.value === 'weekly') {
    arg.el.addEventListener('contextmenu', (evt: MouseEvent) => {
      evt.preventDefault()
      evt.stopPropagation()
      const isoDate = formatDate(arg.date)
      const timeStr = arg.text
      showContextMenu(evt, isoDate, timeStr)
    })
  }
}

const handleEventDidMount = (arg: any) => {
  arg.el.addEventListener('contextmenu', (evt: MouseEvent) => {
    evt.preventDefault()
    evt.stopPropagation()
    const isoDate = formatDate(arg.event.start)
    const timeStr = arg.event.start
      ? arg.event.start.toTimeString().substring(0, 5)
      : null
    showContextMenu(evt, isoDate, timeStr)
  })
}

const onDatesSet = () => {
  if (!cityName.value) {
    infoMessage.value = 'Please select a city.'
    return
  }
  refreshCalendar()
}

const onEventClick = (info: any) => {
  const calendarApi = fullCalendar.value?.getApi()
  if (calendarApi) {
    viewType.value = 'weekly'
    calendarApi.changeView('timeGridWeekCustom', info.event.start)
  }
}

const hideContextMenu = () => {
  contextMenu.value = {
    visible: false,
    x: 0,
    y: 0,
    date: null,
    time: null
  }
}

const openAllocation = (dateStr: string | null) => {
  if (!dateStr) return
  hideContextMenu()
  openAllocationForm.value = {
    date: dateStr,
    startTime: '10:00',
    endTime: '14:00',
    intervalMinutes: 30,
    capacityMax: 25
  }
  openAllocationDialog.value = true
}

const openAllocationWithTime = (dateStr: string | null, timeStr: string | null) => {
  if (!dateStr || !timeStr) return
  hideContextMenu()

  const [hours, minutes] = timeStr.split(':').map(Number)
  const endHours = hours + 1
  const endTime = `${String(endHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`

  openAllocationForm.value = {
    date: dateStr,
    startTime: timeStr,
    endTime,
    intervalMinutes: 15,
    capacityMax: 25
  }
  openAllocationDialog.value = true
}

const closeAllocationDialog = () => {
  openAllocationDialog.value = false
}

const submitOpenAllocation = async () => {
  try {
    const payload = {
      cityName: cityName.value,
      date: openAllocationForm.value.date,
      startTime: openAllocationForm.value.startTime,
      endTime: openAllocationForm.value.endTime,
      intervalMinutes: openAllocationForm.value.intervalMinutes,
      capacityMax: openAllocationForm.value.capacityMax,
    }
    // Preserve exact API call as it was before
    const response = await doOpenDay(payload)
    infoMessage.value = response.message || 'Opened day allocation.'
    openAllocationDialog.value = false
    refreshCalendar()
  } catch (err: any) {
    infoMessage.value = err.message || 'Failed to open allocation.'
  }
}

const appointmentsOnDay = async (dateStr: string | null) => {
  if (!dateStr) return
  hideContextMenu()

  try {
    // Preserve exact API call as it was before
    const response = await doAppointmentsForDay(
      cityName.value,
      dateStr
    )

    console.log('Appointments response:', response)

    // Handle response format
    let appointmentsData = response
    if (response && response.data && Array.isArray(response.data)) {
      appointmentsData = response.data
    } else if (response && typeof response === 'object' && !Array.isArray(response)) {
      const possibleArrayProps = Object.keys(response).filter(
        (key) => Array.isArray(response[key]) && response[key].length > 0
      )
      if (possibleArrayProps.length > 0) {
        appointmentsData = response[possibleArrayProps[0]]
        console.log('Found array data in property:', possibleArrayProps[0])
      }
    }

    console.log('Appointments data to convert:', appointmentsData)

    if (appointmentsData && Array.isArray(appointmentsData) && appointmentsData.length > 0) {
      // Get all unique keys from all objects to use as headers
      const headers: string[] = []
      appointmentsData.forEach((item: any) => {
        if (item && typeof item === 'object') {
          Object.keys(item).forEach((key) => {
            if (!headers.includes(key)) {
              headers.push(key)
            }
          })
        }
      })

      console.log('CSV headers:', headers)

      if (headers.length === 0) {
        infoMessage.value = 'Could not determine CSV columns from data.'
        return
      }

      // Create CSV content with headers
      let csvContent = headers.join(',') + '\n'

      // Add data rows
      appointmentsData.forEach((item: any) => {
        if (item && typeof item === 'object') {
          const row = headers.map((header) => {
            let value = item[header] !== undefined ? item[header] : ''
            if (value !== null && typeof value === 'object') {
              value = JSON.stringify(value)
            }
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              value = `"${value.replace(/"/g, '""')}"`
            }
            return value
          })
          csvContent += row.join(',') + '\n'
        }
      })

      console.log('CSV content generated, first 100 chars:', csvContent.substring(0, 100))

      try {
        // Method 1: Using Blob and download attribute
        const blob = new Blob([csvContent], {
          type: 'text/csv;charset=utf-8;',
        })

        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)

        console.log('Blob URL created:', url)

        link.href = url
        link.download = `appointments_${cityName.value}_${dateStr}.csv`
        link.style.display = 'none'

        document.body.appendChild(link)
        console.log('Download link added to document, clicking...')
        link.click()

        setTimeout(() => {
          document.body.removeChild(link)
          URL.revokeObjectURL(url)
          console.log('Download link removed and URL revoked')
        }, 100)

        infoMessage.value = `Appointments for ${dateStr} downloaded as CSV.`
      } catch (downloadErr) {
        console.error('Error during file download:', downloadErr)

        // Method 2: Alternative download method using data URI
        try {
          console.log('Trying alternative download method...')
          const encodedUri = encodeURI('data:text/csv;charset=utf-8,' + csvContent)
          const link = document.createElement('a')
          link.setAttribute('href', encodedUri)
          link.setAttribute('download', `appointments_${cityName.value}_${dateStr}.csv`)
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          infoMessage.value = `Appointments for ${dateStr} downloaded as CSV (alternative method).`
        } catch (altDownloadErr) {
          console.error('Alternative download method failed:', altDownloadErr)
          infoMessage.value = 'Download failed. Check console for details.'
        }
      }
    } else {
      console.log('No valid appointment data found for CSV conversion')
      infoMessage.value = 'No appointment data available to download.'
    }
  } catch (err: any) {
    console.error('Error in appointmentsOnDay:', err)
    infoMessage.value = err.message || 'Failed to retrieve entry list.'
  }
}

const blockDay = async (dateStr: string | null) => {
  if (!dateStr) return
  hideContextMenu()
  try {
    const payload = { cityName: cityName.value, date: dateStr }
    // Preserve exact API call as it was before
    const response = await doBlockDay(payload)
    infoMessage.value = response.message || 'Day blocked.'
    refreshCalendar()
  } catch (err: any) {
    infoMessage.value = err.message || 'Failed to block day.'
  }
}

const unblockDay = async (dateStr: string | null) => {
  if (!dateStr) return
  hideContextMenu()
  try {
    // Preserve exact API call as it was before
    const response = await doUnblockDay(
      cityName.value,
      dateStr
    )
    infoMessage.value = response.message || 'Day unblocked.'
    refreshCalendar()
  } catch (err: any) {
    infoMessage.value = err.message || 'Failed to unblock day.'
  }
}

const deleteSlots = async (dateStr: string | null) => {
  if (!dateStr) return
  hideContextMenu()
  try {
    // Preserve exact API call as it was before
    const response = await doDeleteSlots(
      cityName.value,
      dateStr
    )
    infoMessage.value = response.message || 'Slots Removed.'
    refreshCalendar()
  } catch (err: any) {
    infoMessage.value = err.message || 'Failed to remove slots.'
  }
}

const deleteSlotAtTime = async (dateStr: string | null, timeStr: string | null) => {
  if (!dateStr || !timeStr) return
  hideContextMenu()

  try {
    // Preserve exact API call as it was before
    const response = await doDeleteSlotAtTime(
      cityName.value,
      dateStr,
      timeStr
    )
    infoMessage.value = response.message || `Slot at ${timeStr} removed.`
    refreshCalendar()
  } catch (err: any) {
    infoMessage.value = err.message || `Failed to remove slot at ${timeStr}.`
  }
}

// New method: editSlotAtTime
const editSlotAtTime = (dateStr: any, timeStr: string) => {
  hideContextMenu()

  const existingSlot = currentSlots.value.find(
    (slot) => slot.date === dateStr && slot.time === timeStr
  )

  if (existingSlot) {
    editSlotForm.value.date = dateStr
    editSlotForm.value.time = timeStr
    editSlotForm.value.allocation = existingSlot.capacityMax || 1

    let duration = 30
    if (existingSlot.endTime) {
      const [startHours, startMinutes] = timeStr.split(':').map(Number)
      const [endHours, endMinutes] = existingSlot.endTime.split(':').map(Number)
      duration = endHours * 60 + endMinutes - (startHours * 60 + startMinutes)
    } else if ((existingSlot as any).duration) {
      duration = (existingSlot as any).duration
    }
    editSlotForm.value.duration = duration
    editSlotForm.value.slotId = (existingSlot as any).id || null
    editSlotForm.value.currentCapacity = existingSlot.capacityMax || 1
    editSlotForm.value.currentUsed = existingSlot.capacityUsed || 0

    editSlotDialog.value = true
  } else {
    infoMessage.value = 'Could not find slot information to edit.'
  }
}

// New method: submitEditSlot
const submitEditSlot = async () => {
  if (!isEditSlotValid.value) {
    infoMessage.value = allocationError.value || 'Invalid slot configuration'
    return
  }

  try {
    const endTime = calculateEndTime(editSlotForm.value.time, editSlotForm.value.duration)

    const response = await doOpenDay({
      cityName: cityName.value,
      date: editSlotForm.value.date,
      startTime: editSlotForm.value.time,
      endTime,
      intervalMinutes: editSlotForm.value.duration,
      capacityMax: editSlotForm.value.allocation,
    })

    const changeInfo =
      editSlotForm.value.allocation > editSlotForm.value.currentCapacity
        ? ` (increased from ${editSlotForm.value.currentCapacity} to ${editSlotForm.value.allocation})`
        : editSlotForm.value.allocation < editSlotForm.value.currentCapacity
        ? ` (decreased from ${editSlotForm.value.currentCapacity} to ${editSlotForm.value.allocation})`
        : ''

    infoMessage.value = `Slot updated successfully for ${editSlotForm.value.time}${changeInfo}`
    editSlotDialog.value = false
    refreshCalendar()
  } catch (err: any) {
    infoMessage.value = err.message || 'Failed to update slot.'
  }
}

const refreshCalendar = () => {
  if (isRefreshing.value) return
  isRefreshing.value = true

  const calendarApi = fullCalendar.value?.getApi()
  if (!calendarApi) {
    isRefreshing.value = false
    return
  }

  if (viewType.value === 'weekly') {
    calendarApi.changeView('timeGridWeekCustom')
  } else {
    calendarApi.changeView('dayGridMonth')
  }

  setTimeout(() => {
    const currentDate = calendarApi.getDate()
    const yearMonth = formatYearMonth(currentDate)
    loadMonthlyData(
      cityName.value,
      yearMonth,
      calendarApi.view.activeStart,
      calendarApi.view.activeEnd
    ).finally(() => {
      calendarApi.updateSize()
      isRefreshing.value = false
    })
  }, 150)
}

const loadMonthlyData = async (
  city: string,
  yearMonth: string,
  activeStart: Date,
  activeEnd: Date
) => {
  try {
    let result: SchedulingResponse

    if (viewType.value === 'weekly') {
      const monthsInRange = getMonthsInRange(activeStart, activeEnd)

      if (monthsInRange.length > 1) {
        // Make parallel API calls for all required months
        const promises = monthsInRange.map(month =>
          // Preserve exact API call as it was before
          doMonthlyAdminView(city, month)
        )
        const responses = await Promise.all(promises)
        result = mergeSchedulingData(responses)
      } else {
        // Single month - use existing logic
        // Preserve exact API call as it was before
        result = await doMonthlyAdminView(city, yearMonth)
      }
    } else {
      // Monthly view - use existing single month logic
      // Preserve exact API call as it was before
      result = await doMonthlyAdminView(city, yearMonth)
    }

    const { slots, dayAggregation, blockedDays } = result
    currentSlots.value = slots || []

    const calendarApi = fullCalendar.value?.getApi()
    if (!calendarApi) return

    calendarApi.removeAllEvents()

    let events: any[] = []

    if (viewType.value === 'monthly') {
      events = Object.keys(dayAggregation || {}).map((day) => ({
        title: `${dayAggregation![day].used}/${dayAggregation![day].totalCapacity}`,
        start: day,
      }))
    } else if (viewType.value === 'weekly') {
      // Filter slots for the active week
      const filteredSlots = (slots || []).filter((slot) => {
        const slotDate = new Date(slot.date + 'T00:00:00')
        return slotDate >= activeStart && slotDate < activeEnd
      })

      console.log('Filtered slots for weekly view:', filteredSlots.length)

      // Group slots by date to calculate daily totals
      const slotsByDate: Record<string, Slot[]> = {}
      filteredSlots.forEach((slot) => {
        if (!slotsByDate[slot.date]) {
          slotsByDate[slot.date] = []
        }
        slotsByDate[slot.date].push(slot)
      })

      // Create individual time slot events
      const slotEvents = filteredSlots.map((slot) => {
        const endTime = slot.endTime || calculateEndTime(slot.time, 30)

        return {
          title: `${slot.capacityUsed}/${slot.capacityMax}`,
          start: `${slot.date}T${slot.time}:00`,
          end: `${slot.date}T${endTime}:00`,
          display: 'block',
          classNames: ['time-slot-event'],
          backgroundColor: slot.capacityUsed > 0 ? '#e53935' : '#43a047',
          borderColor: slot.capacityUsed > 0 ? '#d32f2f' : '#388e3c',
          textColor: '#ffffff',
          extendedProps: {
            slotData: slot,
          },
        }
      })

      // Create daily total events (all-day events)
      const dailyTotalEvents = Object.keys(slotsByDate).map((date) => {
        const daySlots = slotsByDate[date]
        const totalCapacity = daySlots.reduce(
          (sum, slot) => sum + slot.capacityMax,
          0
        )
        const totalUsed = daySlots.reduce(
          (sum, slot) => sum + slot.capacityUsed,
          0
        )

        return {
          title: `Total: ${totalUsed}/${totalCapacity}`,
          start: date,
          allDay: true,
          display: 'block',
          classNames: ['daily-total-event'],
          backgroundColor: totalUsed > 0 ? '#ff7043' : '#66bb6a',
          borderColor: totalUsed > 0 ? '#f4511e' : '#4caf50',
          textColor: '#ffffff',
          extendedProps: {
            isDailyTotal: true,
            totalUsed,
            totalCapacity,
          },
        }
      })

      console.log('Created slot events:', slotEvents.length)
      console.log('Created daily total events:', dailyTotalEvents.length)

      events = [...slotEvents, ...dailyTotalEvents]
    }

    const filteredBlockedDays = (blockedDays || []).filter((day) => {
      const d = new Date(day)
      return d >= activeStart && d < activeEnd
    })

    const blockEvents = filteredBlockedDays.map((day) => ({
      title: 'Blocked',
      start: day,
      display: 'background',
      backgroundColor: '#ffcccc',
    }))

    events = events.concat(blockEvents)
    calendarApi.addEventSource(events)

    infoMessage.value = `Loaded ${viewType.value} data for ${city}, ${yearMonth}.`
  } catch (error: any) {
    console.error('Error loading monthly data:', error)
    infoMessage.value = error.message || 'Failed to load monthly data.'
  }
}

const calculateEndTime = (startTime: string, durationMinutes: number): string => {
  const [hours, minutes] = startTime.split(':').map(Number)
  const totalMinutes = hours * 60 + minutes + durationMinutes
  const endHours = Math.floor(totalMinutes / 60)
  const endMins = totalMinutes % 60
  return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`
}

const getMonthsInRange = (activeStart: Date, activeEnd: Date): string[] => {
  const months = new Set<string>()
  const current = new Date(activeStart)
  const end = new Date(activeEnd)

  while (current < end) {
    const yearMonth = formatYearMonth(current)
    months.add(yearMonth)
    current.setMonth(current.getMonth() + 1, 1)
  }

  return Array.from(months)
}

const mergeSchedulingData = (dataArray: SchedulingResponse[]): SchedulingResponse => {
  const merged: SchedulingResponse = {
    slots: [],
    dayAggregation: {},
    blockedDays: []
  }

  dataArray.forEach(data => {
    if (data.slots) {
      merged.slots!.push(...data.slots)
    }
    if (data.dayAggregation) {
      Object.assign(merged.dayAggregation!, data.dayAggregation)
    }
    if (data.blockedDays) {
      merged.blockedDays!.push(...data.blockedDays)
    }
  })

  return merged
}

const onWindowResize = () => {
  const calendarApi = fullCalendar.value?.getApi()
  if (calendarApi) {
    calendarApi.updateSize()
  }
}

// Calendar options - defined after all functions
const calendarOptions = ref<CalendarOptions>({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  height: 'auto',
  firstDay: 0,
  headerToolbar: false, // Disable default header toolbar - using custom buttons
  views: {
    timeGridWeekCustom: {
      type: 'timeGridWeek',
      firstDay: 0,
      titleFormat: { year: 'numeric', month: 'short', day: 'numeric' },
      slotEventOverlap: false,
      slotMaxTime: '19:00:00',
      slotMinTime: '08:00:00',
      slotDuration: '00:15:00',
    },
  },
  editable: false,
  dayCellDidMount: handleDayCellDidMount,
  slotLabelDidMount: handleSlotLabelDidMount,
  eventDidMount: handleEventDidMount,
  datesSet: onDatesSet,
  eventClick: onEventClick,
  events: [],
})

// Computed properties
const contextMenuStyle = computed(() => ({
  zIndex: 9999,
}))

const calendarTitle = computed(() => {
  const calendarApi = fullCalendar.value?.getApi()
  if (calendarApi) {
    return calendarApi.view.title
  }
  return 'Calendar'
})

// Navigation methods
const handlePrev = () => {
  const calendarApi = fullCalendar.value?.getApi()
  if (calendarApi) {
    calendarApi.prev()
  }
}

const handleNext = () => {
  const calendarApi = fullCalendar.value?.getApi()
  if (calendarApi) {
    calendarApi.next()
  }
}

const handleToday = () => {
  const calendarApi = fullCalendar.value?.getApi()
  if (calendarApi) {
    calendarApi.today()
  }
}

const setViewType = (type: 'monthly' | 'weekly') => {
  viewType.value = type
}

// Watchers
watch(viewType, () => {
  refreshCalendar()
})

// Lifecycle
onMounted(() => {
  // Check for city parameter in URL query
  if (route.query && route.query.consulate) {
    const cityParam = route.query.consulate as string
    cityName.value = cityParam
    cityFromUrl.value = true

    nextTick(() => {
      refreshCalendar()
    })
  }

  window.addEventListener('click', hideContextMenu)
  window.addEventListener('resize', onWindowResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', hideContextMenu)
  window.removeEventListener('resize', onWindowResize)
})
</script>

<style scoped>
/* FullCalendar Custom Styling */
:deep(.fc-header-toolbar) {
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

:deep(.fc-toolbar-title) {
  font-size: 1.5rem !important;
  font-weight: 600 !important;
  color: rgb(17 24 39) !important; /* gray-900 */
  margin: 0 !important;
}

/* Custom button container styling */
:deep(.fc-custom-button-container) {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

/* Hide default FullCalendar buttons */
:deep(.fc-button) {
  display: none !important;
}

/* Custom view switcher styling */
:deep(.fc-button-group) {
  display: none !important;
}

/* Month view customization */


:deep(.fc-daygrid-day-number) {
  font-size: 0.875rem !important; /* Smaller font size */
  padding: 0.25rem !important;
}

:deep(.fc-daygrid-day-top) {
  padding: 0.25rem !important;
}

:deep(.fc-daygrid-body) {
  background-color: hsl(var(--background)) !important; /* bg-background */
  border-radius: 1rem !important;
}

:deep(.fc-daygrid-bg-harness) {
  background-color: hsl(var(--background)) !important; /* bg-background */
}

:deep(.fc-view-harness-active > .fc-view) {
  background-color: hsl(var(--background)) !important; /* bg-background */
}

/* Calendar grid styling */
:deep(.fc-daygrid-day-frame) {
  background-color: hsl(var(--background)) !important; /* bg-background */
}

:deep(.fc-daygrid-day-bg) {
  background-color: hsl(var(--background)) !important; /* bg-background */
}

/* Ensure consistent background */
:deep(.fc-timegrid-body) {
  background-color: hsl(var(--background)) !important; /* bg-background */
}

:deep(.fc-timegrid-bg-harness) {
  background-color: hsl(var(--background)) !important; /* bg-background */
}

/* Alternative blocked day styling for different selectors */
:deep(.fc-bg-event) {
  background-color: rgb(255, 131, 131) !important; /* Light red background */
  color: rgb(0, 0, 0) !important; /* Black text */
  opacity: 0.9 !important;
}

:deep(.fc-bg-event .fc-event-title) {
  color: rgb(0, 0, 0) !important; /* Black text for event titles */
}

/* Enhanced blocked day styling */
:deep(.fc-daygrid-day-bg[style*="background-color: rgb(255, 204, 204)"]) {
  background-color: rgb(255, 131, 131) !important; /* Light red background */
}

:deep(.fc-daygrid-day-bg[style*="background-color: rgb(255, 204, 204)"] + .fc-daygrid-day-top) {
  color: rgb(0, 0, 0) !important; /* Black text for blocked days */
}

:deep(.fc-daygrid-day-bg[style*="background-color: rgb(255, 204, 204)"] + .fc-daygrid-day-top .fc-daygrid-day-number) {
  color: rgb(0, 0, 0) !important; /* Black text for blocked day numbers */
}

/* General blocked day styling */
:deep(.fc-daygrid-day.fc-day-disabled) {
  background-color: rgb(255, 131, 131) !important; /* Light red background */
}

:deep(.fc-daygrid-day.fc-day-disabled .fc-daygrid-day-number) {
  color: rgb(0, 0, 0) !important; /* Black text */
}

:deep(.fc-daygrid-day.fc-day-disabled .fc-daygrid-day-top) {
  color: rgb(0, 0, 0) !important; /* Black text */
}

/* Calendar border styling */
:deep(.fc-daygrid-day) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-daygrid-day-frame) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-daygrid-day-bg) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-daygrid-body) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-daygrid-bg-harness) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-view-harness-active) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-timegrid-body) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

:deep(.fc-timegrid-bg-harness) {
  border-color: hsl(var(--border)) !important; /* Project default border color */
}

/* Weekly view border styling */
:deep(.fc-timegrid-slot) {
  border-color: hsl(var(--border)) !important; /* Time slot borders */
}

:deep(.fc-timegrid-slot-minor) {
  border-color: hsl(var(--border)) !important; /* Minor time slot borders */
}

:deep(.fc-timegrid-axis) {
  border-color: hsl(var(--border)) !important; /* Time axis borders */
  background-color: hsl(var(--background)) !important;
}

:deep(.fc-timegrid-divider) {
  border-color: hsl(var(--border)) !important; /* Time grid dividers */
}

:deep(.fc-timegrid-col) {
  border-color: hsl(var(--border)) !important; /* Time grid columns */
}

/* Header background for week view */
:deep(.fc-col-header) {
  background-color: hsl(var(--background)) !important;
  border-color: hsl(var(--border)) !important;
}

:deep(.fc-col-header .fc-col-header-cell) {
  background-color: hsl(var(--background)) !important;
  border-color: hsl(var(--border)) !important;
}

/* Override default FullCalendar theme borders */
:deep(.fc-theme-standard .fc-scrollgrid) {
  border-color: hsl(var(--border)) !important;
}

:deep(.fc-theme-standard td) {
  border-color: hsl(var(--border)) !important;
}

:deep(.fc-theme-standard th) {
  border-color: hsl(var(--border)) !important;
}

/* Calendar header border styling */
:deep(.fc-header-toolbar) {
  border-color: hsl(var(--border)) !important; /* Header container border */
  
}

:deep(.fc-button-group) {
  border-color: hsl(var(--border)) !important; /* Button group borders */
}

:deep(.fc-button) {
  border-color: hsl(var(--border)) !important; /* Individual button borders */
}

:deep(.fc-toolbar-chunk) {
  border-color: hsl(var(--border)) !important; /* Toolbar chunk borders */
}

</style>
