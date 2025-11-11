<template>
  <div class="relative">
    <!-- Hidden select for form compatibility -->
    <select
      v-if="false"
      :value="modelValue"
      :name="name"
      :disabled="disabled"
    >
      <option
        v-for="option in normalizedOptions"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>

    <!-- Custom dropdown trigger -->
    <div
      ref="triggerRef"
      @click="toggleDropdown"
      :class="cn(
        'flex h-9 w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-sm ring-offset-background transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        open && 'ring-2 ring-ring ring-offset-2',
        disabled ? 'border-input/50' : 'border-input hover:border-input/80',
        className
      )"
      :tabindex="disabled ? -1 : 0"
      @keydown="handleTriggerKeydown"
      role="combobox"
      :aria-expanded="open"
      :aria-haspopup="true"
      :aria-disabled="disabled"
      :aria-label="label || placeholder"
    >
      <span v-if="selectedOption" class="block truncate">
        {{ selectedOption.label }}
      </span>
      <span v-else class="block truncate text-muted-foreground">
        {{ placeholder || 'Select...' }}
      </span>
      
      <div class="flex items-center gap-1">
        <!-- Clear button -->
        <button
          v-if="clearable && modelValue && !disabled"
          @click.stop="handleClear"
          class="rounded p-0.5 hover:bg-accent hover:text-accent-foreground focus:outline-none"
          type="button"
          :aria-label="clearLabel"
        >
          <Icon name="mdi-close" :size="16" />
        </button>
        
        <!-- Custom action slot (e.g., favorite star) -->
        <div v-if="$slots.action && selectedOption" @click.stop>
          <slot name="action" :option="selectedOption" />
        </div>
        
        <!-- Dropdown indicator -->
        <Icon
          name="mdi-chevron-down"
          :size="16"
          :class="cn('text-muted-foreground transition-transform', open && 'rotate-180')"
        />
      </div>
    </div>

    <!-- Dropdown panel -->
    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div
        v-if="open"
        ref="dropdownRef"
        :class="cn(
          'absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md',
          dropdownClass
        )"
        :style="dropdownStyle"
      >
        <!-- Search input -->
        <div v-if="searchable" class="sticky top-0 z-10 border-b bg-popover p-2">
          <div class="relative">
            <Icon
              name="mdi-magnify"
              :size="16"
              class="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              :placeholder="searchPlaceholder || 'Search...'"
              class="h-8 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              @keydown="handleSearchKeydown"
            />
          </div>
        </div>

        <!-- Hint text -->
        <div v-if="hint && !loading" class="px-3 py-1.5 text-xs text-muted-foreground border-b">
          {{ hint }}
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="flex items-center justify-center py-8">
          <Icon name="mdi-loading" class="animate-spin text-muted-foreground" :size="24" />
        </div>

        <!-- Options list -->
        <div v-else-if="filteredOptions.length > 0" class="py-1">
          <div
            v-for="(option, index) in filteredOptions"
            :key="option.value"
            @click="handleSelect(option)"
            @mouseenter="highlightedIndex = index"
            :class="cn(
              'relative flex cursor-pointer select-none items-center px-3 py-2 text-sm outline-none transition-colors',
              highlightedIndex === index && 'bg-accent text-accent-foreground',
              option.value === modelValue && 'font-medium',
              option.disabled && 'pointer-events-none opacity-50'
            )"
            :role="'option'"
            :aria-selected="option.value === modelValue"
            :aria-disabled="option.disabled"
          >
            <!-- Custom option template -->
            <slot
              v-if="$slots.option"
              name="option"
              :option="option"
              :selected="option.value === modelValue"
              :highlighted="highlightedIndex === index"
            />
            
            <!-- Default option display -->
            <template v-else>
              <span class="flex-1 truncate">{{ option.label }}</span>
              <Icon
                v-if="option.value === modelValue"
                name="mdi-check"
                :size="16"
                class="ml-2 shrink-0"
              />
            </template>

            <!-- Option action slot -->
            <div
              v-if="$slots['option-action']"
              class="ml-auto pl-2"
              @click.stop
            >
              <slot name="option-action" :option="option" />
            </div>
          </div>
        </div>

        <!-- No results -->
        <div v-else class="py-6 text-center text-sm text-muted-foreground">
          {{ noResultsText || 'No results found' }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { cn } from '~/lib/utils'
import Icon from './Icon.vue'

interface Option {
  label: string
  value: string | number
  disabled?: boolean
  [key: string]: any
}

interface Props {
  modelValue?: string | number | null
  options?: (string | Option)[]
  placeholder?: string
  disabled?: boolean
  loading?: boolean
  clearable?: boolean
  searchable?: boolean
  label?: string
  name?: string
  hint?: string
  className?: string
  dropdownClass?: string
  searchPlaceholder?: string
  noResultsText?: string
  clearLabel?: string
  itemText?: string
  itemValue?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  clearable: false,
  searchable: true,
  clearLabel: 'Clear selection',
  itemText: 'label',
  itemValue: 'value'
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
  'update:search-input': [value: string]
  'change': [value: string | number | null]
  'clear': []
}>()

// State
const open = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(-1)
const dropdownStyle = ref({})

// Refs
const triggerRef = ref<HTMLElement>()
const dropdownRef = ref<HTMLElement>()
const searchInputRef = ref<HTMLInputElement>()

// Computed
const normalizedOptions = computed(() => {
  if (!props.options) return []
  
  return props.options.map(option => {
    if (typeof option === 'string') {
      return { 
        [props.itemText]: option, 
        [props.itemValue]: option,
        label: option,
        value: option
      }
    }
    return {
      ...option,
      label: option[props.itemText] || option.label,
      value: option[props.itemValue] || option.value
    }
  })
})

const selectedOption = computed(() => {
  return normalizedOptions.value.find(opt => opt.value === props.modelValue)
})

const filteredOptions = computed(() => {
  if (!props.searchable || !searchQuery.value) {
    return normalizedOptions.value
  }
  
  const query = searchQuery.value.toLowerCase()
  return normalizedOptions.value.filter(option => {
    // Search in label and any searchText property
    const searchTargets = [
      option.label,
      option.searchText,
      option.value
    ].filter(Boolean)
    
    return searchTargets.some(target => 
      String(target).toLowerCase().includes(query)
    )
  })
})

// Methods
const toggleDropdown = () => {
  if (props.disabled) return
  open.value = !open.value
}

const closeDropdown = () => {
  open.value = false
  searchQuery.value = ''
  highlightedIndex.value = -1
}

const handleSelect = (option: Option) => {
  if (option.disabled) return
  
  emit('update:modelValue', option.value)
  emit('change', option.value)
  closeDropdown()
}

const handleClear = () => {
  emit('update:modelValue', null)
  emit('change', null)
  emit('clear')
}

const handleTriggerKeydown = (event: KeyboardEvent) => {
  if (props.disabled) return
  
  switch (event.key) {
    case 'Enter':
    case ' ':
      event.preventDefault()
      toggleDropdown()
      break
    case 'ArrowDown':
      event.preventDefault()
      if (!open.value) {
        open.value = true
      } else {
        highlightedIndex.value = Math.min(
          highlightedIndex.value + 1,
          filteredOptions.value.length - 1
        )
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (open.value) {
        highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
      }
      break
    case 'Escape':
      event.preventDefault()
      closeDropdown()
      break
  }
}

const handleSearchKeydown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      highlightedIndex.value = Math.min(
        highlightedIndex.value + 1,
        filteredOptions.value.length - 1
      )
      break
    case 'ArrowUp':
      event.preventDefault()
      highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
      break
    case 'Enter':
      event.preventDefault()
      if (highlightedIndex.value >= 0 && filteredOptions.value[highlightedIndex.value]) {
        handleSelect(filteredOptions.value[highlightedIndex.value])
      }
      break
    case 'Escape':
      event.preventDefault()
      closeDropdown()
      triggerRef.value?.focus()
      break
  }
}

const updateDropdownPosition = () => {
  if (!triggerRef.value || !dropdownRef.value) return
  
  const triggerRect = triggerRef.value.getBoundingClientRect()
  const dropdownHeight = dropdownRef.value.offsetHeight
  const viewportHeight = window.innerHeight
  const spaceBelow = viewportHeight - triggerRect.bottom
  const spaceAbove = triggerRect.top
  
  // Position dropdown above if not enough space below
  if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
    dropdownStyle.value = {
      bottom: '100%',
      top: 'auto',
      marginBottom: '0.25rem',
      marginTop: 0
    }
  } else {
    dropdownStyle.value = {}
  }
}

const handleClickOutside = (event: MouseEvent) => {
  if (!triggerRef.value?.contains(event.target as Node) &&
      !dropdownRef.value?.contains(event.target as Node)) {
    closeDropdown()
  }
}

// Watchers
watch(open, async (isOpen) => {
  if (isOpen) {
    await nextTick()
    updateDropdownPosition()
    if (props.searchable && searchInputRef.value) {
      searchInputRef.value.focus()
    }
    // Reset highlighted index to selected option or first option
    const selectedIndex = filteredOptions.value.findIndex(opt => opt.value === props.modelValue)
    highlightedIndex.value = selectedIndex >= 0 ? selectedIndex : 0
  }
})

watch(searchQuery, (value) => {
  emit('update:search-input', value)
  highlightedIndex.value = 0
})

watch(filteredOptions, () => {
  // Ensure highlighted index is within bounds
  if (highlightedIndex.value >= filteredOptions.value.length) {
    highlightedIndex.value = Math.max(0, filteredOptions.value.length - 1)
  }
})

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('resize', updateDropdownPosition)
  window.addEventListener('scroll', updateDropdownPosition, true)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('resize', updateDropdownPosition)
  window.removeEventListener('scroll', updateDropdownPosition, true)
})
</script>