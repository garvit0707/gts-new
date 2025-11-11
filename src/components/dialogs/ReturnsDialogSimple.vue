<template>
  <Dialog v-model:open="dialog">
    <div class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div class="bg-background border border-border rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b border-border">
          <div class="flex items-center gap-3">
            <div class="flex items-center justify-center w-8 h-8 bg-destructive/10 text-destructive rounded-lg">
              <Icon name="mdi:calendar-alert" size="20" />
            </div>
            <h3 class="text-lg font-semibold">Returns Without Appointments</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            @click="dialog = false"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi:close" size="16" />
          </Button>
        </div>

        <!-- Content -->
        <div class="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <!-- Date Range Selection -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-medium text-foreground">Start Date</label>
              <Input
                v-model="startDate"
                type="date"
                class="w-full"
              />
            </div>
            
            <div class="space-y-2">
              <label class="text-sm font-medium text-foreground">End Date</label>
              <Input
                v-model="endDate"
                type="date"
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
          
          <!-- Simple Table -->
          <div v-else class="border rounded-lg overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-muted/50">
                  <tr>
                    <th class="text-left p-3 font-medium">UID</th>
                    <th class="text-left p-3 font-medium">Tracking Number</th>
                    <th class="text-left p-3 font-medium">Return Date/Time</th>
                    <th class="text-left p-3 font-medium">Created Date/Time</th>
                    <th class="text-left p-3 font-medium">Days to Return</th>
                    <th class="text-left p-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!returns.length" class="border-t">
                    <td colspan="6" class="p-6 text-center text-muted-foreground">
                      <div class="flex flex-col items-center gap-2">
                        <Icon name="mdi:calendar-check" size="32" class="text-muted-foreground" />
                        <div>No returns without appointments found</div>
                        <div class="text-xs">Try adjusting your date range or searching different dates</div>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="(item, index) in returns" :key="index" class="border-t hover:bg-muted/30">
                    <td class="p-3 font-mono font-medium">{{ item.uid }}</td>
                    <td class="p-3 font-mono">{{ item.trackingNumber || 'N/A' }}</td>
                    <td class="p-3">{{ formatDateTime(item.returnedAt) }}</td>
                    <td class="p-3">{{ formatDateTime(item.createdAt) }}</td>
                    <td class="p-3">
                      <Badge :variant="getDaysBadgeVariant(calculateDaysToReturn(item))">
                        {{ calculateDaysToReturn(item) }} {{ calculateDaysToReturn(item) === 1 ? 'day' : 'days' }}
                      </Badge>
                    </td>
                    <td class="p-3">
                      <Badge :variant="getStatusBadgeVariant(item.status)">
                        {{ item.status || 'Unknown' }}
                      </Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Icon name="mdi:information-outline" size="14" class="inline mr-1" />
            <strong>Note:</strong> This report shows documents returned without scheduled appointments. 
            Same-day returns (0 days) may indicate walk-in services or urgent processing.
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between p-6 border-t border-border">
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
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useToast } from '~/composables/useToast'

// Import components
import Dialog from '~/components/ui/Dialog.vue'
import Button from '~/components/ui/Button.vue'
import Badge from '~/components/ui/Badge.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'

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
    const headers = ['UID', 'Tracking Number', 'Return Date', 'Created Date', 'Days to Return', 'Status']
    const dataRows = props.returns.map(item => [
      item.uid,
      item.trackingNumber || 'N/A',
      formatDateTime(item.returnedAt),
      formatDateTime(item.createdAt),
      `${calculateDaysToReturn(item)} ${calculateDaysToReturn(item) === 1 ? 'day' : 'days'}`,
      item.status || 'Unknown'
    ].join('\t'))
    
    const clipboardData = [headers.join('\t'), ...dataRows].join('\n')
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
    const headers = ['UID', 'Tracking Number', 'Return Date', 'Created Date', 'Days to Return', 'Status']
    const dataRows = props.returns.map(item => [
      item.uid,
      item.trackingNumber || 'N/A',
      formatDateTime(item.returnedAt),
      formatDateTime(item.createdAt),
      calculateDaysToReturn(item),
      item.status || 'Unknown'
    ])
    
    const csvContent = [headers, ...dataRows]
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
/* HALO Design System Integration */
.theme-nexus .border {
  box-shadow: 0 0 0 1px rgba(var(--destructive-rgb), 0.1);
}

.theme-night table {
  background: var(--surface);
}

.theme-legacy .rounded-lg {
  border-radius: 0;
}

/* Monospace font for UIDs and tracking numbers */
.font-mono {
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

/* Enhanced animations */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* Table styling */
table {
  border-collapse: separate;
  border-spacing: 0;
}

tr:hover {
  transition: background-color 0.2s ease;
}
</style>