<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        @keydown.esc="handleEscapeKey"
      >
        <!-- Backdrop - handles backdrop clicks only -->
        <div 
          class="absolute inset-0 bg-black/60 transition-opacity"
          @click="handleBackdropClick"
          aria-hidden="true"
        />
        
        <!-- Modal Content Container - prevents event bubbling -->
        <div
          class="relative z-10"
          @click.stop
        >
          <!-- Modal Content Slot -->
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'

interface Props {
  open: boolean
  persistent?: boolean
  closeOnEscape?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  persistent: false,
  closeOnEscape: true
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

// Handle backdrop clicks
const handleBackdropClick = () => {
  if (!props.persistent) {
    emit('update:open', false)
  }
}

// Handle escape key
const handleEscapeKey = (event: KeyboardEvent) => {
  if (props.closeOnEscape && !props.persistent) {
    event.preventDefault()
    emit('update:open', false)
  }
}

// Focus management
const handleFocusTrap = (event: KeyboardEvent) => {
  if (!props.open) return
  
  if (event.key === 'Tab') {
    const focusableElements = document.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const firstElement = focusableElements[0] as HTMLElement
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault()
        lastElement?.focus()
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault()
        firstElement?.focus()
      }
    }
  }
}

// Body scroll lock
const lockBodyScroll = () => {
  document.body.style.overflow = 'hidden'
}

const unlockBodyScroll = () => {
  document.body.style.overflow = ''
}

// Lifecycle management
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      lockBodyScroll()
      document.addEventListener('keydown', handleFocusTrap)
    } else {
      unlockBodyScroll()
      document.removeEventListener('keydown', handleFocusTrap)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  unlockBodyScroll()
  document.removeEventListener('keydown', handleFocusTrap)
})
</script>

<style scoped>
/* Ensure proper stacking context */
.z-50 {
  z-index: 50;
}

.z-10 {
  z-index: 10;
}
</style>