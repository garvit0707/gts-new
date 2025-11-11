<template>
  <div v-if="route.query.consulate" id="pageTable" class="min-h-screen bg-background">
    <!-- Statistics and Labels to Print Section -->
    <Card v-if="((total_applicants > 0 && !loadingApplicants) || hasLabelsToPrint) && labelsToPrint()?.length >0"
      class="p-3 mb-3">
      <div class="mb-4">
        <h4 class="text-lg font-semibold text-accent-background">
          {{ processedApplicantCount }} of {{ total_applicants }} applicants processed
        </h4>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="border-b">
              <th class="text-left py-2 px-4 font-medium text-accent-background">Product Code</th>
              <th class="text-left py-2 px-4 font-medium text-accent-background">Size</th>
              <th class="text-right py-2 px-4 font-medium text-accent-background">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in labelsToPrint()" :key="item.productCode" class="border-b hover:bg-muted/50">
              <td class="py-2 px-4 text-accent-background">{{ item.productCode }}</td>
              <td class="py-2 px-4 text-accent-background">{{ item.size }}</td>
              <td class="py-2 px-4 text-right">
                <Button variant="ghost" size="sm" @click="doPrint(item.productCode)" class="mr-2">
                  <Icon name="mdi-printer" size="16" />
                </Button>
                <Button variant="ghost" size="sm" @click="clearLabels(item.productCode)">
                  <Icon name="mdi-delete" size="16" />
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>

    <!-- Main Content Section -->
    <Card class="p-3 mb-3">
      <PageHeader :title="`Sorting documents for ${consulate}`" iconName="mdi-file-document-check-outline"
        description="Process and sort documents for applicants">
        <div class="flex gap-2 items-center">

          <Button variant="default" size="default" @click.stop="initialize()" class="text-md leading-none"
            :disabled="loadingApplicants">
            <Icon name="refresh" size="16" class="mr-2" :class="{ 'animate-spin': loadingApplicants }" />
            Load Batch
          </Button>
          <Button variant="default" size="default" v-if="printers.length !== 0">
            <select v-model="selectedPrinter" class="px-3 py-1 border border-input rounded-md bg-background text-sm">
              <option v-for="printer in printers" :key="printer" :value="printer">{{ printer }}</option>
            </select>
          </Button>
        </div>
      </PageHeader>
    </Card>

    <Card v-if="!loadingApplicants && total_applicants > 0" class="flex gap-3 items-center justify-between mb-3 p-3">
      <div class="relative">
        <Chip v-if="(total_applicants > 0 && !loadingApplicants) || hasLabelsToPrint" variant="outline" size="small"
          class="text-md leading-none flex items-center gap-2 cursor-pointer"
          @click="showPrefixesDropdown = !showPrefixesDropdown">
          <Icon name="mdi-account-group" size="16" class="mb-1" />
          <span class="text-xs p-1">
            {{ processedApplicantCount }} of {{ total_applicants }} applicants processed</span>
          <Icon :name="!showPrefixesDropdown ? 'mdi-chevron-down' : 'mdi-chevron-up'
            " size="16" class="" />

        </Chip>
        <div v-if="showPrefixesDropdown"
          class="absolute z-50 mt-1 max-h-[400px] w-64 overflow-auto border bg-transparent shadow-lg rounded-lg bg-background ">
          <div class="flex gap-2 p-2 border-b bg-card justify-start bg-background">
            <div class="bg-primary text-accent-foreground p-1 rounded-lg text-sm flex items-center">
              <input type="radio" name="type" id="uuid" value="uuid" v-model="selectedType" class="mr-1"><span class="font-medium">UUID</span>
            </div>
            <div class="bg-primary text-accent-foreground p-1 rounded-lg text-sm flex items-center">
              <input type="radio" name="type" id="DS160" value="ds160" v-model="selectedType" class="mr-1"><span class="font-medium">DS160</span>
            </div>
          </div>
          <ul class="bg-background text-accent-background rounded-lg mt-[-2px]">
            <li v-for="prefix in allApplicants" :key="prefix.applicant.Id"
              class="cursor-pointer m-1 mb-0 flex justify-between px-2 py-1 hover:bg-primary hover:text-accent-foreground hover:rounded-lg border-b"
              @click="selectPrefix(prefix.applicant.Id)"
              :class="!prefixes[prefix.applicant.Id].available ? 'bg-red-500 text-accent-foreground rounded-lg' : ''">
              <span class="text-sm">{{ selectedType === "uuid" ? prefix.applicant.Id : prefix.applicant.DS_160_Confirmation_Number__c }}</span>
              <Icon v-if="!prefixes[prefix.applicant.Id].available" name="mdi-cancel" size="16" class="mb-1" />
            </li>
          </ul>
        </div>

      </div>
      <div v-if="showPrefixesDropdown" class="absolute inset-0 bg-transparent " @click="showPrefixesDropdown = false">
      </div>

      <div class="flex gap-2 items-center justify-center">
        <Button @click="doPrevious" class="leading-none w-6" size="sm" v-if="currentApplicant > 1"
          :variant="currentApplicant > 1 ? 'default' : 'outline'" :disabled="currentApplicant <= 1">
          <Icon name="mdi-arrow-left-bold pt-[1px]" size="12" />
        </Button>
        <Chip v-if="currentPrefix.length > 0" variant="default" size="small"
          class="text-md leading-none flex items-center gap-2">
          <Icon name="mdi-account-group" size="16" class="mb-1" />
          <span class="text-xs p-1">
            Looking for {{ currentPrefix }}</span>
        </Chip>
        <Button @click="doNext" class="leading-none w-6" size="sm" v-if="currentApplicant < total_applicants"
          :variant="currentApplicant < total_applicants ? 'default' : 'outline'"
          :disabled="currentApplicant >= total_applicants">
          <Icon name="mdi-arrow-right-bold pt-[1px]" size="12" />
        </Button>
      </div>

    </Card>
    <!-- Applicant Processing Section -->
    <Card v-if="applicant" class="p-3 mb-3">
      <div class="flex justify-between border-b">
        <div>
          <div class="flex gap-3 items-center">
            <h3 class="text-lg text-accent-background">{{ applicant ? `${applicant?.FirstName} ${applicant?.LastName} `
              : "" }}</h3>
            <Chip v-if="applicant" size="small" variant="default"
              class="mr-2 leading-none rounded text-accent-foreground">
              {{ applicant ? `UID: ${applicant?.Id}` : "" }}
            </Chip>
          </div>
        </div>
        <Chip variant="outline" v-if="daysOld !== null" class="text-[12px] text-muted-foreground ml-2 mb-2 rounded-lg">
          Record Is {{ daysOld }} Days
          Old</Chip>
      </div>

      <!-- Toggle Tab and Info -->
      <div class="flex justify-between items-center mt-2">
        <nav class="-mb-px flex space-x-8">
          <button @click="tab = 0"
            :class="['py-1 px-1 border-b-2 font-medium text-sm', tab === 0 ? 'border-primary text-primary' : 'border-transparent text-accent-background hover:text-gray-700 hover:border-gray-300']">
            Courier
          </button>
          <button @click="tab = 1"
            :class="['py-1 px-1 border-b-2 font-medium text-sm', tab === 1 ? 'border-primary text-primary' : 'border-transparent text-accent-background hover:text-gray-700 hover:border-gray-300']">
            History
          </button>
        </nav>
        <div class="flex items-center space-x-4">
          <!-- Premium Paid Service -->
          <div v-if="deliveryType === 'premium_paid'" class="flex items-center space-x-2">
            <span
              class="border border-primary inline-flex items-center px-3 py-1 rounded-full text-sm font-medium  text-accent-background">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Premium Courier Service (Paid)
            </span>
            <span v-if="db_record?.cart?.internal_code"
              class="border border-primary inline-flex items-center px-3 py-1 rounded-full text-sm font-medium  text-accent-background">
              {{ db_record?.cart?.internal_code || '' }}
            </span>
          </div>

          <!-- COD Service -->
          <div v-else-if="deliveryType === 'premium_cod'" class="flex items-center space-x-2">
            <span
              class="border border-primary inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-accent-background">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" />
              </svg>
              Premium Courier Service (COD)
            </span>
            <span v-if="applicant?.productId"
              class="border border-primary inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-accent-background">
              {{ applicant?.productId || '' }}
            </span>
          </div>

          <!-- Free Collection -->
          <div v-else class="flex items-center space-x-2">
            <span
              class="border border-primary inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-accent-background">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              HAL Collection (Free)
            </span>
            <span
              class="border border-primary inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-accent-background">
              {{ applicant?.Document_Delivery_Option__c ? applicant?.Document_Delivery_Option__c : "" }}
              {{ applicant?.Document_Delivery_Location__r?.Name ? applicant?.Document_Delivery_Location__r?.Name : '' }}
            </span>
          </div>

        </div>
      </div>

      <div v-if="tab === 0">
        <SkipForm v-if="isHaloOnly && applicant?.Document_Delivery_Option__c != 'Pick Up'" :applicant="applicant" auto
          @skip="doNext()" />
        <ShipmentForm v-else :applicant="applicant" :db_record="db_record" :premium_applicant="premium_applicant"
          :disabled="disable_component" :consulate="Array.isArray(consulate) ? consulate[0] : consulate" :auto="auto"
          :createNow="createNow" :country="Array.isArray(country) ? country[0] : (country || '')"
          @create="generateLabelOveride" @convertToHAL="handleConvertToHAL" @showMessage="handleShowMessage"
          @updateApplicant="updateApplicant" />
      </div>
      <ApplicantHistoryCard v-if="tab === 1" :parsed-items="parsedItems" />
    </Card>

    <!-- Loading Dialog -->
    <LoadingDialog :model-value="showLoadingScreen || isLoading" :message="'Please wait while loading Applicant'" />

    <!-- Existing AWB Dialog -->
    <div v-if="applicantAlreadyHasAWB" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black bg-opacity-50" @click="applicantAlreadyHasAWB = false"></div>
      <Card class="bg-card max-w-md w-full mx-4 z-51">
        <div class="p-6">
          <h3 class="text-lg font-semibold mb-4 text-accent-background">Applicant already has an AWB created today</h3>
          <p class="text-muted-foreground mb-6">
            If you want to update Atlas with the tracking number
            {{ existingTrackingNumber }}, please press the Update Atlas button.
          </p>
          <div class="flex justify-end space-x-3">
            <Button variant="outline" @click="applicantAlreadyHasAWB = false">
              Ignore
            </Button>
            <Button variant="default" :loading="updatingAtlas" :disabled="updatingAtlas" @click="updateAtlas">
              Update Atlas
            </Button>
          </div>
        </div>
      </Card>
    </div>

    <!-- Settings FAB -->
    <Button variant="default" size="sm"
      class="fixed bottom-20 right-6 z-40 rounded-full w-12 h-12 p-0 shadow-lg leading-none"
      @click="openConfigSettings">
      <Icon name="mdi-cog" size="20" />
    </Button>

    <!-- Logs FAB -->
    <Button variant="default" size="sm"
      class="fixed bottom-6 right-6 z-40 rounded-full w-12 h-12 p-0 shadow-lg leading-none" @click="openLogs">
      <Icon name="mdi-history" size="20" />
    </Button>

    <!-- Settings Navigation Drawer -->
    <div v-if="rightDrawer" class="fixed inset-0 z-50">
      <div class="absolute inset-0 bg-black bg-opacity-50" @click="rightDrawer = false"></div>
      <div class="absolute right-0 top-0 h-full w-96 bg-card shadow-xl overflow-y-auto">
        <ConfigurationSettings />
      </div>
    </div>

    <!-- Logs Navigation Drawer -->
    <div v-if="rightLogsDrawer" class="fixed inset-0 z-50">
      <div class="absolute inset-0 bg-black bg-opacity-50" @click="rightLogsDrawer = false"></div>
      <div class="absolute right-0 top-0 h-full w-[700px] bg-background shadow-xl overflow-y-auto">
        <PrintLogs :logs="logs" />
      </div>
    </div>
  </div>
  <div v-else id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Select a Consulate for Sorting documents`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants"></PageHeader>
    </Card>
    <Card class="p-3">
      <ConsulateSelector :isDirect="true" />
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import * as DBService from '~/services/indexedDBService'
import HalLabelCreator from '~/utils/labels/hal_label_creator'

// Composables
import { useProcessPassportsBase } from '~/composables/useProcessPassportsBase'
import { usePrintManager } from '~/composables/usePrintManager'
import { useBinManager } from '~/composables/useBinManager'
import { useNotification } from '~/composables/useNotification'
import { useBarcodeScanner } from '~/composables/useBarcodeScanner'
import { useAtlasApi} from '~/composables/api'
import { usePromiseQueue } from '~/composables/usePromiseQueue'

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import ShipmentForm from '~/components/widgets/form/ShipmentForm.vue'
import SkipForm from '~/components/widgets/form/SkipForm.vue'
import ConfigurationSettings from '~/components/ConfigurationSettings.vue'
import PrintLogs from '~/components/Logs.vue'
import ApplicantHistoryCard from '~/components/widgets/ApplicantHistoryCard.vue'
import LoadingDialog from '~/components/batch/LoadingDialog.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Route
const route = useRoute()

// Composables
const {
  // State
  applicant,
  dbRecord: db_record,
  premiumApplicant: premium_applicant,
  parsedItems,
  parsedPrimaryApplicantItems,
  parsedOtherApplicantItems,
  primaryApplicant: primary_applicant,
  otherApplicants: other_applicants,
  disableComponent: disable_component,
  applicantLoaded,
  ignoreApplicantChanged,
  // Computed
  isHaloOnly,
  country,
  isInboundBatch,
  isAtlas360,
  consulate,
  batch_id,
  sort_by,
  no_legacy,
  ignore_atlas_status,
  skip_unpaid,
  email_unpaid,
  update_atlas,
  auto,
  product_prefix,
  createNow,
  isAcs,
  isUsa,
  config,
  // Methods
  // generateLabel and handlePrintNow are not available from the composable, will define locally
} = useProcessPassportsBase()

const { generateLabel: generateLabelComposable } = useGenerateLabel()
const { printALabel, printers, selectedPrinter, onInit } = usePrintManager()
const { setBin, setDivider, scan } = useBinManager()
const { init: initBarcodeScanner, destroy: destroyBarcodeScanner } = useBarcodeScanner()
const {
  doGenerateDocumentTracker: apiDoGenerateDocumentTracker,
  doProcessBatch: apiDoProcessBatch,
  doSearchInAtlas: apiDoSearchInAtlas
} = useAtlasApi()

// Local state
const { enqueue: enqueuePromise } = usePromiseQueue()
const rightDrawer = ref(false)
const rightLogsDrawer = ref(false)
const hasLabelsToPrint = ref(false)

// Additional reactive refs for UI state
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(6000)
const tab = ref(0)
const applicantAlreadyHasAWB = ref(false)
const existingTrackingNumber = ref(null)
const isLoading = ref(false)
const isPrintHal = ref(false)
const isPrintPremium = ref(false)
const labelsByCode = ref<Record<string, any[]>>({})
const labels = ref<any[]>([])
const halCount = ref(0)
const halIncremented = ref(false)
const premiumCount = ref(0)
const premiumIncremented = ref(false)
const showLoadingScreen = ref(false)
const concurrentMax = ref(5)
const loadingApplicants = ref(false)
const errorCount = ref(0)
const processedApplicantCount = ref(0)
const preloadedApplicants = ref<Record<string, any>>({})
const applicantsByUid = ref<any[]>([])
const applicantsByPasport = ref<any[]>([])
const preloadedApplicantCount = ref(0)
const updatingAtlas = ref(false)
const currentApplicant = ref(0)
const allApplicants = ref<any[]>([])
const currentPrefix = ref('')
const prefixes = ref<Record<string, any>>({})
const showPrefixesDropdown = ref(false)
const selectedType = ref('uuid')

const availablePrefixes = computed(() => {
  return Object.keys(prefixes.value).filter(key => prefixes.value[key] !== false)
})

const filteredPrefixes = computed(() => {
  const keys = Object.keys(prefixes.value)
  return keys.filter(key => prefixes.value[key].type === selectedType.value && prefixes.value[key].available)
})

const selectPrefix = (prefix: string) => {
  currentPrefix.value = prefix
  showPrefixesDropdown.value = false
}
const logs = ref<any[]>([])
const daysOld = ref<number | null>(null)
const todaysDate = new Date()

// Table headers
const headers = ref([
  {
    text: 'Product Code',
    align: 'left',
    sortable: false,
    value: 'productCode'
  },
  {
    text: 'Size',
    align: 'left',
    value: 'size',
    sortable: false
  }
])

// Computed
const isPrint = computed(() => isPrintHal.value || isPrintPremium.value)
const total_applicants = computed(() => allApplicants.value.length)
const all_applicants_preloaded = computed(() =>
  total_applicants.value > 0 && preloadedApplicantCount.value === total_applicants.value
)

// Methods
const openConfigSettings = () => {
  window.scrollTo(0, 0)
  rightDrawer.value = !rightDrawer.value
}

const openLogs = async () => {
  logs.value = await DBService.getAll('logs')
  window.scrollTo(0, 0)
  rightLogsDrawer.value = !rightLogsDrawer.value
}

// Barcode scanning callback
const onBarcodeScanned = (barcode: string) => {
  // 3 possibilities here
  // scanning a bin
  if (barcode.startsWith('BIN')) {
    setBin(barcode)
  } else if (barcode.startsWith('DIV')) {
    // scanning a divider
    setDivider(barcode)
  } else {
    // scanning a passport number or a uid
    currentPrefix.value = barcode
  }
}

const labelsToPrint = () => {
  const keys = Object.keys(labelsByCode.value)
  const result: Array<{ productCode: string; size: number }> = []
  keys.forEach((element) => {
    result.push({
      productCode: element,
      size: labelsByCode.value[element].length
    })
  })

  return result
}

const clearLabels = async (productCode: string) => {
  await DBService.deleteFromSequentialStore('applicants', productCode)
  labelsByCode.value[productCode] = []
  labelsByCode.value = { ...labelsByCode.value } // Force reactivity
}

const doPrint = async (productCode: string) => {
  const applicants = labelsByCode.value[productCode]
  const length = applicants.length

  const hasLabel = applicants[0].label.labelFormat
  if (!hasLabel) {
    // Generate HAL labels
    for (let index = 0; index < length; index++) {
      const applicant = applicants[index]
      log({
        uid: applicant.UID__c,
        message: `doPrint, HAL for ${applicant.UID__c}`
      })

      const halLabel = applicant.label
      if (halLabel && halLabel.trackingNumber) {
        const labelCreator = new HalLabelCreator('landscape')
        labelCreator.addLabelFromElement({ ...halLabel, ...applicant })
        printALabel(labelCreator.toBlob(), 'blobpdf', 'generated')
      }
    }
  } else {
    // Print premium labels
    for (let index = 0; index < length; index++) {
      const applicant = applicants[index]
      const label = applicant.label
      log({
        uid: applicant.UID__c,
        message: `doPrint, label for ${applicant.UID__c}`
      })

      if (label) {
        printALabel(
          label.labelBase64,
          label.labelFormat,
          applicant.UID__c
        )
      }
    }
  }
}

const handleConvertToHAL = () => {
  premium_applicant.value = false
  db_record.value = null
}

const handleShowMessage = (message: { type: string; text: string }) => {
  snackbar_message.value = message.text
  snackbar_color.value = message.type === 'success' ? 'success' : message.type === 'error' ? 'red' : 'orange'
  snackbar.value = true
  setTimeout(() => {
    snackbar.value = false
  }, timeout.value)
}

const updateApplicant = (newApplicant: any) => {
  applicant.value = newApplicant
}

const generateLabelOveride = (
  applicantData: any,
  db_record_data: any,
  premium_applicant_flag: boolean,
  labelEndpoint: any
) => {
  // Get label endpoint from runtime config
  const configs = useRuntimeConfig()
  const endpoint = configs.public.commonLabelUrl

  log({
    uid: applicantData.UID__c,
    message: `in generateLabelOveride for ${applicantData.UID__c}`
  })

  // Kill loading screen
  showLoadingScreen.value = false

  log({
    uid: applicantData.UID__c,
    message: `in generateLabelOveride db_record.hkey is ${db_record_data?.hkey} premium applicant is ${premium_applicant_flag}`
  })

  // Call generateLabel
  const snackbarObj = { message: snackbar_message.value, color: snackbar_color.value, show: snackbar.value }
  const { user } = useClientAuth()

  let p = generateLabelComposable(applicantData, db_record_data, premium_applicant_flag, endpoint, config.value, snackbarObj, user)

  showLoadingScreen.value = false
  applicantLoaded.value = false

  return enqueuePromise(() => p).then((result: any) => {
    log({
      uid: applicantData.UID__c,
      message: `generateLabelLabel finished for ${applicantData.UID__c}`
    })

    if (result) {
      // Send to bin manager
      scan(Array.isArray(consulate.value) ? (consulate.value[0] || '') : (consulate.value || ''), result.trackingNumber)

      log({
        uid: applicantData.UID__c,
        message: `generateLabel returned for , trackingNumber is ${result.trackingNumber}`
      })

      let productCode = 'HAL'
      if (db_record_data?.cart?.internal_code) {
        productCode = db_record_data.cart.internal_code
      }

      applicantData.label = { productCode, ...result }

      // Store applicant
      DBService.appendinitSequentialStore('applicants', applicantData)

      if (productCode in labelsByCode.value) {
        labelsByCode.value[productCode].push(applicantData)
      } else {
        labelsByCode.value[productCode] = [applicantData]
      }

      // Handle print now
      handlePrintNow(premium_applicant_flag, applicantData)

      log({
        uid: applicantData.UID__c,
        message: `doPrintOne for ${applicantData.UID__c}`
      })

      // Force reactivity
      labelsByCode.value = { ...labelsByCode.value }
      processedApplicantCount.value += 1
    } else {
      // TODO
      console.log(`ERROR with applicant ${applicantData}`)
    }
  })
}

const handlePrintNow = (premium_applicant_flag: boolean, applicantData: any) => {
  // Implement print logic based on premium status
  if (premium_applicant_flag) {
    // Print premium label immediately
    if (!isPrintPremium.value) {
      isPrintPremium.value = true
      // Print logic here if needed
    }
  } else {
    // Print HAL label immediately
    if (!isPrintHal.value) {
      isPrintHal.value = true
      // Print logic here if needed
    }
  }
}

const updateAtlas = async () => {
  const applicantData = applicant.value
  const trackingNumber = existingTrackingNumber.value

  updatingAtlas.value = true

  if (update_atlas.value) {
    await apiDoGenerateDocumentTracker(
      applicantData.Id,
      applicantData.UID__c,
      applicantData.Passport_Number__c,
      trackingNumber!,
      batch_id.value,
      'Ready For Pickup',
      null,
      isAtlas360.value
    )
  } else {
    console.log('not updating the document tracker in atlas')
  }

  updatingAtlas.value = false
  applicantAlreadyHasAWB.value = false
  doNext()
}

const doPrevious = () => {
  currentApplicant.value -= 1
}

const doNext = () => {
  currentApplicant.value += 1
}

const chunk = (array: any[], size: number) => {
  const chunkedArray = []
  for (let i = 0; i < array.length; i += size) {
    chunkedArray.push(array.slice(i, i + size))
  }
  return chunkedArray
}

const initialize = async () => {
  allApplicants.value = []
  applicantLoaded.value = false
  loadingApplicants.value = true
  preloadedApplicantCount.value = 0
  processedApplicantCount.value = 0
  preloadedApplicants.value = {}
  currentPrefix.value = ''
  applicantsByUid.value = []
  applicantsByPasport.value = []
  labels.value = []
  premiumCount.value = 0
  halCount.value = 0
  showLoadingScreen.value = false

  // Find all DTs in a batch!
  const results = await apiDoProcessBatch(String(batch_id.value))
  allApplicants.value = results.data.map((item: any) => ({
    ...item,
    uid: item.uid.split("_")[1] ? item.uid.split("_")[1] : item.uid

  }))
  if (allApplicants.value) {
    const goodApplicants = []
    const badApplicants = []

    for (let index = 0; index < allApplicants.value.length; index++) {
      const element = allApplicants.value[index]

      if (element.applicant) {
        goodApplicants.push(element)
      } else {
        badApplicants.push(element)
      }
    }

    // Preload good applicants
    goodApplicants.forEach(
      ({ applicant, primary_applicant, other_applicants, uid }: any) => {
        preloadedApplicants.value[uid] = {
          applicant,
          primary_applicant,
          other_applicants
        }
        preloadedApplicantCount.value += 1
      }
    )

    // Batch load bad applicants
    const batches = chunk(badApplicants, concurrentMax.value)

    for (let index = 0; index < batches.length; index++) {
      const array = batches[index]
      const uidArray = array.map((applicant: any) => applicant.uid)

      // Use bulk option
      const response = await apiDoSearchInAtlas(uidArray, 'uid')
      response.data.applicants.forEach(
        ({ applicant, primary_applicant, other_applicants }: any) => {
          preloadedApplicants.value[applicant.UID__c] = {
            applicant,
            primary_applicant,
            other_applicants
          }
          preloadedApplicantCount.value += 1
        }
      )
    }

    // Build prefixes
    const keys = Object.keys(preloadedApplicants.value)

    keys.forEach((key) => {
      const element = preloadedApplicants.value[key]

      if (!element.applicant) {
        return
      }

      const prefixList: Array<{prefix: string, type: string}> = []
      const minLength = 5

      try {
        const pptLowerCase = element.applicant?.Passport_Number__c?.toLowerCase() || 'ZZZZ'
        for (let j = minLength; j < pptLowerCase.length + 1; j++) {
          prefixList.push({prefix: pptLowerCase.slice(0, j), type: 'passport'})
        }
      } catch (error) {
        // Do nothing as ppt is not required
      }

      try {
        const ceacLowerCase = element.applicant?.DS_160_Confirmation_Number__c?.toLowerCase()
        const ceacUpperCase = element.applicant?.DS_160_Confirmation_Number__c?.toUpperCase()

        if (ceacLowerCase) {
          prefixList.push({prefix: ceacLowerCase, type: 'ds160'})
          prefixList.push({prefix: ceacUpperCase, type: 'ds160'})
        }
      } catch (error) {
        // Do nothing as ceac is not required
      }

      // Try UID
      if (element.applicant?.UID__c) {
        for (let j = minLength; j < element.applicant.UID__c.length + 1; j++) {
          prefixList.push({prefix: element.applicant.UID__c.slice(0, j), type: 'uuid'})
        }
      }

      prefixList.forEach((item) => {
        if (item.prefix in prefixes.value) {
          // If already exists, mark as not available if different uid
          if (prefixes.value[item.prefix].uid !== element.applicant.UID__c) {
            prefixes.value[item.prefix].available = false
          }
        } else {
          prefixes.value[item.prefix] = { type: item.type, uid: element.applicant.UID__c, available: true }
        }
      })
    })
    console.log(prefixes.value);
  } else {
    currentApplicant.value = 0
  }

  loadingApplicants.value = false
}

const removePrefix = async (val: string) => {
  log({
    uid: val,
    message: `removing prefix for ${val}`
  })

  const keys = Object.keys(prefixes.value)
  keys.forEach((prefix) => {
    if (prefixes.value[prefix].uid === val) {
      log({
        uid: val,
        message: `removed prefix ${prefix}`
      })
      prefixes.value[prefix].available = false
    }
  })
}

const log = (event: { uid?: string; message: string }) => {
  const now = new Date()
  const timeStamp = now.toISOString()
  return DBService.append('logs', timeStamp, { timeStamp, ...event })
}

// Watchers
watch(applicantLoaded, (newVal, oldValue) => {
  if (newVal && !oldValue) {
    showLoadingScreen.value = false
  } else if (!newVal && oldValue) {
    showLoadingScreen.value = true
  }
})

watch(currentPrefix, (val) => {
  showLoadingScreen.value = false

  if (val && prefixes.value[val]?.available && prefixes.value[val]?.uid) {
    const uid = prefixes.value[val].uid
    log({
      uid: uid,
      message: `loading uid ${uid}`
    })

    showLoadingScreen.value = true
    const result = preloadedApplicants.value[uid]
    // User has entered enough information to identify an applicant record
    applicant.value = result.applicant
    primary_applicant.value = result.primary_applicant
    other_applicants.value = result.other_applicants
    if (result?.applicant?.createdAt || result?.applicant.updatedAt) {
      const diff = Math.abs(todaysDate.getTime() - new Date(result?.applicant.createdAt || result?.applicant.updatedAt).getTime())
      daysOld.value = Math.floor(diff / (1000 * 60 * 60 * 24))
    } else {
      daysOld.value = null
    }
    currentPrefix.value = ''
    // Remove any other possible prefix
    removePrefix(uid)
  } else {
    log({
      message: `current prefix is ${val}`
    })
  }
})

// Handle keyboard input for prefix matching
const handleKeyup = (ev: KeyboardEvent) => {
  if (all_applicants_preloaded.value) {
    if (ev.key === 'Backspace') {
      // currentPrefix.value = currentPrefix.value.slice(0, -1)
      currentPrefix.value = ""
    } else if (ev.key !== 'Enter' && ev.key.length === 1) {
      currentPrefix.value += ev.key
    }
  }
  console.log('Current prefix:', currentPrefix.value, allApplicants)
}

// Lifecycle
onMounted(async () => {
  // Initialize barcode scanner
  initBarcodeScanner(onBarcodeScanned)

  // Check for existing labels
  hasLabelsToPrint.value = false

  const applicants = await DBService.getSequentialStore('applicants')
  if (applicants) {
    for (let index = 0; index < applicants.length; index++) {
      const element = applicants[index]

      if (element.label) {
        if (element.label.productCode in labelsByCode.value) {
          labelsByCode.value[element.label.productCode].push(element)
        } else {
          labelsByCode.value[element.label.productCode] = [element]
        }
        hasLabelsToPrint.value = true
      }
    }
  }

  // Initialize print manager
  onInit()

  // Add keyboard listener
  window.addEventListener('keyup', handleKeyup)
})

onUnmounted(() => {
  // Cleanup
  destroyBarcodeScanner()
  window.removeEventListener('keyup', handleKeyup)
})
</script>

<style scoped lang="scss">
.shake {
  animation: shake 0.82s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  transform: translate3d(0, 0, 0);
}

.hide {
  visibility: hidden;
}

@keyframes shake {

  10%,
  90% {
    transform: translate3d(-1px, 0, 0);
  }

  20%,
  80% {
    transform: translate3d(2px, 0, 0);
  }

  30%,
  50%,
  70% {
    transform: translate3d(-4px, 0, 0);
  }

  40%,
  60% {
    transform: translate3d(4px, 0, 0);
  }
}
</style>

