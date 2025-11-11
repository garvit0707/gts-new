<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Manifest Builder"
        :description="consulate || 'AWB Tracking System'"
        iconName="mdi-package-variant"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="total_applicants > 0" variant="default">
            <Icon name="mdi-account-multiple" size="14" class="mr-1" />
            {{ total_applicants }} Applicants
          </Badge>
          <Button
            @click="refreshData"
            :disabled="refreshing"
            variant="ghost"
            size="sm"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': refreshing }" />
          </Button>
        </div>
      </PageHeader>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- Printer Selection -->
        <div v-if="printers.length > 0" class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Printer
          </label>
          <Select
            v-model="selectedPrinter"
            :options="printers"
            placeholder="Select printer"
          />
        </div>

        <!-- Current Bin Display -->
        <div v-if="currentBin" class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Current Bin
          </label>
          <Input
            :modelValue="currentBin"
            readonly
            class="bg-muted"
          />
        </div>

        <!-- Scanner Status -->
        <div class="md:col-span-3">
          <Badge :variant="scannerActive ? 'default' : 'secondary'" class="h-9 px-3">
            <Icon name="mdi-barcode-scan" size="14" class="mr-1.5" />
            Scanner {{ scannerActive ? 'Active' : 'Inactive' }}
          </Badge>
        </div>

        <!-- Manual Entry Button -->
        <div class="md:col-span-3 flex justify-end">
          <Button
            @click="showManualEntry = !showManualEntry"
            variant="outline"
            size="sm"
          >
            <Icon name="mdi-keyboard" size="16" class="mr-2" />
            Manual Entry
          </Button>
        </div>
      </div>

      <!-- Manual Entry Row -->
      <div v-show="showManualEntry" class="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div class="md:col-span-9">
          <Input
            v-model="manualBarcode"
            placeholder="9-digit UID, CEAC, or Bin starting with 'A'"
            @keydown.enter="processManualEntry"
          />
        </div>
        <div class="md:col-span-3">
          <Button
            @click="processManualEntry"
            :disabled="!manualBarcode"
            variant="default"
            size="default"
            class="w-full"
          >
            Add
          </Button>
        </div>
      </div>
    </Card>

    <!-- Stats Bar -->
    <Card v-if="total_applicants > 0" class="mb-3 p-3">
      <div class="flex items-center gap-2 flex-wrap">
        <Badge variant="default">
          <Icon name="mdi-account-multiple" size="14" class="mr-1" />
          {{ total_applicants }} Total
        </Badge>
        <Badge v-if="uidCount > 0" variant="default">
          <Icon name="mdi-barcode" size="14" class="mr-1" />
          {{ uidCount }} UIDs
        </Badge>
        <Badge v-if="ceacCount > 0" variant="default">
          <Icon name="mdi-certificate" size="14" class="mr-1" />
          {{ ceacCount }} CEACs
        </Badge>
        <Badge v-if="currentBin" variant="default" class="bg-amber-600">
          <Icon name="mdi-package" size="14" class="mr-1" />
          {{ currentBin }}
        </Badge>
      </div>
    </Card>

    <!-- Data Table -->
    <DataTable
      :items="filteredApplicants"
      :headers="headers"
      :loading="showLoadingScreen"
      :searchable="true"
      :paginated="true"
      :itemsPerPage="25"
      v-model:searchValue="searchQuery"
      title="Applicants"
      header-icon="mdi-format-list-bulleted"
    >
      <template #item.uid="{ item }">
        <Badge v-if="item.uid" variant="default" class="bg-green-600 text-xs">
          {{ item.uid }}
        </Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #item.ceac="{ item }">
        <Badge v-if="item.ceac" variant="default" class="text-xs">
          {{ item.ceac }}
        </Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #item.person="{ item }">
        <span class="text-sm">{{ item.person || '-' }}</span>
      </template>

      <template #item.actions="{ item, index }">
        <Button
          @click="removeApplicant(index)"
          variant="ghost"
          size="sm"
          class="h-8 w-8 p-0 text-red-600 hover:text-red-700"
        >
          <Icon name="mdi-delete" size="14" />
        </Button>
      </template>

      <template #empty>
        <div class="flex flex-col items-center justify-center py-12 text-center space-y-3">
          <Icon name="mdi-barcode-scan" size="64" class="text-muted-foreground" />
          <h3 class="text-lg font-semibold">No Applicants Added</h3>
          <p class="text-sm text-muted-foreground">
            Start scanning barcodes or use manual entry to add applicants to the manifest
          </p>
        </div>
      </template>
    </DataTable>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />

    <!-- Toast Notifications -->
    <Snackbar
      v-model="snackbar"
      :color="snackbar_color"
      :message="snackbar_message"
      :timeout="timeout"
      location="top-right"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from '~/composables/useToast'
import { usePrintManager } from '~/composables/usePrintManager'
import { useBarcodeScanner } from '~/composables/useBarcodeScanner'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'
import Snackbar from '~/components/ui/Snackbar.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface Applicant {
  name: string
  uid: string
  ceac: string
  person?: string
}

// Composables
const route = useRoute()
const toast = useToast()
const { printers, selectedPrinter, printALabel } = usePrintManager()
const { init: initScanner, destroy: destroyScanner, isInitialized } = useBarcodeScanner()

// State
const applicants = ref<Applicant[]>([])
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(8000)
const showLoadingScreen = ref(false)
const currentBin = ref<string | null>(null)
const refreshing = ref(false)
const searchQuery = ref('')
const showManualEntry = ref(false)
const manualBarcode = ref('')

const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'UID', key: 'uid', sortable: true },
  { title: 'CEAC', key: 'ceac', sortable: true },
  { title: 'Person', key: 'person', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'center', width: 80 }
]

// Computed
const total_applicants = computed(() => applicants.value.length)
const consulate = computed(() => route.query.consulate as string || '')
const country = computed(() => route.query.country as string || '')
const batch_id = computed(() => route.query.batch_id as string || '')
const scannerActive = computed(() => isInitialized.value)
const uidCount = computed(() => applicants.value.filter(a => a.uid).length)
const ceacCount = computed(() => applicants.value.filter(a => a.ceac).length)

const filteredApplicants = computed(() => {
  if (!searchQuery.value) return applicants.value

  const query = searchQuery.value.toLowerCase()
  return applicants.value.filter(applicant =>
    applicant.name.toLowerCase().includes(query) ||
    applicant.uid.toLowerCase().includes(query) ||
    applicant.ceac.toLowerCase().includes(query) ||
    (applicant.person && applicant.person.toLowerCase().includes(query))
  )
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-file-document',
    title: 'Generate Manifest',
    handler: () => generateManifest(),
    enabled: applicants.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export Data',
    handler: () => exportData(),
    enabled: applicants.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-printer',
    title: 'Print Manifest',
    handler: () => printManifest(),
    enabled: applicants.value.length > 0 && !!selectedPrinter.value,
    variant: 'default'
  },
  {
    icon: 'mdi-delete-sweep',
    title: 'Clear All',
    handler: () => clearAll(),
    enabled: applicants.value.length > 0,
    variant: 'destructive'
  }
])

// Methods
const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
  snackbar_message.value = message
  snackbar_color.value = type
  snackbar.value = true
}

const onBarcodeScanned = (barcode: string) => {
  if (barcode.startsWith('A')) {
    setBin(barcode)
  } else {
    processBarcode(barcode)
  }
}

const setBin = (binCode: string) => {
  currentBin.value = binCode
  showNotification(`Bin set to: ${binCode}`, 'success')
}

const processBarcode = async (barcode: string) => {
  showLoadingScreen.value = true

  try {
    const isUID = /^\d{9}$/.test(barcode)

    if (isUID) {
      const applicant: Applicant = {
        name: `Applicant ${barcode}`,
        uid: barcode,
        ceac: ''
      }

      const exists = applicants.value.find(a => a.uid === barcode)
      if (!exists) {
        applicants.value.push(applicant)
        toast.success(`Added UID: ${barcode}`)
      } else {
        toast.warning(`UID ${barcode} already exists`)
      }
    } else {
      const applicant: Applicant = {
        name: `CEAC ${barcode}`,
        uid: '',
        ceac: barcode
      }

      const exists = applicants.value.find(a => a.ceac === barcode)
      if (!exists) {
        applicants.value.push(applicant)
        toast.success(`Added CEAC: ${barcode}`)
      } else {
        toast.warning(`CEAC ${barcode} already exists`)
      }
    }
  } catch (error) {
    console.error('Error processing barcode:', error)
    toast.error('Error processing barcode')
  } finally {
    showLoadingScreen.value = false
  }
}

const processManualEntry = () => {
  if (!manualBarcode.value.trim()) return

  const barcode = manualBarcode.value.trim()
  processBarcode(barcode)
  manualBarcode.value = ''
}

const removeApplicant = (index: number) => {
  const applicant = applicants.value[index]
  applicants.value.splice(index, 1)
  toast.info(`Removed ${applicant.name}`)
}

const refreshData = async () => {
  refreshing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    toast.success('Data refreshed')
  } catch (error) {
    toast.error('Error refreshing data')
  } finally {
    refreshing.value = false
  }
}

const generateManifest = async () => {
  if (applicants.value.length === 0) return

  showLoadingScreen.value = true
  try {
    const manifestData = {
      consulate: consulate.value,
      country: country.value,
      batch_id: batch_id.value,
      bin: currentBin.value,
      applicants: applicants.value,
      generatedAt: new Date().toISOString()
    }

    console.log('Generated manifest:', manifestData)
    toast.success('Manifest generated successfully')
  } catch (error) {
    console.error('Error generating manifest:', error)
    toast.error('Error generating manifest')
  } finally {
    showLoadingScreen.value = false
  }
}

const exportData = () => {
  if (applicants.value.length === 0) return

  try {
    const exportData = applicants.value.map(applicant => ({
      Name: applicant.name,
      UID: applicant.uid || '',
      CEAC: applicant.ceac || '',
      Person: applicant.person || '',
      Bin: currentBin.value || '',
      Consulate: consulate.value
    }))

    const csv = [
      Object.keys(exportData[0]).join(','),
      ...exportData.map(row => Object.values(row).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `manifest_${consulate.value}_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)

    toast.success('Data exported successfully')
  } catch (error) {
    console.error('Error exporting data:', error)
    toast.error('Error exporting data')
  }
}

const printManifest = async () => {
  if (applicants.value.length === 0 || !selectedPrinter.value) return

  showLoadingScreen.value = true
  try {
    const manifestContent = `
      MANIFEST - ${consulate.value}
      Generated: ${new Date().toLocaleString()}
      Bin: ${currentBin.value || 'N/A'}
      Total Applicants: ${applicants.value.length}

      ${applicants.value.map((applicant, index) =>
        `${index + 1}. ${applicant.name} - UID: ${applicant.uid || 'N/A'} - CEAC: ${applicant.ceac || 'N/A'}`
      ).join('\n')}
    `

    const base64Content = btoa(manifestContent)
    await printALabel(base64Content, 'txt', 'manifest')

    toast.success('Manifest sent to printer')
  } catch (error) {
    console.error('Error printing manifest:', error)
    toast.error('Error printing manifest')
  } finally {
    showLoadingScreen.value = false
  }
}

const clearAll = () => {
  applicants.value = []
  currentBin.value = null
  searchQuery.value = ''
  toast.info('All data cleared')
}

// Lifecycle
onMounted(() => {
  initScanner(onBarcodeScanned)
})

onUnmounted(() => {
  destroyScanner()
})
</script>
