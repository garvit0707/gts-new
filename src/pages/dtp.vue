<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="DTP (Document Transfer Protocol)"
        description="Document transfer and processing management"
        iconName="mdi-package-variant"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="city && totalWaiting > 0" variant="default">
            {{ totalWaiting }} Available
          </Badge>
        </div>
      </PageHeader>
    </Card>

    <!-- Control Panel -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- City Selection -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            City
          </label>
          <Select
            v-model="city"
            :options="cityOptions"
            placeholder="Select city..."
          />
        </div>

        <!-- Search -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Search
          </label>
          <Input
            v-model="prefix"
            placeholder="Passport#, UID, HAL"
          />
        </div>

        <!-- Filter Toggle -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Filter
          </label>
          <div class="inline-flex rounded-md shadow-sm w-full" role="group">
            <Button
              @click="filterOption = 'all'"
              :variant="filterOption === 'all' ? 'default' : 'outline'"
              size="sm"
              class="flex-1 rounded-r-none"
            >
              All
            </Button>
            <Button
              @click="filterOption = 'today'"
              :variant="filterOption === 'today' ? 'default' : 'outline'"
              size="sm"
              class="flex-1 rounded-none -ml-px"
            >
              Today
            </Button>
            <Button
              @click="filterOption = 'rest'"
              :variant="filterOption === 'rest' ? 'default' : 'outline'"
              size="sm"
              class="flex-1 rounded-l-none -ml-px"
            >
              Rest
            </Button>
          </div>
        </div>

        <!-- Actions -->
        <div class="md:col-span-3 flex justify-end gap-2">
          <Button
            @click="refresh"
            variant="ghost"
            size="sm"
            class="h-9 w-9 p-0"
          >
            <Icon name="mdi-refresh" size="16" />
          </Button>
        </div>
      </div>

      <!-- Action Buttons Row -->
      <div class="mt-4 flex flex-wrap gap-2">
        <Button
          @click="deliverAll"
          :disabled="totalWaiting === 0"
          variant="default"
          size="sm"
        >
          <Icon name="mdi-truck-delivery" size="16" class="mr-2" />
          Deliver All
        </Button>

        <Menu v-if="city && totalWaiting > 0">
          <template #trigger>
            <Button variant="default" size="sm">
              <Icon name="mdi-printer" size="16" class="mr-2" />
              Print
              <Icon name="mdi-chevron-down" size="14" class="ml-2" />
            </Button>
          </template>
          <div class="p-1 bg-card border rounded-md shadow-lg">
            <button
              @click="print"
              class="flex w-full items-center gap-2 rounded px-3 py-2 text-sm hover:bg-muted"
            >
              <Icon name="mdi-file-pdf" size="16" />
              Print PDF
            </button>
            <button
              @click="printLabelsInPDF"
              class="flex w-full items-center gap-2 rounded px-3 py-2 text-sm hover:bg-muted"
            >
              <Icon name="mdi-barcode" size="16" />
              Print Labels
            </button>
          </div>
        </Menu>

        <Button
          v-if="items.length > 0"
          @click="exportToCSV"
          :disabled="totalWaiting === 0"
          variant="default"
          size="sm"
        >
          <Icon name="mdi-download" size="16" class="mr-2" />
          Export
        </Button>

        <Select
          v-if="printers.length > 0"
          v-model="selectedPrinter"
          :options="printers"
          placeholder="Printer"
          class="w-48"
        />

        <Button
          v-if="!isCountryDefined && isAdmin"
          @click="dialog = true"
          variant="default"
          size="sm"
          class="bg-amber-600 hover:bg-amber-700"
        >
          <Icon name="mdi-map" size="16" class="mr-2" />
          Set Country
        </Button>
      </div>
    </Card>

    <!-- Documents Grid -->
    <Card v-if="city" class="p-4">
      <div class="mb-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Icon name="mdi-package-variant" size="20" class="text-muted-foreground" />
          <h2 class="text-lg font-semibold">Documents for {{ city }}</h2>
        </div>
        <Badge v-if="filteredItems.length > 0" variant="default">
          {{ filteredItems.length }} items
        </Badge>
      </div>

      <div v-if="filteredItems.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <dtp-card
          v-for="(item, i) in filteredItems"
          :key="i"
          :hal="item"
          :city="city"
          :atlas360="isAtlas360"
          @removed="removeItem(item)"
        />
      </div>

      <div v-else class="flex flex-col items-center justify-center py-12 text-center space-y-3">
        <Icon name="mdi-package-variant-closed" size="64" class="text-muted-foreground" />
        <h3 class="text-lg font-semibold">No documents found</h3>
        <p class="text-sm text-muted-foreground">
          No DTP documents available for the selected filters.
        </p>
      </div>
    </Card>

    <!-- Welcome State -->
    <Card v-else class="p-8">
      <div class="flex flex-col items-center justify-center text-center space-y-3">
        <Icon name="mdi-package-variant" size="64" class="text-primary" />
        <h3 class="text-lg font-semibold">Select a City</h3>
        <p class="text-sm text-muted-foreground">
          Choose a city from the dropdown to view DTP documents.
        </p>
      </div>
    </Card>

    <!-- Set Country Dialog -->
    <Dialog v-model:open="dialog">
      <div class="max-w-md mx-auto bg-card rounded-lg border">
        <div class="p-4 border-b">
          <h3 class="text-lg font-semibold">Set Country</h3>
        </div>
        <div class="p-6">
          <div class="space-y-2">
            <label for="country-name" class="text-sm font-medium text-neutral-800">
              Country Name
            </label>
            <Input
              id="country-name"
              v-model="countryName"
              placeholder="Enter country name"
            />
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 p-4 border-t">
          <Button @click="dialog = false" variant="ghost">
            Cancel
          </Button>
          <Button @click="updateCountryAndClose" variant="default">
            Save
          </Button>
        </div>
      </div>
    </Dialog>

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useToast } from '~/composables/useToast'
import { useRoute } from 'vue-router'
import { usePrintManager } from '~/composables/usePrintManager'
import { useUtilApi, useAtlasApi, useInvoicingApi, useConfigurationApi } from '~/composables/api'
import { useAuthStore } from '~/stores/auth'
import { exportToCSV as exportUtil } from '~/utils/csv'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import Dialog from '~/components/ui/Dialog.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import Menu from '~/components/ui/Menu.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'
import DtpCard from '~/components/widgets/card/DtpCard.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// PDF generation libraries (client-side only)
let jsPDF: any = null
let autoTable: any = null
let JsBarcode: any = null

// Types
interface DtpItem {
  trackingNumber: string
  passportNumber?: string
  uid: string
  name1: string
  createdAt: string
  iwpInfo?: {
    ds160?: string
  }
  ds160?: string
}

interface CityData {
  [key: string]: DtpItem[]
}

// Composables
const toast = useToast()
const route = useRoute()
const { doLoadDtp } = useUtilApi()
const { doMarkDocumentTracker } = useAtlasApi()
const { doUpdateHALDocument } = useInvoicingApi()
const { updateCountryName } = useConfigurationApi()
const authStore = useAuthStore()
const { jspmStatus, printers, selectedPrinter, printALabel } = usePrintManager()

// State
const filterOption = ref('all')
const prefix = ref('')
const dialog = ref(false)
const countryName = ref('')
const items = ref<DtpItem[]>([])
const itemsByCity = ref<CityData>({})
const cityOptions = ref<string[]>([])
const city = ref('')
const atlas360ByCity = ref<Record<string, boolean>>({})
const isAtlas360 = ref(false)
const hasCountryDefined = ref<Record<string, boolean>>({})
const isCountryDefined = ref(true)

// Computed
const isAdmin = computed(() => {
  const userGroups = authStore.user?.['cognito:groups'] || []
  return userGroups.includes('admin')
})

const totalWaiting = computed(() => filteredItems.value.length)

const filteredItems = computed(() => {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  return items.value.filter((item) => {
    const itemDate = new Date(item.createdAt)

    if (filterOption.value === 'all') {
      return true
    } else if (filterOption.value === 'today') {
      return itemDate >= startOfToday && itemDate <= now
    } else if (filterOption.value === 'rest') {
      return itemDate < startOfToday
    }
    return true
  })
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-truck-delivery',
    title: 'Deliver All',
    handler: () => deliverAll(),
    enabled: totalWaiting.value > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export CSV',
    handler: () => exportToCSV(),
    enabled: items.value.length > 0 && totalWaiting.value > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => refresh(),
    enabled: true,
    variant: 'secondary'
  }
])

// Methods
const init = async () => {
  try {
    const results = await doLoadDtp()

    cityOptions.value = []
    itemsByCity.value = {}

    if (results && results.data) {
      results.data.forEach((element: any) => {
        const cityName = element.rkey

        if (!cityOptions.value.includes(cityName)) {
          cityOptions.value.push(cityName)
        }

        atlas360ByCity.value[cityName] = element.atlas360
        itemsByCity.value[cityName] = []
        hasCountryDefined.value[cityName] = element.country !== undefined

        for (const key in element) {
          if (key.startsWith('DTP') || key.startsWith('HAL')) {
            itemsByCity.value[cityName].push(element[key])
          }
        }

        itemsByCity.value[cityName].sort((a, b) =>
          a.createdAt > b.createdAt ? 1 : -1
        )
      })
    }
  } catch (error) {
    console.error('Error loading DTP data:', error)
    toast.error('Failed to load DTP data')
  }
}

const refresh = async () => {
  const currentCity = city.value
  city.value = ''
  await init()
  city.value = currentCity
  toast.success('Data refreshed')
}

const filterExport = () => {
  return filteredItems.value.map(({ iwpInfo, ...rest }) => rest)
}

const exportToCSV = () => {
  const data = filterExport()
  exportUtil(data, 'dtp')
  toast.success('Data exported successfully')
}

const deliverAll = async () => {
  const ourItems: DtpItem[] = [...filteredItems.value]

  for (const element of ourItems) {
    let newStatus = 'Delivered To Post'

    if (element.trackingNumber.startsWith('HAL')) {
      newStatus = 'Returned to Post'
    }

    const promises = [
      doMarkDocumentTracker(
        element.trackingNumber,
        element.uid,
        newStatus,
        isAtlas360.value
      ),
      doUpdateHALDocument('dtp', city.value, element.trackingNumber)
    ]

    removeItem(element)
    await Promise.all(promises)
  }

  toast.success(`Delivered ${ourItems.length} documents`)
}

const removeItem = (dtp: DtpItem) => {
  const packages = itemsByCity.value[city.value]
  const index = packages.findIndex(pkg => pkg.trackingNumber === dtp.trackingNumber)

  if (index !== -1) {
    packages.splice(index, 1)
  }

  items.value = itemsByCity.value[city.value]
  prefix.value = ''
}

const print = () => {
  if (!process.client || !jsPDF || !autoTable || !JsBarcode) {
    toast.error('PDF generation libraries not loaded')
    return
  }

  printLabels()
  printPDF()
  toast.success('Printing documents...')
}

const printLabels = () => {
  if (!jsPDF || !JsBarcode) return

  let anyLabelsToPrint = false
  const doc = new jsPDF()
  const canvas = document.createElement('canvas')

  filteredItems.value.forEach((element, index) => {
    if (!element.iwpInfo) return

    anyLabelsToPrint = true
    if (index !== 0) doc.addPage()

    let yStart = 0

    doc.text(element.name1, 10, (yStart += 10))
    if (element.passportNumber) {
      doc.text(element.passportNumber, 10, (yStart += 10))
    }

    JsBarcode(canvas, element.uid, { format: 'CODE128', height: 40 })
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, (yStart += 5))

    const ds160 = element.ds160 || element.iwpInfo?.ds160
    if (ds160) {
      JsBarcode(canvas, ds160, { format: 'CODE128', height: 40 })
      doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, (yStart += 20))
    }

    doc.text(element.name1, 10, (yStart += 40))
    doc.text(element.passportNumber || '', 10, (yStart += 10))
    JsBarcode(canvas, element.uid, { format: 'CODE128', height: 40 })
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, (yStart += 5))

    if (element.iwpInfo?.ds160) {
      JsBarcode(canvas, element.iwpInfo.ds160, { format: 'CODE128', height: 40 })
      doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, (yStart += 20))
    }
  })

  if (anyLabelsToPrint) {
    printALabel(doc.output('blob'), 'blobpdf', 'iwpLabels')
  }
}

const printPDF = () => {
  if (!jsPDF || !autoTable) return

  const doc = new jsPDF()

  autoTable(doc, {
    head: [['Location', 'Count', 'Date']],
    body: [[city.value, filteredItems.value.length, new Date().toISOString()]]
  })

  const body = filteredItems.value.map((hal) => {
    const ds160 = hal.ds160 || hal.iwpInfo?.ds160 || ''
    return [hal.name1, hal.trackingNumber, ds160, hal.uid, hal.createdAt]
  })

  autoTable(doc, {
    head: [['Name', 'HAL', 'CEAC', 'UID', 'Created At']],
    body
  })

  const now = new Date()
  const nowStr = `${now.getFullYear()}${now.getMonth()}${now.getDate()}${now.getHours()}${now.getMinutes()}${now.getSeconds()}`

  doc.save(`${city.value}-dtp-${nowStr}.pdf`)
  doc.autoPrint()
}

const printLabelsInPDF = () => {
  if (!jsPDF || !JsBarcode) {
    toast.error('PDF generation libraries not loaded')
    return
  }

  let format: [number, number] = [100, 162]

  if (route.query.format) {
    const formatString = route.query.format as string
    const [width, height] = formatString.split(',')
    if (width && height) {
      format = [Number(width), Number(height)]
    }
  }

  const doc = new jsPDF({
    orientation: 'l',
    unit: 'mm',
    format
  })
  const canvas = document.createElement('canvas')

  filteredItems.value.forEach((element, index) => {
    if (index !== 0) doc.addPage()

    let yStart = 20

    doc.setFontSize(12)
    doc.text(`Name: ${element.name1}`, 10, yStart)

    if (element.passportNumber) {
      yStart += 10
      doc.text(`Passport Number: ${element.passportNumber}`, 10, yStart)
    }
    yStart += 10

    JsBarcode(canvas, element.uid, { format: 'CODE128', height: 20 })
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, yStart)

    const ds160 = element.ds160 || element.iwpInfo?.ds160

    if (ds160) {
      yStart += 25
      JsBarcode(canvas, ds160, { format: 'CODE128', height: 20 })
      doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, yStart)
    }
  })

  const now = new Date()
  const nowStr = `${now.getFullYear()}${now.getMonth()}${now.getDate()}${now.getHours()}${now.getMinutes()}${now.getSeconds()}`

  doc.save(`${city.value}-labels-${nowStr}.pdf`)
  toast.success('Labels generated successfully')
}

const updateCountryAndClose = async () => {
  if (countryName.value.trim()) {
    try {
      await updateCountryName({
        rkey: city.value,
        country: countryName.value.toLowerCase(),
        hkey: 'dtp'
      })
      dialog.value = false
      countryName.value = ''
      toast.success('Country updated successfully')
    } catch (error) {
      console.error('Error updating country name:', error)
      toast.error('Failed to update country')
    }
  }
}

// Watchers
watch(prefix, async (val) => {
  if (val !== '') {
    const newItems: DtpItem[] = []
    items.value.forEach((element) => {
      if (
        element.trackingNumber?.includes(val) ||
        element.passportNumber?.startsWith(val) ||
        element.uid?.startsWith(val)
      ) {
        newItems.push(element)
      }
    })
    items.value = newItems
  } else {
    items.value = itemsByCity.value[city.value]
  }
})

watch(city, async (val) => {
  isAtlas360.value = atlas360ByCity.value[val] || false
  items.value = itemsByCity.value[val] || []
  isCountryDefined.value = hasCountryDefined.value[val]
})

// Lifecycle
onMounted(async () => {
  if (process.client) {
    try {
      const [jsPDFModule, autoTableModule, barcodeModule] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
        import('jsbarcode')
      ])

      jsPDF = jsPDFModule.jsPDF
      autoTable = autoTableModule.default
      JsBarcode = barcodeModule.default
    } catch (error) {
      console.warn('PDF generation libraries not available:', error)
    }
  }

  init()
})
</script>
