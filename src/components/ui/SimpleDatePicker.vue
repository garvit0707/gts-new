<template>
  <div class="relative flex items-center">
    <!-- Fixed Calendar Icon (clickable) -->
    <div
      class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer"
      @click="openPicker"
    >
      <Icon name="calendar" class="w-5 h-5 text-accent-background" />
    </div>

    <!-- Date Input -->
    <input
      ref="dateInput"
      type="date"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      @change="$emit('change', ($event.target as HTMLInputElement).value)"
      :class="cn(
        'flex h-9 w-full rounded-md border border-input bg-background dark:bg-gray-800 text-foreground',
        'pl-1 pr-3 py-1 text-sm shadow-sm transition-colors',
        'file:border-0 file:bg-transparent file:text-sm file:font-medium',
        'placeholder:text-gray-500 dark:placeholder:text-gray-400',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
        'disabled:cursor-not-allowed disabled:opacity-50',
        $attrs.class ?? ''
      )"
      v-bind="{ ...$attrs, class: undefined }"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue"
import { cn } from '~/lib/utils'
import Icon from "./Icon.vue";

const props = defineProps<{
  modelValue?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const dateInput = ref<HTMLInputElement | null>(null)

function openPicker() {
  if (dateInput.value) {
    if ("showPicker" in dateInput.value) {
      // Modern browsers
      (dateInput.value as any).showPicker()
    } else {
      // Fallback for older browsers
      dateInput.value.focus()
    }
  }
}
</script>

<style scoped>

/* Hide native calendar icon (Chrome, Safari, Edge) */
input[type="date"]::-webkit-calendar-picker-indicator {
  display: none;
  -webkit-appearance: none;
  appearance: none;
}

/* Hide clear button (Chrome, Edge) */
input[type="date"]::-webkit-clear-button {
  display: none;
}

/* Hide inner spin buttons (Chrome) */
input[type="date"]::-webkit-inner-spin-button {
  display: none;
}

/* Hide icon in Firefox */
input[type="date"] {
  -moz-appearance: textfield;
}

</style>
