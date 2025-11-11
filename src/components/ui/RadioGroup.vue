<template>
  <div class="hal-radio-group" role="radiogroup">
    <label v-if="label" class="hal-radio-group-label">{{ label }}</label>
    <div class="hal-radio-group-items">
      <label
        v-for="(option, index) in options"
        :key="option.value || index"
        class="hal-radio-item"
        :class="{ 'hal-radio-disabled': option.disabled }"
      >
        <input
          type="radio"
          :name="name || `radio-group-${uid}`"
          :value="option.value"
          :checked="modelValue === option.value"
          :disabled="option.disabled"
          @change="updateValue(option.value)"
          class="hal-radio-input"
        />
        <span class="hal-radio-control"></span>
        <span class="hal-radio-label">{{ option.label }}</span>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface RadioOption {
  label: string
  value: any
  disabled?: boolean
}

interface Props {
  modelValue: any
  options: RadioOption[]
  label?: string
  name?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: any]
}>()

// Generate unique ID for radio group
const uid = ref(Math.random().toString(36).substr(2, 9))

const updateValue = (value: any) => {
  emit('update:modelValue', value)
}
</script>

<style scoped>
.hal-radio-group {
  @apply space-y-2;
}

.hal-radio-group-label {
  @apply block text-sm font-medium text-foreground mb-2;
}

.hal-radio-group-items {
  @apply space-y-2;
}

.hal-radio-item {
  @apply flex items-center cursor-pointer;
}

.hal-radio-item.hal-radio-disabled {
  @apply opacity-50 cursor-not-allowed;
}

.hal-radio-input {
  @apply sr-only;
}

.hal-radio-control {
  @apply w-5 h-5 rounded-full border-2 border-muted-foreground/50;
  @apply flex items-center justify-center mr-2;
  @apply transition-all duration-200;
}

.hal-radio-input:checked + .hal-radio-control {
  @apply border-primary;
}

.hal-radio-input:checked + .hal-radio-control::after {
  content: '';
  @apply w-2.5 h-2.5 rounded-full bg-primary;
}

.hal-radio-input:focus-visible + .hal-radio-control {
  @apply ring-2 ring-primary ring-offset-2 ring-offset-background;
}

.hal-radio-label {
  @apply text-sm text-foreground;
}

/* Theme-specific styles */
.theme-dawn .hal-radio-input:checked + .hal-radio-control {
  @apply border-blue-600;
}

.theme-dawn .hal-radio-input:checked + .hal-radio-control::after {
  @apply bg-blue-600;
}

.theme-night .hal-radio-input:checked + .hal-radio-control {
  @apply border-blue-400;
}

.theme-night .hal-radio-input:checked + .hal-radio-control::after {
  @apply bg-blue-400;
}

.theme-nexus .hal-radio-input:checked + .hal-radio-control {
  @apply border-teal-600;
}

.theme-nexus .hal-radio-input:checked + .hal-radio-control::after {
  @apply bg-teal-600;
}

.theme-legacy .hal-radio-input:checked + .hal-radio-control {
  @apply border-indigo-600;
}

.theme-legacy .hal-radio-input:checked + .hal-radio-control::after {
  @apply bg-indigo-600;
}
</style>