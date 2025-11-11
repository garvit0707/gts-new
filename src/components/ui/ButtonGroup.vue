<template>
  <div :class="cn('inline-flex rounded-md shadow-sm', $attrs.class ?? '')" role="group">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { cn } from '~/lib/utils'
</script>

<style scoped>
/* Apply styling to children buttons */
:deep(.btn-group-item:not(:first-child)) {
  @apply -ml-px rounded-l-none;
}

:deep(.btn-group-item:not(:last-child)) {
  @apply rounded-r-none;
}

:deep(.btn-group-item) {
  @apply relative focus:z-10;
}
</style>