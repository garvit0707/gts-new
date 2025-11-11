<template>
  <div class="relative w-full overflow-visible">
    <table :class="cn('w-full caption-bottom text-sm', $attrs.class)">
      <slot />
    </table>
  </div>
</template>

<script setup lang="ts">
import { cn } from '~/lib/utils'
</script>