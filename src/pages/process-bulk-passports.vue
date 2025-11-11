<template>
  <div v-if="route.query.consulate" id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader
        :title="isInboundBatch ? `Inbound Labels for ${consulate}` : `Bulk Process documents for ${consulate}`"
        iconName="mdi-file-document-check-outline" description="Bulk Process for multiple applicants">
        <div class="flex gap-2">
          <Button variant="default" size="default" @click.stop="initialize()" class="text-md leading-none">
            <Icon name="mdi-reload" size="16" class="mr-2" />
            Load Batch
          </Button>
          <Button v-if="!isAtlas360 && total_applicants === 0" @click="doConvertBatch(batch_id.value)"
            :loading="loadingApplicants" :disabled="loadingApplicants" variant="default" size="default">
            Convert
          </Button>
          <Button variant="danger" size="default" v-if="total_applicants !== 0 && applicant" @click="removeFromBatch()"
            class="text-md leading-none">
            <Icon name="mdi-delete" size="16" class="mr-2" />
            Clear Batch
          </Button>
          <Button @click="openConfigSettings" variant="default" size="default" class="leading-none w-10">
            <Icon name="mdi-cog" size="16" class="" />
          </Button>
          <Button variant="default" @click="router.push('/dashboard')"
            class="text-sm flex items-center justify-center leading-none gap-2">
            <Icon name="mdi-backburger" size="16" />
          </Button>
        </div>
      </PageHeader>
    </Card>
    <Card v-if="applicant" class="p-3 mb-3">
      <div class="flex justify-between border-b">
        <div>
          <div class="flex gap-3 items-center">
            <div v-if="db_record?.validation?.isUidValidated" class="flex items-center mr-2">
              <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd" />
              </svg>
            </div>
            <h3 class="text-lg text-accent-background">{{ applicant ? `${applicant?.FirstName} ${applicant?.LastName} `
              : ""
              }}</h3>
            <Chip v-if="applicant" size="small" variant="default"
              class="mr-2 leading-none rounded text-accent-foreground">
              {{ applicant ? `UID: ${applicant?.Id}` : ""
              }}
            </Chip>
          </div>
        </div>
        <div v-if="total_applicants !== 0" class="flex items-center space-x-2 pb-2">
          <Chip variant="outline" v-if="daysOld !== null" class="text-[12px] text-muted-foreground ml-2 rounded-lg">
            Record Is {{ daysOld }} Days
            Old</Chip>
          <Button v-if="auto && showAutoStopButton" @click="disableAuto" class="leading-none w-6" size="sm"
            variant="outline">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 10h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
              </path>
            </svg>
          </Button>
          <Button @click="doPrevious" class="leading-none w-6 h-7" size="sm"
            :variant="currentApplicant > 1 ? 'default' : 'outline'" :disabled="currentApplicant <= 1">
            <Icon name="mdi-arrow-left-bold pt-[1px]" size="12" />
          </Button>
          <span class="text-sm text-primary">{{ currentApplicant }} out of {{ total_applicants }}</span>
          <Button @click="doNext" class="leading-none w-6 h-7" size="sm"
            :variant="currentApplicant < total_applicants ? 'default' : 'outline'"
            :disabled="currentApplicant >= total_applicants">
            <Icon name="mdi-arrow-right-bold pt-[1px]" size="12" />
          </Button>

        </div>
      </div>
      <!-- Toggle Tab and Info and remove single batch -->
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
        <div>

        </div>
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
          <Button variant="danger" size="sm" v-if="total_applicants !== 0 || true" @click="removeSingleFromBatch()"
            :loading="loadingApplicants" :disabled="loadingApplicants" class="px-4 py-1text-sm">
            <Icon name="mdi-delete" size="16" class="mr-2" />

            Remove From Batch
          </Button>

        </div>
      </div>
      <div v-if="tab === 0">
        <SkipForm v-if="isHaloOnly &&
          applicant?.Document_Delivery_Option__c != 'Pick Up'" :applicant="applicant" auto @skip="doNext()" />
        <ShipmentForm v-else :applicant="applicant" :db_record="db_record" :premium_applicant="premium_applicant"
          :disabled="disable_component" :consulate="consulate" :auto="auto" :createNow="createNow" :country="country"
          @create="generateLabelOveride" @convertToHAL="handleConvertToHAL" @showMessage="handleShowMessage"
          @updateApplicant="updateApplicant" />
      </div>
      <ApplicantHistoryCard v-if="tab === 1" :parsed-items="parsedItems" />
    </Card>
    <LoadingDialog :model-value="isLoading" :message="'Please wait while loading Applicant'" />
    <!-- </div> -->
    <!-- Snackbar -->
    <div v-if="snackbar" class="fixed top-4 right-4 z-50">
      <div
        :class="['px-4 py-3 rounded-md text-white shadow-lg', snackbar_color === 'success' ? 'bg-green-500' : snackbar_color === 'orange' ? 'bg-orange-500' : 'bg-red-500']">
        {{ snackbar_message }}
      </div>
    </div>
  </div>
  <div v-else id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Select a Consulate to Schedule management`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants"></PageHeader>
    </Card>
    <Card class="p-3">
      <ConsulateSelector :isDirect="true" />
    </Card>
  </div>
  <!-- AWB Dialog -->
  <div v-if="applicantAlreadyHasAWB" class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="absolute inset-0 bg-black bg-opacity-50" @click="applicantAlreadyHasAWB = false"></div>
    <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
      <div class="p-6">
        <h3 class="text-lg font-semibold mb-4">Applicant already has an AWB created today.</h3>
        <p class="text-gray-600 mb-6">
          If you want to update Atlas with the tracking number {{ existingTrackingNumber }}, please press the Update
          Atlas button.
        </p>
        <div class="flex justify-end space-x-3">
          <button @click="applicantAlreadyHasAWB = false"
            class="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors">
            Ignore
          </button>
          <button @click="updateAtlas" :disabled="updatingAtlas"
            class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <span v-if="updatingAtlas">Updating...</span>
            <span v-else>Update Atlas</span>
          </button>
        </div>
      </div>
    </div>

  </div>
  <!-- Settings Drawer -->
  <div v-if="rightDrawer" class="fixed inset-0 z-40">
    <div class="absolute inset-0 bg-black bg-opacity-50" @click="rightDrawer = false"></div>
    <div class="absolute right-0 top-0 h-full w-96 bg-card shadow-xl">
      <ConfigurationSettings :modelValue="rightDrawer" />
    </div>
  </div>
</template>

<script setup lang="ts">
// Import composables (replacing mixins)
import { useProcessPassportsBase } from '~/composables/useProcessPassportsBase'
import { useAcsUid } from '~/composables/useAcsUid'
import { useGenerateLabel } from '~/composables/useGenerateLabel'

// Define page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const { generateLabel: generateLabelComposable } = useGenerateLabel()
const { processUids } = useAcsUid()
import { useAtlasApi, useInvoicingApi } from '~/composables/api'

// API composables
const { doGenerateDocumentTracker, doProcessBatch, doSearchInAtlas: apiDoSearchInAtlas, doRemoveFromBatch, doConvertBatch } = useAtlasApi()
const { doSendPaymentReminder } = useInvoicingApi()

// Use composable state instead of local refs for applicant and related data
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
  config
} = useProcessPassportsBase()

// Use the new logic composable

// Import components
import ShipmentForm from '~/components/widgets/form/ShipmentForm.vue'
import ApplicantHistoryCard from '~/components/widgets/ApplicantHistoryCard.vue'
// Import Vue composables
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClientAuth } from '~/composables/useClientAuth'

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import ConfigurationSettings from '~/components/ConfigurationSettings.vue'
import SkipForm from '~/components/widgets/form/SkipForm.vue'
import LoadingDialog from '~/components/batch/LoadingDialog.vue'

// Reactive data (replacing Vue 2 data())
const isAdmin = ref(false)
const showAutoStopButton = ref(true)
const isLoading = ref(false)
const loadingApplicants = ref(false)
const preloadedApplicants: any = ref({})
const applicantAlreadyHasAWB = ref(false)
const existingTrackingNumber = ref(null)
const updatingAtlas = ref(false)
const currentApplicant = ref(0)
const allApplicants = ref([])
const daysOld = ref<number | null>(null)
const todaysDate = new Date()
// Additional reactive refs for UI state
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(6000)
const tab = ref(0)
const rightDrawer = ref(false)
const deliveryType: any = ref("free_collection")


// Computed properties
const total_applicants = computed(() => allApplicants.value?.length || 0)

// Route and router
const route = useRoute()
const router = useRouter()
const { user } = useClientAuth()

// Methods
const generateLabelOveride = async (applicant: any, db_record: any, premium_applicant: any, labelEndpoint: string | null) => {
  const snackbarObj = { message: snackbar_message, color: snackbar_color, show: snackbar }
  await generateLabelComposable(applicant, db_record, premium_applicant, labelEndpoint, config.value, snackbarObj, user)
  doNext()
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

const updateAtlas = async () => {

  // Now send off a request to create a document tracker
  const currentApplicantValue: any = applicant.value
  const currentExistingTrackingNumber: any = existingTrackingNumber.value
  updatingAtlas.value = true

  if (update_atlas.value) {
    const newStatus = ignore_atlas_status.value
      ? "Origination Scan"
      : "Ready For Pickup"

    await doGenerateDocumentTracker(
      currentApplicantValue?.Id,
      currentApplicantValue?.UID__c,
      currentApplicantValue?.Passport_Number__c,
      currentExistingTrackingNumber,
      batch_id.value as string,
      newStatus,
      null,
      isAtlas360.value
    )
  } else {
    console.log("not updating the document tracker in atlas")
  }

  updatingAtlas.value = false
  applicantAlreadyHasAWB.value = false
  doNext()
}

const doPrevious = () => {
  isLoading.value = true
  currentApplicant.value -= 1
}

const doNext = () => {
  isLoading.value = true
  currentApplicant.value += 1
}

const initialize = async () => {
  isLoading.value=true
  allApplicants.value = []
  applicantLoaded.value = false
  loadingApplicants.value = true
  preloadedApplicants.value = {}

  // Find all DTs in a batch!
  const results = await doProcessBatch(batch_id.value as string).finally(()=>{
    isLoading.value= false
  })
  // Helper to safely parse createdAt date
  const safeDate = (item) => {
    if (item && item.applicant && item.applicant.createdAt) {
      const d = new Date(item.applicant.createdAt)
      if (!isNaN(d)) {
        return d.setHours(0, 0, 0, 0)
      }
    }
    return 0 // default to Unix epoch if invalid
  }

  // Sort our batch based on createdAt show earliest first
  if (results && results.data && Array.isArray(results.data)) {
    results.data = results.data.sort((a, b) => {
      const dateA = safeDate(a)
      const dateB = safeDate(b)
      return dateA - dateB
    })
  }

  // If we are skipping unpaid, let us reverse our list
  if (skip_unpaid.value) {
    allApplicants.value = results.data.reverse()
  } else {
    if (sort_by.value) {
      // Do passport for now
      try {
        allApplicants.value = results.data.sort((a: any, b: any) =>
          a.passport_number?.localeCompare(b.passport_number, undefined)
        )
      } catch (error) {
        console.error(error)
        allApplicants.value = results.data
      }
    } else {
      allApplicants.value = results.data
    }
  }
  if (allApplicants.value?.length > 0) {
    currentApplicant.value = 1
  } else {
    currentApplicant.value = 0
  }
  loadingApplicants.value = false
}

const disableAuto = () => {
  router.push({ path: route.path, query: { ...route.query, auto: 'false' } })
  showAutoStopButton.value = false
}

const doSearchInAtlas = async (value, preload = false) => {
  isLoading.value = true
  const uid = value.uid
  const applicants = value.applicant
  try {
    if (preload) {
      // Do not load twice
      if (applicants) {
        preloadedApplicants.value[uid] = value
      } else {
        if (preloadedApplicants.value[uid] === undefined) {
          return apiDoSearchInAtlas(uid, "uid", isAtlas360Ref.value, isAcsRef.value)
            .then((items) => {
              isLoading.value = false

              preloadedApplicants.value[uid] = items.data
            })
        }
      }
    } else {
      applicantLoaded.value = false
      db_record.value = null
      ignoreApplicantChanged.value = true
      applicant.value = null
      primary_applicant.value = null
      other_applicants.value = null

      let result = undefined
      if (preloadedApplicants.value[uid]) {
        result = preloadedApplicants.value[uid]
      } else {
        const items = await apiDoSearchInAtlas(
          uid.split('_')[1],
        )
        result = items.data
      }
      applicantLoaded.value = true

      // Re-enable the watch before setting applicant
      ignoreApplicantChanged.value = false
      applicant.value = result.applicant
      primary_applicant.value = result.primary_applicant
      other_applicants.value = result.other_applicants
      if (value?.createdAt || value.updatedAt) {
        const diff = Math.abs(todaysDate.getTime() - new Date(value.createdAt || value.updatedAt).getTime())
        daysOld.value = Math.floor(diff / (1000 * 60 * 60 * 24))
      } else {
        daysOld.value = null
      }

      const isCODService = !premium_applicant.value && !!applicant.value?.productId
      deliveryType.value = premium_applicant.value
        ? "premium_paid"
        : isCODService
          ? "premium_cod"
          : "free_collection"
    }
  } catch {
    isLoading.value = false
  }
}

const chunk = (array, size) => {
  const chunkedArray = []
  for (var i = 0; i < array.length; i += size) {
    chunkedArray.push(array.slice(i, i + size))
  }
  return chunkedArray
}

const removeFromBatch = async (uids = []) => {
  if (uids.length === 0) {
    allApplicants.value.forEach((element) => {
      const uid = element.applicant?.UID__c || element.uid
      uids.push(uid)
    })
  }

  // Process UIDs to add ACS_ prefix if needed
  const processedUids = processUids(uids)

  // Do our chunking
  const batches = chunk(processedUids, 50)

  // Now kick off our old process
  for (let index = 0; index < batches.length; index++) {
    const array = batches[index]

    await doRemoveFromBatch({
      uids: array,
      batch_id: batch_id.value,
    })
  }
}

const removeSingleFromBatch = () => {
  removeFromBatch([applicant.value.UID__c])
}

const openConfigSettings = () => {
  rightDrawer.value = true
}

// Watchers
watch(
  () => route.query.auto,
  (search) => {
    showAutoStopButton.value = search
  },
  { deep: true, immediate: true }
)

watch(applicantLoaded, async (newVal, oldVal) => {
  if (oldVal === false && newVal === true) {

    isLoading.value = false

    if (email_unpaid.value && !premium_applicant.value) {
      await doSendPaymentReminder(
        applicant.value,
        consulate.value.toLowerCase()
      )
    }

    // If we are skipping unpaid then we will want to go onto the next record.
    if (skip_unpaid.value && !premium_applicant.value) {
      snackbar_message.value = `No payment found for UID: ${applicant.value.UID__c}. Skipping`
      snackbar_color.value = "orange"
      snackbar.value = true

      setTimeout(() => {
        doNext()
      }, 750)
    }
  }
})

watch(currentApplicant, async (val) => {
  if (allApplicants.value[val - 1]) {
    doSearchInAtlas(allApplicants.value[val - 1])

    // Preload our next 2 applicants from atlas
    for (let step = 0; step < 5; step++) {
      let offset = val + step

      if (allApplicants.value[offset]) {
        doSearchInAtlas(allApplicants.value[offset], true)
      }
    }
  }
})


// Lifecycle
onMounted(() => {
  initialize()
  const array = user.value["cognito:groups"]
  for (let index = 0; index < array.length; index++) {
    const group = array[index]

    if (group === "admin") {
      isAdmin.value = true
      break
    }
  }
})

</script>
