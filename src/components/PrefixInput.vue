<template>
  <div class="prefix-input-container">
    <div class="flex flex-col gap-2">
      <!-- Input with paste button -->
      <div class="flex gap-2">
        <div class="relative flex-1">
          <Input
            v-model="inputValue"
            :placeholder="placeholder"
            @keydown.enter="addPrefix"
            @keydown="handleKeyDown"
            @paste="handlePaste"
            class="pr-10"
          />
          <Button
            v-if="showPaste"
            variant="ghost"
            size="icon"
            class="absolute right-0 top-0 h-full px-2"
            @click="pasteFromClipboard"
            title="Paste from clipboard"
          >
            <Icon name="mdi-content-paste" size="16" />
          </Button>
        </div>
        <Button
          v-if="inputValue"
          variant="secondary"
          size="icon"
          @click="addPrefix"
          title="Add prefix"
        >
          <Icon name="mdi-plus" size="18" />
        </Button>
      </div>

      <!-- Prefix chips display -->
      <div v-if="prefixArray.length > 0" class="flex flex-wrap gap-2">
        <TransitionGroup name="chip-list">
          <Chip
            v-for="(prefix, index) in prefixArray"
            :key="`${prefix}-${index}`"
            :variant="getChipVariant()"
            size="small"
            removable
            @remove="removePrefix(index)"
            class="prefix-chip"
          >
            <Icon :name="getChipIcon()" size="12" class="mr-1" />
            {{ prefix }}
          </Chip>
        </TransitionGroup>
      </div>

      <!-- Empty state -->
      <div v-else class="text-sm text-muted-foreground italic">
        {{ emptyText }}
      </div>

      <!-- Type indicator -->
      <div v-if="showTypeIndicator && prefixArray.length > 0" class="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon :name="type === 'included' ? 'mdi-check-circle' : 'mdi-close-circle'" size="12" />
        <span>{{ prefixArray.length }} {{ type }} {{ prefixArray.length === 1 ? 'prefix' : 'prefixes' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Input from '~/components/ui/Input.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Chip from '~/components/ui/Chip.vue'
import { useToast } from '~/composables/useToast'

interface Props {
  modelValue?: string[] | string
  type?: 'included' | 'excluded'
  placeholder?: string
  emptyText?: string
  showPaste?: boolean
  showTypeIndicator?: boolean
  allowDuplicates?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  type: 'included',
  placeholder: 'Enter prefix and press Enter',
  emptyText: 'No prefixes configured',
  showPaste: false,
  showTypeIndicator: false,
  allowDuplicates: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  'paste': [value: string]
}>()

const toast = useToast()
const inputValue = ref('')

// Convert modelValue to array format
const prefixArray = computed({
  get: () => {
    if (Array.isArray(props.modelValue)) {
      return props.modelValue
    }
    if (typeof props.modelValue === 'string' && props.modelValue) {
      // Handle comma-separated string
      return props.modelValue.split(',').map(p => p.trim()).filter(Boolean)
    }
    return []
  },
  set: (value: string[]) => {
    emit('update:modelValue', value)
  }
})

// Chip styling based on type
const getChipVariant = () => {
  return props.type === 'included' ? 'success' : 'destructive'
}

const getChipIcon = () => {
  return props.type === 'included' ? 'mdi-check' : 'mdi-close'
}

// Add a new prefix
const addPrefix = () => {
  const value = inputValue.value.trim()
  if (!value) return

  // Check for duplicates
  if (!props.allowDuplicates && prefixArray.value.includes(value)) {
    toast.warning(`Prefix "${value}" already exists`)
    return
  }

  // Add the prefix
  prefixArray.value = [...prefixArray.value, value]
  inputValue.value = ''
}

// Remove a prefix
const removePrefix = (index: number) => {
  const newArray = [...prefixArray.value]
  newArray.splice(index, 1)
  prefixArray.value = newArray
}

// Handle keyboard shortcuts
const handleKeyDown = (event: KeyboardEvent) => {
  // Handle backspace to remove last prefix when input is empty
  if (event.key === 'Backspace' && !inputValue.value && prefixArray.value.length > 0) {
    removePrefix(prefixArray.value.length - 1)
  }
}

// Handle paste event
const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault()
  const pastedText = event.clipboardData?.getData('text') || ''
  processPastedText(pastedText)
}

// Paste from clipboard button
const pasteFromClipboard = async () => {
  try {
    const text = await navigator.clipboard.readText()
    processPastedText(text)
  } catch (error) {
    toast.error('Failed to read from clipboard')
  }
}

// Process pasted text
const processPastedText = (text: string) => {
  if (!text) return

  // Emit paste event for parent to handle if needed
  emit('paste', text)

  // Parse the pasted text (support comma, space, or newline separated)
  const separators = /[,\s\n]+/
  const newPrefixes = text
    .split(separators)
    .map(p => p.trim())
    .filter(Boolean)

  if (newPrefixes.length === 0) return

  // Filter out duplicates if not allowed
  const uniquePrefixes = props.allowDuplicates
    ? newPrefixes
    : newPrefixes.filter(p => !prefixArray.value.includes(p))

  if (uniquePrefixes.length === 0) {
    toast.warning('All pasted prefixes already exist')
    return
  }

  // Add the new prefixes
  prefixArray.value = [...prefixArray.value, ...uniquePrefixes]
  toast.success(`Added ${uniquePrefixes.length} prefix${uniquePrefixes.length === 1 ? '' : 'es'}`)
}
</script>

<style scoped>
.prefix-chip {
  @apply transition-all duration-200 hover:scale-105;
}

/* Chip list animation */
.chip-list-enter-active,
.chip-list-leave-active {
  transition: all 0.3s ease;
}

.chip-list-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}

.chip-list-leave-to {
  opacity: 0;
  transform: translateX(10px) scale(0.8);
}

.chip-list-move {
  transition: transform 0.3s ease;
}

.prefix-input-container {
  @apply w-full;
}
</style>