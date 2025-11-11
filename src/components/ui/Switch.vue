<template>
  <label class="relative inline-flex items-center cursor-pointer">
    <input
      type="checkbox"
      :checked="modelValue"
      @change="$emit('update:modelValue', $event.target.checked)"
      class="sr-only peer"
      :disabled="disabled"
    />
    <div :class="cn(switchVariants({ size, disabled }), 'peer', switchClasses)">
      <div :class="cn('transition-transform', thumbClasses)" />
    </div>
    <span v-if="label" :class="cn('ml-3 text-sm font-medium', disabled ? 'text-muted-foreground' : 'text-foreground')">
      {{ label }}
    </span>
  </label>
</template>

<script setup lang="ts">
/* @vue-ignore */
import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import { cn } from '~/lib/utils'
import { computed } from 'vue'

const switchVariants = cva(
  'relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'h-5 w-9',
        default: 'h-6 w-11',
        lg: 'h-7 w-12',
      },
      disabled: {
        true: 'opacity-50 cursor-not-allowed',
        false: '',
      },
    },
    defaultVariants: {
      size: 'default',
      disabled: false,
    },
  }
)

interface SwitchProps {
  modelValue?: boolean
  size?: VariantProps<typeof switchVariants>['size']
  disabled?: boolean
  label?: string
}

const props = withDefaults(defineProps<SwitchProps>(), {
  modelValue: false,
  disabled: false,
})

defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const switchClasses = computed(() => 
  props.modelValue 
    ? 'bg-primary' 
    : 'bg-input'
)

const thumbClasses = computed(() => {
  const baseClasses = 'pointer-events-none block rounded-full bg-background shadow-lg ring-0 transition-transform'
  
  const sizeClasses = {
    sm: 'h-4 w-4',
    default: 'h-5 w-5', 
    lg: 'h-6 w-6'
  }
  
  const transformClasses = {
    sm: props.modelValue ? 'translate-x-4' : 'translate-x-0',
    default: props.modelValue ? 'translate-x-5' : 'translate-x-0',
    lg: props.modelValue ? 'translate-x-5' : 'translate-x-0'
  }
  
  return cn(
    baseClasses,
    sizeClasses[props.size || 'default'],
    transformClasses[props.size || 'default']
  )
})
</script>