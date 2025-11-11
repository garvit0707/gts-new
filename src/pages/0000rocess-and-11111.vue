<template>
  <v-container fluid class="pa-0">
    <!-- Ultra-Compact Magic Header -->
    <div class="magic-header">
      <div class="header-content">
        <div class="icon-badge">
          <v-icon size="20">mdi-package-variant</v-icon>
        </div>
        <div class="header-text">
          <h1 class="header-title">
            Process & Sort Passports
            <v-chip
              v-if="consulate"
              class="ml-2"
              size="x-small"
              variant="tonal"
            >
              {{ consulate }}
            </v-chip>
          </h1>
          <span class="header-subtitle">Scan and sort passport documents for efficient processing</span>
        </div>
        <v-spacer />
        <div class="header-actions">
          <v-chip
            :color="hasLabelsToPrint ? 'success' : 'grey'"
            size="x-small"
            variant="tonal"
            class="mr-2"
          >
            <v-icon start size="14">mdi-printer</v-icon>
            {{ labelCount }}
          </v-chip>
          <v-chip
            :color="processedApplicantCount > 0 ? 'primary' : 'grey'"
            size="x-small"
            variant="tonal"
          >
            {{ processedApplicantCount }}/{{ totalApplicants }}
          </v-chip>
        </div>
      </div>
    </div>

    <v-container>
      <!-- Compact Control Panel for Scanner -->
      <v-card class="mb-4 control-panel" elevation="1">
        <v-card-text class="pa-4">
          <v-row align="center" dense>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="currentPrefix"
                label="Scan or Enter Document Code"
                prepend-inner-icon="mdi-barcode"
                density="compact"
                variant="outlined"
                hide-details
                @keyup.enter="processDocument"
                :loading="processingDocument"
                ref="scannerInput"
              />
            </v-col>
            
            <v-col cols="12" md="6" class="d-flex justify-end ga-2">
              <v-btn
                @click="processDocument"
                color="primary"
                size="small"
                prepend-icon="mdi-magnify"
                :loading="processingDocument"
                :disabled="!currentPrefix"
                variant="flat"
              >
                Process
              </v-btn>
              <v-btn
                @click="clearInput"
                size="small"
                variant="text"
                prepend-icon="mdi-close"
              >
                Clear
              </v-btn>
              
              <v-divider vertical class="mx-2" />
              
              <v-btn
                @click="printAllLabels"
                size="small"
                color="success"
                variant="text"
                prepend-icon="mdi-printer"
                :disabled="!hasLabelsToPrint"
              >
                Print All
                <v-badge
                  v-if="hasLabelsToPrint"
                  :content="labelCount"
                  color="success"
                  inline
                  class="ml-1"
                />
              </v-btn>
              
              <v-btn
                @click="clearAll"
                size="small"
                variant="text"
                prepend-icon="mdi-broom"
                color="error"
              >
                Clear All
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- Labels to Print Data Table -->
      <v-card v-if="hasLabelsToPrint" elevation="1" class="data-table-card mb-4">
        <div class="table-header">
          <div class="table-title">
            <v-icon size="small" class="mr-2">mdi-printer</v-icon>
            <span>Labels to Print</span>
            <v-chip v-if="labelsToPrint.length > 0" size="x-small" class="ml-2" variant="tonal">
              {{ labelsToPrint.length }}
            </v-chip>
          </div>
          <v-text-field
            v-model="labelSearch"
            prepend-inner-icon="mdi-magnify"
            placeholder="Search labels..."
            variant="outlined"
            density="compact"
            hide-details
            single-line
            clearable
            class="table-search"
          />
        </div>
        
        <v-data-table
          :headers="labelHeaders"
          :items="labelsToPrint"
          :search="labelSearch"
          density="compact"
          hide-default-footer
          class="elevation-0"
        >
          <template #item.actions="{ item }">
            <div class="d-flex gap-1">
              <v-tooltip text="Print Label">
                <template v-slot:activator="{ props }">
                  <v-btn
                    v-bind="props"
                    @click="printLabel(item.raw.productCode)"
                    icon="mdi-printer"
                    size="x-small"
                    variant="text"
                    color="primary"
                  />
                </template>
              </v-tooltip>
              <v-tooltip text="Clear Labels">
                <template v-slot:activator="{ props }">
                  <v-btn
                    v-bind="props"
                    @click="clearLabels(item.raw.productCode)"
                    icon="mdi-delete"
                    size="x-small"
                    variant="text"
                    color="error"
                  />
                </template>
              </v-tooltip>
            </div>
          </template>
        </v-data-table>
      </v-card>

      <!-- Current Applicant Details -->
      <v-expand-transition>
        <v-card v-if="currentApplicant" elevation="1" class="mb-4 control-panel">
          <v-card-text class="pa-4">
            <div class="d-flex align-center mb-3">
              <v-icon size="small" class="mr-2">mdi-account</v-icon>
              <span class="text-subtitle-2">Current Applicant</span>
            </div>
            <v-row dense>
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="currentApplicant.firstName"
                  label="First Name"
                  density="compact"
                  variant="outlined"
                  readonly
                  hide-details
                />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="currentApplicant.lastName"
                  label="Last Name"
                  density="compact"
                  variant="outlined"
                  readonly
                  hide-details
                />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="currentApplicant.uid"
                  label="UID"
                  density="compact"
                  variant="outlined"
                  readonly
                  hide-details
                />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="currentApplicant.status"
                  label="Status"
                  density="compact"
                  variant="outlined"
                  readonly
                  hide-details
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-expand-transition>

      <!-- No Data State -->
      <v-card v-if="!totalApplicants && !hasLabelsToPrint && !loading" elevation="1" class="control-panel">
        <v-card-text class="text-center py-8">
          <v-icon size="64" color="grey-lighten-1">mdi-package-variant-closed</v-icon>
          <p class="text-h6 mt-3 text-grey-darken-1">No documents to process</p>
          <p class="text-body-2 text-grey">Scan a document barcode to begin processing</p>
        </v-card-text>
      </v-card>
    </v-container>

    <!-- Processing Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="snackbar.timeout"
      location="top"
    >
      <v-icon start>{{ snackbar.icon }}</v-icon>
      {{ snackbar.message }}
    </v-snackbar>

    <!-- Floating Action Button -->
    <div class="floating-actions">
      <transition name="fab-scale">
        <div v-show="speedDialOpen" class="speed-dial-actions">
          <v-btn
            size="small"
            icon="mdi-printer-multiple"
            color="success"
            @click="printAllLabels"
            :disabled="!hasLabelsToPrint"
            class="speed-dial-btn"
          >
            <v-tooltip activator="parent" location="left">Print All Labels</v-tooltip>
          </v-btn>
          
          <v-btn
            size="small"
            icon="mdi-broom"
            color="error"
            @click="clearAll"
            class="speed-dial-btn"
          >
            <v-tooltip activator="parent" location="left">Clear All</v-tooltip>
          </v-btn>
          
          <v-btn
            size="small"
            icon="mdi-download"
            color="info"
            @click="exportData"
            class="speed-dial-btn"
          >
            <v-tooltip activator="parent" location="left">Export Data</v-tooltip>
          </v-btn>
          
          <v-btn
            size="small"
            icon="mdi-barcode-scan"
            color="primary"
            @click="focusScanner"
            class="speed-dial-btn"
          >
            <v-tooltip activator="parent" location="left">Focus Scanner</v-tooltip>
          </v-btn>
        </div>
      </transition>
      <v-btn
        icon
        size="large"
        @click="speedDialOpen = !speedDialOpen"
        class="fab-main"
        elevation="4"
      >
        <v-icon>{{ speedDialOpen ? 'mdi-close' : 'mdi-dots-vertical' }}</v-icon>
      </v-btn>
    </div>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useSearchApi } from '~/composables/api'

// Page meta
definePageMeta({
  layout: 'dashboard',
  
})

// Types
interface Applicant {
  firstName: string
  lastName: string
  uid: string
  status: string
  productCode?: string
}

interface LabelItem {
  productCode: string
  size: string
  count: number
}

// Composables
const { doSearch: apiDoSearch } = useSearchApi()

// State
const loading = ref(false)
const processingDocument = ref(false)
const currentPrefix = ref('')
const currentApplicant = ref<Applicant | null>(null)
const totalApplicants = ref(0)
const processedApplicantCount = ref(0)
const labelsToPrint = ref<LabelItem[]>([])
const speedDialOpen = ref(false)
const scannerInput = ref<any>(null)
const consulate = ref('GTS Premium')
const labelSearch = ref('')

const snackbar = ref({
  show: false,
  message: '',
  color: 'info',
  timeout: 3000,
  icon: 'mdi-information'
})

// Table headers
const labelHeaders = [
  { title: 'Product Code', key: 'productCode', width: '40%' },
  { title: 'Size', key: 'size', width: '20%' },
  { title: 'Count', key: 'count', width: '20%' },
  { title: 'Actions', key: 'actions', width: '20%', sortable: false }
]

// Computed
const hasLabelsToPrint = computed(() => labelsToPrint.value.length > 0)
const labelCount = computed(() => labelsToPrint.value.reduce((sum, item) => sum + item.count, 0))

// Methods
const processDocument = async () => {
  if (!currentPrefix.value.trim()) return
  
  processingDocument.value = true
  
  try {
    // Simulate API call for document processing
    const response = await apiDoSearch(currentPrefix.value)
    
    if (response.data?.Item) {
      currentApplicant.value = {
        firstName: response.data.Item.firstName || '',
        lastName: response.data.Item.lastName || '',
        uid: response.data.Item.uid || currentPrefix.value,
        status: response.data.Item.status || 'Processing'
      }
      
      // Add to labels if needed
      addToLabels(currentPrefix.value)
      processedApplicantCount.value++
      
      showSnackbar('Document processed successfully', 'success', 'mdi-check-circle')
      clearInput()
    } else {
      showSnackbar('Document not found', 'error', 'mdi-alert-circle')
    }
  } catch (error) {
    console.error('Error processing document:', error)
    showSnackbar('Error processing document', 'error', 'mdi-alert-circle')
  } finally {
    processingDocument.value = false
  }
}

const addToLabels = (productCode: string) => {
  const existingLabel = labelsToPrint.value.find(label => label.productCode === productCode)
  
  if (existingLabel) {
    existingLabel.count++
  } else {
    labelsToPrint.value.push({
      productCode,
      size: 'Standard',
      count: 1
    })
  }
}

const printLabel = async (productCode: string) => {
  try {
    // Simulate label printing
    showSnackbar(`Printing label for ${productCode}`, 'info', 'mdi-printer')
    
    // Remove from labels after printing
    const index = labelsToPrint.value.findIndex(label => label.productCode === productCode)
    if (index !== -1) {
      labelsToPrint.value.splice(index, 1)
    }
  } catch (error) {
    console.error('Error printing label:', error)
    showSnackbar('Error printing label', 'error', 'mdi-alert-circle')
  }
}

const printAllLabels = async () => {
  if (!hasLabelsToPrint.value) return
  
  try {
    showSnackbar(`Printing ${labelCount.value} labels`, 'info', 'mdi-printer-multiple')
    
    // Clear all labels after printing
    setTimeout(() => {
      labelsToPrint.value = []
      showSnackbar('All labels printed successfully', 'success', 'mdi-check-circle')
    }, 2000)
  } catch (error) {
    console.error('Error printing all labels:', error)
    showSnackbar('Error printing labels', 'error', 'mdi-alert-circle')
  }
}

const clearLabels = (productCode: string) => {
  const index = labelsToPrint.value.findIndex(label => label.productCode === productCode)
  if (index !== -1) {
    labelsToPrint.value.splice(index, 1)
    showSnackbar(`Cleared labels for ${productCode}`, 'info', 'mdi-delete')
  }
}

const clearAll = () => {
  if (confirm('Clear all processing data?')) {
    currentApplicant.value = null
    labelsToPrint.value = []
    processedApplicantCount.value = 0
    totalApplicants.value = 0
    clearInput()
    showSnackbar('All data cleared', 'info', 'mdi-broom')
  }
}

const clearInput = () => {
  currentPrefix.value = ''
  nextTick(() => {
    scannerInput.value?.focus()
  })
}

const exportData = () => {
  const data = {
    processedCount: processedApplicantCount.value,
    totalCount: totalApplicants.value,
    labelsToPrint: labelsToPrint.value,
    timestamp: new Date().toISOString()
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `process-sort-data-${new Date().toISOString().split('T')[0]}.json`
  link.click()
  URL.revokeObjectURL(url)
  
  showSnackbar('Data exported successfully', 'success', 'mdi-download')
}

const showSnackbar = (message: string, color: string = 'info', icon: string = 'mdi-information') => {
  snackbar.value = {
    show: true,
    message,
    color,
    timeout: 3000,
    icon
  }
}

const focusScanner = () => {
  speedDialOpen.value = false
  nextTick(() => {
    scannerInput.value?.focus()
  })
}

// Lifecycle
onMounted(() => {
  // Focus on scanner input when page loads
  nextTick(() => {
    scannerInput.value?.focus()
  })
})
</script>

<style scoped>
/* Ultra-Compact Magic Header */
.magic-header {
  background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.05) 0%, transparent 100%);
  border: 1px solid rgba(var(--v-theme-primary), 0.1);
  border-radius: 8px;
  margin-bottom: 16px;
  position: relative;
  overflow: hidden;
}

.magic-header::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 1px;
  width: 100px;
  background: linear-gradient(90deg, transparent, currentColor, transparent);
  animation: borderBeam 3s linear infinite;
}

@keyframes borderBeam {
  0% { transform: translateX(-100px); }
  100% { transform: translateX(calc(100vw + 100px)); }
}

.header-content {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  min-height: 44px;
}

.icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  transition: all 0.3s ease;
}

.icon-badge:hover {
  transform: scale(1.05) rotate(5deg);
  background: rgba(var(--v-theme-primary), 0.15);
}

.header-text {
  flex: 1;
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
  display: flex;
  align-items: center;
}

.header-subtitle {
  font-size: 0.875rem;
  opacity: 0.7;
  margin: 0;
  line-height: 1.4;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Control Panel */
.control-panel {
  border-radius: 8px;
  transition: all 0.2s ease;
}

.control-panel:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}

/* Data Table Card */
.data-table-card {
  border-radius: 8px;
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(var(--v-theme-surface), 0.5);
  border-bottom: 1px solid rgba(var(--v-theme-primary), 0.1);
  min-height: 40px;
}

.table-title {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 500;
}

.table-search {
  max-width: 300px;
}

/* Floating Action Button (FAB) */
.floating-actions {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 10;
}

.fab-main {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg, #1976D2 0%, #1565C0 100%);
}

.fab-main:hover {
  transform: scale(1.1);
}

.fab-main.v-btn--active {
  transform: rotate(90deg);
}

.speed-dial-actions {
  position: absolute;
  bottom: 72px;
  right: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.speed-dial-btn {
  animation: fabPopIn 0.3s ease forwards;
}

@keyframes fabPopIn {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }
  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

.fab-scale-enter-active,
.fab-scale-leave-active {
  transition: all 0.3s ease;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  opacity: 0;
  transform: scale(0.5);
}

/* Theme-specific styles */
.v-theme--haloDawn {
  .magic-header {
    background: linear-gradient(135deg, rgba(25, 118, 210, 0.04) 0%, transparent 100%);
    border-color: rgba(25, 118, 210, 0.1);
  }
  
  .icon-badge {
    background: rgba(25, 118, 210, 0.1);
  }
  
  .table-header {
    background: rgba(25, 118, 210, 0.03);
  }
}

.v-theme--haloNight {
  .magic-header {
    background: linear-gradient(135deg, rgba(144, 202, 249, 0.08) 0%, transparent 100%);
    border-color: rgba(144, 202, 249, 0.15);
  }
  
  .icon-badge {
    background: rgba(144, 202, 249, 0.15);
  }
  
  .table-header {
    background: rgba(144, 202, 249, 0.08);
  }
  
  .fab-main {
    background: linear-gradient(135deg, #1565C0 0%, #0D47A1 100%);
  }
}

.v-theme--haloNexus {
  .magic-header {
    background: linear-gradient(135deg, rgba(0, 137, 123, 0.04) 0%, transparent 100%);
    border-color: rgba(0, 137, 123, 0.1);
  }
  
  .icon-badge {
    background: rgba(0, 137, 123, 0.1);
  }
  
  .table-header {
    background: rgba(0, 137, 123, 0.03);
  }
  
  .fab-main {
    background: linear-gradient(135deg, #00897B 0%, #00695C 100%);
  }
}

.v-theme--haloLegacy {
  .magic-header {
    background: linear-gradient(135deg, rgba(57, 73, 171, 0.04) 0%, transparent 100%);
    border-color: rgba(57, 73, 171, 0.1);
  }
  
  .icon-badge {
    background: rgba(57, 73, 171, 0.1);
  }
  
  .table-header {
    background: rgba(57, 73, 171, 0.03);
  }
  
  .fab-main {
    background: linear-gradient(135deg, #3949AB 0%, #283593 100%);
  }
}

/* Responsive Design */
@media (max-width: 600px) {
  .magic-header {
    margin-bottom: 12px;
  }
  
  .header-content {
    padding: 8px 12px;
  }
  
  .header-subtitle {
    display: none;
  }
  
  .table-search {
    max-width: 200px;
  }
  
  .floating-actions {
    bottom: 16px;
    right: 16px;
  }
}

/* Micro-interactions */
.control-panel .v-btn:hover {
  transform: translateY(-1px);
}

.speed-dial-btn:hover {
  transform: scale(1.1);
}

/* Shimmer effect for icon badge */
.icon-badge::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255,255,255,0.4), transparent);
  transform: rotate(45deg) translateX(-100%);
  transition: transform 0.6s ease;
}

.magic-header:hover .icon-badge::before {
  transform: rotate(45deg) translateX(100%);
}
</style>