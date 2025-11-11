<template>
  <v-dialog
    v-model="dialog"
    max-width="500"
    :persistent="processing"
  >
    <v-card class="hal-release-dialog" density="compact">
      <!-- Ultra-Compact Header -->
      <div class="dialog-header">
        <div class="header-content">
          <v-icon size="20" color="success">mdi-package-check</v-icon>
          <h3 class="dialog-title">Release HAL Document</h3>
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
        <!-- Document Summary -->
        <div class="document-summary">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-file-document</v-icon>
            Document Information
          </h4>
          
          <v-list density="compact" class="summary-list">
            <v-list-item>
              <template #prepend>
                <v-icon size="16" color="primary">mdi-account</v-icon>
              </template>
              <v-list-item-title class="text-body-2">{{ hal.name1 }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">Name</v-list-item-subtitle>
            </v-list-item>
            
            <v-list-item>
              <template #prepend>
                <v-icon size="16" color="primary">mdi-barcode</v-icon>
              </template>
              <v-list-item-title class="text-body-2 monospace">{{ hal.trackingNumber }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">Tracking Number</v-list-item-subtitle>
            </v-list-item>
            
            <v-list-item v-if="hal.passportNumber">
              <template #prepend>
                <v-icon size="16" color="primary">mdi-passport</v-icon>
              </template>
              <v-list-item-title class="text-body-2">{{ hal.passportNumber }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">Passport</v-list-item-subtitle>
            </v-list-item>
            
            <v-list-item v-if="hal.location">
              <template #prepend>
                <v-icon size="16" color="success">mdi-archive</v-icon>
              </template>
              <v-list-item-title class="text-body-2">
                <v-chip size="x-small" color="success" variant="tonal">
                  {{ hal.location }}
                </v-chip>
              </v-list-item-title>
              <v-list-item-subtitle class="text-caption">Current Bin</v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </div>

        <v-divider class="my-3" />

        <!-- Release Options -->
        <div class="release-options">
          <h4 class="section-title">
            <v-icon size="16" color="primary">mdi-cog</v-icon>
            Release Method
          </h4>
          
          <v-radio-group
            v-model="releaseMethod"
            density="compact"
            hide-details
          >
            <v-radio
              value="customer"
              color="success"
            >
              <template #label>
                <div class="method-item">
                  <v-icon size="18" color="success" class="mr-2">mdi-account-check</v-icon>
                  <div>
                    <div class="method-title">Release to Customer</div>
                    <div class="method-desc">Document collected by customer in person</div>
                  </div>
                </div>
              </template>
            </v-radio>
            
            <v-radio
              value="courier"
              color="info"
            >
              <template #label>
                <div class="method-item">
                  <v-icon size="18" color="info" class="mr-2">mdi-truck-delivery</v-icon>
                  <div>
                    <div class="method-title">Release to Courier</div>
                    <div class="method-desc">Document sent via courier service</div>
                  </div>
                </div>
              </template>
            </v-radio>
            
            <v-radio
              value="postal"
              color="primary"
            >
              <template #label>
                <div class="method-item">
                  <v-icon size="18" color="primary" class="mr-2">mdi-email</v-icon>
                  <div>
                    <div class="method-title">Return to Post</div>
                    <div class="method-desc">Document returned to postal service</div>
                  </div>
                </div>
              </template>
            </v-radio>
          </v-radio-group>
        </div>

        <!-- Additional Fields -->
        <v-expand-transition>
          <div v-if="releaseMethod" class="additional-fields">
            <v-divider class="my-3" />
            
            <!-- Customer Release Fields -->
            <div v-if="releaseMethod === 'customer'">
              <v-text-field
                v-model="collectorName"
                label="Collector Name"
                placeholder="Full name of person collecting"
                variant="outlined"
                density="compact"
                class="mb-3"
              >
                <template #prepend-inner>
                  <v-icon size="16">mdi-account</v-icon>
                </template>
              </v-text-field>
              
              <v-text-field
                v-model="collectorId"
                label="ID Number"
                placeholder="Government ID number"
                variant="outlined"
                density="compact"
                hide-details
              >
                <template #prepend-inner>
                  <v-icon size="16">mdi-card-account-details</v-icon>
                </template>
              </v-text-field>
            </div>
            
            <!-- Courier Release Fields -->
            <div v-if="releaseMethod === 'courier'">
              <v-select
                v-model="courierService"
                :items="courierServices"
                label="Courier Service"
                variant="outlined"
                density="compact"
                class="mb-3"
              >
                <template #prepend-inner>
                  <v-icon size="16">mdi-truck</v-icon>
                </template>
              </v-select>
              
              <v-text-field
                v-model="courierTracking"
                label="Courier Tracking Number"
                placeholder="Enter tracking number"
                variant="outlined"
                density="compact"
                hide-details
              >
                <template #prepend-inner>
                  <v-icon size="16">mdi-barcode</v-icon>
                </template>
              </v-text-field>
            </div>
            
            <!-- Notes Field (all methods) -->
            <v-textarea
              v-model="releaseNotes"
              label="Release Notes (Optional)"
              placeholder="Any additional notes about this release"
              variant="outlined"
              density="compact"
              rows="2"
              hide-details
              class="mt-3"
            />
          </div>
        </v-expand-transition>

        <!-- Confirmation Alert -->
        <v-alert
          v-if="releaseMethod"
          type="warning"
          variant="tonal"
          density="compact"
          class="mt-3"
        >
          <div class="text-caption">
            This action will permanently update the document status and cannot be undone.
          </div>
        </v-alert>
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
          color="success"
          variant="tonal"
          size="small"
          @click="confirmRelease"
          :loading="processing"
          :disabled="!canRelease"
          prepend-icon="mdi-check"
        >
          Confirm Release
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
  atlas360: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'released': []
}>()

// Composables
const { doMarkDocumentTracker } = useAtlasApi()
const { doUpdateHALDocument } = useInvoicingApi()
const { showSuccess, showError } = useNotification()

// State
const processing = ref(false)
const releaseMethod = ref('')
const collectorName = ref('')
const collectorId = ref('')
const courierService = ref('')
const courierTracking = ref('')
const releaseNotes = ref('')

// Constants
const courierServices = [
  'FedEx',
  'UPS',
  'DHL',
  'USPS',
  'Local Courier',
  'Other'
]

// Computed
const dialog = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const canRelease = computed(() => {
  if (!releaseMethod.value) return false
  
  switch (releaseMethod.value) {
    case 'customer':
      return collectorName.value.trim() && collectorId.value.trim()
    case 'courier':
      return courierService.value && courierTracking.value.trim()
    case 'postal':
      return true
    default:
      return false
  }
})

// Methods
const close = () => {
  if (!processing.value) {
    dialog.value = false
  }
}

const confirmRelease = async () => {
  if (!props.hal || !canRelease.value) return
  
  processing.value = true
  
  try {
    // Determine new status based on release method
    let newStatus = ''
    switch (releaseMethod.value) {
      case 'customer':
        newStatus = 'Released to Customer'
        break
      case 'courier':
        newStatus = 'Sent via Courier'
        break
      case 'postal':
        newStatus = props.hal.trackingNumber.startsWith('HAL') 
          ? 'Returned to Post' 
          : 'Delivered To Post'
        break
    }
    
    // Build metadata for the release
    const metadata = {
      releaseMethod: releaseMethod.value,
      releaseDate: new Date().toISOString(),
      releasedBy: 'current_user', // TODO: Get actual user
      notes: releaseNotes.value
    }
    
    if (releaseMethod.value === 'customer') {
      metadata.collectorName = collectorName.value
      metadata.collectorId = collectorId.value
    } else if (releaseMethod.value === 'courier') {
      metadata.courierService = courierService.value
      metadata.courierTracking = courierTracking.value
    }
    
    // Update document status
    await Promise.all([
      doMarkDocumentTracker(
        props.hal.trackingNumber,
        props.hal.uid,
        newStatus,
        props.atlas360
      ),
      doUpdateHALDocument(
        'hal',
        props.city,
        props.hal.trackingNumber
      )
    ])
    
    // TODO: Save release metadata to database
    
    showSuccess(`Document successfully released via ${releaseMethod.value}`)
    emit('released')
    close()
  } catch (error) {
    console.error('Error releasing document:', error)
    showError('Failed to release document')
  } finally {
    processing.value = false
  }
}

// Reset form when dialog opens/closes
watch(dialog, (isOpen) => {
  if (!isOpen) {
    releaseMethod.value = ''
    collectorName.value = ''
    collectorId.value = ''
    courierService.value = ''
    courierTracking.value = ''
    releaseNotes.value = ''
  }
})
</script>

<style scoped lang="scss">
.hal-release-dialog {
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
    
    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.875rem;
      font-weight: 500;
      color: rgb(var(--v-theme-on-surface));
      margin-bottom: 12px;
    }
    
    .document-summary {
      .summary-list {
        background: rgba(var(--v-theme-surface-variant), 0.1);
        border-radius: 8px;
        padding: 4px;
        
        .v-list-item {
          min-height: 36px;
          padding: 4px 12px;
          
          .monospace {
            font-family: monospace;
          }
        }
      }
    }
    
    .release-options {
      .method-item {
        display: flex;
        align-items: flex-start;
        padding: 8px 0;
        
        .method-title {
          font-size: 0.875rem;
          font-weight: 500;
          color: rgb(var(--v-theme-on-surface));
        }
        
        .method-desc {
          font-size: 0.75rem;
          color: rgba(var(--v-theme-on-surface), 0.6);
          margin-top: 2px;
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
</style>