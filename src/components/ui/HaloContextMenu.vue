<template>
  <div 
    v-if="show"
    @click="$emit('close')"
    class="fixed inset-0 z-50"
  >
    <div
      class="context-menu-card"
      :style="{ top: y + 'px', left: x + 'px' }"
      @click.stop
    >
      <button
        v-for="action in actions"
        :key="action.title"
        @click="handleAction(action)"
        :disabled="!action.enabled"
        class="context-menu-item"
        :class="{ 'opacity-50 cursor-not-allowed': !action.enabled }"
      >
        <Icon :name="action.icon" size="14" :class="`text-${action.color}`" />
        <span>{{ action.title }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'

interface ContextMenuAction {
  icon: string
  title: string
  color?: string
  handler: () => void
  enabled?: boolean
}

interface Props {
  show: boolean
  x: number
  y: number
  actions: ContextMenuAction[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const handleAction = (action: ContextMenuAction) => {
  if (action.enabled !== false) {
    action.handler()
    emit('close')
  }
}
</script>

<style scoped>
.context-menu-card {
  position: fixed;
  background: rgb(var(--background));
  border: 1px solid rgba(var(--primary) / 0.1);
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  padding: 4px;
  min-width: 180px;
  z-index: 1000;
  max-height: 400px;
  overflow-y: auto;
}

.context-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  font-size: 0.875rem;
  text-align: left;
  border-radius: 4px;
  transition: all 0.2s ease;
  background: transparent;
  border: none;
  color: rgb(var(--foreground));
  white-space: nowrap;
}

.context-menu-item:hover:not(:disabled) {
  background: rgba(var(--primary) / 0.1);
}

.context-menu-item:active:not(:disabled) {
  transform: scale(0.98);
}

/* Ensure context menu appears above other elements */
@media (max-width: 640px) {
  .context-menu-card {
    min-width: 160px;
    font-size: 0.8125rem;
  }
  
  .context-menu-item {
    padding: 6px 10px;
  }
}
</style>