<template>
  <div v-if="route.query.consulate" id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="isInboundBatch ? `Inbound Labels for ${consulate}` : `Process documents for ${consulate}`"
        iconName="mdi-file-document-check-outline" description="Process document for single applicant">
        <div class="flex gap-2 items-center">
          <Select :options="documentTypeOptions" v-model="documentType" class="min-w-[200px]" />
          <Input v-model="DocumentNumber" :placeholder="`Please enter ${documentType.toLocaleUpperCase()}`" />
          <Button @click="searchApplicant" class="leading-none" size="default" variant='default'>
            <Icon name="mdi-magnify" size="16" />
          </Button>
          <Button @click="openConfigSettings" variant="default" size="default" class="leading-none ">
            <Icon name="mdi-cog" size="16" class="" />
          </Button>
           <Button variant="default"  @click="router.push('/dashboard')"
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
      <!-- Toggle Tab and Info and remove single batch -->
      <div class="flex justify-between items-center mt-2">
        <nav class="-mb-px flex space-x-4">
          <button @click="tab = 0"
            :class="['py-1 px-1 border-b-2 font-medium text-sm', tab === 0 ? 'border-primary text-primary' : 'border-transparent text-accent-background  hover:bg-accent rounded-lg hover:text-accent-foreground px-2']">
            Courier
          </button>
          <button @click="tab = 1"
            :class="['py-1 px-1 border-b-2 font-medium text-sm', tab === 1 ? 'border-primary text-primary' : 'border-transparent text-accent-background  hover:bg-accent rounded-lg hover:text-accent-foreground px-2']">
            History
          </button>
          <button @click="tab = 2"
            :class="['py-1 px-1 border-b-2 font-medium text-sm', tab === 2 ? 'border-primary text-primary' : 'border-transparent text-accent-background  hover:bg-accent rounded-lg hover:text-accent-foreground px-2']">
            Api Response
          </button>
        </nav>
        <div>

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
      <template v-if="tab == 2">
        <ApiResponseViewer :applicant="applicant" :db-record="db_record" />
      </template>
    </Card>
    <Card v-else class="p-3">
      <div
        class="flex flex-col justify-center items-center min-h-[200px] text-accent-background bg-background gap-5 rounded-lg">
        <Icon name="mdi-magnify" size="36" />
        <span>Please enter {{ documentType.toLocaleUpperCase() }} to get Applicant details</span>
      </div>
    </Card>
    <LoadingDialog :model-value="isLoading" :message="'Please wait'" />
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
  isHaloOnly,
  country,
  isInboundBatch,
  isAtlas360,
  consulate,
  batch_id,
  ignore_atlas_status,
  update_atlas,
  auto,
  createNow,
  isAcs,
  config
} = useProcessPassportsBase()
// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import ShipmentForm from '~/components/widgets/form/ShipmentForm.vue'
import ApplicantHistoryCard from '~/components/widgets/ApplicantHistoryCard.vue'
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClientAuth } from '~/composables/useClientAuth'
import ConfigurationSettings from '~/components/ConfigurationSettings.vue'
import SkipForm from '~/components/widgets/form/SkipForm.vue'
import LoadingDialog from '~/components/batch/LoadingDialog.vue'
import ApiResponseViewer from '~/components/ApiResponseViewer.vue'

// Reactive data (replacing Vue 2 data()) 576105859
const documentType = ref("uid")
const DocumentNumber = ref("")
const isAdmin = ref(false)
const showAutoStopButton = ref(true)
const isLoading = ref(false)
const applicantAlreadyHasAWB = ref(false)
const existingTrackingNumber = ref(null)
const updatingAtlas = ref(false)
const daysOld = ref<number | null>(null)
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(6000)
const tab = ref(0)
const rightDrawer = ref(false)
const deliveryType: any = ref("free_collection")

const documentTypeOptions = [
  { label: 'UID', value: 'uid' },
  { label: 'Passport', value: 'passport' },
  { label: 'Barcode', value: 'barcode' }
]


// Route and router
const route = useRoute()
const router = useRouter()
const { user } = useClientAuth()

// Methods
const generateLabelOveride = async (applicant: any, db_record: any, premium_applicant: any, labelEndpoint: string | null) => {
  try {
    isLoading.value = true
    const snackbarObj = { message: snackbar_message, color: snackbar_color, show: snackbar }
    await generateLabelComposable(applicant, db_record, premium_applicant, labelEndpoint, config.value, snackbarObj, user).finally(() => {
      isLoading.value = false
    })

  } catch (error) {
    console.error(error)
    isLoading.value = false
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
}




const disableAuto = () => {
  router.push({ path: route.path, query: { ...route.query, auto: 'false' } })
  showAutoStopButton.value = false
}

const searchApplicant = async () => {
  if (!DocumentNumber.value.trim()) {
    handleShowMessage({ type: 'error', text: `Please enter ${documentType.value.toLocaleUpperCase()} to search` })
    return
  }
  isLoading.value = true
  try {
    const result = await apiDoSearchInAtlas(DocumentNumber.value, documentType.value, isAtlas360.value, isAcs.value)
    applicant.value = result.data.applicant
    isLoading.value = false
  } catch (error) {
    console.error(error)
    isLoading.value = false
  }
}

const openConfigSettings = () => {
  rightDrawer.value = true
}

// Lifecycle
onMounted(() => {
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
