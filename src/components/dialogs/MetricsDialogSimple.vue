<template>
  <Dialog v-model:open="dialog">
    <div class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div class="bg-background border border-border rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b border-border">
          <div class="flex items-center gap-3">
            <div class="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
              <Icon name="mdi:chart-line" size="20" />
            </div>
            <h3 class="text-lg font-semibold">Daily Document Counts - {{ props.city || 'All Cities' }}</h3>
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
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          
          <!-- Simple Table -->
          <div class="border rounded-lg overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-muted/50">
                  <tr>
                    <th class="text-left p-3 font-medium">Date</th>
                    <th class="text-left p-3 font-medium">City</th>
                    <th class="text-left p-3 font-medium">Document Count</th>
                    <th v-if="showDetailed" class="text-left p-3 font-medium">Same Day Returns</th>
                    <th v-if="showDetailed" class="text-left p-3 font-medium">Same Day Rate</th>
                    <th v-if="showDetailed" class="text-left p-3 font-medium">Without Appointment</th>
                    <th v-if="showDetailed" class="text-left p-3 font-medium">Appointment Rate</th>
                    <th v-if="showDetailed" class="text-left p-3 font-medium">Unique UIDs</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="loading" class="border-t">
                    <td :colspan="showDetailed ? 8 : 3" class="p-6 text-center">
                      <div class="flex items-center justify-center gap-2">
                        <div class="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                        Loading...
                      </div>
                    </td>
                  </tr>
                  <tr v-else-if="!metrics.length" class="border-t">
                    <td :colspan="showDetailed ? 8 : 3" class="p-6 text-center text-muted-foreground">
                      No metrics data available for the selected date range
                    </td>
                  </tr>
                  <tr v-else v-for="(item, index) in metrics" :key="index" class="border-t hover:bg-muted/30">
                    <td class="p-3">{{ formatDate(item.date) }}</td>
                    <td class="p-3">{{ item.city || 'Unknown' }}</td>
                    <td class="p-3 font-medium">{{ formatNumber(item.sum) }}</td>
                    <td v-if="showDetailed" class="p-3">{{ formatNumber(item.details?.sameDayReturns) }}</td>
                    <td v-if="showDetailed" class="p-3">
                      <Badge :variant="getRateBadgeVariant(item.details?.sameDayRate)">
                        {{ item.details?.sameDayRate || '0%' }}
                      </Badge>
                    </td>
                    <td v-if="showDetailed" class="p-3">{{ formatNumber(item.details?.withoutAppointment) }}</td>
                    <td v-if="showDetailed" class="p-3">
                      <Badge :variant="getRateBadgeVariant(item.details?.appointmentRate)">
                        {{ item.details?.appointmentRate || '0%' }}
                      </Badge>
                    </td>
                    <td v-if="showDetailed" class="p-3">{{ formatNumber(item.details?.uniqueUIDs) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Icon name="mdi:information-outline" size="14" class="inline mr-1" />
            <strong>Tip:</strong> You can select table cells and copy data to Excel or other spreadsheet applications.
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-end p-6 border-t border-border">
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
import Checkbox from '~/components/ui/Checkbox.vue'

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
    const headers = ['Date', 'City', 'Document Count']
    if (showDetailed.value) {
      headers.push('Same Day Returns', 'Same Day Rate', 'Without Appointment', 'Appointment Rate', 'Unique UIDs')
    }
    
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
    
    const clipboardData = [headers.join('\t'), ...rows].join('\n')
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
    const headers = ['Date', 'City', 'Document Count']
    if (showDetailed.value) {
      headers.push('Same Day Returns', 'Same Day Rate', 'Without Appointment', 'Appointment Rate', 'Unique UIDs')
    }
    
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
/* HALO Design System Integration */
.theme-nexus .border {
  box-shadow: 0 0 0 1px rgba(var(--primary-rgb), 0.1);
}

.theme-night table {
  background: var(--surface);
}

.theme-legacy .rounded-lg {
  border-radius: 0;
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