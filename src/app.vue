<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

// Initialize theme system only on client
onMounted(() => {
  const { initialize, initializeTheme } = useHaloTheme()
  initialize()
  initializeTheme()
})
</script>

<style>
/* Global app styles are now handled in main.css */
</style>