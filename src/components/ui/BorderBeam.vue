<template>
  <div
    :class="cn(
      'absolute inset-0 overflow-hidden rounded-[inherit]',
      className
    )"
  >
    <div
      :style="{
        '--duration': duration,
        '--delay': delay,
      }"
      :class="cn(
        'absolute inset-0',
        'opacity-0 animate-border-beam',
        '[background-image:conic-gradient(from_var(--angle),transparent_0deg,var(--color)_90deg,transparent_180deg)]',
        '[background-size:var(--size)_var(--size)]',
        '[background-position:center_center]',
        `[--angle:0deg] [--size:${size}] [--color:${colorFrom}]`,
        '[mask-image:linear-gradient(to_bottom,transparent,black,transparent)]',
        '[mask-size:100%_50px]',
        '[mask-position:center_center]',
        '[mask-repeat:no-repeat]'
      )"
    />
  </div>
</template>

<script setup lang="ts">
import { cn } from '~/lib/utils'

interface Props {
  className?: string
  size?: number
  duration?: number
  delay?: number
  colorFrom?: string
  colorTo?: string
}

withDefaults(defineProps<Props>(), {
  size: 200,
  duration: 15,
  delay: 0,
  colorFrom: '#ffaa40',
  colorTo: '#9c40ff',
})
</script>

<style scoped>
@keyframes border-beam {
  from {
    opacity: 0;
    transform: translateY(100%);
  }
  to {
    opacity: 1;
    transform: translateY(-100%);
  }
}

.animate-border-beam {
  animation: border-beam calc(var(--duration) * 1s) ease calc(var(--delay) * 1s) infinite;
}
</style>