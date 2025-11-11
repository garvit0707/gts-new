<template>
  <div :class="cn('px-4 py-2 text-sm font-medium text-muted-foreground uppercase tracking-wide', className)">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  className?: string
}

defineProps<Props>()
</script>