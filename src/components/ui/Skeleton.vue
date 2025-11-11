<template>
  <div 
    :class="[
      'skeleton',
      'animate-pulse bg-muted rounded',
      className
    ]"
    :style="style"
  />
</template>

<script setup lang="ts">
interface Props {
  className?: string
  width?: string | number
  height?: string | number
  type?: 'text' | 'circular' | 'rectangular' | 'table-row'
}

const props = withDefaults(defineProps<Props>(), {
  type: 'rectangular'
})

const style = computed(() => {
  let styles: Record<string, string> = {}
  
  if (props.width) {
    styles.width = typeof props.width === 'number' ? `${props.width}px` : props.width
  }
  
  if (props.height) {
    styles.height = typeof props.height === 'number' ? `${props.height}px` : props.height
  }
  
  switch (props.type) {
    case 'text':
      styles.height = '1rem'
      styles.width = styles.width || '100%'
      break
    case 'circular':
      styles.borderRadius = '50%'
      styles.width = styles.width || '40px'
      styles.height = styles.height || '40px'
      break
    case 'table-row':
      styles.height = '3rem'
      styles.width = '100%'
      break
    default:
      styles.width = styles.width || '100%'
      styles.height = styles.height || '20px'
  }
  
  return styles
})
</script>

<style scoped>
.skeleton {
  background: linear-gradient(
    90deg,
    rgb(var(--muted)) 25%,
    rgb(var(--muted) / 0.5) 50%,
    rgb(var(--muted)) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
</style>