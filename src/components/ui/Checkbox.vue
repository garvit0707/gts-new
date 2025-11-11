<template>
  <div class="checkbox-wrapper">
    <input
      :id="id"
      v-model="checked"
      type="checkbox"
      :disabled="disabled"
      class="checkbox-input"
      @change="handleChange"
    />
    <label 
      :for="id"
      class="checkbox-label"
      :class="[
        'flex items-center cursor-pointer',
        disabled && 'opacity-50 cursor-not-allowed',
        size === 'small' && 'text-sm',
        size === 'large' && 'text-lg'
      ]"
    >
      <div 
        class="checkbox-box leading-none"
        :class="[
          'relative flex items-center justify-center border-2 rounded transition-all duration-200',
          size === 'small' ? 'w-4 h-4' : size === 'large' ? 'w-6 h-6' : 'w-5 h-5',
          checked 
            ? 'bg-primary border-primary text-primary-foreground' 
            : 'bg-background border-border hover:border-primary/50',
          disabled && 'opacity-50'
        ]"
      >
        <Icon 
          v-if="checked" 
          name="mdi-check" 
          :size="size === 'small' ? '12' : size === 'large' ? '18' : '14'" 
          class="text-primary-foreground"
        />
      </div>
      <span v-if="label" class="ml-2 text-gray-700 dark:text-gray-300">{{ label }}</span>
      <slot />
    </label>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from './Icon.vue'

interface Props {
  modelValue?: boolean
  label?: string
  disabled?: boolean
  size?: 'small' | 'medium' | 'large'
  hideDetails?: boolean
  density?: 'default' | 'compact'
  color?: string
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  size: 'medium',
  hideDetails: false,
  density: 'default',
  color: 'primary'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'change': [value: boolean]
}>()

const id = props.id || `checkbox-${Math.random().toString(36).substr(2, 9)}`

const checked = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    emit('update:modelValue', value)
  }
})

const handleChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('change', target.checked)
}
</script>

<style scoped>
.checkbox-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.checkbox-box:hover {
  transform: scale(1.05);
}

.checkbox-wrapper:has(.checkbox-input:focus) .checkbox-box {
  ring: 2px;
  ring-color: rgb(var(--primary) / 0.5);
  ring-offset: 2px;
}
</style>