<template>
  <Teleport to="body">
    <Transition
      name="snackbar"
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div 
        v-if="modelValue"
        class="snackbar fixed z-50 flex items-center gap-3 px-4 py-3 rounded-md shadow-lg border max-w-sm leading-none"
        :class="[
          colorClasses,
          positionClasses,
          className
        ]"
      >
        <Icon 
          v-if="icon" 
          :name="icon" 
          size="18" 
          class="flex-shrink-0"
        />
        
        <div class="flex-1 text-sm font-medium">
          <slot>{{ message }}</slot>
        </div>
        
        <Button
          v-if="dismissible"
          variant="ghost"
          size="sm"
          class="h-auto p-1 transition-transform hover:translate-y-[-2px]"
          @click="close"
        >
          <Icon name="mdi-close" size="16" />
        </Button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch, onMounted } from 'vue'
import Button from './Button.vue'
import Icon from './Icon.vue'

interface Props {
  modelValue: boolean
  message?: string
  color?: 'success' | 'error' | 'warning' | 'info' | 'default'
  timeout?: number
  location?: 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  dismissible?: boolean
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  color: 'default',
  timeout: 5000,
  location: 'bottom-right',
  dismissible: true
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const colorClasses = computed(() => {
  switch (props.color) {
    case 'success':
      return 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200'
    case 'error':
      return 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
    case 'warning':
      return 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200'
    case 'info':
      return 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200'
    default:
      return 'bg-background border-border text-foreground'
  }
})

const positionClasses = computed(() => {
  switch (props.location) {
    case 'top':
      return 'top-4 left-1/2 transform -translate-x-1/2'
    case 'bottom':
      return 'bottom-4 left-1/2 transform -translate-x-1/2'
    case 'top-left':
      return 'top-4 left-4'
    case 'top-right':
      return 'top-4 right-4'
    case 'bottom-left':
      return 'bottom-4 left-4'
    case 'bottom-right':
      return 'bottom-4 right-4'
    default:
      return 'bottom-4 right-4'
  }
})

const icon = computed(() => {
  switch (props.color) {
    case 'success':
      return 'mdi-check-circle'
    case 'error':
      return 'mdi-alert-circle'
    case 'warning':
      return 'mdi-alert'
    case 'info':
      return 'mdi-information'
    default:
      return undefined
  }
})

let timeoutId: number | undefined

const close = () => {
  emit('update:modelValue', false)
  if (timeoutId) {
    clearTimeout(timeoutId)
  }
}

watch(() => props.modelValue, (newValue) => {
  if (newValue && props.timeout > 0) {
    timeoutId = setTimeout(() => {
      close()
    }, props.timeout)
  } else if (timeoutId) {
    clearTimeout(timeoutId)
  }
})
</script>