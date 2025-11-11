<template>
  <component
    :is="as"
    :class="cn(
      'animate-shimmer-text bg-clip-text text-transparent',
      'bg-[linear-gradient(110deg,var(--text-color)_40%,var(--shimmer-color)_55%,var(--text-color)_65%)]',
      'bg-[length:200%_100%]',
      className
    )"
    :style="{
      '--text-color': textColor,
      '--shimmer-color': shimmerColor,
      '--animation-speed': animationSpeed,
    }"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
import { cn } from '~/lib/utils'

interface Props {
  as?: string
  className?: string
  textColor?: string
  shimmerColor?: string
  animationSpeed?: string
}

withDefaults(defineProps<Props>(), {
  as: 'span',
  textColor: 'currentColor',
  shimmerColor: '#ffffff',
  animationSpeed: '3s',
})
</script>

<style scoped>
@keyframes shimmer-text {
  0% {
    background-position: 200% center;
  }
  100% {
    background-position: -200% center;
  }
}

.animate-shimmer-text {
  animation: shimmer-text var(--animation-speed) ease-in-out infinite;
}
</style>