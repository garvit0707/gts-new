<template>
  <div v-if="visible" class="floating-actions ">
    <Transition name="fab-scale">
      <div v-show="open" class="speed-dial-actions ">
        <Button
          v-for="(action, index) in enabledActions"
          :key="action.title"
          :variant="action.variant || 'secondary'"
          size="sm"
          class="speed-dial-btn bg-primary"
          :style="`animation-delay: ${index * 50}ms`"
          @click="handleAction(action)"
          :disabled="!action.enabled"
        >
          <Icon :name="action.icon" size="16" />
          <Tooltip :content="action.title" side="left" />
        </Button>
      </div>
    </Transition>
    <Button
      :variant="mainVariant"
      size="lg"
      class="fab-main rounded-full w-[40px] h-[65px] bg-primary"
      @click="toggle"
      :class="{ 'fab-active': open }"
    >
      <Icon :name="open ? closeIcon : openIcon" size="20"  class="text-accent-foreground"/>
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Button from './Button.vue'
import Icon from './Icon.vue'
import Tooltip from './Tooltip.vue'

export interface FloatingAction {
  icon: string
  title: string
  handler: () => void
  enabled?: boolean
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost'
  color?: string
}

interface Props {
  actions?: FloatingAction[]
  openIcon?: string
  closeIcon?: string
  mainVariant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost'
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  visible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  actions: () => [],
  openIcon: 'mdi-dots-vertical',
  closeIcon: 'mdi-close',
  mainVariant: 'default',
  position: 'bottom-right',
  visible: true
})

const emit = defineEmits<{
  open: []
  close: []
}>()

const open = ref(false)

const enabledActions = computed(() => 
  props.actions?.filter(action => action.enabled !== false) || []
)

const toggle = () => {
  open.value = !open.value
  emit(open.value ? 'open' : 'close')
}

const handleAction = (action: FloatingAction) => {
  action.handler()
  open.value = false
  emit('close')
}
</script>

<style scoped>
/* Floating Action Button Styles */
.floating-actions {
  position: fixed;
  z-index: 100;
}

/* Position variants */
.floating-actions {
  bottom: 24px;
  right: 24px;
}

.fab-main {
  box-shadow: 0 4px 16px rgba(var(--primary) / 0.3);
  transition: all 0.3s ease;
}

.fab-main:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(var(--primary) / 0.4);
}

.fab-active {
  transform: rotate(45deg);
}

.speed-dial-actions {
  position: absolute;
  bottom: 70px;
  right: 8px;
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
}

.speed-dial-btn {
  border-radius: 100%;
  height: 50px;
  width: 50px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  opacity: 0;
  transform: scale(0) rotate(-180deg);
  animation: popIn 0.3s ease forwards;
}

@keyframes popIn {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }
  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

/* Mobile Responsiveness */
@media (max-width: 768px) {
  .floating-actions {
    bottom: 16px;
    right: 16px;
  }
  
  .fab-main {
    width: 48px;
    height: 48px;
  }
  
  .speed-dial-actions {
    bottom: 56px;
    right: 4px;
  }
}

/* Transitions */
.fab-scale-enter-active,
.fab-scale-leave-active {
  transition: all 0.3s ease;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  opacity: 0;
  transform: scale(0);
}
</style>