
<template>
  <div 
    :class="[
      'divider',
      orientation === 'vertical' ? 'divider-vertical' : 'divider-horizontal',
      className
    ]"
  />
</template>

<script setup lang="ts">
interface Props {
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

withDefaults(defineProps<Props>(), {
  orientation: 'horizontal'
})
</script>

<style scoped>
.divider {
  background-color: hsl(var(--border));
}

.divider-horizontal {
  height: 1px;
  width: 100%;
}

.divider-vertical {
  width: 1px;
  min-height: 24px;
}
</style>