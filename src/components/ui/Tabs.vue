<template>
  <div class="w-full" :class="tabClasses">
    <div class="flex gap-2" role="tablist">
      <Button
        v-for="(tab, index) in tabs"
        :key="tab.value || index"
        :variant="modelValue === (tab.value || index) ? 'success' : 'default'"
        @click="selectTab(tab.value || index)"
        role="tab"
        :aria-selected="modelValue === (tab.value || index)"
        :disabled="tab.disabled"
      >
        <Icon v-if="tab.icon" :name="tab.icon" class="hal-tab-icon" />
        {{ tab.label }}

      </Button>
    </div>
    <div class="hal-tab-content">
      <slot :name="`tab-${modelValue}`">
        <slot />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Button from './Button.vue'

interface Tab {
  label: string
  value?: string | number
  icon?: string
  disabled?: boolean
}

interface Props {
  modelValue: string | number
  tabs: Tab[]
  color?: 'primary' | 'secondary' | 'accent'
  variant?: 'default' | 'contained' | 'minimal'
  grow?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  color: 'primary',
  variant: 'default',
  grow: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const tabClasses = computed(() => [
  `hal-tabs-${props.variant}`,
  `hal-tabs-${props.color}`,
  {
    'hal-tabs-grow': props.grow
  }
])

const selectTab = (value: string | number) => {
  emit('update:modelValue', value)
}
</script>

<style scoped>
.hal-tabs {
  width: 100%;
}

.hal-tabs-list {
  display: flex;
  gap: var(--spacing-1);
  border-bottom: 1px solid var(--border);
  margin-bottom: var(--spacing-4);
  position: relative;
}

.hal-tab {
  padding: var(--spacing-3) var(--spacing-4);
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s var(--ease-out);
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
  position: relative;
  white-space: nowrap;
}

.hal-tab:hover:not(:disabled) {
  color: var(--text-primary);
}

.hal-tab:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hal-tab-active {
  background-color: aqua;
}

.hal-tab-active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--primary);
  animation: slideIn 0.2s var(--ease-out);
}

.hal-tab-icon {
  font-size: 1.2em;
}

/* Variant: Contained */
.hal-tabs-contained .hal-tabs-list {
  background: var(--surface-secondary);
  padding: var(--spacing-1);
  border-radius: var(--radius-lg);
  border: none;
  gap: var(--spacing-1);
}

.hal-tabs-contained .hal-tab {
  border-radius: var(--radius-md);
  padding: var(--spacing-2) var(--spacing-3);
}

.hal-tabs-contained .hal-tab-active {
  background: var(--background);
  box-shadow: var(--shadow-sm);
}

.hal-tabs-contained .hal-tab-active::after {
  display: none;
}

/* Variant: Minimal */
.hal-tabs-minimal .hal-tabs-list {
  border: none;
  gap: var(--spacing-4);
}

.hal-tabs-minimal .hal-tab {
  padding: var(--spacing-2) 0;
}

/* Grow modifier */
.hal-tabs-grow .hal-tab {
  flex: 1;
  justify-content: center;
}

/* Color variations */
.hal-tabs-secondary .hal-tab-active {
  color: var(--secondary);
}

.hal-tabs-secondary .hal-tab-active::after {
  background: var(--secondary);
}

.hal-tabs-accent .hal-tab-active {
  color: var(--accent);
}

.hal-tabs-accent .hal-tab-active::after {
  background: var(--accent);
}

@keyframes slideIn {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

/* Theme-specific styles */
.theme-nexus .hal-tabs-contained {
  background: linear-gradient(135deg, var(--surface-secondary), var(--surface));
}

.theme-legacy .hal-tab {
  text-transform: uppercase;
  font-size: 0.875rem;
  letter-spacing: 0.05em;
}
</style>