<template>
  <div class="flex items-center gap-2 group">
    <span
      :class="[
        'inline-block text-accent-background',
        truncate && 'truncate',
        maxWidth
      ]"
    >
      {{ value }}
    </span>
    <Button
      variant="ghost"
      size="sm"
      @click.stop="copyToClipboard"
      class="copy-btn opacity-0 group-hover:opacity-100 transition-opacity h-auto p-2 flex items-center leading-none text-accent-background"
    >
      <Icon name="mdi-content-copy " :size="iconSize" />
      <Tooltip :content="tooltip" />
    </Button>
  </div>
</template>
<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import Button from './Button.vue'
import Icon from './Icon.vue'
import Tooltip from './Tooltip.vue'
interface Props {
  value: string
  tooltip?: string
  successMessage?: string
  errorMessage?: string
  truncate?: boolean
  maxWidth?: string
  iconSize?: string | number
}
const props = withDefaults(defineProps<Props>(), {
  tooltip: 'Copy to clipboard',
  successMessage: 'Copied to clipboard',
  errorMessage: 'Failed to copy',
  truncate: true,
  maxWidth: 'max-w-[300px]',
  iconSize: '14'
})
const { showToast } = useToast()
const copyToClipboard = async () => {
  try {
    await navigator.clipboard.writeText(props.value)
    if (typeof showToast === 'function') {
      showToast(props.successMessage, 'success')
    } else {
      console.log('✅', props.successMessage)
    }
  } catch (err) {
    console.error('Failed to copy:', err)
    if (typeof showToast === 'function') {
      showToast(props.errorMessage, 'error')
    } else {
      console.error('❌', props.errorMessage)
    }
  }
}
</script>
<style scoped>
.copy-btn {
  min-width: auto;
  background-color: transparent;
  box-shadow: none;
}
</style>