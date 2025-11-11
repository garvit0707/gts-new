<template>
  <header class="mb-6 border-b border-neutral-200 pb-4">
    <div class="flex items-center gap-3">
      <!-- Icon (optional) -->
      <Icon
        v-if="iconName"
        :name="iconName"
        :size="28"
        class="text-neutral-700"
        aria-hidden="true"
      />

      <!-- Title & Subtitle -->
      <div class="flex-1">
        <h1 class="text-xl font-semibold leading-tight text-neutral-900">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="text-sm text-neutral-600">
          {{ subtitle }}
        </p>
      </div>

      <!-- Actions slot -->
      <div v-if="$slots.actions" class="ml-auto">
        <slot name="actions" />
      </div>
    </div>

    <!-- Optional progress bar -->
    <div v-if="showProgress" class="mt-4">
      <div class="flex items-center justify-between text-sm text-neutral-600 mb-1">
        <span>Progress</span>
        <span class="font-medium">{{ Math.round(progress) }}%</span>
      </div>
      <div class="h-2 w-full rounded-full bg-neutral-200">
        <div
          class="h-full rounded-full bg-blue-600 transition-all duration-300"
          :style="{ width: `${progress}%` }"
        />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import Icon from '~/components/ui/Icon.vue'

interface Props {
  title: string
  subtitle?: string
  iconName?: string
  progress?: number
  showProgress?: boolean
}

withDefaults(defineProps<Props>(), {
  iconName: '',
  progress: 0,
  showProgress: false
})
</script>
