<template>
  <Transition
    enter-active-class="transition-all duration-200 ease-out"
    enter-from-class="opacity-0 max-h-0"
    enter-to-class="opacity-100 max-h-[500px]"
    leave-active-class="transition-all duration-150 ease-in"
    leave-from-class="opacity-100 max-h-[500px]"
    leave-to-class="opacity-0 max-h-0"
  >
    <div v-if="isOpen" class="collapsible-content overflow-hidden">
      <slot />
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { inject, computed } from 'vue'

const collapsible = inject<{ isOpen: { value: boolean } }>('collapsible')
const isOpen = computed(() => collapsible?.isOpen.value ?? false)
</script>