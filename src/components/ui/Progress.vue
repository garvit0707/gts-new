<template>
  <div 
    :class="cn(
      'relative w-full overflow-hidden bg-secondary',
      roundedClass,
      containerClasses
    )"
    :style="{ height: `${height}px` }"
  >
    <div
      :class="cn(
        'h-full transition-all duration-300 ease-in-out',
        roundedClass,
        barClasses
      )"
      :style="{ 
        width: `${clampedValue}%`,
        backgroundColor: colorValue
      }"
    >
      <span v-if="showLabel" class="sr-only">{{ clampedValue }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '~/lib/utils'

interface Props {
  modelValue?: number
  value?: number
  max?: number
  height?: number
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'blue' | 'green' | 'red' | 'yellow' | 'purple'
  rounded?: boolean
  showLabel?: boolean
  containerClasses?: string
  barClasses?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  max: 100,
  height: 8,
  color: 'primary',
  rounded: false,
  showLabel: false
})

const progressValue = computed(() => props.modelValue ?? props.value ?? 0)

const clampedValue = computed(() => {
  const percentage = (progressValue.value / props.max) * 100
  return Math.max(0, Math.min(100, percentage))
})

const roundedClass = computed(() => props.rounded ? 'rounded-full' : 'rounded')

const colorValue = computed(() => {
  const colorMap = {
    primary: 'hsl(var(--primary))',
    secondary: 'hsl(var(--secondary))',
    success: 'hsl(var(--success))',
    warning: 'hsl(var(--warning))',
    error: 'hsl(var(--destructive))',
    info: 'hsl(var(--info))',
    blue: '#3b82f6',
    green: '#10b981',
    red: '#ef4444',
    yellow: '#f59e0b',
    purple: '#8b5cf6'
  }
  return colorMap[props.color] || colorMap.primary
})
</script>