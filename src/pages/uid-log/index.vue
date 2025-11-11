<template>
  <UidActivityLogger />
</template>

<script setup lang="ts">
import UidActivityLogger from '~/components/UidActivityLogger.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})
</script>
