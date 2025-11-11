<template>
  <Transition name="hal-alert">
    <div v-if="modelValue" class="hal-alert" :class="alertClasses">
      <div class="hal-alert-icon">
        <Icon :name="iconName" />
      </div>
      <div class="hal-alert-content">
        <div v-if="title" class="hal-alert-title">{{ title }}</div>
        <div class="hal-alert-text">
          <slot>{{ text }}</slot>
        </div>
      </div>
      <button 
        v-if="closable"
        @click="close"
        class="hal-alert-close"
        aria-label="Close alert"
      >
        <Icon name="mdi:close" />
      </button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: boolean
  type?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  text?: string
  closable?: boolean
  variant?: 'filled' | 'outlined' | 'text'
  prominent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: true,
  type: 'info',
  closable: false,
  variant: 'filled',
  prominent: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const alertClasses = computed(() => [
  `hal-alert-${props.type}`,
  `hal-alert-${props.variant}`,
  {
    'hal-alert-prominent': props.prominent
  }
])

const iconName = computed(() => {
  const icons = {
    info: 'mdi:information',
    success: 'mdi:check-circle',
    warning: 'mdi:alert',
    error: 'mdi:alert-circle'
  }
  return icons[props.type]
})

const close = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.hal-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-3);
  padding: var(--spacing-3) var(--spacing-4);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-4);
  position: relative;
  transition: all 0.2s var(--ease-out);
}

.hal-alert-icon {
  flex-shrink: 0;
  font-size: 1.5rem;
}

.hal-alert-content {
  flex: 1;
  min-width: 0;
}

.hal-alert-title {
  font-weight: 600;
  margin-bottom: var(--spacing-1);
}

.hal-alert-text {
  color: inherit;
  opacity: 0.9;
}

.hal-alert-close {
  flex-shrink: 0;
  background: none;
  border: none;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
  padding: var(--spacing-1);
  margin: calc(var(--spacing-1) * -1);
  border-radius: var(--radius-sm);
  transition: opacity 0.2s var(--ease-out);
}

.hal-alert-close:hover {
  opacity: 1;
}

/* Type variations - Filled */
.hal-alert-info.hal-alert-filled {
  background: var(--info);
  color: white;
}

.hal-alert-success.hal-alert-filled {
  background: var(--success);
  color: white;
}

.hal-alert-warning.hal-alert-filled {
  background: var(--warning);
  color: white;
}

.hal-alert-error.hal-alert-filled {
  background: var(--error);
  color: white;
}

/* Type variations - Outlined */
.hal-alert-outlined {
  background: transparent;
  border: 1px solid currentColor;
}

.hal-alert-info.hal-alert-outlined {
  color: var(--info);
  border-color: var(--info);
}

.hal-alert-success.hal-alert-outlined {
  color: var(--success);
  border-color: var(--success);
}

.hal-alert-warning.hal-alert-outlined {
  color: var(--warning);
  border-color: var(--warning);
}

.hal-alert-error.hal-alert-outlined {
  color: var(--error);
  border-color: var(--error);
}

/* Type variations - Text */
.hal-alert-text {
  background: transparent;
  padding-left: 0;
  padding-right: 0;
}

.hal-alert-info.hal-alert-text {
  color: var(--info);
}

.hal-alert-success.hal-alert-text {
  color: var(--success);
}

.hal-alert-warning.hal-alert-text {
  color: var(--warning);
}

.hal-alert-error.hal-alert-text {
  color: var(--error);
}

/* Prominent modifier */
.hal-alert-prominent {
  padding: var(--spacing-4) var(--spacing-5);
}

.hal-alert-prominent .hal-alert-icon {
  font-size: 2rem;
}

/* Transition */
.hal-alert-enter-active,
.hal-alert-leave-active {
  transition: all 0.3s var(--ease-out);
}

.hal-alert-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.hal-alert-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Theme-specific styles */
.theme-nexus .hal-alert-filled {
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.2);
}

.theme-night .hal-alert-outlined {
  background: rgba(255, 255, 255, 0.05);
}

.theme-legacy .hal-alert {
  border-radius: var(--radius-sm);
}
</style>