<template>
  <v-card 
    class="hal-card" 
    :class="{ 'hal-card--reserved': hal.isReserved, 'hal-card--exact-match': isExactMatch }"
    density="compact"
    :elevation="isHovered ? 3 : 1"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <!-- Compact Header -->
    <div class="hal-card-header">
      <!-- Selection Checkbox -->
      <v-checkbox
        v-if="showSelection"
        :model-value="isSelected"
        @update:model-value="$emit('toggle-selection', hal)"
        density="compact"
        hide-details
        class="mr-2"
        @click.stop
      />
      
      <div class="hal-card-title">
        <span class="hal-card-name">{{ hal.name1 }}</span>
        <v-chip
          v-if="hal.dayIndex"
          size="x-small"
          color="primary"
          variant="tonal"
          class="ml-2"
        >
          D{{ hal.dayIndex.day }}.{{ hal.dayIndex.index }}
        </v-chip>
      </div>
      <div class="hal-card-actions">
        <!-- Print Label Button -->
        <v-btn
          v-if="showLabelPrint"
          icon
          size="x-small"
          variant="text"
          density="compact"
          @click.stop="$emit('print-label', hal)"
          color="primary"
        >
          <v-icon size="16">mdi-printer</v-icon>
          <v-tooltip activator="parent" location="bottom">Print Label</v-tooltip>
        </v-btn>
        
        <v-btn
          icon
          size="x-small"
          variant="text"
          density="compact"
          @click.stop="toggleDetails"
        >
          <v-icon size="16">{{ showDetails ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
        </v-btn>
      </div>
    </div>

    <!-- Tracking Info -->
    <div class="hal-card-tracking">
      <span class="tracking-number">{{ hal.trackingNumber }}</span>
      <v-chip
        v-if="hal.location"
        size="x-small"
        color="success"
        variant="tonal"
        class="ml-2"
      >
        <v-icon size="12" start>mdi-archive</v-icon>
        {{ hal.location }}
      </v-chip>
    </div>

    <!-- Quick Info Grid -->
    <div class="hal-card-info">
      <div v-if="hal.passportNumber" class="info-item">
        <v-icon size="14" color="primary">mdi-passport</v-icon>
        <span>{{ hal.passportNumber }}</span>
      </div>
      <div class="info-item">
        <v-icon size="14" color="primary">mdi-identifier</v-icon>
        <span>{{ hal.uid }}</span>
      </div>
      <div v-if="hal.pickupCode" class="info-item">
        <v-icon size="14" color="primary">mdi-qrcode</v-icon>
        <span>{{ hal.pickupCode }}</span>
      </div>
      <div class="info-item">
        <v-icon size="14" color="primary">mdi-clock-outline</v-icon>
        <span>{{ calculateAge(hal.createdAt) }}d</span>
      </div>
    </div>

    <!-- Action Footer -->
    <div class="hal-card-footer">
      <v-btn
        color="primary"
        variant="tonal"
        size="small"
        density="compact"
        @click="showDetailsDialog"
        prepend-icon="mdi-eye"
      >
        Details
      </v-btn>
      <v-btn
        color="success"
        variant="tonal"
        size="small"
        density="compact"
        @click="markDelivered"
        :loading="loading"
        prepend-icon="mdi-check"
      >
        Deliver
      </v-btn>
    </div>

    <!-- Expanded Details -->
    <v-expand-transition>
      <div v-show="showDetails" class="hal-card-details">
        <v-divider />
        <div class="details-content">
          <div class="detail-row">
            <span class="detail-label">Country:</span>
            <span class="detail-value">{{ hal.country || 'N/A' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">City Index:</span>
            <span class="detail-value">#{{ hal.cityIndex || index }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Created:</span>
            <span class="detail-value">{{ formatDate(hal.createdAt) }}</span>
          </div>
          <div v-if="hal.isReserved" class="detail-row">
            <v-chip size="x-small" color="warning" variant="tonal">
              <v-icon size="12" start>mdi-calendar-check</v-icon>
              Reserved
            </v-chip>
          </div>
        </div>
      </div>
    </v-expand-transition>
  </v-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAtlasApi, useInvoicingApi } from '~/composables/api'
import { useNotification } from '~/composables/useNotification'

// Props
interface Props {
  hal: {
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
  city: string
  index?: number
  day?: any
  atlas360: boolean
  showReserved?: boolean
  isExactMatch?: boolean
  // New props for label printing
  showSelection?: boolean
  isSelected?: boolean
  showLabelPrint?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  removed: []
  showDetails: [hal: Props['hal']]
  // New events for label printing
  'toggle-selection': [hal: Props['hal']]
  'print-label': [hal: Props['hal']]
}>()

// Composables
const { doMarkDocumentTracker } = useAtlasApi()
const { doUpdateHALDocument } = useInvoicingApi()
const { showSuccess, showError } = useNotification()

// State
const loading = ref(false)
const showDetails = ref(false)
const isHovered = ref(false)

// Methods
const calculateAge = (createdAt: string) => {
  const created = new Date(createdAt)
  const now = new Date()
  const diff = Math.abs(now.getTime() - created.getTime())
  return Math.floor(diff / 1000 / 60 / 60 / 24)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const toggleDetails = () => {
  showDetails.value = !showDetails.value
}

const showDetailsDialog = () => {
  emit('showDetails', props.hal)
}

const markDelivered = async () => {
  loading.value = true
  
  try {
    let newStatus = 'Delivered To Post'
    
    if (props.hal.trackingNumber.startsWith('HAL')) {
      newStatus = 'Returned to Post'
    }
    
    const promises = []
    
    // Preserve exact API calls as they were before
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
    
    // Emit removed event on success
    showSuccess('Document marked as delivered')
    emit('removed')
  } catch (error) {
    console.error('Error marking delivered:', error)
    showError('Failed to mark document as delivered')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.hal-card {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s ease;
  border: 1px solid rgba(var(--v-theme-outline), 0.12);
  
  &:hover {
    transform: translateY(-2px);
    border-color: rgba(var(--v-theme-primary), 0.2);
  }
  
  &--reserved {
    border-color: rgba(var(--v-theme-warning), 0.3);
    background: rgba(var(--v-theme-warning), 0.02);
  }
  
  &--exact-match {
    border-color: rgba(var(--v-theme-success), 0.4);
    background: rgba(var(--v-theme-success), 0.03);
  }
  
  .hal-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px 4px;
    background: rgba(var(--v-theme-surface-variant), 0.3);
    
    .hal-card-title {
      display: flex;
      align-items: center;
      flex: 1;
      min-width: 0;
      
      .hal-card-name {
        font-weight: 500;
        font-size: 0.875rem;
        color: rgb(var(--v-theme-on-surface));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
  
  .hal-card-tracking {
    padding: 4px 12px;
    display: flex;
    align-items: center;
    
    .tracking-number {
      font-family: monospace;
      font-size: 0.75rem;
      color: rgba(var(--v-theme-on-surface), 0.7);
    }
  }
  
  .hal-card-info {
    padding: 8px 12px;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
    
    .info-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      color: rgba(var(--v-theme-on-surface), 0.7);
      
      .v-icon {
        opacity: 0.6;
      }
      
      span {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
  
  .hal-card-footer {
    display: flex;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(var(--v-theme-surface-variant), 0.1);
    
    .v-btn {
      flex: 1;
      text-transform: none;
      font-size: 0.75rem;
    }
  }
  
  .hal-card-details {
    .details-content {
      padding: 8px 12px;
      
      .detail-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 2px 0;
        font-size: 0.75rem;
        
        .detail-label {
          color: rgba(var(--v-theme-on-surface), 0.6);
          min-width: 80px;
        }
        
        .detail-value {
          color: rgb(var(--v-theme-on-surface));
        }
      }
    }
  }
}

// Theme-specific styling
.v-theme--haloNight {
  .hal-card {
    &--reserved {
      background: rgba(255, 183, 77, 0.05);
    }
    
    &--exact-match {
      background: rgba(102, 187, 106, 0.05);
    }
  }
}

.v-theme--haloNexus {
  .hal-card {
    &--reserved {
      background: rgba(255, 152, 0, 0.03);
    }
    
    &--exact-match {
      background: rgba(76, 175, 80, 0.04);
    }
  }
}
</style>