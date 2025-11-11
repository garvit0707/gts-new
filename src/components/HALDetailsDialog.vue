<template>
  <v-dialog
    v-model="dialog"
    max-width="600"
    :persistent="loading"
  >
    <v-card v-if="hal" class="hal-details-dialog" density="compact">
      <!-- Ultra-Compact Header -->
      <div class="dialog-header">
        <div class="header-content">
          <v-icon size="20" color="primary">mdi-package-variant-closed</v-icon>
          <h3 class="dialog-title">HAL Document Details</h3>
        </div>
        <v-btn
          icon
          size="small"
          variant="text"
          @click="close"
          :disabled="loading"
        >
          <v-icon size="20">mdi-close</v-icon>
        </v-btn>
      </div>

      <v-divider />

      <!-- Content -->
      <v-card-text class="dialog-content">
        <!-- Main Info Section -->
        <div class="info-section">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-information</v-icon>
            Basic Information
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Name:</span>
              <span class="info-value">{{ hal.name1 }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Tracking:</span>
              <span class="info-value monospace">{{ hal.trackingNumber }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">UID:</span>
              <span class="info-value monospace">{{ hal.uid }}</span>
            </div>
            <div v-if="hal.passportNumber" class="info-item">
              <span class="info-label">Passport:</span>
              <span class="info-value">{{ hal.passportNumber }}</span>
            </div>
            <div v-if="hal.pickupCode" class="info-item">
              <span class="info-label">Pickup Code:</span>
              <span class="info-value monospace">{{ hal.pickupCode }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Country:</span>
              <span class="info-value">{{ hal.country || 'N/A' }}</span>
            </div>
          </div>
        </div>

        <!-- Location Section -->
        <div class="info-section">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-map-marker</v-icon>
            Location Information
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">City:</span>
              <span class="info-value">{{ city }}</span>
            </div>
            <div v-if="hal.location" class="info-item">
              <span class="info-label">Bin Location:</span>
              <v-chip size="small" color="success" variant="tonal">
                <v-icon size="14" start>mdi-archive</v-icon>
                {{ hal.location }}
              </v-chip>
            </div>
            <div v-if="hal.dayIndex" class="info-item">
              <span class="info-label">Day Index:</span>
              <v-chip size="small" color="primary" variant="tonal">
                Day {{ hal.dayIndex.day }} #{{ hal.dayIndex.index }}
              </v-chip>
            </div>
            <div class="info-item">
              <span class="info-label">City Index:</span>
              <span class="info-value">#{{ hal.cityIndex || index }}</span>
            </div>
          </div>
        </div>

        <!-- Time Section -->
        <div class="info-section">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-clock-outline</v-icon>
            Time Information
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Created:</span>
              <span class="info-value">{{ formatDateTime(hal.createdAt) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Age:</span>
              <v-chip size="small" :color="ageColor" variant="tonal">
                {{ calculateAge(hal.createdAt) }} days
              </v-chip>
            </div>
            <div v-if="hal.isReserved" class="info-item full-width">
              <v-chip size="small" color="warning" variant="tonal">
                <v-icon size="14" start>mdi-calendar-check</v-icon>
                Reserved
              </v-chip>
            </div>
          </div>
        </div>

        <!-- Actions History -->
        <div v-if="actionHistory.length > 0" class="info-section">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-history</v-icon>
            Action History
          </h4>
          <v-timeline density="compact" side="end">
            <v-timeline-item
              v-for="(action, i) in actionHistory"
              :key="i"
              size="x-small"
              :dot-color="action.color"
            >
              <template #opposite>
                <span class="text-caption">{{ formatTimeAgo(action.timestamp) }}</span>
              </template>
              <div class="text-body-2">{{ action.description }}</div>
            </v-timeline-item>
          </v-timeline>
        </div>
      </v-card-text>

      <v-divider />

      <!-- Actions -->
      <v-card-actions class="dialog-actions">
        <v-btn
          variant="text"
          size="small"
          @click="close"
          :disabled="loading"
        >
          Close
        </v-btn>
        <v-spacer />
        <v-btn
          v-if="!hal.location"
          color="info"
          variant="tonal"
          size="small"
          @click="assignToBin"
          :loading="loading"
          prepend-icon="mdi-archive-arrow-down"
        >
          Assign to Bin
        </v-btn>
        <v-btn
          color="success"
          variant="tonal"
          size="small"
          @click="markDelivered"
          :loading="loading"
          prepend-icon="mdi-check"
        >
          Mark Delivered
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
  hal: HALDocument | null
  city: string
  index?: number
  atlas360: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'removed': []
  'updated': []
}>()

// Composables
const { doMarkDocumentTracker } = useAtlasApi()
const { doUpdateHALDocument } = useInvoicingApi()
const { showSuccess, showError } = useNotification()

// State
const loading = ref(false)
const actionHistory = ref<Array<{
  timestamp: string
  description: string
  color: string
}>>([])

// Computed
const dialog = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const ageColor = computed(() => {
  if (!props.hal) return 'grey'
  const age = calculateAge(props.hal.createdAt)
  if (age < 7) return 'success'
  if (age < 14) return 'warning'
  return 'error'
})

// Methods
const calculateAge = (createdAt: string) => {
  const created = new Date(createdAt)
  const now = new Date()
  const diff = Math.abs(now.getTime() - created.getTime())
  return Math.floor(diff / 1000 / 60 / 60 / 24)
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatTimeAgo = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

const close = () => {
  dialog.value = false
}

const assignToBin = async () => {
  // TODO: Implement bin assignment dialog
  showError('Bin assignment not yet implemented')
}

const markDelivered = async () => {
  if (!props.hal) return
  
  loading.value = true
  
  try {
    let newStatus = 'Delivered To Post'
    
    if (props.hal.trackingNumber.startsWith('HAL')) {
      newStatus = 'Returned to Post'
    }
    
    const promises = []
    
    promises.push(
      doMarkDocumentTracker(
        props.hal.trackingNumber,
        props.hal.uid,
        newStatus,
        props.atlas360
      )
    )
    
    promises.push(
      doUpdateHALDocument(
        'hal',
        props.city,
        props.hal.trackingNumber
      )
    )
    
    await Promise.all(promises)
    
    showSuccess('Document marked as delivered')
    emit('removed')
    close()
  } catch (error) {
    console.error('Error marking delivered:', error)
    showError('Failed to mark document as delivered')
  } finally {
    loading.value = false
  }
}

// Load action history when dialog opens
watch(dialog, async (isOpen) => {
  if (isOpen && props.hal) {
    // TODO: Load actual action history from API
    actionHistory.value = [
      {
        timestamp: props.hal.createdAt,
        description: 'Document created',
        color: 'info'
      }
    ]
    
    if (props.hal.location) {
      actionHistory.value.push({
        timestamp: new Date().toISOString(),
        description: `Assigned to bin ${props.hal.location}`,
        color: 'success'
      })
    }
  }
})
</script>

<style scoped lang="scss">
.hal-details-dialog {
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
    
    .info-section {
      margin-bottom: 20px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.875rem;
        font-weight: 500;
        color: rgb(var(--v-theme-on-surface));
        margin-bottom: 12px;
      }
      
      .info-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        
        @media (max-width: 600px) {
          grid-template-columns: 1fr;
        }
        
        .info-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
          
          &.full-width {
            grid-column: 1 / -1;
          }
          
          .info-label {
            font-size: 0.75rem;
            color: rgba(var(--v-theme-on-surface), 0.6);
          }
          
          .info-value {
            font-size: 0.875rem;
            color: rgb(var(--v-theme-on-surface));
            
            &.monospace {
              font-family: monospace;
            }
          }
        }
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

// Scrollbar styling
.dialog-content {
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(var(--v-theme-surface-variant), 0.3);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(var(--v-theme-primary), 0.3);
    border-radius: 3px;
    
    &:hover {
      background: rgba(var(--v-theme-primary), 0.5);
    }
  }
}
</style>