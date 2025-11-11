<template>
  <Dialog v-model:open="dialog" :modal="true">
    <DialogContent class="max-w-6xl w-full max-h-[90vh] overflow-hidden">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-3">
          <div class="flex items-center justify-center w-8 h-8 bg-destructive/10 text-destructive rounded-lg">
            <Icon name="mdi:calendar-alert" size="20" />
          </div>
          Returns Without Appointments
        </DialogTitle>
      </DialogHeader>

      <div class="p-6 space-y-6 overflow-y-auto">
        <!-- Date Range Selection -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground">Start Date</label>
            <Input
              v-model="startDate"
              type="date"
              placeholder="Select start date"
              class="w-full"
            />
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground">End Date</label>
            <Input
              v-model="endDate"
              type="date"
              placeholder="Select end date"
              class="w-full"
            />
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground">&nbsp;</label>
            <Button
              @click="handleSearch"
              :disabled="!startDate || !endDate || loading"
              class="w-full flex items-center gap-2"
            >
              <Icon name="mdi:magnify" size="16" />
              {{ loading ? 'Searching...' : 'Search Returns' }}
            </Button>
          </div>
        </div>

        <!-- Summary Stats -->
        <div v-if="returns.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
          <div class="text-center">
            <div class="text-2xl font-bold text-foreground">{{ formatNumber(returns.length) }}</div>
            <div class="text-sm text-muted-foreground">Total Returns</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-foreground">{{ averageDaysToReturn }}</div>
            <div class="text-sm text-muted-foreground">Avg Days to Return</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-foreground">{{ sameDayPercentage }}</div>
            <div class="text-sm text-muted-foreground">Same Day Returns</div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-8">
          <div class="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <div class="text-sm text-muted-foreground">Loading returns data...</div>
        </div>
        
        <!-- Data Table -->
        <div v-else class="border rounded-lg overflow-hidden">
          <DataTable
            :headers="headers"
            :items="returns"
            :loading="loading"
            class="returns-data-table"
          >
            <template #item.uid="{ item }">
              <div class="text-sm font-medium text-foreground font-mono">{{ item.uid }}</div>
            </template>
            
            <template #item.trackingNumber="{ item }">
              <div class="text-sm text-foreground font-mono">{{ item.trackingNumber || 'N/A' }}</div>
            </template>
            
            <template #item.returnedAt="{ item }">
              <div class="text-sm text-foreground">{{ formatDateTime(item.returnedAt) }}</div>
            </template>
            
            <template #item.createdAt="{ item }">
              <div class="text-sm text-foreground">{{ formatDateTime(item.createdAt) }}</div>
            </template>
            
            <template #item.daysToReturn="{ item }">
              <Badge :variant="getDaysBadgeVariant(calculateDaysToReturn(item))">
                {{ calculateDaysToReturn(item) }} {{ calculateDaysToReturn(item) === 1 ? 'day' : 'days' }}
              </Badge>
            </template>
            
            <template #item.status="{ item }">
              <Badge :variant="getStatusBadgeVariant(item.status)">
                {{ item.status || 'Unknown' }}
              </Badge>
            </template>
            
            <template #loading>
              <div class="space-y-3 p-4">
                <div v-for="i in 5" :key="i" class="animate-pulse">
                  <div class="flex space-x-4">
                    <div class="h-4 bg-muted rounded w-1/6"></div>
                    <div class="h-4 bg-muted rounded w-1/4"></div>
                    <div class="h-4 bg-muted rounded w-1/4"></div>
                    <div class="h-4 bg-muted rounded w-1/4"></div>
                    <div class="h-4 bg-muted rounded w-1/6"></div>
                    <div class="h-4 bg-muted rounded w-1/8"></div>
                  </div>
                </div>
              </div>
            </template>
            
            <template #no-data>
              <div class="text-center py-8">
                <div class="flex items-center justify-center w-12 h-12 bg-muted/50 rounded-full mx-auto mb-4">
                  <Icon name="mdi:calendar-check" size="24" class="text-muted-foreground" />
                </div>
                <div class="text-sm text-muted-foreground">
                  No returns without appointments found
                </div>
                <div class="text-xs text-muted-foreground mt-2">
                  Try adjusting your date range or searching different dates
                </div>
              </div>
            </template>
          </DataTable>
        </div>

        <div class="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
          <Icon name="mdi:information-outline" size="14" class="inline mr-1" />
          <strong>Note:</strong> This report shows documents returned without scheduled appointments. 
          Same-day returns (0 days) may indicate walk-in services or urgent processing.
        </div>
      </div>

      <DialogFooter class="flex justify-between">
        <div class="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            @click="handleCopy"
            :disabled="returns.length === 0"
            class="flex items-center gap-2"
          >
            <Icon name="mdi:content-copy" size="16" />
            Copy Data
          </Button>
          <Button
            variant="outline"
            size="sm"
            @click="handleExport"
            :disabled="returns.length === 0"
            class="flex items-center gap-2"
          >
            <Icon name="mdi:download" size="16" />
            Export CSV
          </Button>
        </div>
        <Button variant="outline" @click="dialog = false">
          Close
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useToast } from '~/composables/useToast'

// Import components
import Dialog from '~/components/ui/Dialog.vue'
import DialogContent from '~/components/ui/DialogContent.vue'
import DialogHeader from '~/components/ui/DialogHeader.vue'
import DialogTitle from '~/components/ui/DialogTitle.vue'
import DialogFooter from '~/components/ui/DialogFooter.vue'
import Button from '~/components/ui/Button.vue'
import Badge from '~/components/ui/Badge.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import DataTable from '~/components/ui/DataTable.vue'

/**
 * Return item data structure
 */
interface ReturnItem {
  uid: string
  trackingNumber?: string
  returnedAt: string
  createdAt: string
  status?: string
  appointmentRequired?: boolean
  city?: string
  country?: string
}

/**
 * Data table header configuration
 */
interface TableHeader {
  title: string
  value: string
  sortable?: boolean
  width?: string
}

interface Props {
  /** Controls dialog visibility */
  modelValue: boolean
  /** Returns data array */
  returns?: ReturnItem[]
  /** Loading state */
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  returns: () => [],
  loading: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'search': [startDate: string, endDate: string]
  'copy': [data: ReturnItem[]]
  'export': [data: ReturnItem[]]
}>()

// Composables
const toast = useToast()

// Initialize dates to default to a week
const today = new Date()
const pastWeek = new Date()
pastWeek.setDate(today.getDate() - 7)

// Reactive state
const startDate = ref<string>(pastWeek.toISOString().split('T')[0])
const endDate = ref<string>(today.toISOString().split('T')[0])

// Table headers
const headers: TableHeader[] = [
  { title: 'UID', value: 'uid', sortable: true, width: '150px' },
  { title: 'Tracking Number', value: 'trackingNumber', sortable: true, width: '180px' },
  { title: 'Return Date/Time', value: 'returnedAt', sortable: true, width: '160px' },
  { title: 'Created Date/Time', value: 'createdAt', sortable: true, width: '160px' },
  { title: 'Days to Return', value: 'daysToReturn', sortable: true, width: '130px' },
  { title: 'Status', value: 'status', sortable: true, width: '100px' },
]

// Computed properties
const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const averageDaysToReturn = computed((): string => {
  if (props.returns.length === 0) return '0'
  const total = props.returns.reduce((sum, item) => sum + calculateDaysToReturn(item), 0)
  const average = total / props.returns.length
  return average.toFixed(1)
})

const sameDayPercentage = computed((): string => {
  if (props.returns.length === 0) return '0%'
  const sameDayCount = props.returns.filter(item => calculateDaysToReturn(item) === 0).length
  const percentage = (sameDayCount / props.returns.length) * 100
  return `${percentage.toFixed(1)}%`
})

// Methods
const formatDateTime = (dateString: string): string => {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  } catch {
    return dateString
  }
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num)
}

const calculateDaysToReturn = (item: ReturnItem): number => {
  if (!item.createdAt || !item.returnedAt) return 0
  try {
    const created = new Date(item.createdAt)
    const returned = new Date(item.returnedAt)
    const diffTime = Math.abs(returned.getTime() - created.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  } catch {
    return 0
  }
}

const getDaysBadgeVariant = (days: number): 'success' | 'warning' | 'destructive' | 'secondary' => {
  if (days === 0) return 'success'  // Same day
  if (days <= 2) return 'warning'   // 1-2 days
  if (days <= 7) return 'secondary' // 3-7 days
  return 'destructive'              // More than 7 days
}

const getStatusBadgeVariant = (status: string | undefined): 'success' | 'warning' | 'destructive' | 'secondary' => {
  if (!status) return 'secondary'
  const lowercaseStatus = status.toLowerCase()
  if (lowercaseStatus.includes('completed') || lowercaseStatus.includes('processed')) return 'success'
  if (lowercaseStatus.includes('pending') || lowercaseStatus.includes('processing')) return 'warning'
  if (lowercaseStatus.includes('error') || lowercaseStatus.includes('failed')) return 'destructive'
  return 'secondary'
}

const handleSearch = (): void => {
  if (!startDate.value || !endDate.value) {
    toast.warning('Please select both start and end dates')
    return
  }
  
  if (new Date(startDate.value) > new Date(endDate.value)) {
    toast.error('Start date must be before end date')
    return
  }
  
  emit('search', startDate.value, endDate.value)
}

const handleCopy = async (): Promise<void> => {
  try {
    const headerRow = headers.map(h => h.title).join('\t')
    const dataRows = props.returns.map(item => [
      item.uid,
      item.trackingNumber || 'N/A',
      formatDateTime(item.returnedAt),
      formatDateTime(item.createdAt),
      `${calculateDaysToReturn(item)} ${calculateDaysToReturn(item) === 1 ? 'day' : 'days'}`,
      item.status || 'Unknown'
    ].join('\t'))
    
    const clipboardData = [headerRow, ...dataRows].join('\n')
    await navigator.clipboard.writeText(clipboardData)
    toast.success('Returns data copied to clipboard!')
    emit('copy', props.returns)
  } catch (error) {
    toast.error('Failed to copy data to clipboard')
    console.error('Copy error:', error)
  }
}

const handleExport = (): void => {
  try {
    const headerRow = headers.map(h => h.title)
    const dataRows = props.returns.map(item => [
      item.uid,
      item.trackingNumber || 'N/A',
      formatDateTime(item.returnedAt),
      formatDateTime(item.createdAt),
      calculateDaysToReturn(item),
      item.status || 'Unknown'
    ])
    
    const csvContent = [headerRow, ...dataRows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.setAttribute('download', `returns-without-appointments-${endDate.value}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast.success('Returns data exported successfully!')
    emit('export', props.returns)
  } catch (error) {
    toast.error('Failed to export data')
    console.error('Export error:', error)
  }
}
</script>

<style scoped>
.returns-data-table {
  /* Custom styling for returns table */
  --table-border-radius: var(--radius-lg);
}

/* Theme-specific enhancements */
.theme-nexus .returns-data-table {
  box-shadow: 0 0 0 1px rgba(var(--destructive-rgb), 0.1);
}

.theme-night .returns-data-table {
  background: var(--surface);
}

.theme-legacy .returns-data-table {
  border-radius: 0;
}

/* Enhanced badge styling */
.theme-nexus .returns-data-table .badge {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Monospace font for UIDs and tracking numbers */
.font-mono {
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

/* Enhanced loading animation */
@keyframes pulse-enhanced {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-pulse {
  animation: pulse-enhanced 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>