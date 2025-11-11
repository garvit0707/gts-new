<template>
  <Dialog v-model="dialog" :max-width="800" persistent>
    <Card class="configuration-dialog">
      <!-- Header -->
      <div class="dialog-header">
        <div class="header-content">
          <div class="icon-badge">
            <Icon name="mdi-cog" size="20" />
          </div>
          <div class="header-text">
            <h3 class="header-title">Configuration Settings</h3>
            <p class="header-subtitle">
              Manage processing configuration and preferences
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          @click="close"
          :disabled="loading"
          class="w-8 h-8"
        >
          <Icon name="mdi-close" size="18" />
        </Button>
      </div>

      <Divider />

      <!-- Content -->
      <div class="dialog-content p-0">
        <Tabs v-model="activeTab" :tabs="tabOptions" density="compact" />
        
        <Window v-model="activeTab" :items="['general', 'processing', 'printing', 'advanced']" class="p-4">
          <!-- General Settings -->
          <template #window-general>
            <div class="settings-section">
              <h4 class="section-title">General Preferences</h4>
              
              <div class="grid grid-cols-12 gap-4">
                <div class="col-span-12 md:col-span-6">
                  <Select
                    v-model="settings.defaultCountry"
                    :options="countryOptions"
                    label="Default Country"
                  >
                    <template #prepend>
                      <Icon name="mdi-flag" />
                    </template>
                  </Select>
                </div>
                <div class="col-span-12 md:col-span-6">
                  <Select
                    v-model="settings.defaultConsulate"
                    :options="consulateOptions"
                    label="Default Consulate"
                  >
                    <template #prepend>
                      <Icon name="mdi-office-building" />
                    </template>
                  </Select>
                </div>
              </div>

              <div class="grid grid-cols-12 gap-4 mt-4">
                <div class="col-span-12 md:col-span-6">
                  <Input
                    v-model="settings.batchSize"
                    label="Default Batch Size"
                    type="number"
                    :rules="[v => v > 0 || 'Must be greater than 0']"
                  >
                    <template #prepend>
                      <Icon name="mdi-package-variant" />
                    </template>
                  </Input>
                </div>
                <div class="col-span-12 md:col-span-6">
                  <Select
                    v-model="settings.timeZone"
                    :options="timeZoneOptions"
                    label="Time Zone"
                  >
                    <template #prepend>
                      <Icon name="mdi-clock-outline" />
                    </template>
                  </Select>
                </div>
              </div>
            </div>
          </template>

          <!-- Processing Settings -->
          <template #window-processing>
            <div class="settings-section">
              <h4 class="section-title">Document Processing</h4>
              
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Auto-generate tracking numbers</label>
                  <Switch v-model="settings.autoGenerate" />
                </div>
                
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Validate passport numbers</label>
                  <Switch v-model="settings.validatePassport" />
                </div>
                
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Require digital signature</label>
                  <Switch v-model="settings.requireSignature" />
                </div>
              </div>

              <div class="grid grid-cols-12 gap-4 mt-6">
                <div class="col-span-12 md:col-span-6">
                  <Input
                    v-model="settings.processingTimeout"
                    label="Processing Timeout (seconds)"
                    type="number"
                    :rules="[v => v > 0 || 'Must be greater than 0']"
                  >
                    <template #prepend>
                      <Icon name="mdi-timer-outline" />
                    </template>
                  </Input>
                </div>
                <div class="col-span-12 md:col-span-6">
                  <Input
                    v-model="settings.retryAttempts"
                    label="Retry Attempts"
                    type="number"
                    :rules="[v => v >= 0 || 'Must be 0 or greater']"
                  >
                    <template #prepend>
                      <Icon name="mdi-refresh" />
                    </template>
                  </Input>
                </div>
              </div>
            </div>
          </template>

          <!-- Printing Settings -->
          <template #window-printing>
            <div class="settings-section">
              <h4 class="section-title">Label Printing</h4>
              
              <div class="grid grid-cols-12 gap-4">
                <div class="col-span-12 md:col-span-6">
                  <Select
                    v-model="settings.labelSize"
                    :options="labelSizeOptions"
                    label="Default Label Size"
                  >
                    <template #prepend>
                      <Icon name="mdi-ruler" />
                    </template>
                  </Select>
                </div>
                <div class="col-span-12 md:col-span-6">
                  <Select
                    v-model="settings.printOrientation"
                    :options="orientationOptions"
                    label="Print Orientation"
                  >
                    <template #prepend>
                      <Icon name="mdi-phone-rotate-landscape" />
                    </template>
                  </Select>
                </div>
              </div>

              <div class="space-y-4 mt-6">
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Auto-print after processing</label>
                  <Switch v-model="settings.autoPrint" />
                </div>
                
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Include barcodes on labels</label>
                  <Switch v-model="settings.printBarcodes" />
                </div>
              </div>

              <div class="mt-6">
                <Input
                  v-model="settings.printCopies"
                  label="Default Copies"
                  type="number"
                  :rules="[v => v > 0 || 'Must be greater than 0']"
                >
                  <template #prepend>
                    <Icon name="mdi-content-copy" />
                  </template>
                </Input>
              </div>
            </div>
          </template>

          <!-- Advanced Settings -->
          <template #window-advanced>
            <div class="settings-section">
              <h4 class="section-title">Advanced Configuration</h4>
              
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Enable debug mode</label>
                  <Switch v-model="settings.debugMode" />
                </div>
                
                <div class="flex items-center justify-between">
                  <label class="text-sm font-medium">Enable detailed logging</label>
                  <Switch v-model="settings.enableLogging" />
                </div>
              </div>

              <div class="grid grid-cols-12 gap-4 mt-6">
                <div class="col-span-12 md:col-span-6">
                  <Input
                    v-model="settings.apiTimeout"
                    label="API Timeout (ms)"
                    type="number"
                    :rules="[v => v > 0 || 'Must be greater than 0']"
                  >
                    <template #prepend>
                      <Icon name="mdi-api" />
                    </template>
                  </Input>
                </div>
                <div class="col-span-12 md:col-span-6">
                  <Input
                    v-model="settings.cacheSize"
                    label="Cache Size (MB)"
                    type="number"
                  >
                    <template #prepend>
                      <Icon name="mdi-database" />
                    </template>
                  </Input>
                </div>
              </div>

              <div class="mt-6">
                <label class="block text-sm font-medium mb-2">Custom API Headers (JSON)</label>
                <textarea
                  v-model="settings.customHeaders"
                  class="w-full p-3 border border-border rounded-md bg-background text-sm font-mono"
                  rows="3"
                  placeholder='{"X-Custom-Header": "value"}'
                />
              </div>
            </div>
          </template>
        </Window>
      </div>

      <!-- Actions -->
      <div class="dialog-actions">
        <Button
          variant="ghost"
          @click="resetToDefaults"
          :disabled="loading"
        >
          <Icon name="mdi-restore" class="mr-2" />
          Reset to Defaults
        </Button>
        <Spacer />
        <Button
          variant="ghost"
          @click="close"
          :disabled="loading"
        >
          Cancel
        </Button>
        <Button
          variant="default"
          @click="save"
          :loading="loading"
        >
          <Icon name="mdi-content-save" class="mr-2" />
          Save Settings
        </Button>
      </div>
    </Card>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Dialog from '~/components/ui/Dialog.vue'
import Card from '~/components/ui/Card.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Divider from '~/components/ui/Divider.vue'
import Tabs from '~/components/ui/Tabs.vue'
import Window from '~/components/ui/Window.vue'
import Select from '~/components/ui/Select.vue'
import Input from '~/components/ui/Input.vue'
import Switch from '~/components/ui/Switch.vue'
import Spacer from '~/components/ui/Spacer.vue'

// Props & Emits
interface Props {
  modelValue: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'saved': [settings: any]
}>()

// Composables
const { $toast } = useNuxtApp()

// Refs
const activeTab = ref('general')
const loading = ref(false)

// Tab options
const tabOptions = [
  { label: 'General', value: 'general', icon: 'mdi-cog-outline' },
  { label: 'Processing', value: 'processing', icon: 'mdi-file-cog' },
  { label: 'Printing', value: 'printing', icon: 'mdi-printer-settings' },
  { label: 'Advanced', value: 'advanced', icon: 'mdi-tune' }
]

// Settings model
const settings = ref({
  // General
  defaultCountry: 'USA',
  defaultConsulate: 'New York',
  batchSize: 50,
  timeZone: 'America/New_York',
  
  // Processing
  autoGenerate: true,
  validatePassport: true,
  requireSignature: false,
  processingTimeout: 30,
  retryAttempts: 3,
  
  // Printing
  labelSize: '4x6',
  printOrientation: 'landscape',
  autoPrint: false,
  printBarcodes: true,
  printCopies: 1,
  
  // Advanced
  debugMode: false,
  enableLogging: true,
  apiTimeout: 5000,
  cacheSize: 100,
  customHeaders: ''
})

// Computed
const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

// Options
const countryOptions = [
  'USA', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia'
]

const consulateOptions = [
  'New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'Toronto', 'London'
]

const timeZoneOptions = [
  'America/New_York', 'America/Los_Angeles', 'America/Chicago', 
  'Europe/London', 'Europe/Berlin', 'Australia/Sydney'
]

const labelSizeOptions = [
  { text: '4x6 inches', value: '4x6' },
  { text: '4x4 inches', value: '4x4' },
  { text: 'A4', value: 'a4' },
  { text: 'Letter', value: 'letter' }
]

const orientationOptions = [
  { text: 'Portrait', value: 'portrait' },
  { text: 'Landscape', value: 'landscape' }
]

// Methods
const close = () => {
  if (!loading.value) {
    dialog.value = false
  }
}

const save = async () => {
  loading.value = true
  
  try {
    // Validate custom headers if provided
    if (settings.value.customHeaders) {
      try {
        JSON.parse(settings.value.customHeaders)
      } catch (error) {
        $toast?.add({
          color: 'error',
          text: 'Invalid JSON format in custom headers',
          icon: 'mdi-alert'
        })
        loading.value = false
        return
      }
    }
    
    // Simulate save operation
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    emit('saved', { ...settings.value })
    $toast?.add({
      color: 'success',
      text: 'Settings saved successfully',
      icon: 'mdi-check'
    })
    
    dialog.value = false
  } catch (error) {
    console.error('Error saving settings:', error)
    $toast?.add({
      color: 'error',
      text: 'Failed to save settings',
      icon: 'mdi-alert'
    })
  } finally {
    loading.value = false
  }
}

const resetToDefaults = () => {
  settings.value = {
    // General
    defaultCountry: 'USA',
    defaultConsulate: 'New York',
    batchSize: 50,
    timeZone: 'America/New_York',
    
    // Processing
    autoGenerate: true,
    validatePassport: true,
    requireSignature: false,
    processingTimeout: 30,
    retryAttempts: 3,
    
    // Printing
    labelSize: '4x6',
    printOrientation: 'landscape',
    autoPrint: false,
    printBarcodes: true,
    printCopies: 1,
    
    // Advanced
    debugMode: false,
    enableLogging: true,
    apiTimeout: 5000,
    cacheSize: 100,
    customHeaders: ''
  }
  
  $toast?.add({
    color: 'success',
    text: 'Settings reset to defaults',
    icon: 'mdi-refresh'
  })
}
</script>

<style scoped>
.configuration-dialog {
  @apply w-full overflow-hidden;
}

.dialog-header {
  @apply flex items-center justify-between p-4;
  @apply bg-gradient-to-r from-primary/5 to-transparent;
  @apply border-b border-primary/10;
}

.header-content {
  @apply flex items-center gap-3;
}

.icon-badge {
  @apply w-10 h-10 flex items-center justify-center;
  @apply bg-gradient-to-br from-primary/10 to-primary/5;
  @apply rounded-lg;
}

.header-text {
  @apply flex flex-col justify-center;
}

.header-title {
  @apply text-lg font-semibold m-0;
}

.header-subtitle {
  @apply text-sm text-muted-foreground m-0;
}

.dialog-content {
  @apply max-h-[60vh] overflow-y-auto;
}

.settings-section {
  @apply space-y-4;
}

.section-title {
  @apply text-base font-semibold text-primary mb-4 pb-2;
  @apply border-b-2 border-primary/10;
}

.dialog-actions {
  @apply flex items-center p-4 border-t border-border;
  @apply bg-muted/30;
}

/* Theme-specific styles */
.theme-dawn .dialog-header {
  @apply bg-gradient-to-r from-blue-50/50 to-transparent;
}

.theme-night .dialog-header {
  @apply bg-gradient-to-r from-blue-900/10 to-transparent;
}

.theme-nexus .dialog-header {
  @apply bg-gradient-to-r from-teal-50/50 to-transparent;
}

.theme-legacy .dialog-header {
  @apply bg-gradient-to-r from-indigo-50/50 to-transparent;
}

/* Custom scrollbar */
.dialog-content::-webkit-scrollbar {
  @apply w-2;
}

.dialog-content::-webkit-scrollbar-track {
  @apply bg-muted/30;
}

.dialog-content::-webkit-scrollbar-thumb {
  @apply bg-muted-foreground/30 rounded-full;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  @apply bg-muted-foreground/50;
}
</style>