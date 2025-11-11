<template>
  <!-- Mobile Overlay -->
  <div
    v-if="modelValue && isMobile"
    class="fixed inset-0 z-50 bg-black/50 transition-opacity lg:hidden"
    @click="closeDrawer"
  />

  <!-- Desktop/Mobile Sidebar -->
  <aside
    :class="cn(
      'fixed left-0 top-0 z-40 h-full',
      'bg-background border-r border-border',
      'transition-all duration-300 ease-in-out',
      'shadow-xl lg:shadow-none',
      // Width states
      {
        'w-0 overflow-hidden': !modelValue && !isPeeking,
        'w-16': isCollapsed && !isPeeking && modelValue,
        'w-[320px]': (!isCollapsed || isPeeking) && modelValue,
        // Mobile responsiveness
        'translate-x-0': modelValue || !isMobile,
        '-translate-x-full': !modelValue && isMobile,
      },
      drawerClasses
    )"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="flex flex-col h-full relative">
      <!-- Toggle Button -->
      <button
        v-if="!isMobile && showToggle"
        :class="cn(
          'absolute -right-3 top-6 z-50 w-6 h-6 rounded-full',
          'bg-background border border-border shadow-md',
          'flex items-center justify-center',
          'hover:bg-accent transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
        )"
        @click="toggleCollapsed"
      >
        <Icon
          :name="isCollapsed ? 'mdi-chevron-right' : 'mdi-chevron-left'"
          :size="14"
          class="text-muted-foreground"
        />
      </button>

      <!-- Main Content Slot -->
      <div class="flex-1 overflow-hidden flex flex-col">
        <slot />
      </div>
    </div>
  </aside>

  <!-- Content Spacer -->
  <div
    v-if="!overlay"
    :class="cn(
      'transition-all duration-300 ease-in-out',
      {
        'w-0': !modelValue,
        'w-16': isCollapsed && modelValue,
        'w-[320px]': !isCollapsed && modelValue,
      }
    )"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { cn } from '~/lib/utils'
import Icon from './Icon.vue'

interface Props {
  modelValue: boolean
  collapsed?: boolean
  width?: number
  overlay?: boolean
  persistent?: boolean
  drawerClasses?: string
  showToggle?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
  width: 320,
  overlay: true,
  persistent: false,
  showToggle: true
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:collapsed': [value: boolean]
  'peek-start': []
  'peek-end': []
}>()

// Local state
const isCollapsed = ref(props.collapsed)
const isPeeking = ref(false)
const isMobile = ref(false)
const peekTimeout = ref<NodeJS.Timeout>()

// Responsive breakpoint detection
const checkMobile = () => {
  isMobile.value = window.innerWidth < 1024
}

// Actions
const closeDrawer = () => {
  if (!props.persistent) {
    emit('update:modelValue', false)
  }
}

const toggleCollapsed = () => {
  isCollapsed.value = !isCollapsed.value
  emit('update:collapsed', isCollapsed.value)
}

// Peek functionality
const handleMouseEnter = () => {
  if (isCollapsed.value && !isMobile.value) {
    peekTimeout.value = setTimeout(() => {
      isPeeking.value = true
      emit('peek-start')
    }, 300) // Delay to prevent accidental peeking
  }
}

const handleMouseLeave = () => {
  if (peekTimeout.value) {
    clearTimeout(peekTimeout.value)
  }
  if (isPeeking.value) {
    isPeeking.value = false
    emit('peek-end')
  }
}

// Lifecycle
onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
  if (peekTimeout.value) {
    clearTimeout(peekTimeout.value)
  }
})

defineExpose({
  isCollapsed,
  isPeeking,
  toggleCollapsed
})
</script>

<style scoped>
/* Smooth animations */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* Custom scrollbar for navigation */
:deep(.overflow-y-auto) {
  scrollbar-width: thin;
  scrollbar-color: rgb(203 213 225) transparent;
}

:deep(.overflow-y-auto::-webkit-scrollbar) {
  width: 6px;
}

:deep(.overflow-y-auto::-webkit-scrollbar-track) {
  background: transparent;
}

:deep(.overflow-y-auto::-webkit-scrollbar-thumb) {
  background-color: rgb(203 213 225);
  border-radius: 3px;
}

:deep(.dark .overflow-y-auto::-webkit-scrollbar-thumb) {
  background-color: rgb(71 85 105);
}

/* Prevent text selection during transitions */
.transition-all * {
  user-select: none;
}

/* Theme-specific styles */
.v-theme--haloDawn {
  --border-color: rgba(0, 0, 0, 0.08);
}

.v-theme--haloNight {
  --border-color: rgba(255, 255, 255, 0.08);
}

.v-theme--haloNexus {
  --border-color: rgba(124, 58, 237, 0.1);
}

.v-theme--haloLegacy {
  --border-color: rgba(0, 0, 0, 0.12);
}
</style>