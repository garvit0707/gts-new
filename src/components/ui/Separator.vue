<template>
  <div 
    :class="[
      'shrink-0 bg-border',
      orientation === 'horizontal' 
        ? 'h-[1px] w-full' 
        : 'h-full w-[1px]'
    ]"
    :role="decorative ? 'none' : 'separator'"
    :aria-orientation="decorative ? undefined : orientation"
  />
</template>

<script setup lang="ts">
interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}

withDefaults(defineProps<SeparatorProps>(), {
  orientation: 'horizontal',
  decorative: true
})
</script>