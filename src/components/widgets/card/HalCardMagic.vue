<template>
  <div 
    :class="cn(
      'group relative overflow-hidden rounded-xl border transition-all duration-300',
      'hover:shadow-lg hover:-translate-y-1 hover:shadow-primary/10',
      'bg-gradient-to-br from-card to-card/80',
      {
        'border-orange-400 bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-900/10': hal.isReserved,
        'border-green-400 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10': isExactMatch,
        'border-border hover:border-primary/50': !hal.isReserved && !isExactMatch
      }
    )"
  >
    <!-- Animated Border Gradient -->
    <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
      <div class="absolute inset-[-1px] bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-xl blur-sm"></div>
    </div>

    <!-- Card Content -->
    <div class="relative z-10 bg-card/95 backdrop-blur-sm rounded-xl">
      <!-- Header with Glassmorphism Effect -->
      <div class="flex items-center justify-between p-4 pb-3 bg-gradient-to-r from-primary/5 to-primary/10 backdrop-blur-sm rounded-t-xl">
        <div class="flex items-center flex-1 min-w-0">
          <div class="flex items-center flex-1 min-w-0 gap-3">
            <!-- Animated Icon -->
            <div class="relative">
              <div class="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
              <div class="relative h-10 w-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center text-white shadow-lg">
                <Icon name="mdi-package-variant" :size="20" />
              </div>
            </div>
            
            <!-- Title and Badge -->
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-foreground truncate text-sm leading-tight">
                {{ hal.name1 }}
              </h3>
              <div class="flex items-center gap-2 mt-1">
                <Badge 
                  v-if="hal.dayIndex"
                  variant="secondary"
                  class="text-xs px-2 py-0.5 bg-primary/10 text-primary border-primary/20"
                >
                  D{{ hal.dayIndex.day }}.{{ hal.dayIndex.index }}
                </Badge>
                <span class="text-xs text-muted-foreground font-mono">
                  {{ hal.trackingNumber }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Icons -->
        <div class="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            @click.stop="toggleDetails"
            class="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg transition-all"
          >
            <Icon 
              :name="showDetails ? 'mdi-chevron-up' : 'mdi-chevron-down'"
              :size="18"
              class="transition-transform duration-200"
            />
          </Button>
        </div>
      </div>

      <!-- Info Grid with Modern Icons -->
      <div class="grid grid-cols-2 gap-3 p-4 pt-3">
        <div v-if="hal.passportNumber" class="flex items-center gap-2 group/item">
          <div class="h-8 w-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center group-hover/item:bg-blue-200 dark:group-hover/item:bg-blue-800/40 transition-colors">
            <Icon name="mdi-passport" class="text-blue-600 dark:text-blue-400" :size="16" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs text-muted-foreground">Passport</p>
            <p class="text-sm font-medium truncate">{{ hal.passportNumber }}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 group/item">
          <div class="h-8 w-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center group-hover/item:bg-purple-200 dark:group-hover/item:bg-purple-800/40 transition-colors">
            <Icon name="mdi-identifier" class="text-purple-600 dark:text-purple-400" :size="16" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs text-muted-foreground">UID</p>
            <p class="text-sm font-medium truncate">{{ hal.uid }}</p>
          </div>
        </div>

        <div v-if="hal.pickupCode" class="flex items-center gap-2 group/item">
          <div class="h-8 w-8 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center group-hover/item:bg-amber-200 dark:group-hover/item:bg-amber-800/40 transition-colors">
            <Icon name="mdi-qrcode" class="text-amber-600 dark:text-amber-400" :size="16" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs text-muted-foreground">Pickup Code</p>
            <p class="text-sm font-medium truncate">{{ hal.pickupCode }}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 group/item">
          <div class="h-8 w-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center group-hover/item:bg-emerald-200 dark:group-hover/item:bg-emerald-800/40 transition-colors">
            <Icon name="mdi-clock-outline" class="text-emerald-600 dark:text-emerald-400" :size="16" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs text-muted-foreground">Age</p>
            <p class="text-sm font-medium">{{ calculateAge(hal.createdAt) }} days</p>
          </div>
        </div>
      </div>

      <!-- Location Badge -->
      <div v-if="hal.location" class="px-4 pb-3">
        <div class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full text-xs font-medium text-green-800 dark:text-green-200">
          <Icon name="mdi-map-marker" :size="14" />
          {{ hal.location }}
        </div>
      </div>

      <!-- Action Buttons with Gradient Hover -->
      <div class="flex gap-2 p-4 pt-0">
        <Button
          variant="outline"
          size="sm"
          @click="showDetailsDialog"
          class="flex-1 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
        >
          <Icon name="mdi-eye-outline" class="mr-1.5" :size="16" />
          Details
        </Button>
        <Button
          size="sm"
          @click="markDelivered"
          :disabled="loading"
          class="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
        >
          <Icon 
            v-if="!loading" 
            name="mdi-check-circle-outline" 
            class="mr-1.5" 
            :size="16" 
          />
          <Icon 
            v-else 
            name="mdi-loading" 
            class="mr-1.5 animate-spin" 
            :size="16" 
          />
          {{ loading ? 'Processing...' : 'Deliver' }}
        </Button>
      </div>

      <!-- Expanded Details with Slide Animation -->
      <Transition
        enter-active-class="transition-all duration-300 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="opacity-0 max-h-0"
        enter-to-class="opacity-100 max-h-48"
        leave-from-class="opacity-100 max-h-48"
        leave-to-class="opacity-0 max-h-0"
      >
        <div v-if="showDetails" class="border-t border-border/50 overflow-hidden">
          <div class="p-4 space-y-2.5 bg-muted/30">
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Country</span>
              <span class="font-medium">{{ hal.country || 'N/A' }}</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">City Index</span>
              <span class="font-medium">#{{ hal.cityIndex || index }}</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Created</span>
              <span class="font-medium">{{ formatDate(hal.createdAt) }}</span>
            </div>
            <div v-if="hal.isReserved" class="pt-2">
              <Badge variant="outline" class="w-full justify-center bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700">
                <Icon name="mdi-calendar-check" class="mr-1.5" :size="14" />
                Reserved
              </Badge>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Hover Glow Effect -->
    <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
      <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-1/2 bg-primary/10 blur-3xl"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAtlasApi, useInvoicingApi } from '~/composables/api'
import { useNotification } from '~/composables/useNotification'
import { cn } from '~/lib/utils'
import Button from '~/components/ui/Button.vue'
import Badge from '~/components/ui/Badge.vue'
import Icon from '~/components/ui/Icon.vue'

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
}

const props = defineProps<Props>()
const emit = defineEmits<{
  removed: []
  showDetails: [hal: Props['hal']]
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
  } catch (error) {
    console.error('Error marking delivered:', error)
    showError('Failed to mark document as delivered')
  } finally {
    loading.value = false
  }
}
</script>