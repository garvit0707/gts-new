<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- Warning Alert -->
    <div v-if="warningMessage" class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
      <div class="flex">
        <svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clip-rule="evenodd" />
        </svg>
        <div class="ml-3">
          <p class="text-sm text-yellow-800">{{ warningMessage }}</p>
        </div>
      </div>
    </div>
    <!-- Dynamic Form Component -->
    <component :is="formComponent" :applicant="applicant" :db_record="db_record" :product="product"
      :premium_applicant="premium_applicant" @set-endpoint-url="setEndpointUrl" @last-name="checkLastName"
      @updateApplicant="handleUpdateApplicant" />

    <!-- Action Buttons -->
    <div class="flex flex-wrap gap-4">
      <!-- Main action button with dropdown -->
      <div v-if="labelEndpoint" class="relative">
        <div class="flex">
          <button
            class="inline-flex items-center px-4 py-2 bg-primary hover:bg-accent text-accent-foreground hover:text-accent-foreground font-medium rounded-l-md shadow-sm focus:outline-none  disabled:cursor-not-allowed"
            :disabled="disabled">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Create Shipping Label (AWB)
          </button>
          <button type="button" @click="showDropdown = !showDropdown"
            class="inline-flex leading-none items-center px-3 py-2 bg-primary hover:bg-accent text-accent-foreground hover:text-accent-foreground font-medium rounded-r-md shadow-sm focus:outline-none  disabled:cursor-not-allowed "
            :disabled="disabled">
            <Icon name="mdi-triangle-small-down" size="24" />
          </button>
        </div>

        <!-- Dropdown Menu -->
        <div v-if="showDropdown"
          class="absolute bottom-10 right-[0px] mb-2 w-100 bg-card rounded-md shadow-lg z-10 border">
          <div class="py-1">
            <!-- Switch to Free Document option -->
            <button v-if="premium_applicant || isCODService" @click="switchToFreeDocument"
              class="w-full text-left px-4 py-2 text-sm text-accent-background hover:bg-background flex items-center">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              Switch to Free Collection
              <span class="text-xs text-muted-foreground block">Convert to HAL pickup</span>
            </button>

            <div v-if="premium_applicant || isCODService" class="border-t border"></div>

            <!-- Name manipulation options -->
            <button type="button" @click="combineNames"
              class="w-full text-left px-4 py-2 text-sm text-accent-background hover:bg-accent hover:text-accent-foreground flex items-center border-b">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M11 4h2m-1 4v10m0 0l-4-4m4 4l4-4" />
              </svg>
              Combine Names
            </button>

            <button type="button" @click="swapNames"
              class="w-full text-left px-4 py-2 text-sm text-accent-background hover:bg-accent hover:text-accent-foreground flex items-center border-b">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              Swap Names
            </button>

            <button type="button" @click="deleteName2FromName1"
              class="w-full text-left px-4 py-2 text-sm text-accent-background hover:bg-accent hover:text-accent-foreground flex items-center">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Remove Name2 from Name1
            </button>
          </div>
        </div>
      </div>

      <!-- Hub transfer button -->
      <button v-if="!labelEndpoint" type="button" @click="submitHubTransfer"
        class="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="disabled">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
        Process Hub Transfer (No Label)
      </button>
    </div>
  </form>
  <div v-if="showDropdown" class="fixed inset-0 z-1" @click="showDropdown = false"></div>

</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import ShipmentFormDefault from './ShipmentFormDefault.vue'
import Icon from '~/components/ui/Icon.vue'

const config = useRuntimeConfig()

interface Applicant {
  Name?: string
  Name2?: string
  UID__c?: string
  createdAt?: string
  Document_Delivery_Option__c?: string
  Document_Delivery_Location__r?: { Name?: string }
  productId?: string
  MailingStreet?: string
  Email?: string
  Phone?: string
  LastName?: string
  address?: any
  isHubTransfer?: boolean
}

interface DbRecord {
  cart?: { internal_code?: string }
  validation?: { isUidValidated?: boolean }
  product?: { product?: any }
}

interface Props {
  applicant?: Applicant
  db_record?: DbRecord
  disabled?: boolean
  consulate?: string
  auto?: boolean
  premium_applicant?: boolean
  createNow?: string
  country?: string
}

const props = withDefaults(defineProps<Props>(), {
  applicant: () => ({}),
  db_record: () => ({}),
  disabled: false,
  consulate: '',
  auto: false,
  premium_applicant: false,
  createNow: '',
  country: ''
})

const emit = defineEmits<{
  create: [applicant: Applicant, db_record: DbRecord, premium_applicant: boolean, labelEndpoint: string | null]
  convertToHAL: []
  showMessage: [message: { type: string; text: string }]
  updateApplicant: [applicant: Applicant]
}>()

const handleUpdateApplicant = (updatedApplicant: Applicant) => {
  emit('updateApplicant', updatedApplicant)
}

// Reactive data
const labelEndpoint = ref(config.public.commonLabelUrl || '')
const warningMessage = ref('')
const uidValidated = ref(false)
const showDropdown = ref(false)

// Computed
const isCODService = computed(() => {
  return !props.premium_applicant && !!props.applicant?.productId
})

const formComponent = computed(() => {
  // For now, always use ShipmentFormDefault
  // In the future, add logic for different consulates/countries
  return ShipmentFormDefault
})

const product = computed(() => {
  return props.db_record?.product?.product
})

// Methods
const setEndpointUrl = (url: string) => {
  labelEndpoint.value = url
}

const checkLastName = (lastName: string) => {
  if (lastName?.toLowerCase() !== props.applicant?.LastName?.toLowerCase()) {
    warningMessage.value = `Applicant's Atlas last name ${props.applicant?.LastName} does not match value entered in address ${lastName}`
  }
}

const handleSubmit = async () => {
  // Basic validation - in a real app, you'd use a validation library
  const isValid = true // Simplified validation

  if (isValid) {
    // Create updated applicant with trimmed fields
    const updatedApplicant = { ...props.applicant }

    // Trim fields
    if (updatedApplicant?.Name) {
      updatedApplicant.Name = updatedApplicant.Name.trim()
    }
    if (updatedApplicant?.Name2) { 
      updatedApplicant.Name2 = updatedApplicant.Name2.trim()
    }
    if (updatedApplicant?.MailingStreet) {
      updatedApplicant.MailingStreet = updatedApplicant.MailingStreet.trim()
    }

    // Emit update to parent
    emit('updateApplicant', updatedApplicant)
    emit('create', updatedApplicant, props.db_record!, props.premium_applicant!, labelEndpoint.value)
    warningMessage.value = ''
  }
}
 
const submitHubTransfer = async () => {
  const isValid = true // Simplified validation

  if (isValid) {
    // Create updated applicant with trimmed fields
    const updatedApplicant = { ...props.applicant }

    // Trim fields
    if (updatedApplicant?.Name) {
      updatedApplicant.Name = updatedApplicant.Name.trim()
    }
    if (updatedApplicant?.Name2) {
      updatedApplicant.Name2 = updatedApplicant.Name2.trim()
    }
    if (updatedApplicant?.MailingStreet) {
      updatedApplicant.MailingStreet = updatedApplicant.MailingStreet.trim()
    }

    // Emit update to parent
    emit('updateApplicant', updatedApplicant)

    const clonedApplicant = { ...updatedApplicant, isHubTransfer: true }
    emit('create', clonedApplicant, props.db_record!, props.premium_applicant!, null)
    warningMessage.value = ''
  }
}

const deleteName2FromName1 = () => {
  if (props.applicant?.Name && props.applicant?.Name2) {
    const n = props.applicant.Name.lastIndexOf(props.applicant.Name2)
    if (n >= 0) {
      const updatedApplicant = { ...props.applicant, Name: props.applicant.Name.substring(0, n) }
      emit('updateApplicant', updatedApplicant)
    }
  }
}

const combineNames = () => {
  if (props.applicant?.Name2) {
    const updatedApplicant = {
      ...props.applicant,
      Name: `${props.applicant.Name} ${props.applicant.Name2}`,
      Name2: ''
    }
    emit('updateApplicant', updatedApplicant)
  }
}

const swapNames = () => {
  if (props.applicant?.Name2) {
    const updatedApplicant = {
      ...props.applicant,
      Name: props.applicant.Name2,
      Name2: props.applicant.Name
    }
    emit('updateApplicant', updatedApplicant)
  }
}

const switchToFreeDocument = async () => {
  try {
    // Create updated applicant object
    const updatedApplicant = { ...props.applicant }

    // Clear address to indicate HAL collection
    updatedApplicant.address = undefined

    // Clear COD product ID if present
    if (updatedApplicant.productId) {
      delete updatedApplicant.productId
    }

    // Set document delivery option to free collection
    updatedApplicant.Document_Delivery_Option__c = 'Pick Up'

    // Emit update to parent
    emit('updateApplicant', updatedApplicant)

    // Keep the default label endpoint for HAL collections
    labelEndpoint.value = config.public.commonLabelUrl || ''

    // Emit event to parent to clear premium status and db_record
    emit('convertToHAL')

    // Show success message
    emit('showMessage', {
      type: 'success',
      text: 'Switched to free HAL collection'
    })

    showDropdown.value = false
  } catch (error) {
    console.error('Error switching to free document:', error)
    emit('showMessage', {
      type: 'error',
      text: 'Failed to switch to free collection. Please try again.'
    })
  }
}

// Lifecycle
onMounted(() => {

  // Check if applicant had their last name verified
  uidValidated.value = props.db_record?.validation?.isUidValidated || false


  // Auto submit logic
  let createLabel = false
  if (props.createNow) {
    switch (props.createNow) {
      case 'premium':
        if (props.premium_applicant) createLabel = true
        break
      case 'free':
        if (!props.premium_applicant) createLabel = true
        break
      case 'both':
        createLabel = true
        break
    }
  }


  if (props.auto && !warningMessage.value && createLabel) {
    setTimeout(() => {
      handleSubmit()
    }, 750)
  }

})
</script>
