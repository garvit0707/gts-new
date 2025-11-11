<template>
  <div v-if="route.query.consulate" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader title="Start Batch" description="Process multiple applicants efficiently" iconName="mdi-home-city">
        <div class="flex items-center justify-center leading-none gap-2">
          <Button variant="default" size="sm" @click="router.push('/dashboard')"
            class="text-sm flex items-center justify-center leading-none gap-2">
            <Icon name="mdi-backburger" size="16" />
            {{ selectedConsulate ?
              `${selectedConsulate.city}, ${selectedConsulate.country}`
              : 'Select a consulate to begin' }}
          </Button>
        </div>
      </PageHeader>
    </Card>

    <BatchFileUpload :city="consulate" @file-selected="startBatch" @error="handleError"
      v-if="applicants.length === 0 && !fileSelected" ref="fileUpload" />
    <DataTable v-else :separate-header="false" :show-header="true" title="Loaded Applicants"
      header-icon="mdi-account-group" :headers="headers" :items="applicants" :loading="false"
      v-model:selected="selectedApplicants" expandable :searchable="true"
      search-placeholder="Search applicants by name, passport, or UID" loading-type="shimmer" :skeleton-rows="6"
      item-key="index" :show-refresh-button="false" class="compact-table mb-4">



      <!-- Custom Row Rendering -->
      <template #item="{ item, index, isSelected, toggleSelect, isExpanded, toggleExpansion }">
        <TableRow :class="[
          { 'bg-muted/30': isSelected },
          'hover:bg-muted/50 table-row-hover cursor-pointer'
        ]" @click="handleApplicantRowClick(item, index, toggleExpansion)" :data-index="index"
          @contextmenu.prevent.stop="handleApplicantRowContextMenu($event, item, index)">
          <!-- <TableCell class="text-accent-background">
            <Checkbox :modelValue="isSelected" @update:modelValue="toggleSelect" @click.stop size="small" />
          </TableCell> -->
          <TableCell class="text-accent-background">
            <div class="flex items-center">
              <Icon :name="'mdi-chevron-right'" size="16"
                class="mr-2 ml-[-4px] text-muted-foreground transition-transform duration-200"
                :class="{ 'rotate-90': isExpanded }" />
              {{ `${item.surname || ''}`.trim() || '-' }}

            </div>
          </TableCell>
          <TableCell class="text-accent-background font-mono text-xs">
            {{ ` ${item.givenname || ''}`.trim() || '-' }}
          </TableCell>
          <TableCell class="text-accent-background font-mono text-xs">
            {{ item.passport || 'N/A' }}
          </TableCell>
          <TableCell class="text-accent-background">
            {{ item.uid || 'N/A' }}
          </TableCell>
          <TableCell class="flex gap-4">
            <Chip :variant="item.matched ? 'success' : item.no_match ? 'warning' : 'default'
              " size="small">
              {{ item.category || 'N/A' }}
            </Chip>
            <Chip variant="tonal" size="small">
              {{ item.applicants ? item.applicants.length : 'N/A' }}
            </Chip>
          </TableCell>
          <TableCell class="">
            <Chip :variant="item.matched ? 'success' : 'warning'" size="small">
              {{ item.isBatched ? 'Batched' : 'Not Batched' }}
            </Chip>
          </TableCell>
        </TableRow>
      </template>

      <!-- Row Expansion Content -->
      <template #expansion="{ item, index, expanded }">
        <div v-if="item.applicants.length > 0" v-for="a in item.applicants" :key="a.UID__c"
          class="rounded-lg space-y-4 my-2">
          <!-- Header -->
          <div class="flex items-center justify-between border-b pb-2">
            <div>
              <h2 class="text-xl font-semibold text-accent-background">
                {{ a.LastName }} {{ a.FirstName }}
                <Icon v-if="a.UID__c === item.uid" name="mdi-star" size="18"></Icon>
              </h2>
              <p class="text-sm text-accent-background">
                CEAC #: {{ a.DS_160_Confirmation_Number__c }}
              </p>
            </div>
            <span class="px-3 py-1 text-sm font-medium rounded-lg bg-accent text-accent-foreground">
              {{ a.TrueAccount__r?.Name || 'N/A' }}
            </span>
          </div>
          <!-- Activity & Appointment -->
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="font-medium text-accent-background">Last Activity:</span>
              <p class="text-accent-background">{{ a.Last_Real_Activity__c?.split("T")[0] || 'N/A' }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">Appointment Date:</span>
              <p class="text-accent-background">{{ a.Appointment || 'Not Scheduled' }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">Has Receipt:</span>
              <p class="text-accent-background">{{ a.Has_Receipt__c }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">No. of Appointments:</span>
              <p class="text-accent-background">{{ a.Number_of_Scheduled_Appointments__c }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">Passport:</span>
              <p class="text-accent-background">{{ a.passport }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">UUID:</span>
              <p class="text-accent-background">{{ a.uid }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">Mailing Country:</span>
              <p class="text-accent-background">{{ a.MailingCountry }}</p>
            </div>
            <div>
              <span class="font-medium text-accent-background">Mailing State:</span>
              <p class="text-accent-background">{{ a.MailingState }}</p>
            </div>
          </div>


          <!-- Action Buttons (from old logic) -->
          <div v-if="item.multiple" class="flex gap-2 mt-4">
            <button v-if="item.uid !== a.UID__c" class="px-4 py-2 rounded bg-primary text-white"
              @click="updateUIDSelection(item.uid, a.UID__c, item.passport)">
              Use This Applicant
            </button>
            <button v-else class="px-4 py-2 rounded bg-red-500 text-white"
              @click="clearUIDSelection(item.uid, a.UID__c, item.passport)">
              Clear This Applicant
            </button>
          </div>
        </div>
        <div v-else class="text-center">No data found</div>
      </template>


      <!-- No data slot -->
      <template #no-data>
        <div class="text-center py-8">
          <Icon name="mdi-account-group" size="48" class="text-muted-foreground mx-auto mb-2" />
          <p class="text-muted-foreground mb-4">No applicants loaded</p>
          <p class="text-sm text-muted-foreground">Upload an Excel file to see applicant data here</p>
        </div>
      </template>

      <template #header-actions>
        <div class="flex gap-2">
          <!-- Hidden file input -->
          <input ref="fileInput" type="file" class="hidden" :accept="'.xlsx,.xls,.csv'" :multiple="true"
            @change="startBatch" />

          <!-- Custom button -->

          <Button variant="ghost" size="sm" @click.stop="lookupApplicants" title="Reload">
            <Icon name="mdi-refresh" size="18" />
          </Button>

          <Button variant="ghost" size="sm" @click="print" title="Download PDF">
            <Icon name="mdi-download" size="18" />
          </Button>
          <Button variant="ghost" size="sm" title="Choose another file" @click="triggerFileInput">
            Choose Another file
          </Button>
          <Menu v-model="batchMenuOpen" placement="bottom-start" class="relative">
            <template #trigger>
              <Button variant="ghost" size="sm" title="Batch">
                Batch
                <Icon name="mdi-chevron-down" size="18" class="ml-1" />
              </Button>
            </template>
            <template #content>
              <button class="menu-item w-full text-left px-3 py-2 hover:bg-muted border-b"
                @click="doBatchAll(); batchMenuOpen = false">
                Batch All
              </button>
              <button v-for="value, key in deliveryOptions"
                class="menu-item w-full text-left px-3 py-2 hover:bg-muted border-b" :key="key"
                @click="doBatchByDeliveryOption(value); batchMenuOpen = false">
                {{ `Batch ${value}` }} - ({{applicants.filter(
                  (a) => a.applicant?.selectedDeliveryOption === value
                ).length}})
              </button>
            </template>
          </Menu>

          <Menu v-model="exportMenuOpen" placement="bottom-start" class="relative">
            <template #trigger>
              <Button variant="ghost" size="sm" title="Export">
                Export
                <Icon name="mdi-chevron-down" size="18" class="ml-1" />
              </Button>
            </template>
            <template #content>
              <button class="menu-item w-full text-left px-3 py-2 hover:bg-muted border-b"
                @click="exportBatched(); exportMenuOpen = false">
                Export Batched
              </button>
              <button class="menu-item w-full text-left px-3 py-2 hover:bg-muted border-b"
                @click="exportUnbatched(); exportMenuOpen = false">
                Export Unbatched
              </button>
              <button v-for="value, key in deliveryOptions"
                class="menu-item w-full text-left px-3 py-2 hover:bg-muted border-b" :key="key"
                @click="exportDeliveryOption(value); exportMenuOpen = false">
                {{ `Export ${value}` }} - ({{applicants.filter(
                  (a) => a.applicant?.selectedDeliveryOption === value
                ).length}})
              </button>
            </template>
          </Menu>
        </div>
      </template>
    </DataTable>

    <LoadingDialog :model-value="dialog" :message="dialogText" :count="applicantsFound"
      :total="totalApplicantsToFind" />
  </div>
  <div v-else id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Select a Consulate to Start Batch`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants"></PageHeader>
    </Card>
    <Card class="p-3">
      <ConsulateSelector :isDirect="true" />
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive, watch, onUpdated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import BatchToolbar from '~/components/batch/BatchToolbar.vue'
import BatchFileUpload from '~/components/batch/BatchFileUpload.vue'
import LoadingDialog from '~/components/batch/LoadingDialog.vue'

// Composables
import { useAtlasApi } from '~/composables/api/useAtlasApi'
import { useProcessPassportsBase } from '~/composables/useProcessPassportsBase'
import { useToast } from '~/composables/useToast'

// Type definitions
interface Applicant {
  surname: string
  givenname: string
  passport: string
  uid: string | null
  appointmentDate: string
  visaClass: any
  isBatched: boolean
  uids: string[]
  category: string | null
  applicants: any[]
  index: number
  applicant?: any
  multiple?: boolean
  countryName?: string
}

interface RelationshipData {
  [key: string]: {
    applicant: any
    primary_applicant: any
    other_applicants: any[]
    index?: number
    country?: string
  }
}

interface ApplicantsByKey {
  [key: string]: number
}

// Define page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Route and composables
const route = useRoute()
const router = useRouter()

const toast = useToast()
const { $api } = useNuxtApp()

// Utility function to chunk an array into smaller arrays of given size
function chunkArray<T>(array: T[], size: number): T[][] {
  const result: T[][] = []
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size))
  }
  return result
}

// Base composable for shared logic
const baseComposable = useProcessPassportsBase()

// Reactive state
const lookupStarted = ref(false)
const totalApplicantsToFind = ref(0)
const applicantsFound = ref(0)
const relationshipData = ref<RelationshipData>({})
const applicantsLookedUp = ref(false)
const dialog = ref(false)
const dialogText = ref('Finding Applicants Based on the Excel file')
const applicants = ref<Applicant[]>([])
const isFileProcessed = ref(false)
const isBatchRunning = ref(false)
const applicantsByPassportNumber = ref<ApplicantsByKey>({})
const applicantsByUidNumber = ref<ApplicantsByKey>({})
const modal = ref(false)
const fileSelected = ref(false)
const deliveryOptions = ref<string[]>([])
const displayColName = ref('UID')
const selectedConsulate = ref<any>(null)
const atlas = useAtlasApi()

// Headers configuration
const headers = ref([

  {
    title: 'Surname',
    key: 'surname',
  },
  {
    title: 'Given Name',
    key: 'givenname',
  },
  {
    title: 'Passport',
    key: 'passport',
  },
  { title: 'UID', key: 'uid' },
  { title: 'Category', key: 'category' },
  { title: 'Batched', key: 'isBatched' },
])

// Computed properties
const isUsa = computed(() => {
  return route.query.country === 'USA' || route.query.useUid === 'true'
})

const isUseUid = computed(() => {
  return route.query.useUid === 'true'
})

const fileInput = ref<HTMLInputElement | null>(null)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const isUseBarcode = computed(() => {
  return route.query.useBarcode === 'true'
})

// watch(applicants, (newVal, oldVal) => {
//   console.log("new applicants:", applicants)
//   console.log("old applicants:", oldVal)
// })

const lookupField = computed(() => {
  if (isUseBarcode.value) {
    return 'DS_160_Confirmation_Number__c'
  } else if (isUseUid.value) {
    return 'UID__c'
  } else {
    return 'Passport_Number__c'
  }
})


const fieldName = computed(() => {
  let result = 'uid'

  if (isUsa.value) {
    result = 'uid'
  } else if (isUseBarcode.value) {
    result = 'barcode'
  } else if (isUseUid.value) {
    result = 'uid'
  } else {
    result = 'passport'
  }

  return result
})

const atlasStatus = computed(() => {
  if (baseComposable.isInboundBatch) {
    return 'Inbound Label Created'
  } else {
    return 'Origination Scan'
  }
})

// Fix type issues for route query values (string | string[])
const toLowerCaseSafe = (val: string | string[] | undefined): string => {
  if (typeof val === 'string') {
    return val.toLowerCase()
  }
  return ''
}

// Helper to get string value from computed ref
const getStringValue = (computedRef: any): string => {
  const val = computedRef.value
  return typeof val === 'string' ? val : ''
}

// Methods
const clearUIDSelection = (oldUid: string, newUid: string, oldPassport: string) => {
  for (let index = 0; index < applicants.value.length; index++) {
    const element = applicants.value[index]

    if (
      element.uid === oldUid &&
      element.passport.toLowerCase() === oldPassport.toLowerCase()
    ) {
      element.uid = null
      element.applicant = null
      element.category = null
      applicants.value[index] = { ...element }
      break
    }
  }
}

const updateUIDSelection = (oldUid: string, newUid: string, oldPassport: string) => {
  for (let index = 0; index < applicants.value.length; index++) {
    const element = applicants.value[index]

    if (
      element.uid === oldUid &&
      element.passport.toLowerCase() === oldPassport.toLowerCase()
    ) {
      for (let applicantIdx = 0; applicantIdx < element.applicants.length; applicantIdx++) {
        const applicant = element.applicants[applicantIdx]
        if (applicant.UID__c === newUid) {
          element.applicant = applicant
        }
      }

      element.uid = newUid
      element.category = 'Manual'
      applicants.value[index] = { ...element }
      break
    }
  }
}


// Batch processing methods
const doBatchInt = async (deliveryOption: string | null = null) => {
  const batches = chunkArray(applicants.value, 5)
  let realIndex = 0
  let logRealIndex = 0
  let uidByIndex: { [key: number]: string | undefined } = {}

  for (let batchesIndex = 0; batchesIndex < batches.length; batchesIndex++) {
    const batchArray = batches[batchesIndex]
    const promises = []

    for (let batchIndex = 0; batchIndex < batchArray.length; batchIndex++) {
      const element = batchArray[batchIndex].applicant
      const parentElement = batchArray[batchIndex]

      if (element && element !== 'undefined') {
        if (
          deliveryOption &&
          relationshipData.value[element['UID__c']] &&
          relationshipData.value[element['UID__c']].applicant &&
          relationshipData.value[element['UID__c']].applicant.selectedDeliveryOption !== deliveryOption
        ) {
          logRealIndex += 1
          continue
        }

        if (!relationshipData.value[element['UID__c']]) {
          const atlasResponse = await atlas.doSearchInAtlas(
            [element['UID__c']],
            'uid',
            true,
            false
          )

          if (baseComposable.productId) {
            if (atlasResponse.data.applicant) {
              atlasResponse.data.applicant.productId = baseComposable.productId
            }
          }

          const responseData = atlasResponse.data

          if (responseData.applicants && responseData.applicants.length > 0) {
            const firstItem = responseData.applicants[0]
            const cleanApplicantData = firstItem.applicant
            const cleanPrimaryApplicant = firstItem.primary_applicant
            const cleanOtherApplicants = firstItem.other_applicants

            relationshipData.value[element['UID__c']] = {
              applicant: cleanApplicantData,
              primary_applicant: cleanPrimaryApplicant,
              other_applicants: cleanOtherApplicants,
            }
          } else if (responseData.applicant) {
            relationshipData.value[element['UID__c']] = {
              applicant: responseData.applicant,
              primary_applicant: responseData.primary_applicant,
              other_applicants: responseData.other_applicants,
            }
          } else {
            relationshipData.value[element['UID__c']] = {
              applicant: null,
              primary_applicant: null,
              other_applicants: [],
            }
          }
        }

        if (
          deliveryOption &&
          relationshipData.value[element['UID__c']] &&
          relationshipData.value[element['UID__c']].applicant &&
          relationshipData.value[element['UID__c']].applicant.selectedDeliveryOption !== deliveryOption
        ) {
          logRealIndex += 1
          continue
        }

        try {
          relationshipData.value[element['UID__c']].index = parentElement.index
          relationshipData.value[element['UID__c']].country = getStringValue(baseComposable.country)
        } catch (error) { }

        let p = atlas.doGenerateDocumentTracker(
          element['Id'],
          element['UID__c'],
          applicants.value[logRealIndex].passport.toUpperCase(),
          null,
          getStringValue(baseComposable.batch_id),
          atlasStatus.value,
          null,
          true,
          relationshipData.value[element['UID__c']],
          baseComposable.isAcs
        )

        promises.push(p)

        const fieldName = isUseBarcode.value ? 'DS_160_Confirmation_Number__c' : 'UID__c'
        uidByIndex[logRealIndex] = element[fieldName]
      } else {
        let p = atlas.doUnbatchRecord({
          country: getStringValue(baseComposable.country),
          batch_id: getStringValue(baseComposable.batch_id),
          ...parentElement,
        }).then(() => {
          return { data: {} }
        })

        promises.push(p)
        uidByIndex[logRealIndex] = undefined
      }

      logRealIndex += 1
    }

    if (promises.length === 0) {
      continue
    }

    const promiseResults = await Promise.all(
      promises.map((promise) => promise.catch((error: any) => error))
    )

    for (let batchIndex = 0; batchIndex < promiseResults.length; batchIndex++) {
      const response = promiseResults[batchIndex]
      const applicant = applicants.value[realIndex]

      if (
        response.data &&
        (response.data.success || response.data.statusCode === 200 || response.data.MessageId)
      ) {
        applicant.isBatched = true
        applicants.value[realIndex] = { ...applicant }
      }

      if (
        applicant.uid !== uidByIndex[realIndex] &&
        uidByIndex[realIndex] !== undefined
      ) {
        return
      }

      realIndex += 1
    }
  }
}

const doBatchAll = async () => {
  dialog.value = true
  dialogText.value = 'Updating Atlas with Batch Information (All)'
  isBatchRunning.value = true

  try {
    await doBatchInt()
    isBatchRunning.value = false
    dialog.value = false
  } catch (error: any) {
    console.log(error)
    dialogText.value = `Error: ${error.message}`
    setTimeout(() => {
      isBatchRunning.value = false
      dialog.value = false
    }, 10000)
  }
}

const doBatchByDeliveryOption = async (deliveryOption: string) => {
  dialog.value = true
  dialogText.value = `Updating Atlas with Batch Information (${deliveryOption})`
  isBatchRunning.value = true

  try {
    await doBatchInt(deliveryOption)
    isBatchRunning.value = false
    dialog.value = false
  } catch (error: any) {
    console.log(error)
    dialogText.value = `Error: ${error.message}`
    setTimeout(() => {
      isBatchRunning.value = false
      dialog.value = false
    }, 10000)
  }
}

const addDeliveryOption = (item: string) => {
  if (!deliveryOptions.value.includes(item)) {
    deliveryOptions.value.push(item)
  }
}

// Applicant lookup methods
const lookForVariations = async (index: number) => {
  const applicant = applicants.value[index]
  applicant.countryName = getStringValue(baseComposable.country)
  const response = await atlas.doSearchVariationInAtlas(
    applicant,
    baseComposable.isAcs
  )

  const appointments = response.data.appointments
  response.data.applicants.forEach((mApplicant: any) => {
    try {
      mApplicant['Appointment'] = appointments[mApplicant['Id']] || 'None'

      applicant.uids.push(mApplicant['UID__c'])
      applicant.applicants.push(mApplicant)
      applicants.value[index] = { ...applicant }
    } catch (error: any) { }
  })

  handleScenario(applicant, index)
}

const handleScenario = (a: any, i: number) => {
  if (a.uids.length === 1) {
    a.uid = a.uids[0]
    const atlasPpt = a.applicants[0]['Passport_Number__c'].toLowerCase()
    const ourPpt = a.passport.toLowerCase()

    if (atlasPpt === ourPpt) {
      a.category = 'exact'
    } else {
      a.category = 'S/NP'
    }
    a.applicant = a.applicants[0]
    applicants.value[i] = { ...a }
  } else if (a.uids.length > 1) {
    a.applicants.sort((a: any, b: any) => {
      let fa = a['Last_Real_Activity__c'], fb = b['Last_Real_Activity__c']
      if (fa > fb) return -1
      if (fa < fb) return 1
      return 0
    })

    var filteredArray = a.applicants.filter((itm: any) => {
      try {
        const atlasPpt = itm[lookupField.value].toLowerCase()
        const ourPpt = a.passport.toLowerCase()
        return atlasPpt.search(ourPpt) > -1 || ourPpt.search(atlasPpt) > -1
      } catch (error) {
        return true
      }
    })

    if (filteredArray.length === 1) {
      a.uid = filteredArray[0]['UID__c']
      a.category = 'Passport'
      a.multiple = true
      a.applicant = filteredArray[0]
      applicants.value[i] = { ...a }
      return
    }

    filteredArray = a.applicants.filter((itm: any) => {
      return itm['FirstName'].toLowerCase().startsWith(a.givenname.toLowerCase())
    })

    if (filteredArray.length > 1) {
      filteredArray = a.applicants.filter((itm: any) => {
        return itm['FirstName'].toLowerCase().startsWith(a.givenname.substring(0, 2).toLowerCase())
      })
    }

    a.multiple = true

    if (filteredArray.length > 0) {
      a.applicants = filteredArray

      for (let index = 0; index < a.applicants.length; index++) {
        const element = a.applicants[index]
        if (element['Has_Receipt__c'] && element['Number_of_Scheduled_Appointments__c']) {
          a.uid = element['UID__c']
          a.category = 'R/A'
          a.multiple = true
          a.applicant = element
          applicants.value[i] = { ...a }
          return
        }
      }

      for (let index = 0; index < a.applicants.length; index++) {
        const element = a.applicants[index]
        if (element['Has_Receipt__c']) {
          a.uid = element['UID__c']
          a.multiple = true
          a.category = 'R'
          a.applicant = element
          applicants.value[i] = { ...a }
          return
        }
      }
    }
  }
}

const analyzeLeftOversByUID = () => {
  const keys = Object.keys(applicantsByUidNumber.value)

  for (let index = 0; index < keys.length; index++) {
    const key = keys[index]
    const i = applicantsByUidNumber.value[key]
    const a = applicants.value[i]

    handleScenario(a, i)
  }

  dialog.value = false
  isFileProcessed.value = true
}

const analyzeLeftOvers = () => {
  const keys = Object.keys(applicantsByPassportNumber.value)

  for (let index = 0; index < keys.length; index++) {
    const key = keys[index]
    const i = applicantsByPassportNumber.value[key]
    const a = applicants.value[i]

    if (a.uids.length === 0) {
      // Note: lookForVariations is not needed in Atlas360 mode
    } else {
      handleScenario(a, i)
    }
  }

  dialog.value = false
  isFileProcessed.value = true
}

const lookupApplicants = async () => {
  dialog.value = true
  lookupStarted.value = true
  deliveryOptions.value = []
  const batchSize = isUseUid.value ? 100 : 15
  const batches = chunkArray(applicants.value, batchSize)

  applicantsFound.value = 0
  totalApplicantsToFind.value = applicants.value.length

  for (let index = 0; index < batches.length; index++) {
    const array = batches[index]

    const passportArray: string[] = []

    array.forEach((element: Applicant) => {
      if (baseComposable.isUsa.value || isUseBarcode.value) {
        passportArray.push(element.uid || '')
      } else {
        if (!element.uid) {
          passportArray.push(element.passport)
        }
      }
    })

    if (passportArray.length === 0) {
      continue
    }

    const response = await atlas.doSearchInAtlas(
      passportArray,
      fieldName.value,
      true,
      false, // baseComposable.isAcs
    ).finally(() => {
      dialog.value = false
    })

    response.data.applicants.forEach(({ applicant, primary_applicant, other_applicants }: any) => {
      if (
        applicant &&
        (!applicant.TrueAccount__r || isUseUid.value || isUseBarcode.value ||
          applicant['TrueAccount__r']['Name'].toLowerCase() === getStringValue(baseComposable.country))
      ) {
        if (isUseUid.value || isUseBarcode.value) {
          const key = applicant[lookupField.value].toLowerCase()
          if (!(key in applicantsByUidNumber.value)) {
            return
          }
        }

        if (applicant.selectedDeliveryOption) {
          addDeliveryOption(applicant.selectedDeliveryOption)
        }

        try {
          if (!applicant.TrueAccount__r) {
            applicant.TrueAccount__r = {}
            applicant.TrueAccount__r.Name = getStringValue(baseComposable.country)
          }

          let i = -1

          if (isUseBarcode.value) {
            const k = applicant[lookupField.value].toLowerCase()
            i = applicantsByUidNumber.value[k]
            applicant['Passport_Number__c'] = applicants.value[i].passport
            applicant['Appointment_Date'] = applicants.value[i].appointmentDate
          } else if (isUseUid.value) {
            const lookupKey = applicant[lookupField.value].toLowerCase()
            i = applicantsByUidNumber.value[lookupKey]
            applicant['Passport_Number__c'] = applicants.value[i].passport
            applicant['Appointment_Date'] = applicants.value[i].appointmentDate
          } else if (applicant['Passport_Number__c'] && applicant['Passport_Number__c'] !== 'undefined') {
            const lookupKey = applicant[lookupField.value].toLowerCase()
            i = applicantsByPassportNumber.value[lookupKey]
          }

          if (i === -1) {
            return
          }

          const e = applicants.value[i]

          // For UID files, populate names from Atlas response when we have a match
          if (isUseUid.value && applicant['LastName'] && applicant['FirstName']) {
            // Populate surname and given name from Atlas response for UID files
            e.surname = applicant['LastName'] || ''
            e.givenname = applicant['FirstName'] || ''
            e.category = 'exact'
          }

          if (applicant.applicants && applicant.applicants.length > 1) {
            const uniqueUIDs = new Set()
            applicant.applicants.forEach((element: any) => {
              const uid = isUseBarcode.value ? element[lookupField.value] : element['UID__c']

              if (!uniqueUIDs.has(uid)) {
                uniqueUIDs.add(uid)
                e.uids.push(uid)
                e.applicants.push(element)
              }
            })
          } else {
            if (isUseBarcode.value) {
              e.uids.push(applicant[lookupField.value])
            } else {
              e.uids.push(applicant['UID__c'])
            }
            e.applicants.push(applicant)
          }

          if (baseComposable.productId) {
            applicant.productId = baseComposable.productId
          }

          const cleanApplicant = { ...applicant }
          if (cleanApplicant.applicants) {
            delete cleanApplicant.applicants
          }

          relationshipData.value[applicant[lookupField.value]] = {
            applicant: cleanApplicant,
            primary_applicant,
            other_applicants,
          }

          if (applicant['UID__c']) {
            relationshipData.value[applicant['UID__c']] = {
              applicant: cleanApplicant,
              primary_applicant,
              other_applicants,
            }
          }

          applicants.value[i] = { ...e }
          applicantsFound.value += 1
        } catch (error: any) { 
            dialog.value = false

        }
      }
    })
  }

  if (isUseUid.value || isUseBarcode.value) {
    analyzeLeftOversByUID()
  } else {
    analyzeLeftOvers()
  }

  lookupStarted.value = false
}

const handleError = (message: string) => {
  dialogText.value = message || 'An error occurred'
  dialog.value = true

  setTimeout(() => {
    dialog.value = false
  }, 5000)
}

const startBatch = (event: Event) => {
  fileSelected.value = true
  applicantsLookedUp.value = false
  const f = (event.target as HTMLInputElement).files?.[0]
  if (!f) return

  const reader = new FileReader()
  dialog.value = true
  dialogText.value = 'Processing Excel file...'
  isFileProcessed.value = false

  reader.onload = async (e) => {
    dialogText.value = 'Reading file contents...'
    const data = new Uint8Array(e.target?.result as ArrayBuffer)
    const workbook = XLSX.read(data, { type: 'array' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    let values = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true })
    const alternativeFormat = values[1] && values[1][0] === 'Count'

    if (isUseUid.value || isUseBarcode.value) {
      const processedValues = []
      const range = XLSX.utils.decode_range(sheet['!ref'])
      for (let R = range.s.r; R <= range.e.r; ++R) {
        const row = []
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = { r: R, c: C }
          const cellRef = XLSX.utils.encode_cell(cellAddress)
          const cell = sheet[cellRef]
          row.push(cell && cell.w ? cell.w : '')
        }
        processedValues.push(row)
      }
      values = processedValues
    }

    if (!isUseUid.value && !isUseBarcode.value && (alternativeFormat || (values[0] && !values[0][1]))) {
      values.shift()
      values.shift()
    }

    if (isUsa.value) values.shift()

    const rows = values.length
    let index = 0
    const uniqueApplicants = new Set()

    // Initialize progress tracking
    totalApplicantsToFind.value = rows
    applicantsFound.value = 0

    for (let rowNum = 0; rowNum < rows; rowNum++) {
      try {
        const row: any = values[rowNum]
        let processRow = false
        if (alternativeFormat) {
          processRow = row && row[0] && row[0] !== ''
        } else {
          processRow = row && row[0] && String(row[0]).trim() !== ''
        }

        if (!processRow) {
          dialogText.value = `Processing ${index} applicants from file...`
          if (!lookupStarted.value) {
            // Don't hide dialog during lookup
            lookupApplicants()
          }
          break
        }

        // Update progress
        applicantsFound.value = rowNum + 1
        dialogText.value = `Processing row ${rowNum + 1} of ${rows}...`

        let passport = '', surname = '', givenname = '', uid = '', appointmentDate = '', visaClass = null

        if (alternativeFormat) {
          passport = ('' + row[3]).toLowerCase().trim()
          surname = row[2].split(',')[0].trim()
          givenname = row[2].split(',')[1].trim()
          visaClass = row[4]
        } else if (isUseUid.value || isUseBarcode.value) {
          uid = ('' + row[0]).toLowerCase().trim()
        } else if (isUsa.value) {
          try {
            if (row[1] === undefined) throw new Error()
            passport = ('' + row[2]).toLowerCase().trim()
            const parts = row[0].trim().split(' ')
            givenname = parts[0]
            surname = parts.slice(1).join(' ')
            uid = ('' + row[1]).toLowerCase().trim()
            visaClass = ''
            appointmentDate = row[3] || ''
          } catch (error) {
            uid = ('' + row[0]).toLowerCase().trim()
          }
        } else {
          if (row[0].includes(',')) {
            passport = ('' + row[1]).toLowerCase().trim()
            surname = row[0].split(',')[0].trim()
            givenname = row[0].split(',')[1].trim()
            visaClass = row[2]
          } else {
            passport = ('' + row[2]).toLowerCase().trim()
            surname = row[0].trim()
            givenname = row[1].trim()
            visaClass = row[3]
          }
        }

        const uniqueKey = isUseUid.value || isUseBarcode.value ? uid : `${surname}_${givenname}_${passport}`

        if (!uniqueApplicants.has(uniqueKey)) {
          uniqueApplicants.add(uniqueKey)
          applicants.value.push({
            surname,
            givenname,
            passport,
            uid,
            appointmentDate,
            visaClass,
            isBatched: false,
            uids: [],
            category: null,
            applicants: [],
            index,
          })

          if (passport) applicantsByPassportNumber.value[passport] = index
          if (uid) {
            applicantsByUidNumber.value[uid] = index
            if (!isUseUid.value) {
              const newUid = uid.padStart(9, '0')
              applicantsByUidNumber.value[newUid] = index
            }
          }

          index++
        }
      } catch (error) { }
      // Don't hide dialog here - let lookupApplicants() handle it
    }

    applicantsLookedUp.value = true

    if (!lookupStarted.value) {
      lookupApplicants()
    }

  }

  reader.readAsArrayBuffer(f)
}

const exportUnbatchedData = () => {
  let results = []
  for (let index = 0; index < applicants.value.length; index++) {
    const element = applicants.value[index]

    if (!element.uid || !element.applicant) {
      results.push(element)
    }
  }

  return results
}

const exportData = () => {
  let results = []

  for (let index = 0; index < applicants.value.length; index++) {
    const element = applicants.value[index]
    let found = false

    if (!element.uid) continue
    if (!element.applicants || element.applicants.length === 0) continue

    for (let index2 = 0; index2 < element.applicants.length; index2++) {
      const element2 = element.applicants[index2]

      if (element2.UID__c === element.uid) {
        let clonedElement = { ...element2 }
        delete clonedElement.TrueAccount__r
        delete clonedElement.applicants
        results.push(clonedElement)
        found = true
        break
      }
    }

    if (!found) { }
  }

  return results
}

const print = () => {
  const doc = new jsPDF()
  let batchedCount = 0
  const body = applicants.value.map(function (i) {
    if (i.isBatched) batchedCount++
    let fullName = ''
    for (let index = 0; index < i.applicants.length; index++) {
      const element = i.applicants[index]

      if (element.UID__c === i.uid) {
        fullName = `${element.LastName}, ${element.FirstName}`
        break
      }
    }
    return [
      i.surname,
      i.givenname,
      i.passport,
      i.uid,
      i.isBatched,
      i.category,
      fullName,
    ]
  })

  body.sort((a, b) => {
    let fa = a[5], fb = b[5]
    if (fa < fb) return -1
    if (fa > fb) return 1
    return 0
  })

  var y = 5
  doc.setLineWidth(2)
  doc.text(
    15,
    (y = y + 10),
    `${baseComposable.batch_id.value} : ${batchedCount} of ${applicants.value.length} batched`
  )

  autoTable(doc, {
    head: [
      [
        'Surname',
        'Given Name',
        'Passport',
        'UID',
        'Batched',
        'Category',
        'Matched Name',
      ],
    ],
    body,
    startY: 27,
  })

  const now = new Date()
  const nowStr = `${now.getFullYear()}${now.getMonth()}${now.getDate()}${now.getHours()}${now.getMinutes()}${now.getSeconds()}`

  doc.save(`${baseComposable.batch_id.value}-batch-${nowStr}.pdf`)
}

// Lifecycle
onMounted(() => {
  if (isUseBarcode.value) {
    const uidIndex = headers.value.findIndex((h) => h.value === 'uid')
    if (uidIndex > -1) {
      headers.value[uidIndex].text = 'Barcode'
    }
  }

  const stored = sessionStorage.getItem('selectedConsulate')
  if (stored) {
    try {
      selectedConsulate.value = JSON.parse(stored)
    } catch (e) {
      console.error('Failed to parse stored consulate:', e)
    }
  }

  // Check for query parameters
  if (route.query.consulate) {
    const consulateString = route.query.consulate as string
    const parts = consulateString.split(', ')
    if (parts.length === 2) {
      selectedConsulate.value = {
        city: parts[0],
        country: parts[1],
        countryCode: route.query.countryCode || '',
      }
    }
  }
})


// Methods for DataTable interactions
const handleApplicantRowClick = (item: any, index: number, toggleExpansion: () => void) => {
  // Handle row click - for now, just toggle expansion
  toggleExpansion()
}

const handleApplicantRowContextMenu = (event: MouseEvent, item: any, index: number) => {
  // Handle right-click context menu
  // Placeholder for context menu logic
  console.log('Context menu for item:', item, 'at index:', index)
}

// Expose methods for template refs
defineExpose({
  fileUpload: ref(null)
})
const batchMenuOpen = ref(false)
const exportMenuOpen = ref(false)


const exportToExcel = (data: any[], filename: string) => {
  if (data.length === 0) {
    toast.error('No data to export')
    return
  }

  const headers = [
    "Surname", "Given", "Passport", "UID",
    "Batched", "Category", "Matched", "Name"
  ]

  const csvContent = [
    headers.join(','),
    ...data.map(item => [
      item.surname || '',
      item.givenname || '',
      item.passport || '',
      item.uid || '',
      item.isBatched ? 'Batched' : 'Not Batched',
      item.category || '',
      item.isMatched ? 'Matched' : 'Not Matched',
      `${item.applicant?.LastName || ''}, ${item.applicant?.FirstName || ''}`
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  link.click()
  URL.revokeObjectURL(url)

  toast.success('CSV exported successfully')
}
const exportBatched = () => {
  const batched = applicants.value.filter(a => a.isBatched)
  exportToExcel(batched, `${baseComposable.batch_id.value}-batched.csv`)
}

const exportUnbatched = () => {
  const unbatched = applicants.value.filter((a) => !a.isBatched)
  console.log(unbatched)
  exportToExcel(unbatched, `${baseComposable.batch_id.value}-unbatched.xlsx`)
}

const exportDeliveryOption = (type: string) => {
  const premium = applicants.value.filter(
    (a) => a.applicant?.selectedDeliveryOption === type
  )
  exportToExcel(premium, `${baseComposable.batch_id.value}-${type}.xlsx`)
}

</script>
