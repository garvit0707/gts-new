<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-900">
    <!-- PROMINENT Page Type Banner - ORANGE for Reserve -->
    <div class="bg-orange-600 text-white shadow-lg">
      <div class="mx-auto w-full max-w-3xl px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-center gap-3">
          <Icon name="mdi-calendar-clock" :size="32" class="flex-shrink-0" />
          <div class="text-center sm:text-left">
            <div class="text-2xl font-bold tracking-tight">RESERVE SLOT</div>
            <div class="text-sm font-medium opacity-90">Passport Collection Reservation</div>
          </div>
        </div>
      </div>
    </div>

    <div class="mx-auto w-full max-w-3xl p-4 sm:p-6 lg:p-8">
      <!-- Header with Hours -->
      <StorePageHeader
        title="Reserve Collection Slot"
        :subtitle="`${city.toUpperCase()} Collection Center`"
        iconName="mdi-calendar-clock"
        :progress="((currentStep - 1) / 5) * 100"
        :showProgress="currentStep > 1"
      />

      <!-- Business Hours Check / Introduction -->
      <section v-if="currentStep === 1" class="mb-6 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="p-6">
          <div v-if="!isOpen" class="mb-4 rounded-lg bg-amber-50 border border-amber-200 p-4">
            <div class="flex items-start gap-3">
              <Icon name="mdi-clock-alert" :size="20" class="text-amber-700 mt-0.5" />
              <div>
                <h3 class="text-sm font-semibold text-amber-900">Location Closed</h3>
                <p class="mt-1 text-sm text-amber-800">
                  Hours: {{ hours.opening_time }} to {{ hours.closing_time }}
                  <span v-if="hours.time_zone" class="text-xs">({{ hours.time_zone }})</span>
                </p>
              </div>
            </div>
          </div>

          <div v-else class="prose prose-sm max-w-none">
            <p class="text-neutral-700 whitespace-pre-line">{{ messages.introduction }}</p>
          </div>

          <button
            v-if="isOpen"
            type="button"
            @click="currentStep = 2"
            class="mt-6 w-full inline-flex items-center justify-center rounded-md bg-orange-700 px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-orange-800 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
          >
            Accept And Continue
          </button>
        </div>
      </section>

      <!-- Step 2: Camera Capture -->
      <section v-if="currentStep === 2" class="mb-6">
        <StoreCameraCapture
          @photo-accepted="handlePhotoAccepted"
          @photo-reset="handlePhotoReset"
        />
      </section>

      <!-- Step 3: Surname -->
      <section v-if="currentStep === 3" class="mb-6 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="p-4 sm:p-5">
          <h2 class="mb-4 text-base font-semibold text-neutral-900">Enter Your Surname</h2>

          <div class="mb-4">
            <label for="surname" class="mb-1.5 block text-sm font-medium text-neutral-800">
              Surname (Last Name)
            </label>
            <input
              id="surname"
              v-model="surname"
              type="text"
              autocomplete="family-name"
              placeholder="Enter your surname"
              class="block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base leading-6 shadow-inner placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-600/20 focus:border-orange-600"
            />
          </div>

          <button
            type="button"
            @click="currentStep = 4"
            :disabled="!surname"
            class="w-full inline-flex items-center justify-center rounded-md bg-orange-700 px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-orange-800 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
            :aria-disabled="!surname"
          >
            Continue to Signature
          </button>
        </div>
      </section>

      <!-- Step 4: Signature -->
      <StoreSignaturePad
        v-if="currentStep === 4"
        ref="signaturePadRef"
        title="Your Signature"
        subtitle="Please sign to confirm your reservation"
        height="200px"
        guideText="Sign with your finger or stylus"
        instructions="Your signature is required to complete the reservation"
        class="mb-6"
      />

      <!-- Step 4: Action Buttons -->
      <div v-if="currentStep === 4" class="flex flex-col gap-3 mb-6">
        <button
          type="button"
          @click="save"
          :disabled="showLookupLoader"
          class="inline-flex items-center justify-center rounded-md bg-orange-700 px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-orange-800 focus:outline-none focus:ring-2 focus:ring-orange-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
          :aria-disabled="showLookupLoader"
        >
          <Icon name="mdi-check-circle" :size="20" class="mr-2" :class="{ 'animate-spin': showLookupLoader }" aria-hidden="true" />
          {{ showLookupLoader ? 'Processing...' : 'Prepare For Pickup' }}
        </button>

        <button
          type="button"
          @click="signaturePadRef?.undo()"
          class="inline-flex items-center justify-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
        >
          <Icon name="mdi-undo" :size="16" class="mr-1.5" aria-hidden="true" />
          Clear Signature
        </button>
      </div>

      <!-- Step 5: Pickup Code Display -->
      <section v-if="currentStep === 5" class="rounded-lg border-2 border-green-600 bg-white shadow-lg">
        <div class="bg-green-600 text-white px-6 py-4 text-center">
          <Icon name="mdi-check-circle" :size="32" class="mb-2" />
          <h2 class="text-xl font-bold">Reservation Complete!</h2>
        </div>
        <div class="p-8 text-center">
          <p class="mb-4 text-sm text-neutral-600">Your pickup code is:</p>
          <div class="mb-6 inline-block rounded-lg bg-neutral-100 px-8 py-6">
            <p class="text-4xl font-bold tracking-wider text-neutral-900">{{ pickupCode }}</p>
          </div>
          <p class="text-sm text-neutral-600">
            Please present this code when collecting your passport at {{ city.toUpperCase() }}
          </p>
        </div>
      </section>

      <!-- Toast Notifications -->
      <Snackbar
        v-model="snackbar"
        :color="snackbar_color"
        :message="snackbar_message"
        :timeout="timeout"
        location="top-right"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import axios from 'axios'
import { DateTime } from 'luxon'
import Icon from '~/components/ui/Icon.vue'
import Snackbar from '~/components/ui/Snackbar.vue'
import StorePageHeader from '~/components/store/StorePageHeader.vue'
import StoreSignaturePad from '~/components/store/StoreSignaturePad.vue'
import StoreCameraCapture from '~/components/store/StoreCameraCapture.vue'

// Page meta - Public customer-facing page
definePageMeta({
  auth: false,
  layout: 'default'
})

const ENDPOINT = `${process.env.applicationsURL}/hal_reserve_slot`

// Route params
const route = useRoute()
const uuid = route.params.uuid as string
const city = route.params.city2 as string

// Async data - Load hours and messages
const { data: asyncData } = await useAsyncData(async () => {
  const params = { uuid, city }

  try {
    const result = await axios.post(ENDPOINT, params)
    if (result.data) {
      return result.data
    }
  } catch (error) {
    console.error(error)
  }

  return { messages: {}, hours: null }
})

const messages = computed(() => asyncData.value?.messages || {})
const hours = computed(() => asyncData.value?.hours || null)

const isOpen = computed(() => {
  if (!hours.value) return true

  const { opening_time, closing_time, time_zone } = hours.value
  const now = DateTime.now().setZone(time_zone)

  let openingDateTime = DateTime.fromFormat(opening_time, 'HH:mm', { zone: time_zone })
  let closingDateTime = DateTime.fromFormat(closing_time, 'HH:mm', { zone: time_zone })

  if (closingDateTime <= openingDateTime) {
    closingDateTime = closingDateTime.plus({ days: 1 })
  }

  return now >= openingDateTime && now <= closingDateTime
})

// Refs
const signaturePadRef = ref<any>(null)

// State
const currentStep = ref(1)
const surname = ref('')
const pickupCode = ref<string | null>(null)
const croppedImage = ref('')
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(7000)
const showLookupLoader = ref(false)

// Methods
const showNotification = (message: string, color: string = 'success') => {
  snackbar_message.value = message
  snackbar_color.value = color
  snackbar.value = true
}

const handlePhotoAccepted = (imageData: string) => {
  croppedImage.value = imageData
  currentStep.value = 3
  showNotification('Photo accepted successfully', 'success')
}

const handlePhotoReset = () => {
  croppedImage.value = ''
}

const save = async () => {
  const signatureResult = signaturePadRef.value?.saveSignature()

  if (!signatureResult || signatureResult.isEmpty) {
    showNotification('Please provide a signature', 'warning')
    return
  }

  showLookupLoader.value = true

  try {
    const params = {
      uuid,
      surname: surname.value,
      city,
      signatureImage: signatureResult.data,
      profileImage: croppedImage.value
    }

    const result = await axios.post(ENDPOINT, params)

    if (result.data.result) {
      pickupCode.value = result.data.pickupCode
      currentStep.value = 5
      showNotification(`Your pickup code is ${pickupCode.value}`, 'success')
    } else {
      showNotification('There was an issue processing your reservation', 'error')
    }
  } catch (error) {
    console.error(error)
    showNotification('Error processing reservation', 'error')
  } finally {
    showLookupLoader.value = false
  }
}
</script>
