<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-900">
    <!-- PROMINENT Page Type Banner -->
    <div class="bg-blue-600 text-white shadow-lg">
      <div class="mx-auto w-full max-w-3xl px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-center gap-3">
          <Icon name="mdi-package-variant" :size="32" class="flex-shrink-0" />
          <div class="text-center sm:text-left">
            <div class="text-2xl font-bold tracking-tight">PICKUP SERVICE</div>
            <div class="text-sm font-medium opacity-90">Passport Collection</div>
          </div>
        </div>
      </div>
    </div>

    <div class="mx-auto w-full max-w-3xl p-4 sm:p-6 lg:p-8">
      <!-- Header -->
      <StorePageHeader
        title="Passport Collection"
        :subtitle="`${city.toUpperCase()} Collection Center`"
        iconName="mdi-package-variant"
      >
        <template #actions>
          <button
            type="button"
            @click="reset(false)"
            :disabled="halArray.length === 0 && !showSignaturePad"
            class="inline-flex items-center rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed hover:bg-neutral-50"
            :aria-disabled="halArray.length === 0 && !showSignaturePad"
            title="Refresh"
          >
            <Icon name="mdi-refresh" :size="16" class="mr-1.5" aria-hidden="true" />
            Refresh
          </button>
        </template>
      </StorePageHeader>

      <!-- Lookup card -->
      <section class="mb-6 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="p-4 sm:p-5">
          <div class="mb-3 flex items-center gap-2">
            <Icon name="mdi-card-account-details" :size="20" class="text-neutral-700" aria-hidden="true" />
            <h2 class="text-base font-semibold text-neutral-900">Enter UID or Passport Number</h2>
          </div>

          <form class="grid gap-4 sm:grid-cols-[1fr_auto]" @submit.prevent="lookupRecord">
            <div>
              <label for="lookup" class="mb-1.5 block text-sm font-medium text-neutral-800">
                UID / Passport
              </label>
              <input
                id="lookup"
                ref="inputFieldRef"
                v-model="fieldValue"
                type="text"
                inputmode="numeric"
                autocomplete="off"
                placeholder="8–9 digit UID or passport number"
                :disabled="showSignaturePad"
                @keydown.enter="lookupRecord"
                class="block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base leading-6 shadow-inner placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-neutral-100 disabled:cursor-not-allowed"
              />
              <p class="mt-1.5 text-xs text-neutral-600">
                Tip: Paste from clipboard is supported.
              </p>
            </div>

            <div class="sm:self-start sm:mt-[26px]">
              <button
                v-if="!halNumber"
                type="submit"
                @click="lookupRecord"
                :disabled="!valid || showLookupLoader"
                class="w-full sm:w-auto inline-flex items-center justify-center rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
                :aria-disabled="!valid || showLookupLoader"
              >
                <Icon name="mdi-magnify" :size="16" class="mr-2" :class="{ 'animate-spin': showLookupLoader }" aria-hidden="true" />
                {{ showLookupLoader ? 'Searching...' : 'Lookup' }}
              </button>
              <button
                v-else
                type="button"
                @click="resetForAddition"
                class="w-full sm:w-auto inline-flex items-center justify-center rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600/20"
              >
                <Icon name="mdi-plus" :size="16" class="mr-2" aria-hidden="true" />
                Add Another
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- Found Records Display -->
      <section v-if="halArray.length > 0" class="mb-6 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="border-b border-neutral-200 bg-neutral-50 px-4 py-3 sm:px-5">
          <div class="flex items-center gap-3">
            <Icon name="mdi-package-check" :size="20" class="text-green-700" aria-hidden="true" />
            <h3 class="flex-1 text-base font-semibold text-neutral-900">Ready for Collection</h3>
            <span class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
              {{ halArray.length }} {{ halArray.length === 1 ? 'item' : 'items' }}
            </span>
          </div>
        </div>

        <div class="divide-y divide-neutral-200 p-4 sm:p-5">
          <div
            v-for="(hal, i) in halArray"
            :key="i"
            class="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
          >
            <div class="flex items-center gap-3 flex-1">
              <span class="inline-flex items-center justify-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                {{ i + 1 }}
              </span>
              <div class="flex-1">
                <p class="font-mono text-sm font-semibold text-neutral-900">{{ hal.halNumber }}</p>
                <p class="text-sm text-neutral-600">{{ hal.fieldValue }}</p>
                <p v-if="hal.index !== 0" class="text-xs text-neutral-500">Index: {{ hal.index }}</p>
              </div>
            </div>
            <div v-if="hal.location" class="sm:ml-auto">
              <span class="inline-flex items-center rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-700">
                <Icon name="mdi-map-marker" :size="12" class="mr-1" />
                {{ hal.location }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Signature Collection -->
      <StoreSignaturePad
        v-if="showSignaturePad"
        ref="signaturePadRef"
        title="Customer Signature Required"
        subtitle="Please sign to complete collection"
        height="220px"
        guideText="Sign with your finger or stylus"
        instructions="Your signature confirms receipt of all items listed above"
        class="mb-6"
      />

      <!-- Action Buttons -->
      <div v-if="showSignaturePad" class="flex flex-col gap-3">
        <button
          type="button"
          @click="save"
          :disabled="showLookupLoader"
          class="inline-flex items-center justify-center rounded-md bg-green-700 px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
          :aria-disabled="showLookupLoader"
        >
          <Icon name="mdi-content-save" :size="20" class="mr-2" :class="{ 'animate-spin': showLookupLoader }" aria-hidden="true" />
          {{ showLookupLoader ? 'Processing...' : `Complete Collection (${halArray.length})` }}
        </button>

        <div class="grid grid-cols-2 gap-3">
          <button
            type="button"
            @click="signaturePadRef?.undo()"
            class="inline-flex items-center justify-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <Icon name="mdi-undo" :size="16" class="mr-1.5" aria-hidden="true" />
            Clear Signature
          </button>
          <button
            type="button"
            @click="reset(false)"
            class="inline-flex items-center justify-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600/20"
          >
            <Icon name="mdi-close" :size="16" class="mr-1.5" aria-hidden="true" />
            Cancel
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <section v-if="!showSignaturePad && halArray.length === 0" class="rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="p-6 text-center">
          <div class="mx-auto mb-3 h-16 w-16 text-neutral-400">
            <Icon name="mdi-package-variant-closed" :size="64" aria-hidden="true" />
          </div>
          <h3 class="text-base font-semibold text-neutral-900">Ready to Validate Collection</h3>
          <p class="mt-1 text-sm text-neutral-600">
            Enter a UID or passport number above to begin the collection process.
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
import { ref, computed, watch, nextTick } from 'vue'
import axios from 'axios'
import { useAcsUid } from '~/composables/useAcsUid'
import Icon from '~/components/ui/Icon.vue'
import Snackbar from '~/components/ui/Snackbar.vue'
import StorePageHeader from '~/components/store/StorePageHeader.vue'
import StoreSignaturePad from '~/components/store/StoreSignaturePad.vue'

// Page meta - Public customer-facing page
definePageMeta({
  auth: false,
  layout: 'default'
})

// Route params
const route = useRoute()
const uuid = route.params.uuid as string
const city = route.params.city as string

// Composables
const { processUid } = useAcsUid()
const { $config } = useNuxtApp()

// Refs
const signaturePadRef = ref<any>(null)
const inputFieldRef = ref<HTMLInputElement | null>(null)

// State
const index = ref(0)
const halNumber = ref<string | null>(null)
const location = ref<string | null>(null)
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(7000)
const showLookupLoader = ref(false)
const hal = ref('notused')
const showSignaturePad = ref(false)
const fieldValue = ref('')
const halArray = ref<Array<{
  fieldValue: string
  location: string | null
  halNumber: string | null
  index: number
}>>([])

// Computed
const valid = computed(() => {
  return !!hal.value && !!fieldValue.value
})

// Methods
const showSnackbarMessage = (message: string, color: string = 'success') => {
  snackbar_message.value = message
  snackbar_color.value = color
  snackbar.value = true
}

const addDocument = () => {
  halArray.value.unshift({
    fieldValue: fieldValue.value,
    location: location.value,
    halNumber: halNumber.value,
    index: index.value
  })
}

const resetForAddition = () => {
  addDocument()
  fieldValue.value = ''
  halNumber.value = ''
  index.value = 0
  nextTick(() => {
    inputFieldRef.value?.focus()
  })
}

const reset = (skipConfirm = false) => {
  if (
    skipConfirm ||
    confirm('Are you sure you want to start over and redo your signature?')
  ) {
    fieldValue.value = ''
    halArray.value = []
    showSignaturePad.value = false
    halNumber.value = null
    location.value = null
    index.value = 0
    nextTick(() => {
      inputFieldRef.value?.focus()
    })
  }
}

const save = async () => {
  const signatureResult = signaturePadRef.value?.saveSignature()

  if (!signatureResult || signatureResult.isEmpty) {
    showSnackbarMessage('Please provide a signature before saving', 'error')
    return
  }

  let isError = false
  let successCount = 0
  const { data } = signatureResult

  showLookupLoader.value = true

  try {
    for (let i = 0; i < halArray.value.length; i++) {
      const element = halArray.value[i]

      const processedFieldValue = processUid(element.fieldValue)
      const params = {
        uuid,
        city: city.toLowerCase(),
        fieldValue: processedFieldValue,
        signatureImage: data
      }

      try {
        const result = await axios.post(`${$config.public.applicationsURL}/hal_pickup`, params)

        if (result.data.result) {
          successCount++
        } else {
          showSnackbarMessage(`${element.fieldValue} had an issue during processing`, 'error')
          isError = true
        }
      } catch (error) {
        showSnackbarMessage(`Error processing ${element.fieldValue}`, 'error')
        isError = true
      }
    }

    if (successCount > 0) {
      const message =
        successCount === halArray.value.length
          ? `All ${successCount} item(s) successfully collected!`
          : `${successCount} of ${halArray.value.length} items collected`
      showSnackbarMessage(message, 'success')
    }

    if (!isError) {
      reset(true)
    }
  } finally {
    showLookupLoader.value = false
  }
}

const findLocation = async (trackingNumber: string) => {
  location.value = null
  try {
    const result = await axios.get(
      `${$config.public.applicationsURL}/find_bin/${city.toLowerCase()}/${trackingNumber}`
    )

    const locationObj = result.data.results?.[trackingNumber]
    if (locationObj) {
      location.value = `Bin ${locationObj.bin} ${locationObj.divider} Index: ${locationObj.index}`
    }
  } catch (error) {
    console.error('Error finding location:', error)
  }
}

const lookupRecord = async () => {
  if (!fieldValue.value?.trim()) {
    showSnackbarMessage('Please enter a UID or passport number', 'error')
    return
  }

  showLookupLoader.value = true

  try {
    const fieldValueWithoutWhitespace = fieldValue.value.replace(/\s/g, '')
    const processedFieldValue = processUid(fieldValueWithoutWhitespace)

    const params = {
      uuid,
      city: city.toLowerCase(),
      fieldValue: processedFieldValue
    }

    const result = await axios.post(`${$config.public.applicationsURL}/hal_pickup`, params)

    if (result.data.result) {
      halNumber.value = result.data.trackingNumber
      index.value = result.data.index
      showSignaturePad.value = true

      await findLocation(result.data.trackingNumber)
      resetForAddition()

      showSnackbarMessage(`Record found: ${processedFieldValue}`, 'success')
    } else {
      showSnackbarMessage(`${fieldValue.value} is not valid for collection at ${city}`, 'error')
      fieldValue.value = ''
      nextTick(() => {
        inputFieldRef.value?.focus()
      })
    }
  } catch (error) {
    console.error('Lookup error:', error)
    showSnackbarMessage('Error during lookup. Please try again.', 'error')
    fieldValue.value = ''
  } finally {
    showLookupLoader.value = false
  }
}

// Watchers
watch(fieldValue, (val) => {
  valid.value = !!hal.value && !!val
})
</script>
