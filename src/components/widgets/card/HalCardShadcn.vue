<template>
  <Card 
    :class="cn(
      'hal-card transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 border border-border',
      { 
        'hal-card--reserved border-orange-300 bg-orange-50/20': hal.isReserved,
        'hal-card--exact-match border-green-300 bg-green-50/30': isExactMatch 
      }
    )"
  >
    <!-- Compact Header -->
    <div class="hal-card-header flex items-center justify-between p-3 pb-1 bg-muted/30">
      <!-- Selection Checkbox -->
      <div class="flex items-center flex-1 min-w-0">
        <input
          v-if="showSelection"
          type="checkbox"
          :checked="isSelected"
          @change="$emit('toggle-selection', hal)"
          @click.stop
          class="mr-2 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        
        <div class="hal-card-title flex items-center flex-1 min-w-0">
          <span class="hal-card-name font-medium text-sm text-foreground truncate">
            {{ hal.name1 }}
          </span>
          <div 
            v-if="hal.dayIndex"
            class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary"
          >
            D{{ hal.dayIndex.day }}.{{ hal.dayIndex.index }}
          </div>
        </div>
      </div>
      
      <div class="hal-card-actions flex items-center gap-1">
        <!-- Print Label Button -->
        <Button
          v-if="showLabelPrint"
          variant="ghost"
          size="sm"
          @click.stop="$emit('print-label', hal)"
          class="h-6 w-6 p-0 hover:bg-primary/10"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="6,9 6,2 18,2 18,9"></polyline>
            <path d="m6,18 h12 m-6-9 v9"></path>
          </svg>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          @click.stop="toggleDetails"
          class="h-6 w-6 p-0"
        >
          <svg 
            :class="['h-4 w-4 transition-transform', { 'rotate-180': showDetails }]" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2"
          >
            <polyline points="6,9 12,15 18,9"></polyline>
          </svg>
        </Button>
      </div>
    </div>

    <!-- Tracking Info -->
    <div class="hal-card-tracking flex items-center p-3 pt-1">
      <span class="tracking-number font-mono text-xs text-muted-foreground">
        {{ hal.trackingNumber }}
      </span>
      <div
        v-if="hal.location"
        class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800"
      >
        <svg class="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
          <line x1="8" y1="21" x2="16" y2="21"></line>
          <line x1="12" y1="17" x2="12" y2="21"></line>
        </svg>
        {{ hal.location }}
      </div>
    </div>

    <!-- Quick Info Grid -->
    <div class="hal-card-info grid grid-cols-2 gap-1 p-3 pt-2">
      <div v-if="hal.passportNumber" class="info-item flex items-center gap-1 text-xs text-muted-foreground">
        <svg class="w-3.5 h-3.5 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="16" rx="2"></rect>
          <path d="m7,8 h10 m-10,4 h6"></path>
        </svg>
        <span class="truncate">{{ hal.passportNumber }}</span>
      </div>
      <div class="info-item flex items-center gap-1 text-xs text-muted-foreground">
        <svg class="w-3.5 h-3.5 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
        </svg>
        <span class="truncate">{{ hal.uid }}</span>
      </div>
      <div v-if="hal.pickupCode" class="info-item flex items-center gap-1 text-xs text-muted-foreground">
        <svg class="w-3.5 h-3.5 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"></rect>
          <path d="M7 7h.01M7 12h.01M7 17h.01M12 7h.01M12 12h.01M12 17h.01M17 7h.01M17 12h.01M17 17h.01"></path>
        </svg>
        <span class="truncate">{{ hal.pickupCode }}</span>
      </div>
      <div class="info-item flex items-center gap-1 text-xs text-muted-foreground">
        <svg class="w-3.5 h-3.5 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12,6 12,12 16,14"></polyline>
        </svg>
        <span>{{ calculateAge(hal.createdAt) }}d</span>
      </div>
    </div>

    <!-- Action Footer -->
    <div class="hal-card-footer flex gap-2 p-3 bg-muted/10">
      <Button
        variant="outline"
        size="sm"
        @click="showDetailsDialog"
        class="flex-1 text-xs"
      >
        <svg class="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
        Details
      </Button>
      <Button
        variant="default"
        size="sm"
        @click="markDelivered"
        :disabled="loading"
        class="flex-1 text-xs bg-green-600 hover:bg-green-700 text-white"
      >
        <svg v-if="!loading" class="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20,6 9,17 4,12"></polyline>
        </svg>
        <svg v-else class="animate-spin w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12a9 9 0 11-6.219-8.56"></path>
        </svg>
        {{ loading ? 'Loading...' : 'Deliver' }}
      </Button>
    </div>

    <!-- Expanded Details -->
    <div v-if="showDetails" class="hal-card-details border-t border-border">
      <div class="details-content p-3 space-y-2">
        <div class="detail-row flex items-center gap-2 text-xs">
          <span class="detail-label text-muted-foreground min-w-[80px]">Country:</span>
          <span class="detail-value text-foreground">{{ hal.country || 'N/A' }}</span>
        </div>
        <div class="detail-row flex items-center gap-2 text-xs">
          <span class="detail-label text-muted-foreground min-w-[80px]">City Index:</span>
          <span class="detail-value text-foreground">#{{ hal.cityIndex || index }}</span>
        </div>
        <div class="detail-row flex items-center gap-2 text-xs">
          <span class="detail-label text-muted-foreground min-w-[80px]">Created:</span>
          <span class="detail-value text-foreground">{{ formatDate(hal.createdAt) }}</span>
        </div>
        <div v-if="hal.isReserved" class="detail-row">
          <div class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-orange-100 text-orange-800">
            <svg class="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            Reserved
          </div>
        </div>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAtlasApi, useInvoicingApi } from '~/composables/api'
import { useNotification } from '~/composables/useNotification'
import { cn } from '~/lib/utils'
import Card from '~/components/ui/Card.vue'
import Button from '~/components/ui/Button.vue'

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

<style scoped>
.hal-card {
  @apply rounded-lg overflow-hidden;
}

.hal-card--reserved {
  @apply border-orange-300 bg-orange-50/20;
}

.hal-card--exact-match {
  @apply border-green-300 bg-green-50/30;
}

.info-item span {
  @apply truncate;
}

/* Dark mode adjustments */
.dark .hal-card--reserved {
  @apply bg-orange-900/20 border-orange-700;
}

.dark .hal-card--exact-match {
  @apply bg-green-900/20 border-green-700;
}
</style>