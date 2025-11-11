<template>
  <div>
    <!-- File Upload Section -->
    <div class="mb-4">
      <slot name="file-upload" />
    </div>

    <!-- Toolbar -->
    <div class="bg-blue-600 text-white px-4 py-2 flex items-center justify-between">
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <div class="flex items-center space-x-4">
        <!-- Country and Batch ID Display -->
        <span v-if="country" class="bg-white text-blue-600 px-2 py-1 rounded text-sm font-medium">
          {{ country }}
        </span>
        <span v-if="batchId" class="bg-white text-blue-600 px-2 py-1 rounded text-sm font-medium">
          Batch ID: {{ batchId }}
        </span>

        <!-- Status Indicators -->
        <span
          v-if="isFileProcessed"
          class="bg-green-500 text-white px-2 py-1 rounded text-sm font-medium"
        >
          File Processed
        </span>
        <span
          v-if="isBatchRunning"
          class="bg-yellow-500 text-white px-2 py-1 rounded text-sm font-medium"
        >
          Batch Running
        </span>

        <!-- Action Buttons -->
        <button
          v-if="!isBatchRunning"
          @click="$emit('lookupApplicants')"
          :disabled="!isFileProcessed"
          class="flex items-center space-x-1 px-3 py-1 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span>Lookup ({{ applicantsCount }})</span>
        </button>

        <button
          v-if="applicantsLookedUp && !isBatchRunning"
          @click="$emit('batchAll')"
          class="flex items-center space-x-1 px-3 py-1 text-white hover:bg-blue-700 text-sm"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 11H15m-3 7.5A9.5 9.5 0 1121.5 12 9.5 9.5 0 0112 2.5z" />
          </svg>
          <span>Start Batch</span>
        </button>

        <button
          @click="$emit('print')"
          class="flex items-center space-x-1 px-3 py-1 text-white hover:bg-blue-700 text-sm"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          <span>Print</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  country?: string
  batchId?: string
  isFileProcessed?: boolean
  isBatchRunning?: boolean
  applicantsLookedUp?: boolean
  applicantsCount?: number
  exportData?: any
  exportUnbatchedData?: any
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Batch Processing',
  applicantsCount: 0
})

// Emits
defineEmits<{
  batchAll: []
  lookupApplicants: []
  print: []
}>()
</script>