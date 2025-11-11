<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="modal-overlay"
        @click="handleOverlayClick"
      >
        <div
          class="modal-container"
          :class="[sizeClass, positionClass]"
          @click.stop
        >
          <!-- Modal Header -->
          <div v-if="showHeader" class="modal-header">
            <slot name="header">
              <h3 v-if="title" class="modal-title">{{ title }}</h3>
            </slot>
            <Button
              v-if="closable"
              variant="ghost"
              size="sm"
              class="modal-close"
              @click="close"
            >
              <Icon name="mdi-close" size="18" />
            </Button>
          </div>

          <!-- Modal Body -->
          <div class="modal-body" :class="bodyClass">
            <slot />
          </div>

          <!-- Modal Footer -->
          <div v-if="showFooter || $slots.footer" class="modal-footer">
            <slot name="footer">
              <div class="modal-footer-actions">
                <Button
                  v-if="showCancel"
                  variant="outline"
                  :size="buttonSize"
                  @click="handleCancel"
                  :disabled="loading"
                >
                  {{ cancelText }}
                </Button>
                <Button
                  v-if="showConfirm"
                  :variant="confirmVariant"
                  :size="buttonSize"
                  @click="handleConfirm"
                  :disabled="loading || confirmDisabled"
                >
                  <Icon v-if="loading" name="mdi-loading" size="16" class="mr-2 animate-spin" />
                  {{ loading ? loadingText : confirmText }}
                </Button>
              </div>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch, onMounted, onUnmounted } from 'vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'

// Props
const props = withDefaults(defineProps<{
  modelValue: boolean
  
  // Content
  title?: string
  
  // Features
  closable?: boolean
  closeOnOverlay?: boolean
  closeOnEscape?: boolean
  loading?: boolean
  confirmDisabled?: boolean
  
  // Layout
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  position?: 'center' | 'top' | 'bottom'
  maxWidth?: string
  
  // Header/Footer
  showHeader?: boolean
  showFooter?: boolean
  showCancel?: boolean
  showConfirm?: boolean
  
  // Button text
  cancelText?: string
  confirmText?: string
  loadingText?: string
  confirmVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost'
  buttonSize?: 'sm' | 'md' | 'lg'
  
  // Custom classes
  bodyClass?: string
}>(), {
  closable: true,
  closeOnOverlay: true,
  closeOnEscape: true,
  loading: false,
  confirmDisabled: false,
  size: 'md',
  position: 'center',
  showHeader: true,
  showFooter: false,
  showCancel: true,
  showConfirm: true,
  cancelText: 'Cancel',
  confirmText: 'Confirm',
  loadingText: 'Loading...',
  confirmVariant: 'default',
  buttonSize: 'md'
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'confirm': []
  'cancel': []
  'close': []
}>()

// Computed
const sizeClass = computed(() => {
  const sizes = {
    sm: 'modal-sm',
    md: 'modal-md',
    lg: 'modal-lg',
    xl: 'modal-xl',
    full: 'modal-full'
  }
  return sizes[props.size]
})

const positionClass = computed(() => {
  const positions = {
    center: 'modal-center',
    top: 'modal-top',
    bottom: 'modal-bottom'
  }
  return positions[props.position]
})

// Methods
function close() {
  emit('update:modelValue', false)
  emit('close')
}

function handleOverlayClick() {
  if (props.closeOnOverlay && !props.loading) {
    close()
  }
}

function handleCancel() {
  emit('cancel')
  close()
}

function handleConfirm() {
  emit('confirm')
}

// Keyboard handling
function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.closeOnEscape && props.modelValue && !props.loading) {
    close()
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('keydown', handleEscape)
  // Prevent body scroll when modal is open
  if (props.modelValue) {
    document.body.style.overflow = 'hidden'
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
  document.body.style.overflow = ''
})

// Watch for modal open/close
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
/* Overlay */
.modal-overlay {
  @apply fixed inset-0 z-50 bg-black/50 backdrop-blur-sm;
  @apply flex items-center justify-center p-4;
}

/* Container */
.modal-container {
  @apply relative bg-transparent rounded-lg ;
  @apply max-h-[90vh] flex flex-col;
  @apply animate-in fade-in-0 zoom-in-95;
}

/* Size Classes */
.modal-sm {
  @apply w-full max-w-sm;
}

.modal-md {
  @apply w-full max-w-md;
}

.modal-lg {
  @apply w-full max-w-lg;
}

.modal-xl {
  @apply w-full max-w-6xl;
}

.modal-full {
  @apply w-full max-w-full h-full max-h-full;
}

/* Position Classes */
.modal-center {
  /* Default center positioning */
}

.modal-top {
  @apply self-start mt-16;
}

.modal-bottom {
  @apply self-end mb-16;
}

/* Header */
.modal-header {
  @apply flex items-center justify-between p-6 border-b border-border;
}

.modal-title {
  @apply text-lg font-semibold text-foreground;
}

.modal-close {
  @apply -mr-2 -mt-2;
}

/* Body */
.modal-body {
  @apply p-6 overflow-y-auto flex-1;
}

/* Footer */
.modal-footer {
  @apply p-6 border-t border-border;
}

.modal-footer-actions {
  @apply flex items-center justify-end gap-2;
}

/* Transitions */
.modal-enter-active,
.modal-leave-active {
  @apply transition-all duration-200;
}

.modal-enter-from,
.modal-leave-to {
  @apply opacity-0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  @apply scale-95;
}
</style>