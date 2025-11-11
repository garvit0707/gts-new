<template>
  <div
    :class="cn(
      'relative z-50 rounded-lg shadow-lg',
      'bg-white dark:bg-gray-800',
      'border border-gray-200 dark:border-gray-700',
      'max-w-lg w-full mx-4',
      'grid gap-4 p-6',
      className
    )"
    v-bind="$attrs"
    @click.stop
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { cn } from '~/lib/utils'

interface Props {
  className?: string
}

defineProps<Props>()
</script>