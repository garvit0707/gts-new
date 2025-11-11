<template>
  <div @click="toggle" class="collapsible-trigger">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { inject } from 'vue'

const collapsible = inject<{ isOpen: { value: boolean }, toggle: () => void }>('collapsible')

const toggle = () => {
  collapsible?.toggle()
}
</script>