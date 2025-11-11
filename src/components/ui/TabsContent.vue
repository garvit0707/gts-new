<template>
  <div
    v-show="isActive"
    class="mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    role="tabpanel"
    :data-state="isActive ? 'active' : 'inactive'"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
interface TabsContentProps {
  value: string
  isActive?: boolean
}

withDefaults(defineProps<TabsContentProps>(), {
  isActive: false
})
</script>