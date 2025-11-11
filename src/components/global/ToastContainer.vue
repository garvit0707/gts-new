<template>
  <div class="toast-container">
    <transition-group 
      name="toast-slide" 
      tag="div"
      class="toast-list"
    >
      <div
        v-for="toast in queue"
        :key="toast.id"
        class="toast-item"
        :class="getToastClasses(toast)"
      >
        <div class="flex items-center">
          <Icon 
            v-if="toast.icon" 
            :name="toast.icon"
            size="16"
            class="mr-2"
          />
          <span class="toast-text flex-1">{{ toast.text }}</span>
          
          <Button
            v-if="toast.closable"
            variant="ghost"
            size="sm"
            class="ml-2"
            @click="remove(toast.id)"
          >
            <Icon name="mdi-close" size="14" />
          </Button>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '~/composables/useToast'

// Import shadcn-vue components
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'

// Use the global toast composable
const { queue, remove } = useToast()

// Helper function to get toast classes based on color
function getToastClasses(toast: any) {
  const baseClasses = 'bg-background border border-border rounded-lg shadow-lg p-4'
  
  // Map Vuetify colors to Tailwind classes
  const colorMap: Record<string, string> = {
    success: 'border-green-500/30 bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200',
    error: 'border-red-500/30 bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200',
    warning: 'border-yellow-500/30 bg-yellow-50 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200',
    info: 'border-blue-500/30 bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
    primary: 'border-primary/30 bg-primary/5 text-primary',
    secondary: 'border-secondary/30 bg-secondary/5 text-secondary'
  }
  
  const colorClass = colorMap[toast.color] || colorMap.info
  return `${baseClasses} ${colorClass}`
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 9999;
  pointer-events: none;
}

.toast-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 400px;
}

.toast-item {
  pointer-events: auto;
  position: relative;
  max-width: 400px;
  min-width: 300px;
}

.toast-text {
  font-size: 0.875rem;
  line-height: 1.4;
  word-break: break-word;
}

/* Toast Slide Animations */
.toast-slide-enter-active {
  transition: all 0.3s ease-out;
}

.toast-slide-leave-active {
  transition: all 0.3s ease-in;
}

.toast-slide-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.toast-slide-move {
  transition: transform 0.3s ease;
}

/* Mobile Responsiveness */
@media (max-width: 600px) {
  .toast-container {
    top: 70px;
    right: 16px;
    left: 16px;
  }
  
  .toast-list {
    max-width: none;
  }
}

/* Toast hover effects */
.toast-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
}
</style>