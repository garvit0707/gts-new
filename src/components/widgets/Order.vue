<template>
  <div class="order-details-container">
    <!-- Tabs Navigation -->
    <div class="halo-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        :class="[
          'halo-tab',
          activeTab === tab.key ? 'active' : ''
        ]"
      >
        <Icon :name="tab.icon" size="16" class="mr-2" />
        {{ tab.label }}
      </button>
    </div>

    <!-- Tab Content -->
    <div class="tab-content">
      <!-- General Tab -->
      <div v-if="activeTab === 'general'" class="tab-pane">
        <Card class="halo-card compact">
          <CardHeader class="compact-header">
            <h4 class="text-sm font-medium ">Key Information</h4>
          </CardHeader>
          <CardContent class="compact-content">
            <div class="info-grid">
              <div v-for="field in generalFields" :key="field.key" class="info-item">
                <label class="info-label">{{ field.label }}:</label>
                <div class="info-value">
                  <HaloCopyField
                    v-if="field.copyable"
                    :value="getFieldValue(field)"
                    :tooltip="`Copy ${field.label}`"
                    :successMessage="`${field.label} copied!`"
                    :truncate="false"
                  />
                  <Chip
                    v-else-if="field.type === 'status'"
                    :variant="getStatusVariant(getFieldValue(field))"
                    size="small"
                  >
                    {{ formatStatus(getFieldValue(field)) }}
                  </Chip>
                  <span  v-else>{{ formatFieldValue(field, getFieldValue(field)) }}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- Additional Information -->
        <Card v-if="admin" class="halo-card compact mt-4">
          <CardHeader class="compact-header">
            <h4 class="text-sm font-medium">Additional Information</h4>
          </CardHeader>
          <CardContent class="compact-content">
            <div class="info-grid">
              <div v-for="field in additionalFields" :key="field.key" class="info-item">
                <label class="info-label">{{ field.label }}:</label>
                <div class="info-value">
                  <span>{{ formatFieldValue(field, getFieldValue(field)) }}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Address Tab -->
      <div v-if="activeTab === 'address' && row.address" class="tab-pane">
        <Card class="halo-card compact">
          <CardHeader class="compact-header">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium">Shipping Address</h4>
              <Button
                v-if="admin"
                variant="ghost"
                size="sm"
                @click="copyAddressLink"
                class="h-7"
              >
                <Icon name="mdi-content-copy" size="14" class="mr-1" />
                Copy Change Link
              </Button>
            </div>
          </CardHeader>
          <CardContent class="compact-content">
            <div class="address-display">
              <div class="address-line text-accent-background" v-if="row.address.name1 || row.address.name2">
                <Icon name="mdi-account" size="16" class="text-accent-background mr-2" />
                <span>{{ row.address.name1 }} {{ row.address.name2 }}</span>
              </div>
              <div class="address-line text-accent-background" v-if="row.address.street1">
                <Icon name="mdi-map-marker" size="16" class="text-accent-background mr-2" />
                <div>
                  <div>{{ row.address.street1 }}</div>
                  <div v-if="row.address.street2">{{ row.address.street2 }}</div>
                </div>
              </div>
              <div class="address-line text-accent-background">
                <Icon name="mdi-city" size="16" class="text-accent-background mr-2" />
                <span>
                  {{ row.address.city }}, {{ row.address.state }} {{ row.address.zipcode || row.address.zip }}
                </span>
              </div>
              <div class="address-line text-accent-background" v-if="row.address.country">
                <Icon name="mdi-earth" size="16" class="text-accent-background mr-2" />
                <span>{{ row.address.country }}</span>
              </div>
              <div class="address-line text-accent-background" v-if="row.address.email">
                <Icon name="mdi-email" size="16" class="text-accent-background mr-2" />
                <HaloCopyField
                  :value="row.address.email"
                  tooltip="Copy email"
                  successMessage="Email copied!"
                />
              </div>
              <div class="address-line text-accent-background" v-if="row.address.phone">
                <Icon name="mdi-phone" size="16" class="text-accent-background mr-2" />
                <span>{{ row.address.phone }}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Cart Tab -->
      <div v-if="activeTab === 'cart' && row.cart" class="tab-pane">
        <Card class="halo-card compact">
          <CardHeader class="compact-header">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium">Order Items</h4>
              <Button
                v-if="admin"
                variant="ghost"
                size="sm"
                @click="generateLabel"
                class="h-7"
              >
                <Icon name="mdi-label-outline" size="14" class="mr-1" />
                Generate Label
              </Button>
            </div>
          </CardHeader>
          <CardContent class="compact-content">
            <div class="info-grid">
              <div v-for="field in cartFields" :key="field.key" class="info-item">
                <label class="info-label">{{ field.label }}:</label>
                <div class="info-value">
                  <Chip
                    v-if="field.type === 'boolean'"
                    :variant="getFieldValue(field) ? 'success' : 'default'"
                    size="small"
                  >
                    {{ getFieldValue(field) ? 'Yes' : 'No' }}
                  </Chip>
                  <span v-else>{{ formatFieldValue(field, getFieldValue(field)) }}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- JSON Tab (Admin Only) -->
      <div v-if="activeTab === 'json' && admin" class="tab-pane">
        <Card class="halo-card compact">
          <CardHeader class="compact-header">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium">Raw Data Editor</h4>
              <div class="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  @click="copyJson"
                  class="h-7"
                >
                  <Icon name="mdi-content-copy" size="14" class="mr-1" />
                  Copy
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  @click="saveJson"
                  :disabled="!jsonChanged"
                  class="h-7"
                >
                  <Icon name="mdi-content-save" size="14" class="mr-1" />
                  Save
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent class="compact-content p-0">
            <div class="json-editor-wrapper">
              <textarea
                v-model="jsonString"
                @input="handleJsonChange"
                class="json-editor"
                spellcheck="false"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Courier Response Section -->
    <div v-if="admin && (courierResponse || courierResponseError)" class="mt-4">
      <CourierResponseViewer
        :response-data="courierResponse?.Item"
        :error-data="courierResponseError?.Item"
      />
    </div>

    <!-- Related Records Table -->
    <div v-if="admin && relatedRecords.length > 0" class="mt-4">
      <Card class="halo-card compact">
        <CardHeader class="compact-header">
          <h4 class="text-sm font-medium">Related Records ({{ relatedRecords.length }})</h4>
        </CardHeader>
        <CardContent class="compact-content p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="compact-cell">Type</TableHead>
                <TableHead class="compact-cell">Reference</TableHead>
                <TableHead class="compact-cell">Status</TableHead>
                <TableHead class="compact-cell">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="(record, idx) in relatedRecords" :key="idx">
                <TableCell class="compact-cell">
                  <Chip size="small" variant="outline">{{ record.type }}</Chip>
                </TableCell>
                <TableCell class="compact-cell">
                  <HaloCopyField :value="record.reference" />
                </TableCell>
                <TableCell class="compact-cell">
                  <Chip :variant="record.status === 'active' ? 'success' : 'default'" size="small">
                    {{ record.status }}
                  </Chip>
                </TableCell>
                <TableCell class="compact-cell">{{ formatDate(record.date) }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useToast } from '~/composables/useToast'
import { useSearchApi, useUtilApi } from '~/composables/api'
import CourierResponseViewer from '~/components/widgets/CourierResponseViewer.vue'

// UI Components
import Card from '~/components/ui/Card.vue'
import CardHeader from '~/components/ui/CardHeader.vue'
import CardContent from '~/components/ui/CardContent.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Chip from '~/components/ui/Chip.vue'
import Table from '~/components/ui/Table.vue'
import TableHeader from '~/components/ui/TableHeader.vue'
import TableBody from '~/components/ui/TableBody.vue'
import TableHead from '~/components/ui/TableHead.vue'
import TableRow from '~/components/ui/TableRow.vue'
import TableCell from '~/components/ui/TableCell.vue'
import HaloCopyField from '~/components/ui/HaloCopyField.vue'

interface Props {
  row: any
  admin?: boolean
}

const props = defineProps<Props>()
const { showToast } = useToast()
const { doCourierResponse } = useSearchApi()
const { doUpdate } = useUtilApi()

// State
const activeTab = ref('general')
const jsonString = ref('')
const originalJsonString = ref('')
const jsonChanged = computed(() => jsonString.value !== originalJsonString.value)
const courierResponse = ref(null)
const courierResponseError = ref(null)

// Tab configuration
const tabs = computed(() => {
  const baseTabs = [
    { key: 'general', label: 'General', icon: 'mdi-information-outline' },
    { key: 'address', label: 'Address', icon: 'mdi-map-marker' },
    { key: 'cart', label: 'Cart', icon: 'mdi-cart' }
  ]
  
  if (props.admin) {
    baseTabs.push({ key: 'json', label: 'JSON', icon: 'mdi-code-json' })
  }
  
  return baseTabs
})

// Field configurations
const generalFields = [
  { key: 'hkey', label: 'UUID', copyable: true },
  { key: 'refid', label: 'Reference ID', copyable: true },
  { key: 'trackingNumber', label: 'Tracking Number', copyable: true },
  { key: 'paid', label: 'Payment Status', type: 'status' },
  { key: 'fulfilled', label: 'Fulfillment', type: 'status' },
  { key: 'createdAt', label: 'Created', type: 'date' }
]

const additionalFields = [
  { key: 'refids', label: 'All Reference IDs' },
  { key: 'ipAddress', label: 'IP Address' },
  { key: 'fulfilledAt', label: 'Fulfilled At', type: 'date' },
  { key: 'updatedAt', label: 'Last Updated', type: 'date' }
]

const cartFields = [
  { key: 'cart.name', label: 'Product Name' },
  { key: 'cart.internal_code', label: 'Product Code' },
  { key: 'cart.quantity', label: 'Quantity' },
  { key: 'cart.price', label: 'Price', type: 'currency' },
  { key: 'cart.isShipmentRedirect', label: 'Is Redirect', type: 'boolean' },
  { key: 'cart.originalAWB', label: 'Original AWB' }
]

// Mock related records
const relatedRecords = computed(() => {
  if (!props.admin || !props.row.refids) return []
  
  // Mock some related records based on refids
  return [
    { type: 'Payment', reference: 'PAY-' + props.row.hkey.slice(0, 8), status: 'completed', date: props.row.createdAt },
    { type: 'Invoice', reference: 'INV-' + props.row.refid, status: 'active', date: props.row.createdAt }
  ]
})

// Methods
const getFieldValue = (field: any) => {
  const keys = field.key.split('.')
  let value = props.row
  for (const key of keys) {
    value = value?.[key]
  }
  return value
}

const formatFieldValue = (field: any, value: any) => {
  if (value === null || value === undefined) return '-'
  
  switch (field.type) {
    case 'date':
      return formatDate(value)
    case 'currency':
      return formatCurrency(value)
    case 'boolean':
      return value ? 'Yes' : 'No'
    default:
      return value
  }
}

const formatStatus = (value: any) => {
  if (props.row.refunded) return 'Refunded'
  if (value === true) return 'Yes'
  if (value === false) return 'No'
  return value || 'Unknown'
}

const getStatusVariant = (value: any) => {
  if (props.row.refunded) return 'warning'
  if (value === true) return 'success'
  return 'default'
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  try {
    return new Date(dateString).toLocaleString()
  } catch {
    return dateString
  }
}

const formatCurrency = (amount: number) => {
  if (!amount) return '-'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

const copyAddressLink = async () => {
  const url = `${window.location.origin}/#/change-address/${props.row.hkey}`
  try {
    await navigator.clipboard.writeText(url)
    showToast({ message: 'Address change link copied!', type: 'success' })
  } catch {
    showToast({ message: 'Failed to copy link', type: 'error' })
  }
}

const generateLabel = () => {
  showToast({ message: 'Generating label...', type: 'info' })
  // TODO: Implement label generation
}

const copyJson = async () => {
  try {
    await navigator.clipboard.writeText(jsonString.value)
    showToast({ message: 'JSON copied to clipboard!', type: 'success' })
  } catch {
    showToast({ message: 'Failed to copy JSON', type: 'error' })
  }
}

const saveJson = async () => {
  try {
    const parsed = JSON.parse(jsonString.value)
    await doUpdate(parsed)
    showToast({ message: 'JSON saved successfully!', type: 'success' })
    originalJsonString.value = jsonString.value
  } catch (e) {
    if (e instanceof SyntaxError) {
      showToast({ message: 'Invalid JSON format', type: 'error' })
    } else {
      showToast({ message: 'Failed to save changes', type: 'error' })
    }
  }
}

const handleJsonChange = () => {
  // Validate JSON in real-time
  try {
    JSON.parse(jsonString.value)
  } catch {
    // Invalid JSON, but don't show error while typing
  }
}

// Initialize
onMounted(() => {
  // Initialize JSON editor
  jsonString.value = JSON.stringify(props.row, null, 2)
  originalJsonString.value = jsonString.value
  
  // Load courier response if admin
  if (props.admin && props.row.hkey) {
    doCourierResponse(props.row.hkey).then((result) => {
      courierResponseError.value = result?.data?.error
      courierResponse.value = result?.data?.regular
    }).catch(err => {
      console.error('Failed to load courier response:', err)
    })
  }
})

// Watch for row changes
watch(() => props.row, (newRow) => {
  jsonString.value = JSON.stringify(newRow, null, 2)
  originalJsonString.value = jsonString.value
}, { deep: true })
</script>

<style scoped>
/* Tab Navigation */
.halo-tabs {
  @apply flex gap-1 bg-muted/20 rounded-t-lg border-b border-border;
}

.halo-tab {
  @apply flex items-start p-2 mb-1 text-sm font-medium rounded-md transition-all duration-200;
  @apply text-accent-background hover:text-foreground hover:bg-background/50;
}
.halo-tab:hover {
  @apply bg-primary text-accent-foreground
}

.halo-tab.active {
  @apply bg-primary text-accent-foreground shadow-sm ;
}

/* Tab Content */
.tab-content {
  @apply bg-background rounded-b-lg;
}

.tab-pane {
  @apply pt-4;
}

/* Compact Card Styles */
.halo-card.compact {
  @apply border-0 shadow-sm;
}

.compact-header {
  @apply py-3 px-4 bg-muted/10 text-accent;
}

.compact-content {
  @apply p-4;
}

/* Info Grid */
.info-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-3;
}

.info-item {
  @apply flex items-center gap-1;
}

.info-label {
  @apply text-xs text-accent-background min-w-[120px];
}

.info-value {
  @apply text-accent-background text-sm flex-1;
}

/* Address Display */
.address-display {
  @apply space-y-3;
}

.address-line {
  @apply flex items-start text-sm;
}

/* JSON Editor */
.json-editor-wrapper {
  @apply relative;
}

.json-editor {
  @apply w-full min-h-[400px] p-4 bg-muted/20 text-sm font-mono;
  @apply border-0 resize-y focus:outline-none focus:ring-2 focus:ring-primary/20;
  @apply text-foreground;
}

/* Compact Table */
.compact-cell {
  @apply text-accent-background py-2 px-3 text-sm;
}

/* Dark Mode Adjustments */
.dark .json-editor {
  @apply bg-gray-900/50;
}

.dark .halo-card {
  @apply bg-gray-800/50;
}
</style>