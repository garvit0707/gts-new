<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-900">
    <!-- Simple Header -->
    <div class="bg-indigo-600 text-white shadow-lg">
      <div class="mx-auto w-full max-w-2xl px-4 py-4 sm:px-6">
        <div class="flex items-center gap-3">
          <Icon name="mdi-cloud-upload" :size="28" />
          <div>
            <h1 class="text-xl font-bold">File Upload</h1>
            <p class="text-sm opacity-90">{{ city.toUpperCase() }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mx-auto w-full max-w-2xl p-4 sm:p-6">
      <!-- Upload Card -->
      <Card>
        <div class="p-6 space-y-6">
          <div>
            <h2 class="text-lg font-semibold mb-4">Upload Document</h2>

            <!-- File Selection -->
            <div class="space-y-4">
              <div>
                <label class="text-sm font-medium text-neutral-800 block mb-2">
                  Select File
                </label>
                <div
                  @click="fileInputRef?.click()"
                  class="flex items-center gap-3 rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-colors"
                  :class="{ 'opacity-50 cursor-not-allowed': uploading }"
                >
                  <Icon name="mdi-paperclip" :size="24" class="text-neutral-500" />
                  <div class="flex-1">
                    <p v-if="fileDetails" class="font-medium text-neutral-900">{{ fileDetails.name }}</p>
                    <p v-else class="text-neutral-600">Click to select a file</p>
                    <p v-if="fileDetails" class="text-xs text-neutral-500 mt-1">
                      {{ (fileDetails.size / 1024).toFixed(2) }} KB
                    </p>
                  </div>
                </div>
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="*"
                  @change="onFileSelected"
                  :disabled="uploading"
                  style="display: none"
                />
              </div>

              <!-- Date Selection -->
              <div>
                <label class="text-sm font-medium text-neutral-800 block mb-2">
                  Select Date
                </label>
                <Input
                  v-model="selectedDate"
                  type="date"
                  :disabled="uploading"
                />
              </div>
            </div>
          </div>

          <!-- Upload Button -->
          <div class="flex justify-end">
            <Button
              @click="uploadFile"
              :disabled="!selectedFile || uploading"
              variant="default"
              size="lg"
              class="bg-indigo-600 hover:bg-indigo-700 min-w-[140px]"
            >
              <Icon name="mdi-cloud-upload" :size="20" class="mr-2" :class="{ 'animate-spin': uploading }" />
              {{ uploading ? 'Uploading...' : 'Upload' }}
            </Button>
          </div>
        </div>
      </Card>

      <!-- Upload Progress Dialog -->
      <div v-if="uploading" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Card class="max-w-sm mx-4">
          <div class="p-6 text-center space-y-4">
            <Icon name="mdi-cloud-upload" :size="48" class="text-indigo-600 animate-pulse" />
            <div>
              <h3 class="font-semibold text-lg">{{ dialogText }}</h3>
              <div class="mt-3 h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
                <div class="h-full bg-indigo-600 animate-pulse" style="width: 60%"></div>
              </div>
            </div>
          </div>
        </Card>
      </div>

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
import { ref, computed } from 'vue'
import axios from 'axios'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import Snackbar from '~/components/ui/Snackbar.vue'

// Page meta - Public upload page
definePageMeta({
  auth: false,
  layout: 'default'
})

// Route params
const route = useRoute()
const uuid = route.params.uuid as string
const city = route.params.city as string

// Refs
const fileInputRef = ref<HTMLInputElement>()

// State
const selectedFile = ref<File | null>(null)
const selectedDate = ref(new Date().toISOString().substr(0, 10))
const uploading = ref(false)
const dialogText = ref('Uploading file...')
const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')
const timeout = ref(5000)
const fileDetails = ref<{ name: string; size: number; type: string } | null>(null)

// Methods
const onFileSelected = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) {
    fileDetails.value = null
    selectedFile.value = null
    return
  }

  fileDetails.value = {
    name: file.name,
    size: file.size,
    type: file.type
  }

  selectedFile.value = file
}

const uploadFile = async () => {
  if (!selectedFile.value) {
    showSnackbar('Please select a file to upload', 'error')
    return
  }

  uploading.value = true

  try {
    // Step 1: Get presigned URL
    const presignedUrlResponse = await axios.post(
      `${process.env.applicationsURL}/generate_presigned_url`,
      {
        uuid,
        city,
        fileName: selectedFile.value.name,
        fileType: selectedFile.value.type,
        date: selectedDate.value
      }
    )

    const presignedUrl = presignedUrlResponse.data.uploadUrl

    if (!presignedUrl) {
      throw new Error('Failed to get presigned URL')
    }

    // Step 2: Upload file to S3
    await axios.put(presignedUrl, selectedFile.value, {
      headers: {
        'Content-Type': selectedFile.value.type
      },
      transformRequest: [(data) => data]
    })

    showSnackbar('File uploaded successfully!', 'success')
    resetForm()
  } catch (error: any) {
    console.error('Upload error:', error)
    showSnackbar(
      `Upload failed: ${error.response?.data?.message || error.message}`,
      'error'
    )
  } finally {
    uploading.value = false
  }
}

const showSnackbar = (message: string, color = 'success') => {
  snackbar_message.value = message
  snackbar_color.value = color
  snackbar.value = true
}

const resetForm = () => {
  selectedFile.value = null
  fileDetails.value = null
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}
</script>
