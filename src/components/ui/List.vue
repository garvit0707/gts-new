<template>
  <div 
    class="list"
    :class="[
      'flex flex-col',
      density === 'compact' && 'gap-0',
      density === 'comfortable' && 'gap-1',
      nav && 'navigation-list',
      className
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { provide } from 'vue'

interface Props {
  nav?: boolean
  density?: 'default' | 'compact' | 'comfortable'
  opened?: string[]
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  nav: false,
  density: 'default'
})

const emit = defineEmits<{
  'update:opened': [value: string[]]
}>()

// Provide list context for child components
provide('listContext', {
  nav: props.nav,
  density: props.density,
  opened: props.opened,
  updateOpened: (value: string[]) => emit('update:opened', value)
})
</script>