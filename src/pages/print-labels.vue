<template>
  <div class="min-h-screen bg-background">
    <div class="">
      <Card class=" mb-3 p-3">
        <PageHeader title="Print Labels" description="View billing records and print labels" iconName="mdi-printer"
          :loading="loading" @refresh="loadBillingData" :showStatus="false" :showRefresh="false">
          <div class="flex gap-2">
            <Button variant="ghost" size="sm" @click="loadBillingData" :disabled="loading">
              <Icon name="refresh" size="16" :class="{ 'animate-spin': loading }" />
            </Button>
            <!-- <Button variant="ghost" size="sm" @click="showSettings = true">
              <Icon name="mdi-cog" size="16" />
            </Button> -->
          </div>
        </PageHeader>
      </Card>

      <!-- Filters Card -->
      <Card class="mb-3">
        <CardContent class="p-4">
          <div class="grid grid-cols-12 gap-4">
            <!-- Date Picker -->
            <div class="col-span-12 lg:col-span-2">
              <Label class="px-1 text-accent-background">Date</Label>
              <SimpleDatePicker v-model="date" label="Pick a Date" @change="loadBillingData" />
            </div>
            <!-- Product Prefix Multi-Select -->
            <div class="relative col-span-12 sm:col-span-12 lg:col-span-3 ">
              <Label class="px-1 text-accent-background">Product Prefix</Label>
              <div class="flex items-center gap-2">
                <Select v-model="productPrefixes" :options="prefixOptions" placeholder="Select products..." multiple
                  class="w-[100%]" className="pl-1" icon="shopping-cart" searchable />
                <!-- Favorites Button -->
                <Button variant="ghost" size="sm" @click="showFavoritesMenu = !showFavoritesMenu"
                  :class="hasFavoriteActive() ? 'text-warning' : ''">
                  <Icon :name="hasFavoriteActive() ? 'mdi-star' : 'mdi-star-outline'" size="20" />
                </Button>
              </div>

              <!-- Favorites Menu -->
              <div v-if="showFavoritesMenu"
                class="absolute top-full mt-2 right-0 z-50 bg-card border rounded-lg shadow-lg p-4 min-w-[300px]">
                <h4 class="font-semibold mb-2 text-accent-background">Favorite Groupings</h4>
                <div class="space-y-2 max-h-60 overflow-y-auto">
                  <div v-for="(favorite, index) in favoriteGroupings" :key="index"
                    class="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                    :class="{ 'bg-primary/10': favorite.isDefault }" @click="loadFavorite(favorite)">
                    <div class="flex items-center gap-2">
                      <Icon :name="favorite.isDefault ? 'mdi-star' : 'mdi-star-outline'" size="16"
                        @click.stop="setDefaultFavorite(index)" class="cursor-pointer"
                        :class="favorite.isDefault ? 'text-warning' : 'text-muted-foreground'" />
                      <span>{{ favorite.name }}</span>
                      <span class="text-xs text-muted-foreground">({{ favorite.prefixes.length }})</span>
                    </div>
                    <Button variant="ghost" size="xs" @click.stop="deleteFavorite(index)">
                      <Icon name="mdi-close" size="14" />
                    </Button>
                  </div>
                </div>
                <div class="mt-3 pt-3 border-t">
                  <div class="flex gap-2">
                    <Input v-model="newFavoriteName" placeholder="Save current selection as..."
                      @keyup.enter="saveFavorite" />
                    <Button size="sm" @click="saveFavorite"
                      :disabled="!newFavoriteName || productPrefixes.length === 0">
                      Save
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Consulate Filter -->
            <div v-if="consulates.length > 0" class="col-span-12 lg:col-span-2">
              <Label class="text-accent-background">Consulate</Label>
              <Select v-model="selectedConsulate" :options="consulateOptions" placeholder="All consulates" clearable
                className="pl-1" />
            </div>

            <!-- Redirect Status Toggle -->
            <div class="col-span-12 lg:col-span-2">
              <Label class="text-accent-background">Redirect Status</Label>
              <div class="flex gap-1">
                <Button :variant="'default'" size="sm" @click="redirectDisplay = 0" class="min-w-[100px]  relative">
                  All &nbsp; <div v-if="redirectDisplay === 0" class="flex-shrink-0 absolute  right-2">
                    <Icon name="check-square" size="20" />
                  </div>
                </Button>
                <Button :variant="'default'" size="sm" @click="redirectDisplay = 1" class="min-w-[120px] relative">
                  Redirects&nbsp; <div v-if="redirectDisplay === 1" class="flex-shrink-0 absolute  right-2">
                    <Icon name="check-square" size="20" />
                  </div>
                </Button>
                <Button :variant="'default'" size="sm" @click="redirectDisplay = 2" class="min-w-[140px] relative">
                  No Redirects&nbsp; <div v-if="redirectDisplay === 2" class="flex-shrink-0 absolute  right-2">
                    <Icon name="check-square" size="20" />
                  </div>
                </Button>

              </div>
            </div>


          </div>
        </CardContent>
      </Card>

      <!-- Printer Status (if JSPrintManager is active) -->
      <Card class="mb-6" v-if="jspmStatus">
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <Icon :name="jspmStatus ? 'mdi-check-circle' : 'mdi-alert-circle'" size="20"
                :class="jspmStatus ? 'text-green-600' : 'text-red-600'" />
              <div>
                <p class="text-sm text-muted-foreground">Printer Status</p>
                <p class="font-medium">
                  {{ jspmStatus ? 'Connected' : 'Disconnected' }}
                </p>
              </div>
            </div>

            <!-- Printer Selection -->
            <div class="flex items-center gap-3">
              <Select v-model="selectedPrinter" :options="printerOptions" placeholder="Select printer" class="w-64"
                :disabled="!jspmStatus || printers.length === 0" />
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Billing Records Table -->
      <Card>
        <CardHeader>
          <div class="flex items-center justify-between">
            <div>
              <CardTitle class="text-lg text-accent-background">Billing Records</CardTitle>
              <CardDescription>
                {{ export_records.length }} records found
                <span v-if="selected.length > 0"> • {{ selected.length }} selected</span>
              </CardDescription>
            </div>
            <div class="flex gap-2">
              <div class="flex  gap-2">
                <Button variant="default" size="sm" @click="downloadAsCsv" :disabled="export_records.length === 0">
                  <Icon name="mdi-download" size="16" class="mr-1" />
                  CSV
                </Button>
                <Button variant="default" size="sm" @click="download" :disabled="export_records.length === 0"
                  :loading="isDownloading.isPdfDownloading">
                  <Icon :name="isDownloading.isPdfDownloading ? 'refresh' : 'mdi-file-pdf-box'" size="16"
                    :class="{ 'animate-spin': isDownloading.isPdfDownloading }" class="mr-1" />
                    Download PDF
                </Button>
                <Button variant="default" size="sm" @click="print"
                  :disabled="export_records.length === 0 || !jspmStatus" :loading="loading">
                  <Icon :name="isDownloading.isPrinting ? 'refresh' : 'mdi-printer'" size="16"
                    :class="{ 'animate-spin': isDownloading.isPrinting }" class="mr-1" />
                    Print
                </Button>
              </div>
              <Button v-if="selected.length > 0" variant="ghost" size="sm" @click="selected = []">
                Clear Selection
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto pb-2">
            <HaloTableSkeleton v-if="loading" :rows="5" :columns="8" :animated="true" :shimmer="true"
              :show-header="false" :show-pagination="false" :selectable="true" />
            <table v-else-if="paginatedRecords.length > 0" class="w-full text-accent-background">
              <thead>
                <tr class="border-b">
                  <th class="text-left p-2 w-12">
                    <!-- <input type="checkbox" @change="toggleAllSelection"
                      :checked="selected.length === selectableRecords.length && selectableRecords.length > 0"
                      :indeterminate="selected.length > 0 && selected.length < selectableRecords.length"
                      class="appearance-none w-5 h-5 border border-gray-400 rounded-sm checked:bg-black checked:border-black indeterminate:bg-black indeterminate:border-black"
                    /> -->
                    <Checkbox :modelValue="selected.length === selectableRecords.length && selectableRecords.length > 0"
                      @change="toggleAllSelection" @click.stop size="small" />
                  </th>
                  <th class="text-left p-2">UUID</th>
                  <th class="text-left p-2">UID</th>
                  <th class="text-left p-2">Redirect</th>
                  <th class="text-left p-2">AWB</th>
                  <th class="text-left p-2">Consulate</th>
                  <th class="text-left p-2">Product</th>
                  <th class="text-left p-2">Loaded At</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in paginatedRecords" :key="item.key" class="border-b hover:bg-muted/50">
                  <td class="p-2 pl=0">
                    <!-- <input v-if="!hasBeenPrinted(item.uid)" type="checkbox" v-model="selected" :value="item" /> -->
                    <Checkbox v-if="!hasBeenPrinted(item.uid)" :modelValue="selected.includes(item)" :value="item"
                      @change="(checked) => toggleSelection(item, checked)" size="small" />
                  </td>
                  <td class="p-2 font-mono text-sm cursor-pointer hover:text-primary"
                    @click="copyToClipboard(item.uuid)">
                    {{ item.uuid }}
                  </td>
                  <td class="p-2 font-mono text-sm cursor-pointer hover:text-primary"
                    @click="copyToClipboard(item.uid)">
                    {{ item.uid }}
                  </td>
                  <td class="p-2">
                    <Badge :variant="item.isRedirect ? 'destructive' : 'secondary'">
                      {{ item.isRedirect ? 'Yes' : 'No' }}
                    </Badge>
                  </td>
                  <td class="p-2">{{ item.trackingNumber || '-' }}</td>
                  <td class="p-2">{{ item.consulate || '-' }}</td>
                  <td class="p-2">{{ item.product }}</td>
                  <td class="p-2 text-sm text-muted-foreground">
                    {{ item.loadedAt ? new Date(item.loadedAt).toLocaleString() : '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-else-if="paginatedRecords.length === 0" class="flex flex-col items-center justify-center py-12">
              <svg class="w-12 h-12 text-muted-foreground mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
              </svg>
              <p class="text-sm text-muted-foreground">
                {{ 'No data available' }}
              </p>
            </div>
          </div>

          <!-- Pagination -->
          <div class="mt-4 pt-4  flex items-center justify-between">
            <div class="text-sm text-muted-foreground">
              Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize,
              export_records.length) }} of {{ export_records.length }} records
            </div>
            <div class="flex gap-2">
              <Button variant="outline" size="sm" @click="currentPage--" :disabled="currentPage === 1">
                Previous
              </Button>
              <Button variant="outline" size="sm" @click="currentPage++" :disabled="currentPage >= totalPages">
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Settings Dialog -->
      <Dialog v-model="showSettings">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Print Settings</DialogTitle>
            <DialogDescription>
              Configure printer and label settings
            </DialogDescription>
          </DialogHeader>

          <div class="space-y-4">
            <div>
              <Label>JSPrintManager Port</Label>
              <Input v-model.number="port" type="number" placeholder="25443" />
            </div>

            <div>
              <Label>Default Printer</Label>
              <Select v-model="selectedPrinter" :options="printerOptions" placeholder="Select printer" />
            </div>

            <div class="flex items-center space-x-2">
              <Switch id="rotate" v-model="rotate" />
              <Label for="rotate">Rotate 90°</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" @click="showSettings = false">
              Cancel
            </Button>
            <Button @click="saveSettings">
              Save Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="floatingActions" />
    <div v-if="showFavoritesMenu" class="fixed inset-0 z-40" @click="showFavoritesMenu = false"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from '~/composables/useToast'
import { usePrintManager } from '~/composables/usePrintManager'
import { useBillingApi, useInvoicingApi } from '~/composables/api'
import { useGlobalFunctions } from '~/composables/useGlobalFunctions'
import HalLabelCreator from '~/utils/labels/hal_label_creator'
import ExpiringStorage from '~/utils/expiring-storage'
import { Buffer } from 'buffer'
import type { 
  BillingItem, 
  BillingDayData, 
  FavoriteGrouping, 
  ProductPrefixOption,
  RedirectDisplayMode,
  FloatingAction
} from '~/types/print-labels.types'

// Import components
// Components are auto-imported by Nuxt from ~/components/ui/

// Define page meta for layout
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const route = useRoute()
const toast = useToast()

// API Composables
const billingApi = useBillingApi()
const invoicingApi = useInvoicingApi()
const { $extractProductPrefixes } = useGlobalFunctions()

// Print Manager
const { 
  jspmStatus, 
  printers, 
  selectedPrinter,
  port,
  rotate,
  printALabel,
  onInit
} = usePrintManager()

// Storage
const expiringStorage = new ExpiringStorage()

// State
const loading = ref(false)
const isDownloading = ref({
  isPdfDownloading:false,
  isPrinting:false
})

const showSettings = ref(false)
const showFavoritesMenu = ref(false)

// Filter State
const date = ref(new Date().toISOString().substring(0, 10))
const productPrefixes = ref<string[]>([])
const selectedConsulate = ref<string | null>(null)
const redirectDisplay = ref<RedirectDisplayMode>(0) // 0=All, 1=Redirects only, 2=No redirects

// Data State
const original_items = ref<BillingDayData[]>([])
const export_records = ref<BillingItem[]>([])
const selected = ref<BillingItem[]>([])
const consulates = ref<string[]>([])
const prefixOptions = ref<ProductPrefixOption[]>([])

// Favorites State
const favoriteGroupings = ref<FavoriteGrouping[]>([])
const newFavoriteName = ref<string>('')

// Pagination State
const currentPage = ref(1)
const pageSize = ref(25)

// Computed
const printerOptions = computed(() => 
  printers.value.map(p => ({ label: p, value: p }))
)

const consulateOptions = computed(() => 
  consulates.value.map(c => ({ label: c, value: c }))
)

const selectableRecords = computed(() => 
  export_records.value.filter(item => !hasBeenPrinted(item.uid))
)

const totalPages = computed(() => 
  Math.ceil(export_records.value.length / pageSize.value)
)

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return export_records.value.slice(start, end)
})

const floatingActions = computed<FloatingAction[]>(() => [
  {
    icon: 'mdi-refresh',
    tooltip: 'Refresh',
    action: loadBillingData
  },
  {
    icon: 'mdi-printer',
    tooltip: 'Print Selected',
    action: print,
    disabled: !jspmStatus.value || selected.value.length === 0
  },
  {
    icon: 'mdi-download',
    tooltip: 'Download PDF',
    action: download,
    disabled: selected.value.length === 0
  },
  {
    icon: 'mdi-file-export',
    tooltip: 'Export CSV',
    action: downloadAsCsv,
    disabled: export_records.value.length === 0
  }
])

// Methods
const loadBillingData = async () => {
  loading.value = true
  try {
    const response = await billingApi.getBilling(date.value)
    original_items.value = response.data?.Items || []
    
    // Extract product prefixes
    if (original_items.value.length > 0) {
      prefixOptions.value = $extractProductPrefixes(original_items.value, true) as any[]
    }

    // Reset product prefixes selection when date changes to show all results
    productPrefixes.value = []

    await filterItems()
  } catch (error) {
    console.error('Error loading billing data:', error)
    toast.error('Failed to load billing data')
  } finally {
    loading.value = false
  }
}

const filterItems = async () => {
  export_records.value = []
  selected.value = []
  consulates.value = []
  const consulateSet = new Set<string>()
  
  if (!original_items.value || original_items.value.length === 0) return
  
  original_items.value.forEach((day) => {
    if (!day.by_product) return
    
    Object.keys(day.by_product).forEach((product) => {
      // Apply product filter
      const searchPrefixes = productPrefixes.value || []
      const matchesFilter = searchPrefixes.length === 0 || 
        searchPrefixes.includes(product) || 
        stringStartsWithAnyArrayElement(product, searchPrefixes)
      
      if (matchesFilter) {
        Object.keys(day.by_product[product]).forEach((key) => {
          const lineItem = day.by_product[product][key]
          
          // Collect consulates
          if (lineItem.consulate) {
            consulateSet.add(lineItem.consulate)
          }
          
          // Apply filters
          if (
            (!selectedConsulate.value || selectedConsulate.value === lineItem.consulate) &&
            passRedirectCheck(lineItem.isRedirect)
          ) {
            const obj = {
              product,
              uuid: lineItem.hkey,
              awb: key,
              createdAt: day.rkey,
              paidAt: lineItem.paidAt,
              uid: lineItem.uid,
              credit: lineItem.credit !== undefined ? lineItem.credit : true,
              isRedirect: lineItem.isRedirect || false,
              trackingNumber: lineItem.trackingNumber,
              consulate: lineItem.consulate,
              key: `${lineItem.hkey}-${lineItem.uid}`,
              loadedAt: lineItem.loadedAt,
            }
            
            export_records.value.push(obj)
          }
        })
      }
    })
  })
  
  // Update consulates list
  consulates.value = Array.from(consulateSet).sort()
  
  // Sort records by loadedAt
  export_records.value = export_records.value.sort((a, b) => {
    if (!a.loadedAt && b.loadedAt) return -1
    if (a.loadedAt && !b.loadedAt) return 1
    if (a.loadedAt && b.loadedAt) {
      return new Date(a.loadedAt).getTime() - new Date(b.loadedAt).getTime()
    }
    return 0
  })
  
  // Reset pagination
  currentPage.value = 1
}

const passRedirectCheck = (isRedirect: boolean) => {
  switch (redirectDisplay.value) {
    case 0: return true // Show all
    case 1: return isRedirect // Show only redirects
    case 2: return !isRedirect // Show only non-redirects
    default: return false
  }
}

const stringStartsWithAnyArrayElement = (string: string, array: string[]) => {
  if (!string || !array || array.length === 0) return false
  
  const lCaseString = string.toLowerCase()
  for (let i = 0; i < array.length; i++) {
    try {
      if (array[i] && lCaseString.startsWith(array[i].toLowerCase())) {
        return true
      }
    } catch (error) {
      // Ignore
    }
  }
  return false
}

const copyToClipboard = (value: string) => {
  navigator.clipboard.writeText(value)
  toast.success('Copied to clipboard')
}

const hasBeenPrinted = (uid: string) => {
  return expiringStorage.getItem(uid) !== null
}

const toggleAllSelection = (checked: boolean) => {
  if (checked) {
    selected.value = [...selectableRecords.value]
  } else {
    selected.value = []
  }
}

function toggleSelection(item: any, checked: boolean) {
  if (checked) {
    if (!selected.value.includes(item)) {
      selected.value = [...selected.value, item]
    }
  } else {
    selected.value = selected.value.filter(i => i !== item)
  }
}

const print = async () => {
  isDownloading.value.isPrinting = true
  
  const array = selected.value.length > 0 ? selected.value : export_records.value
  
  try {
    for (let index = 0; index < array.length; index++) {
      const element = array[index]
      
      // Mark as printed
      expiringStorage.setItem(element.uid, true)
      
      try {
        const response = await invoicingApi.doFindLabel(element.uuid, element.uid)
        
        if (response.data.labelBase64) {
          await printALabel(
            response.data.labelBase64,
            response.data.labelFormat,
            element.uid
          )
        } else {
          // Generate HAL label if no saved label
          const labelCreator = new HalLabelCreator('landscape')
          await labelCreator.addLabelFromElement(element)
          const blob = labelCreator.toBlob()
          await printALabel(blob, 'blobpdf', element.uid)
        }
      } catch (error) {
        console.error(`Error printing label for ${element.uid}:`, error)
      }
    }
    
    toast.success(`Printed ${array.length} labels`)
    selected.value = []
  } catch (error) {
    console.error('Print error:', error)
    toast.error('Failed to print labels')
  } finally {
    isDownloading.value.isPrinting = false
  }
}

const download = async () => {
  isDownloading.value.isPdfDownloading = true
  
  // Dynamic imports for PDF handling
  const jsPDF = (await import('jspdf')).jsPDF
  const PDFMerger = (await import('pdf-merger-js/browser')).default
  
  const merger = new PDFMerger()
  const array = selected.value.length > 0 ? selected.value : export_records.value
  
  try {
    for (let index = 0; index < array.length; index++) {
      const element = array[index]
      
      try {
        const response = await invoicingApi.doFindLabel(element.uuid, element.uid)
        
        let labelBuffer: ArrayBuffer
        
        if (response.data.labelBase64) {
          if (response.data.labelFormat && response.data.labelFormat.toLowerCase() !== 'pdf') {
            // Convert image to PDF
            const img = new Image()
            const buffer = await loadImageToPdf(response.data, img, jsPDF)
            labelBuffer = buffer
          } else {
            // Use PDF directly
            const buffer = Buffer.from(response.data.labelBase64, 'base64')
            labelBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
          }
        } else {
          // Generate HAL label
          const labelCreator = new HalLabelCreator('landscape')
          await labelCreator.addLabelFromElement(element)
          labelBuffer = labelCreator.toBlob()
        }
        
        if (labelBuffer) {
          await merger.add(labelBuffer)
        }
      } catch (error) {
        console.error(`Error processing label for ${element.uid}:`, error)
      }
    }
    // Save merged PDF
    const filename = `labels-${date.value}-${Array.isArray(productPrefixes.value) ? productPrefixes.value.join('-') : 'all'}.pdf`
    await merger.save(filename)
    
    toast.success(`Downloaded ${array.length} labels`)
    selected.value = []
  } catch (error) {
    console.error('Download error:', error)
    toast.error('Failed to download labels')
  } finally {
    isDownloading.value.isPdfDownloading = false
  }
}

const loadImageToPdf = async (data: { labelBase64: string; labelFormat: string }, elem: HTMLImageElement, jsPDF: any): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    elem.onload = () => {
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      const pageRatio = pageWidth / pageHeight
      const imgWidth = elem.width
      const imgHeight = elem.height
      const imgRatio = imgWidth / imgHeight
      
      if (imgRatio >= 1) {
        const wc = imgWidth / pageWidth
        if (imgRatio >= pageRatio) {
          doc.addImage(
            data.labelBase64,
            data.labelFormat,
            (pageWidth - imgHeight / wc) / 2,
            -(imgHeight / wc),
            pageHeight,
            imgHeight / wc,
            null,
            'NONE',
            -90
          )
        } else {
          const pi = pageRatio / imgRatio
          doc.addImage(
            data.labelBase64,
            data.labelFormat,
            (pageWidth - pageWidth / pi) / 2,
            0,
            pageWidth / pi,
            imgHeight / pi / wc,
            null,
            'NONE'
          )
        }
      } else {
        const wc = imgWidth / pageHeight
        if (1 / imgRatio > pageRatio) {
          const ip = 1 / imgRatio / pageRatio
          const margin = (pageHeight - imgHeight / ip / wc) / 4
          doc.addImage(
            data.labelBase64,
            data.labelFormat,
            (pageWidth - imgHeight / ip / wc) / 2,
            -(imgHeight / ip / wc + margin),
            pageHeight / ip,
            imgHeight / ip / wc,
            null,
            'NONE',
            -90
          )
        } else {
          doc.addImage(
            data.labelBase64,
            data.labelFormat,
            (pageWidth - imgHeight / wc) / 2,
            -(imgHeight / wc),
            pageHeight,
            imgHeight / wc,
            null,
            'NONE',
            180
          )
        }
      }
      
      resolve(Buffer.from(doc.output('arraybuffer')))
    }
    elem.onerror = reject
    elem.src = `data:image/${data.labelFormat};base64,${data.labelBase64}`
  })
}

const downloadAsCsv = () => {
  const array = selected.value.length > 0 ? selected.value : export_records.value
  
  if (array.length === 0) {
    toast.error('No data to export')
    return
  }
  
  // Convert to CSV
  const headers = ['UUID', 'UID', 'Product', 'AWB', 'Consulate', 'Redirect', 'Loaded At']
  const csvContent = [
    headers.join(','),
    ...array.map(item => [
      item.uuid,
      item.uid,
      item.product,
      item.trackingNumber || '',
      item.consulate || '',
      item.isRedirect ? 'Yes' : 'No',
      item.loadedAt || ''
    ].join(','))
  ].join('\n')
  
  // Download
  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `labels-${date.value}.csv`
  link.click()
  URL.revokeObjectURL(url)
  
  toast.success('CSV exported successfully')
}

// Favorites Methods
const loadFavoritesFromStorage = () => {
  try {
    const stored = localStorage.getItem('product_prefix_favorite_groupings')
    if (stored) {
      favoriteGroupings.value = JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error loading favorites:', error)
    favoriteGroupings.value = []
  }
}

const saveFavoritesToStorage = () => {
  try {
    localStorage.setItem('product_prefix_favorite_groupings', JSON.stringify(favoriteGroupings.value))
  } catch (error) {
    console.error('Error saving favorites:', error)
  }
}

const saveFavorite = () => {
  if (!newFavoriteName?.value || productPrefixes?.value?.length === 0) return
  
  const newFavorite = {
    name: newFavoriteName.value,
    prefixes: [...productPrefixes?.value],
    isDefault: favoriteGroupings.value.length === 0
  }
  
  favoriteGroupings.value.push(newFavorite)
  saveFavoritesToStorage()
  newFavoriteName.value = ''
  showFavoritesMenu.value = false
  toast.success('Favorite saved')
}

const loadFavorite = (favorite: FavoriteGrouping) => {
  productPrefixes.value = [...favorite.prefixes]
  showFavoritesMenu.value = false
  filterItems()
}

const deleteFavorite = (index: number) => {
  const wasDefault = favoriteGroupings.value[index].isDefault
  favoriteGroupings.value.splice(index, 1)
  
  if (wasDefault && favoriteGroupings.value.length > 0) {
    favoriteGroupings.value[0].isDefault = true
  }
  
  saveFavoritesToStorage()
  toast.success('Favorite deleted')
}

const setDefaultFavorite = (index: number) => {
  favoriteGroupings.value.forEach((fav, i) => {
    fav.isDefault = i === index
  })
  saveFavoritesToStorage()
}

const hasFavoriteActive = () => {
  if (!productPrefixes?.value || productPrefixes?.value?.length === 0) return false
  
  return favoriteGroupings.value.some(favorite => {
    if (favorite.prefixes.length !== productPrefixes?.value.length) return false
    return favorite.prefixes.every((prefix: string) => productPrefixes?.value.includes(prefix))
  })
}

const applyDefaultFavorite = () => {
  if (productPrefixes?.value && productPrefixes?.value.length > 0) return
  
  const defaultFavorite = favoriteGroupings.value.find(f => f.isDefault) || favoriteGroupings.value[0]
  if (defaultFavorite) {
    productPrefixes.value = [...defaultFavorite.prefixes]
  }
}

const saveSettings = () => {
  localStorage.setItem('printLabelSettings', JSON.stringify({
    port: port.value,
    selectedPrinter: selectedPrinter.value,
    rotate: rotate.value
  }))
  showSettings.value = false
  toast.success('Settings saved')
  
  // Reinitialize printer connection
  onInit()
}

// Watchers
watch(date, () => {
  loadBillingData()
})

watch(productPrefixes, (a,b) => {
  filterItems()
})

watch(selectedConsulate, () => {
  filterItems()
})

watch(redirectDisplay, () => {
  filterItems()
})

// Initialize
onMounted(() => {
  // Load favorites
  loadFavoritesFromStorage()
  
  // Load settings
  const settings = localStorage.getItem('printLabelSettings')
  if (settings) {
    try {
      const parsed = JSON.parse(settings)
      if (parsed.port) port.value = parsed.port
      if (parsed.selectedPrinter) selectedPrinter.value = parsed.selectedPrinter
      if (parsed.rotate !== undefined) rotate.value = parsed.rotate
    } catch (e) {
      console.error('Failed to parse settings:', e)
    }
  }
  
  // Initialize printer connection
  onInit()
  
  // Load billing data
  loadBillingData()
})
</script>

<style scoped>
/* Clean, minimal styling */
input[type="checkbox"]:indeterminate {
  opacity: 0.5;
}

.checkbox-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.checkbox-box:hover {
  transform: scale(1.05);
}

.checkbox-wrapper:has(.checkbox-input:focus) .checkbox-box {
  ring: 2px;
  ring-color: rgb(var(--primary) / 0.5);
  ring-offset: 2px;
}
</style>
