<template>
  <div v-if="$slots.prepend || $slots.append" class="relative flex items-center leading-none">
    <div v-if="$slots.prepend" class="absolute left-3 top-[20px] transform -translate-y-1/2 pointer-events-none text-accent-background">
      <slot name="prepend" />
    </div>
    <input
      ref="inputRef"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      :class="cn(
        'flex h-9 w-full rounded-md border border-input bg-background dark:bg-gray-800 text-foreground px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 dark:placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        $slots.prepend ? 'pl-10' : '',
        $slots.append ? 'pr-10' : '',
        $attrs.class ?? ''
      )"
      v-bind="{ ...$attrs, class: undefined }"
    />
    <div v-if="$slots.append" class="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
      <slot name="append" />
    </div>
  </div>
  <input
    v-else
    ref="inputRef"
    :value="modelValue"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    :class="cn(
      'flex h-9 w-full rounded-md border border-input bg-background dark:bg-gray-800 text-foreground px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 dark:placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-0 focus-visible:primary disabled:cursor-not-allowed disabled:opacity-50',
      $attrs.class ?? ''
    )"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import { cn } from '~/lib/utils'
import { ref } from 'vue'

const inputRef = ref<HTMLInputElement | null>(null)

defineProps<{
  modelValue?: string | number
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()

defineExpose({ inputRef })

</script>