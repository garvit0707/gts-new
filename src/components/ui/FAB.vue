<template>
  <div class="fab-container">
    <!-- Speed Dial Actions -->
    <Transition name="fab-scale">
      <div v-show="open" class="speed-dial-actions">
        <button
          v-for="(action, index) in actions"
          :key="action.id"
          @click="handleAction(action)"
          :class="cn(
            'speed-dial-item',
            'w-10 h-10 rounded-full flex items-center justify-center',
            'bg-background border border-border shadow-lg',
            'hover:bg-accent hover:scale-110 transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
          )"
          :style="{
            '--fab-delay': `${index * 50}ms`,
            transform: open ? `translateY(${-(index + 1) * 50}px)` : 'translateY(0)'
          }"
          :title="action.label"
        >
          <Icon :name="action.icon" :size="20" />
        </button>
      </div>
    </Transition>

    <!-- Main FAB -->
    <button
      @click="toggleOpen"
      :class="cn(
        'fab-main',
        'w-14 h-14 rounded-full flex items-center justify-center',
        'bg-gradient-to-br from-primary to-primary/80',
        'text-primary-foreground shadow-xl',
        'hover:scale-110 hover:shadow-2xl transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
        open && 'rotate-45'
      )"
    >
      <Icon :name="mainIcon" :size="24" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { cn } from '~/lib/utils'
import Icon from '~/components/ui/Icon.vue'

interface FABAction {
  id: string
  icon: string
  label: string
  action: () => void
}

interface Props {
  actions?: FABAction[]
  mainIcon?: string
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
}

const props = withDefaults(defineProps<Props>(), {
  actions: () => [],
  mainIcon: 'mdi-plus',
  position: 'bottom-right'
})

const emit = defineEmits<{
  'action': [action: FABAction]
}>()

const open = ref(false)

const toggleOpen = () => {
  open.value = !open.value
}

const handleAction = (action: FABAction) => {
  action.action()
  emit('action', action)
  open.value = false
}

// Close on click outside
onMounted(() => {
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement
    if (!target.closest('.fab-container')) {
      open.value = false
    }
  }
  
  document.addEventListener('click', handleClickOutside)
  
  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
  })
})
</script>

<style scoped>
.fab-container {
  position: fixed;
  z-index: 999;
  bottom: 24px;
  right: 24px;
}

.fab-container[data-position="bottom-left"] {
  right: auto;
  left: 24px;
}

.fab-container[data-position="top-right"] {
  bottom: auto;
  top: 24px;
}

.fab-container[data-position="top-left"] {
  bottom: auto;
  top: 24px;
  right: auto;
  left: 24px;
}

.speed-dial-actions {
  position: absolute;
  bottom: 100%;
  right: 50%;
  transform: translateX(50%);
  display: flex;
  flex-direction: column-reverse;
  gap: 0.5rem;
  padding-bottom: 0.5rem;
}

.speed-dial-item {
  opacity: 0;
  animation: fadeInScale var(--fab-delay) ease-out forwards;
}

@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.fab-scale-enter-active,
.fab-scale-leave-active {
  transition: all 0.3s ease;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

/* Theme-specific styles */
:root.halo-dawn .fab-main {
  background: linear-gradient(135deg, #007BFF 0%, #0066D6 100%);
}

:root.halo-night .fab-main {
  background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
}

:root.halo-nexus .fab-main {
  background: linear-gradient(135deg, #00BCD4 0%, #00ACC1 100%);
}

:root.halo-legacy .fab-main {
  background: linear-gradient(135deg, #1976D2 0%, #1565C0 100%);
}

/* Mobile responsiveness */
@media (max-width: 640px) {
  .fab-container {
    bottom: 16px;
    right: 16px;
  }
  
  .fab-main {
    width: 48px;
    height: 48px;
  }
  
  .speed-dial-item {
    width: 36px;
    height: 36px;
  }
}
</style>