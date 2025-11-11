<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    @click="$emit('update:modelValue', false)"
  >
    <div
      class="bg-card rounded-lg shadow-lg max-w-md w-full mx-4 p-6"
      @click.stop
    >
      <div class="text-center">
        <h3 class="text-lg font-semibold mb-4 text-accent-background">{{ title }}</h3>

        <!-- Progress Spinner -->
        <div class="flex justify-center mb-4">
          <div v-if="!showProgress" class="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
          <div v-else class="relative">
            <svg class="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#e5e7eb"
                stroke-width="2"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#3b82f6"
                stroke-width="2"
                :stroke-dasharray="`${computedProgress}, 100`"
              />
            </svg>
            <div class="absolute inset-0 flex items-center justify-center">
              <span class="text-sm font-medium text-accent-background">{{ Math.round(computedProgress) }}%</span>
            </div>
          </div>
        </div>

        <p class="text-accent-background mb-2">{{ message }}</p>

        <div v-if="details" class="text-sm text-accent-background">
          {{ details }}
        </div>

        <!-- Progress Steps -->
        <div v-if="steps && steps.length" class="mt-4 space-y-2">
          <div
            v-for="(step, index) in steps"
            :key="index"
            class="flex items-center space-x-2 text-sm"
            :class="getStepClass(step.status)"
          >
            <div class="flex-shrink-0">
              <svg
                v-if="step.status === 'loading'"
                class="animate-spin h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <svg
                v-else
                class="h-4 w-4"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  v-if="step.status === 'completed'"
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
                <path
                  v-else-if="step.status === 'error'"
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clip-rule="evenodd"
                />
                <circle
                  v-else
                  cx="10"
                  cy="10"
                  r="2"
                />
              </svg>
            </div>
            <span class="text-accent-background">{{ step.title }}</span>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div v-if="showActions" class="flex justify-end space-x-2 mt-6">
        <button
          v-if="allowCancel"
          class="px-4 py-2 text-gray-600 hover:text-gray-800"
          @click="$emit('cancel')"
        >
          Cancel
        </button>
        <button
          v-if="showRetry"
          class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          @click="$emit('retry')"
        >
          Retry
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Step {
  title: string
  status: 'pending' | 'loading' | 'completed' | 'error'
}

interface Props {
  modelValue: boolean
  title?: string
  message?: string
  details?: string
  progress?: number
  showProgress?: boolean
  count?: number
  total?: number
  steps?: Step[]
  allowCancel?: boolean
  showRetry?: boolean
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Processing...',
  message: 'Please wait while we process your request.',
  progress: 0,
  showProgress: false,
  count: 0,
  total: 0,
  allowCancel: false,
  showRetry: false,
  showActions: false
})

// Computed progress from count and total if not explicitly provided
const computedProgress = computed(() => {
  if (props.showProgress && props.total > 0) {
    return (props.count / props.total) * 100
  }
  return props.progress
})

// Emits
defineEmits<{
  'update:modelValue': [value: boolean]
  cancel: []
  retry: []
}>()

const getStepIcon = (status: Step['status']) => {
  switch (status) {
    case 'completed':
      return 'mdi-check-circle'
    case 'loading':
      return 'mdi-loading'
    case 'error':
      return 'mdi-alert-circle'
    default:
      return 'mdi-circle-outline'
  }
}

const getStepIconColor = (status: Step['status']) => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'loading':
      return 'primary'
    case 'error':
      return 'error'
    default:
      return 'medium-emphasis'
  }
}

const getStepClass = (status: Step['status']) => {
  switch (status) {
    case 'completed':
      return 'text-success'
    case 'loading':
      return 'text-primary'
    case 'error':
      return 'text-error'
    default:
      return 'text-medium-emphasis'
  }
}
</script>

<style scoped>
.v-progress-circular {
  margin: 0 auto;
}

.v-list-item {
  min-height: 32px;
}
</style>