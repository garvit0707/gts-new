<template>
  <Dialog v-model:open="dialog" :modal="true">
    <DialogContent class="max-w-6xl w-full max-h-[90vh] overflow-hidden">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-3">
          <div class="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <Icon name="mdi:chart-line" size="20" />
          </div>
          Daily Document Counts - {{ props.city || 'All Cities' }}
        </DialogTitle>
      </DialogHeader>

      <div class="p-6 space-y-6 overflow-y-auto">
        <!-- Date Range Selection -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Button 
            @click="handleRefresh"
            :disabled="!startDate || !endDate"
            class="flex items-center gap-2"
          >
            <Icon name="mdi:refresh" size="16" />
            Refresh Metrics
          </Button>
          
          <div class="flex items-center gap-2">
            <Button 
              variant="outline"
              size="sm"
              @click="handleCopy"
              :disabled="!metrics.length"
              class="flex items-center gap-2"
            >
              <Icon name="mdi:content-copy" size="16" />
              Copy
            </Button>
            <Button 
              variant="outline"
              size="sm"
              @click="handleExport"
              :disabled="!metrics.length"
              class="flex items-center gap-2"
            >
              <Icon name="mdi:download" size="16" />
              Export CSV
            </Button>
          </div>
        </div>

        <!-- Detailed Metrics Toggle -->
        <div class="flex items-center gap-2">
          <Checkbox
            id="detailed-metrics"
            v-model="showDetailed"
            @update:modelValue="handleToggleDetailed"
          />
          <label for="detailed-metrics" class="text-sm font-medium text-foreground cursor-pointer">
            Show Detailed Metrics
          </label>
        </div>
        
        <!-- Metrics Table -->
        <div class="border rounded-lg overflow-hidden">
          <DataTable
            :headers="tableHeaders"
            :items="metrics"
            :loading="loading"
            class="metrics-data-table"
          >
            <template #item.date="{ item }">
              <div class="text-sm text-foreground">{{ formatDate(item.date) }}</div>
            </template>
            
            <template #item.city="{ item }">
              <div class="text-sm text-foreground">{{ item.city || 'Unknown' }}</div>
            </template>
            
            <template #item.sum="{ item }">
              <div class="text-sm font-medium text-foreground">{{ formatNumber(item.sum) }}</div>
            </template>
            
            <template v-if="showDetailed" #item.sameDayReturns="{ item }">
              <div class="text-sm text-foreground">{{ formatNumber(item.details?.sameDayReturns) }}</div>
            </template>
            
            <template v-if="showDetailed" #item.sameDayRate="{ item }">
              <Badge :variant="getRateBadgeVariant(item.details?.sameDayRate)">
                {{ item.details?.sameDayRate || '0%' }}
              </Badge>
            </template>
            
            <template v-if="showDetailed" #item.withoutAppointment="{ item }">
              <div class="text-sm text-foreground">{{ formatNumber(item.details?.withoutAppointment) }}</div>
            </template>
            
            <template v-if="showDetailed" #item.appointmentRate="{ item }">
              <Badge :variant="getRateBadgeVariant(item.details?.appointmentRate)">
                {{ item.details?.appointmentRate || '0%' }}
              </Badge>
            </template>
            
            <template v-if="showDetailed" #item.uniqueUIDs="{ item }">
              <div class="text-sm text-foreground">{{ formatNumber(item.details?.uniqueUIDs) }}</div>
            </template>
            
            <template #loading>
              <div class="space-y-3 p-4">
                <div v-for="i in 5" :key="i" class="animate-pulse">
                  <div class="flex space-x-4">
                    <div class="h-4 bg-muted rounded w-1/6"></div>
                    <div class="h-4 bg-muted rounded w-1/4"></div>
                    <div class="h-4 bg-muted rounded w-1/4"></div>
                    <div v-if="showDetailed" class="h-4 bg-muted rounded w-1/8"></div>
                    <div v-if="showDetailed" class="h-4 bg-muted rounded w-1/8"></div>
                    <div v-if="showDetailed" class="h-4 bg-muted rounded w-1/8"></div>
                    <div v-if="showDetailed" class="h-4 bg-muted rounded w-1/8"></div>
                    <div v-if="showDetailed" class="h-4 bg-muted rounded w-1/8"></div>
                  </div>
                </div>
              </div>
            </template>
            
            <template #no-data>
              <div class="text-center py-8">
                <div class="flex items-center justify-center w-12 h-12 bg-muted/50 rounded-full mx-auto mb-4">
                  <Icon name="mdi:chart-line" size="24" class="text-muted-foreground" />
                </div>
                <div class="text-sm text-muted-foreground">
                  No metrics data available for the selected date range
                </div>
                <div class="text-xs text-muted-foreground mt-2">
                  Try adjusting your date range or refreshing the data
                </div>
              </div>
            </template>
          </DataTable>
        </div>

        <div class="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
          <Icon name="mdi:information-outline" size="14" class="inline mr-1" />
          <strong>Tip:</strong> You can select cells manually and paste into Excel or other spreadsheet applications.
        </div>
      </div>

      <DialogFooter>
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
import Checkbox from '~/components/ui/Checkbox.vue'
import DataTable from '~/components/ui/DataTable.vue'

/**
 * Metric detail information for detailed view
 */
interface MetricDetails {
  sameDayReturns?: number
  sameDayRate?: string
  withoutAppointment?: number
  appointmentRate?: string
  uniqueUIDs?: number
}

/**
 * Individual metric data point
 */
interface MetricItem {
  date: string
  city: string
  sum: number
  details?: MetricDetails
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
  /** City filter for metrics */
  city?: string | null
  /** Country context */
  country?: string
  /** Metrics data array */
  metrics?: MetricItem[]
  /** Loading state */
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  city: null,
  country: 'Unknown',
  metrics: () => [],
  loading: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'refresh': [startDate: string, endDate: string]
  'copy': [data: MetricItem[]]
  'export': [data: MetricItem[]]
  'toggleDetailed': [value: boolean]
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
const showDetailed = ref<boolean>(true)

// Computed properties
const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const tableHeaders = computed((): TableHeader[] => {
  const base: TableHeader[] = [
    { title: 'Date', value: 'date', sortable: true, width: '120px' },
    { title: 'City', value: 'city', sortable: true, width: '150px' },
    { title: 'Document Count', value: 'sum', sortable: true, width: '140px' },
  ]
  
  if (showDetailed.value) {
    return [
      ...base,
      { title: 'Same Day Returns', value: 'sameDayReturns', sortable: true, width: '120px' },
      { title: 'Same Day Rate', value: 'sameDayRate', sortable: true, width: '120px' },
      { title: 'Without Appointment', value: 'withoutAppointment', sortable: true, width: '140px' },
      { title: 'Appointment Rate', value: 'appointmentRate', sortable: true, width: '130px' },
      { title: 'Unique UIDs', value: 'uniqueUIDs', sortable: true, width: '110px' },
    ]
  }
  
  return base
})

// Methods
const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  } catch {
    return dateStr
  }
}

const formatNumber = (num: number | undefined): string => {
  if (num === undefined || num === null) return '0'
  return new Intl.NumberFormat('en-US').format(num)
}

const getRateBadgeVariant = (rate: string | undefined): 'success' | 'warning' | 'destructive' | 'secondary' => {
  if (!rate) return 'secondary'
  const percentage = parseFloat(rate.replace('%', ''))
  if (percentage >= 80) return 'success'
  if (percentage >= 60) return 'warning'
  return 'destructive'
}

const handleRefresh = (): void => {
  if (!startDate.value || !endDate.value) {
    toast.warning('Please select both start and end dates')
    return
  }
  emit('refresh', startDate.value, endDate.value)
}

const handleCopy = async (): Promise<void> => {
  try {
    const headers = tableHeaders.value.map(h => h.title).join('\t')
    const rows = props.metrics.map(item => {
      const baseRow = [
        formatDate(item.date),
        item.city || 'Unknown',
        formatNumber(item.sum)
      ]
      
      if (showDetailed.value) {
        baseRow.push(
          formatNumber(item.details?.sameDayReturns),
          item.details?.sameDayRate || '0%',
          formatNumber(item.details?.withoutAppointment),
          item.details?.appointmentRate || '0%',
          formatNumber(item.details?.uniqueUIDs)
        )
      }
      
      return baseRow.join('\t')
    })
    
    const clipboardData = [headers, ...rows].join('\n')
    await navigator.clipboard.writeText(clipboardData)
    toast.success('Metrics data copied to clipboard!')
    emit('copy', props.metrics)
  } catch (error) {
    toast.error('Failed to copy data to clipboard')
    console.error('Copy error:', error)
  }
}

const handleExport = (): void => {
  try {
    const headers = tableHeaders.value.map(h => h.title)
    const rows = props.metrics.map(item => {
      const baseRow = [
        formatDate(item.date),
        item.city || 'Unknown',
        item.sum
      ]
      
      if (showDetailed.value) {
        baseRow.push(
          item.details?.sameDayReturns || 0,
          item.details?.sameDayRate || '0%',
          item.details?.withoutAppointment || 0,
          item.details?.appointmentRate || '0%',
          item.details?.uniqueUIDs || 0
        )
      }
      
      return baseRow
    })
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.setAttribute('download', `metrics-${props.city || 'all-cities'}-${endDate.value}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast.success('Metrics data exported successfully!')
    emit('export', props.metrics)
  } catch (error) {
    toast.error('Failed to export data')
    console.error('Export error:', error)
  }
}

const handleToggleDetailed = (value: boolean): void => {
  showDetailed.value = value
  emit('toggleDetailed', value)
}
</script>

<style scoped>
.metrics-data-table {
  /* Custom styling for metrics table */
  --table-border-radius: var(--radius-lg);
}

/* Theme-specific enhancements */
.theme-nexus .metrics-data-table {
  box-shadow: 0 0 0 1px rgba(var(--primary-rgb), 0.1);
}

.theme-night .metrics-data-table {
  background: var(--surface);
}

.theme-legacy .metrics-data-table {
  border-radius: 0;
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