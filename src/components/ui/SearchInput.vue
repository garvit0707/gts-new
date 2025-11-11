<template>
  <div class="relative group">
    <!-- Background Glow Effect -->
    <div 
      v-if="isFocused || modelValue"
      class="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 blur-xl rounded-lg transition-opacity duration-500"
      :class="isFocused ? 'opacity-100' : 'opacity-50'"
    />
    
    <!-- Input Container -->
    <div class="relative">
      <!-- Search Icon with Animation -->
      <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <div class="relative">
          <Icon 
            name="mdi-magnify" 
            :size="iconSize"
            class="text-muted-foreground transition-all duration-200"
            :class="{
              'text-primary scale-110': isFocused,
              'text-green-500': hasMatch
            }"
          />
          <!-- Pulse Animation on Focus -->
          <div 
            v-if="isFocused"
            class="absolute inset-0 bg-primary/30 rounded-full animate-ping"
          />
        </div>
      </div>

      <!-- Input Field -->
      <input
        ref="searchInput"
        v-model="modelValue"
        :type="type"
        :placeholder="placeholder"
        :disabled="disabled"
        :class="cn(
          'w-full rounded-lg border bg-background text-foreground',
          'transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-primary/50',
          'placeholder:text-muted-foreground',
          sizeClasses[size].input,
          sizeClasses[size].padding,
          {
            'border-border hover:border-primary/50': !hasMatch && !isFocused,
            'border-primary': isFocused && !hasMatch,
            'border-green-500 ring-1 ring-green-500/30': hasMatch,
            'bg-muted/50 cursor-not-allowed': disabled,
            'pr-20': showClear || showMatchCount
          },
          className
        )"
        @focus="handleFocus"
        @blur="handleBlur"
        @input="handleInput"
        v-bind="$attrs"
      />

      <!-- Right Side Actions -->
      <div class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        <!-- Match Count Badge -->
        <Transition
          enter-active-class="transition-all duration-200"
          leave-active-class="transition-all duration-200"
          enter-from-class="opacity-0 scale-75"
          enter-to-class="opacity-100 scale-100"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-75"
        >
          <Badge 
            v-if="showMatchCount && matchCount !== null"
            variant="secondary"
            class="text-xs h-6 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800"
          >
            {{ matchCount }}
          </Badge>
        </Transition>

        <!-- Clear Button -->
        <Transition
          enter-active-class="transition-all duration-200"
          leave-active-class="transition-all duration-200"
          enter-from-class="opacity-0 rotate-90"
          enter-to-class="opacity-100 rotate-0"
          leave-from-class="opacity-100 rotate-0"
          leave-to-class="opacity-0 -rotate-90"
        >
          <Button
            v-if="showClear && modelValue"
            variant="ghost"
            :size="size === 'sm' ? 'sm' : 'sm'"
            class="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive rounded-md"
            @click="clearSearch"
          >
            <Icon name="mdi-close" :size="14" />
          </Button>
        </Transition>

        <!-- Loading Spinner -->
        <div 
          v-if="loading"
          class="h-4 w-4"
        >
          <Icon 
            name="mdi-loading" 
            :size="16"
            class="animate-spin text-primary"
          />
        </div>
      </div>
    </div>

    <!-- Hint Text -->
    <Transition
      enter-active-class="transition-all duration-200"
      leave-active-class="transition-all duration-200"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <p 
        v-if="hint && (isFocused || modelValue)"
        class="absolute -bottom-5 left-0 text-xs text-muted-foreground"
      >
        {{ hint }}
      </p>
    </Transition>

    <!-- Success Message -->
    <Transition
      enter-active-class="transition-all duration-300"
      leave-active-class="transition-all duration-200"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div 
        v-if="hasMatch && matchMessage"
        class="absolute -bottom-6 left-0 flex items-center gap-1 text-xs text-green-600 dark:text-green-400"
      >
        <Icon name="mdi-check-circle" :size="14" />
        {{ matchMessage }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { cn } from '~/lib/utils'
import Icon from './Icon.vue'
import Button from './Button.vue'
import Badge from './Badge.vue'

interface Props {
  modelValue?: string
  type?: string
  placeholder?: string
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showClear?: boolean
  showMatchCount?: boolean
  matchCount?: number | null
  hasMatch?: boolean
  matchMessage?: string
  hint?: string
  loading?: boolean
  iconSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: 'Search...',
  disabled: false,
  size: 'md',
  showClear: true,
  showMatchCount: false,
  matchCount: null,
  hasMatch: false,
  loading: false,
  iconSize: 18
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
  'clear': []
}>()

// State
const searchInput = ref<HTMLInputElement>()
const isFocused = ref(false)

// Computed
const modelValue = computed({
  get: () => props.modelValue || '',
  set: (value) => emit('update:modelValue', value)
})

const sizeClasses = {
  sm: {
    input: 'h-8 text-sm',
    padding: 'pl-9 pr-3'
  },
  md: {
    input: 'h-10 text-sm',
    padding: 'pl-10 pr-3'
  },
  lg: {
    input: 'h-12 text-base',
    padding: 'pl-12 pr-4'
  }
}

// Methods
const handleFocus = (event: FocusEvent) => {
  isFocused.value = true
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  isFocused.value = false
  emit('blur', event)
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  modelValue.value = target.value
}

const clearSearch = () => {
  modelValue.value = ''
  emit('clear')
  searchInput.value?.focus()
}

// Expose focus method
defineExpose({
  focus: () => searchInput.value?.focus(),
  blur: () => searchInput.value?.blur()
})
</script>