<template>
  <div class="relative">
    <!-- Unified trigger for both single and multiple modes -->
    <div @click="toggleDropdown" :class="cn(
        'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-accent-background shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
        (prepend || icon) ? 'pl-8' : '',
        className
      )" :disabled="disabled">
      <div class="flex-1 flex items-center overflow-hidden">
        <!-- Single select display -->
        <span v-if="!multiple" :class="icon ? 'ml-8' : ''" class="truncate">
          {{ selectedLabel || placeholder || 'Select an option...' }}
        </span>
        <!-- Multiple select display -->
        <span v-else-if="!selectedLabels.length" class="text-muted-foreground" :class="icon ? 'ml-8' : ''">
          {{ placeholder || 'Select options...' }}
        </span>
        <div v-else class="flex flex-wrap gap-1 flex-nowrap flex-row overflow-hidden" :class="icon ? 'ml-8' : ''">
          <span v-for="label in selectedLabels.slice(0, 1)" :key="label" class="rounded text-nowrap">
            {{ label }}
          </span>
          <span v-if="selectedLabels.length > 1" class="text-muted-foreground text-nowrap">
            +{{ selectedLabels.length - 1 }} more
          </span>
        </div>
      </div>
      <Icon :name="isOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="16"
        class="text-muted-foreground my-auto ml-2" />
    </div>

    <!-- Unified Dropdown -->
    <div v-if="isOpen"
      class="absolute top-full mt-1 w-full bg-card border border-input rounded-md shadow-lg z-50 max-h-60 overflow-y-auto text-accent-background nav-scroller"
      @click.stop>
      <!-- Search Input -->
      <div class="px-1 py-2">
        <Input v-model="searchQuery" type="text" placeholder="Search options..." @click.stop />
      </div>

      <!-- Single select options -->
      <div v-if="!multiple">
        <div v-if="filteredOptions.length > 0">
          <div v-for="option in filteredOptions" :key="option.value" @click="selectOption(option.value)" @click.stop
            class="px-4 py-2 hover:bg-primary hover:text-accent-foreground cursor-pointer rounded-md">
            <span>{{ option.label ?? option?.value }}</span>
          </div>
        </div>
        <div v-else class="px-3 py-2 text-sm text-muted-foreground">
          No options found.
        </div>
      </div>

      <!-- Multiple select options -->
      <div v-else>
        <div v-if="filteredOptions.length > 0"
          class="flex items-center px-3 py-2 hover:bg-muted cursor-pointer justify-between">
          <div class="flex items-center" @click="selectAllandDeselectAll()" @click.stop>
            <Checkbox :modelValue="(Array.isArray(modelValue) ? modelValue.length : 0) === normalizedOptions.length"
              @update:modelValue="() => selectAllandDeselectAll()" size="small" />
            <span class="ml-2">Select All</span>
          </div>
          <Button v-if="Array.isArray(modelValue) && modelValue.length > 0" variant="default" size="sm"
            @click="emit('update:modelValue', [])" @click.stop>
            <Icon name="mdi-close" size="16" class="mr-1" />
            Clear All
          </Button>
        </div>
        <div v-else class="px-3 py-2 text-sm text-muted-foreground">
          No options available.
        </div>
        <div v-for="option in filteredOptions" :key="option.value" @click="toggleOption(option.value)" @click.stop
          class="flex items-center px-3 py-2 hover:bg-muted cursor-pointer">
          <Checkbox :modelValue="isSelected(option.value)" @update:modelValue="() => toggleOption(option.value)"
            size="small" />
          <span class="ml-2">{{ option.label ?? option?.value }}</span>
        </div>
      </div>
    </div>

    <!-- Click outside overlay -->
    <div v-if="isOpen" class="fixed inset-0 z-40" @click="isOpen = false"></div>

    <!-- Prepend/Icon positioning -->
    <div v-if="prepend || icon" class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
      <slot name="prepend">
        <Icon :name="(prepend || icon || '')" size="16" class="text-muted-foreground" />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { cn } from '~/lib/utils'
import Icon from './Icon.vue'
import Checkbox from './Checkbox.vue'
import Button from './Button.vue'
import Input from './Input.vue'

interface Option {
  label?: string
  value: string | number
}

interface Props {
  modelValue?: string | number | (string | number)[] | null
  options?: (string | Option)[]
  placeholder?: string
  disabled?: boolean
  className?: string
  prepend?: string
  multiple?: boolean
  icon?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  multiple: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | (string | number)[] | null]
}>()

const isOpen = ref(false)
const searchQuery = ref('')

const normalizedOptions = computed(() => {
  if (!props.options) return []

  return props.options.map(option => {
    if (typeof option === 'string') {
      return { label: option, value: option }
    }
    // Handle ProductPrefixOption with text property
    const opt = option as any
    if (opt.text && !opt.label) {
      return { ...opt, label: opt.text }
    }
    return option
  })
})

const selectedValues = computed(() => {
  if (props.multiple) {
    return Array.isArray(props.modelValue) ? props.modelValue : []
  }
  return props.modelValue
})

const selectedLabels = computed(() => {
  if (!props.multiple || !Array.isArray(selectedValues.value)) return []

  const values = selectedValues.value as (string | number)[]
  return normalizedOptions.value
    .filter(option => values.includes(option.value))
    .map(option => option.label ?? String(option.value))
})

const selectedLabel = computed(() => {
  if (props.multiple || !props.modelValue) return ''
  const opt = normalizedOptions.value.find(o => o.value === props.modelValue)
  return opt ? (opt.label ?? String(opt.value)) : ''
  // Return empty string if undefined to satisfy type string
  return ''
})

const filteredOptions = computed(() => {
  return normalizedOptions.value.filter(option =>
    (option.label ?? String(option.value)).toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const toggleDropdown = () => {
  if (props.disabled) return
  isOpen.value = !isOpen.value
}

const isSelected = (value: string | number) => {
  if (!props.multiple || !Array.isArray(selectedValues.value)) return false
  const values = selectedValues.value as (string | number)[]
  return values.includes(value)
}

const toggleOption = (value: string | number) => {
  if (!props.multiple) return

  let newValues: (string | number)[] = []
  if (Array.isArray(selectedValues.value)) {
    const values = selectedValues.value as (string | number)[]
    if (values.includes(value)) {
      newValues = values.filter(v => v !== value)
    } else {
      newValues = [...values, value]
    }
  } else {
    newValues = [value]
  }

  emit('update:modelValue', newValues)
}

const selectOption = (value: string | number) => {
  emit('update:modelValue', value)
  isOpen.value = false
}

const selectAllandDeselectAll = () => {
  if (!props.multiple) return

  const currentValues = Array.isArray(props.modelValue) ? props.modelValue : []
  if (currentValues.length === normalizedOptions.value.length) {
    // Deselect all
    emit('update:modelValue', [])
  } else {
    // Select all
    const allValues = normalizedOptions.value.map(option => option.value)
    emit('update:modelValue', allValues)
  }
}

// Close dropdown when clicking outside
const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.relative')) {
    isOpen.value = false
  }
}

document.addEventListener('click', handleClickOutside)
</script>
