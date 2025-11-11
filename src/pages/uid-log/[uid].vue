<template>
  <UidActivityLogger
    :initial-uid="route.params.uid as string"
    :auto-search="true"
  />
</template>

<script setup lang="ts">
import UidActivityLogger from '~/components/UidActivityLogger.vue'

const route = useRoute()

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})
</script>
