<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-900">
    <!-- PROMINENT Page Type Banner - GREEN for Dropoff -->
    <div class="bg-green-600 text-white shadow-lg">
      <div class="mx-auto w-full max-w-3xl px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-center gap-3">
          <Icon name="mdi-package-down" :size="32" class="flex-shrink-0" />
          <div class="text-center sm:text-left">
            <div class="text-2xl font-bold tracking-tight">DROPOFF SERVICE</div>
            <div class="text-sm font-medium opacity-90">Passport Submission</div>
          </div>
        </div>
      </div>
    </div>

    <div class="mx-auto w-full max-w-3xl p-4 sm:p-6 lg:p-8">
      <!-- Header -->
      <StorePageHeader
        title="Passport Dropoff"
        :subtitle="`${city.toUpperCase()} - Passport Submission`"
        iconName="mdi-package-down"
      >
        <template #actions>
          <button
            type="button"
            @click="reset"
            :disabled="loading"
            class="inline-flex items-center rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed hover:bg-neutral-50"
            :aria-disabled="loading"
            title="Reset"
          >
            <Icon name="mdi-refresh" :size="16" class="mr-1.5" aria-hidden="true" />
            Reset
          </button>
        </template>
      </StorePageHeader>

      <!-- UID Validation Card -->
      <section class="mb-6 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="p-4 sm:p-5">
          <div class="mb-3 flex items-center gap-2">
            <Icon name="mdi-card-account-details" :size="20" class="text-neutral-700" aria-hidden="true" />
            <h2 class="text-base font-semibold text-neutral-900">Enter UID Number</h2>
          </div>

          <form class="grid gap-4 sm:grid-cols-[1fr_auto]" @submit.prevent="lookupRecord">
            <div>
              <label for="uid-input" class="mb-1.5 block text-sm font-medium text-neutral-800">
                UID Number
              </label>
              <input
                id="uid-input"
                ref="inputFieldRef"
                v-model="fieldValue"
                type="text"
                inputmode="numeric"
                autocomplete="off"
                placeholder="Enter 8-9 digit UID"
                :disabled="showSignaturePad"
                @keydown.enter="lookupRecord"
                class="block w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base leading-6 shadow-inner placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-green-600/20 focus:border-green-600 disabled:bg-neutral-100 disabled:cursor-not-allowed"
              />
              <p class="mt-1.5 text-xs text-neutral-600">
                You can add multiple UIDs one at a time
              </p>
            </div>

            <div class="sm:self-start sm:mt-[26px]">
              <button
                type="submit"
                @click="lookupRecord"
                :disabled="!valid || loading"
                class="w-full sm:w-auto inline-flex items-center justify-center rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
                :aria-disabled="!valid || loading"
              >
                <Icon name="mdi-check-circle" :size="16" class="mr-2" :class="{ 'animate-spin': loading }" aria-hidden="true" />
                {{ loading ? 'Validating...' : 'Validate UID' }}
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- Pending Items List -->
      <section v-if="dtpArray.length > 0" class="mb-6 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="border-b border-neutral-200 bg-neutral-50 px-4 py-3 sm:px-5">
          <div class="flex items-center gap-3">
            <Icon name="mdi-clipboard-list" :size="20" class="text-green-700" aria-hidden="true" />
            <h3 class="flex-1 text-base font-semibold text-neutral-900">Pending Items</h3>
            <span class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
              {{ dtpArray.length }} {{ dtpArray.length === 1 ? 'item' : 'items' }}
            </span>
          </div>
        </div>

        <div class="p-4 sm:p-5">
          <div class="flex flex-wrap gap-2">
            <span
              v-for="(dtp, i) in dtpArray"
              :key="i"
              class="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700"
            >
              <span class="font-semibold text-green-700">{{ i + 1 }}</span>
              <span class="font-mono">{{ displayUid(dtp.uid).display }}</span>
              <Icon
                :name="displayUid(dtp.uid).type === 'ACS' ? 'mdi-shield-check' : 'mdi-card-text'"
                :size="14"
                class="text-neutral-500"
              />
            </span>
          </div>
        </div>
      </section>

      <!-- Signature Collection -->
      <StoreSignaturePad
        v-if="showSignaturePad"
        ref="signaturePadRef"
        title="Customer Signature Required"
        subtitle="Please sign to confirm dropoff"
        height="220px"
        guideText="Sign with your finger or stylus"
        instructions="Your signature confirms submission of all items listed above"
        class="mb-6"
      />

      <!-- Action Buttons -->
      <div v-if="showSignaturePad" class="flex flex-col gap-3">
        <button
          type="button"
          @click="save"
          :disabled="loading"
          class="inline-flex items-center justify-center rounded-md bg-green-700 px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
          :aria-disabled="loading"
        >
          <Icon name="mdi-content-save" :size="20" class="mr-2" :class="{ 'animate-spin': loading }" aria-hidden="true" />
          {{ loading ? 'Processing...' : `Complete Dropoff (${dtpArray.length})` }}
        </button>

        <div class="grid grid-cols-2 gap-3">
          <button
            type="button"
            @click="signaturePadRef?.undo()"
            class="inline-flex items-center justify-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-green-600/20"
          >
            <Icon name="mdi-undo" :size="16" class="mr-1.5" aria-hidden="true" />
            Clear Signature
          </button>
          <button
            type="button"
            @click="reset"
            class="inline-flex items-center justify-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600/20"
          >
            <Icon name="mdi-close" :size="16" class="mr-1.5" aria-hidden="true" />
            Cancel
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <section v-if="!showSignaturePad && dtpArray.length === 0" class="rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div class="p-6 text-center">
          <div class="mx-auto mb-3 h-16 w-16 text-neutral-400">
            <Icon name="mdi-package-down" :size="64" aria-hidden="true" />
          </div>
          <h3 class="text-base font-semibold text-neutral-900">Ready to Validate Dropoff</h3>
          <p class="mt-1 text-sm text-neutral-600">
            Enter UID numbers above to validate items for dropoff. You can add multiple items.
          </p>
        </div>
      </section>

      <!-- Toast Notifications -->
      <Snackbar
        v-model="snackbar.show"
        :color="snackbar.color"
        :message="snackbar.message"
        :timeout="snackbar.timeout"
        location="top-right"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { useAcsUid } from '~/composables/useAcsUid'
import { useStoreApi } from '~/composables/useStoreApi'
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
const { setupDtp } = useStoreApi()
const { processUid, displayUid } = useAcsUid()
const { $chunk } = useNuxtApp()

// Refs
const signaturePadRef = ref<any>(null)
const inputFieldRef = ref<HTMLInputElement | null>(null)

// State
const loading = ref(false)
const hal = ref('')
const showSignaturePad = ref(false)
const fieldValue = ref('')
const dtpArray = ref<Array<{ uid: string }>>([])

const snackbar = ref({
  show: false,
  message: '',
  color: 'success',
  timeout: 5000
})

// Computed
const valid = computed(() => {
  if (!fieldValue.value) return false
  const length = fieldValue.value.length
  return length === 8 || length === 9
})

// Methods
const showNotification = (message: string, color: 'success' | 'error' | 'warning' | 'info' = 'success') => {
  snackbar.value = {
    show: true,
    message,
    color,
    timeout: 5000
  }
}

const reset = () => {
  fieldValue.value = ''
  hal.value = ''
  showSignaturePad.value = false
  dtpArray.value = []
  nextTick(() => {
    inputFieldRef.value?.focus()
  })
}

const processDtps = async (paramsIn: any) => {
  const chunks = $chunk(dtpArray.value, 2)
  let hasError = false

  for (const chunk of chunks) {
    const promises = chunk.map(async (element) => {
      try {
        const processedUid = processUid(element.uid)
        const params = {
          uid: processedUid,
          ...paramsIn
        }

        const result = await setupDtp(params)

        if (result.data.result) {
          showNotification(`${element.uid} successfully dropped off`, 'success')
          const indexToRemove = dtpArray.value.indexOf(element)
          if (indexToRemove !== -1) {
            dtpArray.value.splice(indexToRemove, 1)
          }
        } else {
          showNotification(`${element.uid} had an issue`, 'error')
          hasError = true
        }
      } catch (error) {
        console.error(`Error occurred:`, error)
        showNotification(`Error with ${element.uid}`, 'error')
        hasError = true
      }
    })

    await Promise.all(promises)
  }

  return !hasError
}

const save = async () => {
  const signatureResult = signaturePadRef.value?.saveSignature()

  if (!signatureResult || signatureResult.isEmpty) {
    showNotification('Please provide a signature', 'warning')
    return
  }

  loading.value = true

  try {
    const params = {
      uuid,
      city: city.toLowerCase(),
      trackingNumber: hal.value,
      signatureImage: signatureResult.data
    }

    const success = await processDtps(params)

    if (success && dtpArray.value.length === 0) {
      showNotification('All items successfully processed!', 'success')
      reset()
    }
  } catch (error) {
    console.error('Save error:', error)
    showNotification('Error processing dropoff', 'error')
  } finally {
    loading.value = false
  }
}

const addDocument = (uid: string) => {
  const exists = dtpArray.value.some(item => item.uid === uid)
  if (exists) {
    showNotification('UID already in list', 'warning')
    return
  }

  dtpArray.value.unshift({ uid })
}

const lookupRecord = async () => {
  if (!valid.value) {
    showNotification('Please enter a valid 8-9 digit UID', 'warning')
    return
  }

  loading.value = true

  try {
    const processedUid = processUid(fieldValue.value)
    const params = {
      uuid,
      city: city.toLowerCase(),
      uid: processedUid
    }

    const result = await setupDtp(params)

    if (result.data.result) {
      showSignaturePad.value = true
      addDocument(fieldValue.value)
      fieldValue.value = ''
      showNotification('UID validated successfully', 'success')
      nextTick(() => {
        inputFieldRef.value?.focus()
      })
    } else {
      showNotification('UID validation failed', 'error')
    }
  } catch (error) {
    console.error('Lookup error:', error)
    showNotification('Error validating UID', 'error')
  } finally {
    loading.value = false
  }
}

// Auto-focus on mount
onMounted(() => {
  nextTick(() => {
    inputFieldRef.value?.focus()
  })
})
</script>
