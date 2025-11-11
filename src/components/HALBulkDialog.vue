<template>
  <v-dialog
    v-model="dialog"
    max-width="700"
    :persistent="processing"
  >
    <v-card class="hal-bulk-dialog" density="compact">
      <!-- Ultra-Compact Header -->
      <div class="dialog-header">
        <div class="header-content">
          <v-icon size="20" color="primary">mdi-package-variant-closed-plus</v-icon>
          <h3 class="dialog-title">Bulk HAL Operations</h3>
        </div>
        <v-btn
          icon
          size="small"
          variant="text"
          @click="close"
          :disabled="processing"
        >
          <v-icon size="20">mdi-close</v-icon>
        </v-btn>
      </div>

      <v-divider />

      <!-- Content -->
      <v-card-text class="dialog-content">
        <!-- Selection Summary -->
        <v-alert
          type="info"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          <div class="d-flex align-center">
            <v-icon size="16" class="mr-2">mdi-information</v-icon>
            <span class="text-body-2">
              {{ selectedItems.length }} documents selected for bulk operation
            </span>
          </div>
        </v-alert>

        <!-- Operation Selection -->
        <div class="operation-section">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-cog</v-icon>
            Select Operation
          </h4>
          
          <v-radio-group
            v-model="selectedOperation"
            density="compact"
            hide-details
          >
            <v-radio
              value="deliver"
              color="success"
            >
              <template #label>
                <div class="operation-item">
                  <v-icon size="18" color="success" class="mr-2">mdi-check-circle</v-icon>
                  <div>
                    <div class="operation-title">Mark as Delivered</div>
                    <div class="operation-desc">Update status to "Delivered To Post" or "Returned to Post"</div>
                  </div>
                </div>
              </template>
            </v-radio>
            
            <v-radio
              value="assign-bin"
              color="info"
            >
              <template #label>
                <div class="operation-item">
                  <v-icon size="18" color="info" class="mr-2">mdi-archive-arrow-down</v-icon>
                  <div>
                    <div class="operation-title">Assign to Bin</div>
                    <div class="operation-desc">Assign all selected documents to a specific bin location</div>
                  </div>
                </div>
              </template>
            </v-radio>
            
            <v-radio
              value="export"
              color="primary"
            >
              <template #label>
                <div class="operation-item">
                  <v-icon size="18" color="primary" class="mr-2">mdi-download</v-icon>
                  <div>
                    <div class="operation-title">Export Data</div>
                    <div class="operation-desc">Export selected documents to CSV file</div>
                  </div>
                </div>
              </template>
            </v-radio>
            
            <v-radio
              value="print-labels"
              color="purple"
            >
              <template #label>
                <div class="operation-item">
                  <v-icon size="18" color="purple" class="mr-2">mdi-printer</v-icon>
                  <div>
                    <div class="operation-title">Print Labels</div>
                    <div class="operation-desc">Generate and print labels for selected documents</div>
                  </div>
                </div>
              </template>
            </v-radio>
          </v-radio-group>
        </div>

        <!-- Operation-specific Options -->
        <v-expand-transition>
          <div v-if="selectedOperation === 'assign-bin'" class="options-section">
            <v-divider class="my-3" />
            <h4 class="section-title">
              <v-icon size="16" color="primary">mdi-tune</v-icon>
              Bin Assignment Options
            </h4>
            <v-text-field
              v-model="binLocation"
              label="Bin Location"
              placeholder="e.g., A-12-3"
              variant="outlined"
              density="compact"
              hide-details
              class="mt-3"
            >
              <template #prepend-inner>
                <v-icon size="16">mdi-archive</v-icon>
              </template>
            </v-text-field>
          </div>
        </v-expand-transition>

        <!-- Progress Section -->
        <v-expand-transition>
          <div v-if="processing" class="progress-section">
            <v-divider class="my-3" />
            <h4 class="section-title">
              <v-icon size="16" color="primary">mdi-progress-check</v-icon>
              Processing Progress
            </h4>
            
            <v-progress-linear
              :model-value="progressPercentage"
              color="primary"
              height="6"
              rounded
              class="mb-2"
            />
            
            <div class="text-caption text-center">
              {{ processedCount }} of {{ selectedItems.length }} processed
            </div>
            
            <!-- Results Summary -->
            <div v-if="results.length > 0" class="results-summary mt-3">
              <v-chip
                v-if="successCount > 0"
                size="small"
                color="success"
                variant="tonal"
                class="mr-2"
              >
                <v-icon size="14" start>mdi-check</v-icon>
                {{ successCount }} Successful
              </v-chip>
              <v-chip
                v-if="failureCount > 0"
                size="small"
                color="error"
                variant="tonal"
              >
                <v-icon size="14" start>mdi-close</v-icon>
                {{ failureCount }} Failed
              </v-chip>
            </div>
          </div>
        </v-expand-transition>
      </v-card-text>

      <v-divider />

      <!-- Actions -->
      <v-card-actions class="dialog-actions">
        <v-btn
          variant="text"
          size="small"
          @click="close"
          :disabled="processing"
        >
          Cancel
        </v-btn>
        <v-spacer />
        <v-btn
          color="primary"
          variant="tonal"
          size="small"
          @click="executeBulkOperation"
          :loading="processing"
          :disabled="!selectedOperation || (selectedOperation === 'assign-bin' && !binLocation)"
          prepend-icon="mdi-play"
        >
          Execute Operation
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAtlasApi, useInvoicingApi } from '~/composables/api'
import { useNotification } from '~/composables/useNotification'

// Props & Emits
interface HALDocument {
  trackingNumber: string
  passportNumber?: string
  uid: string
  name1: string
  createdAt: string
  country?: string
  isAppointmentRequired?: boolean
  dayIndex?: any
  cityIndex?: number
  location?: any
  isReserved?: boolean
  pickupCode?: string
}

interface Props {
  modelValue: boolean
  selectedItems: HALDocument[]
  city: string
  atlas360: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'completed': []
}>()

// Composables
const { doMarkDocumentTracker } = useAtlasApi()
const { doUpdateHALDocument } = useInvoicingApi()
const { showSuccess, showError } = useNotification()

// State
const selectedOperation = ref<string>('')
const binLocation = ref('')
const processing = ref(false)
const processedCount = ref(0)
const results = ref<Array<{ item: HALDocument; success: boolean; error?: string }>>([])

// Computed
const dialog = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const progressPercentage = computed(() => {
  if (props.selectedItems.length === 0) return 0
  return Math.round((processedCount.value / props.selectedItems.length) * 100)
})

const successCount = computed(() => {
  return results.value.filter(r => r.success).length
})

const failureCount = computed(() => {
  return results.value.filter(r => !r.success).length
})

// Methods
const close = () => {
  if (!processing.value) {
    dialog.value = false
  }
}

const executeBulkOperation = async () => {
  if (!selectedOperation.value) return
  
  processing.value = true
  processedCount.value = 0
  results.value = []
  
  try {
    switch (selectedOperation.value) {
      case 'deliver':
        await bulkMarkDelivered()
        break
      case 'assign-bin':
        await bulkAssignBin()
        break
      case 'export':
        await exportToCSV()
        break
      case 'print-labels':
        await printLabels()
        break
    }
    
    // Show summary
    if (successCount.value > 0) {
      showSuccess(`Successfully processed ${successCount.value} documents`)
    }
    if (failureCount.value > 0) {
      showError(`Failed to process ${failureCount.value} documents`)
    }
    
    // Emit completion if any succeeded
    if (successCount.value > 0) {
      emit('completed')
    }
    
    // Close dialog after a delay if all successful
    if (failureCount.value === 0) {
      setTimeout(() => {
        close()
      }, 2000)
    }
  } catch (error) {
    console.error('Bulk operation error:', error)
    showError('Bulk operation failed')
  } finally {
    processing.value = false
  }
}

const bulkMarkDelivered = async () => {
  for (const item of props.selectedItems) {
    try {
      let newStatus = 'Delivered To Post'
      if (item.trackingNumber.startsWith('HAL')) {
        newStatus = 'Returned to Post'
      }
      
      await Promise.all([
        doMarkDocumentTracker(
          item.trackingNumber,
          item.uid,
          newStatus,
          props.atlas360
        ),
        doUpdateHALDocument(
          'hal',
          props.city,
          item.trackingNumber
        )
      ])
      
      results.value.push({ item, success: true })
    } catch (error) {
      results.value.push({ item, success: false, error: error.message })
    }
    
    processedCount.value++
  }
}

const bulkAssignBin = async () => {
  if (!binLocation.value) return
  
  // TODO: Implement bulk bin assignment
  showError('Bulk bin assignment not yet implemented')
}

const exportToCSV = () => {
  const headers = ['Tracking Number', 'Name', 'UID', 'Passport', 'Pickup Code', 'Country', 'Created']
  const rows = props.selectedItems.map(item => [
    item.trackingNumber,
    item.name1,
    item.uid,
    item.passportNumber || '',
    item.pickupCode || '',
    item.country || '',
    new Date(item.createdAt).toLocaleString()
  ])
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `hal_export_${props.city}_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  URL.revokeObjectURL(url)
  
  processedCount.value = props.selectedItems.length
  results.value = props.selectedItems.map(item => ({ item, success: true }))
}

const printLabels = () => {
  // TODO: Implement label printing
  showError('Label printing not yet implemented')
}

// Reset state when dialog closes
watch(dialog, (isOpen) => {
  if (!isOpen) {
    selectedOperation.value = ''
    binLocation.value = ''
    processedCount.value = 0
    results.value = []
  }
})
</script>

<style scoped lang="scss">
.hal-bulk-dialog {
  border-radius: 12px;
  
  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background: rgba(var(--v-theme-surface-variant), 0.3);
    
    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .dialog-title {
        font-size: 1.125rem;
        font-weight: 500;
        margin: 0;
        color: rgb(var(--v-theme-on-surface));
      }
    }
  }
  
  .dialog-content {
    padding: 16px;
    max-height: 60vh;
    overflow-y: auto;
    
    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.875rem;
      font-weight: 500;
      color: rgb(var(--v-theme-on-surface));
      margin-bottom: 12px;
    }
    
    .operation-section {
      .operation-item {
        display: flex;
        align-items: flex-start;
        padding: 8px 0;
        
        .operation-title {
          font-size: 0.875rem;
          font-weight: 500;
          color: rgb(var(--v-theme-on-surface));
        }
        
        .operation-desc {
          font-size: 0.75rem;
          color: rgba(var(--v-theme-on-surface), 0.6);
          margin-top: 2px;
        }
      }
    }
    
    .progress-section {
      .results-summary {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
      }
    }
  }
  
  .dialog-actions {
    padding: 12px 16px;
    background: rgba(var(--v-theme-surface-variant), 0.1);
    
    .v-btn {
      text-transform: none;
    }
  }
}
</style>