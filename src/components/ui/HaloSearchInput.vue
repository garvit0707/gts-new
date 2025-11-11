<template>
  <div class="relative">
    <!-- Search Input -->
    <div class="relative flex gap-2 ">
      <div class="relative flex-1 ">
        <Input ref="inputRef" v-model="localValue" :placeholder="placeholder" :disabled="disabled" autocomplete="off"
          autocorrect="off" autocapitalize="off" spellcheck="false" :class="[
            'w-full transition-all duration-200',
            showDropdown && hasFilteredHistory ? 'rounded-b-none border-b-0' : '',
            loading ? 'opacity-75' : '',
            localValue ? 'pr-10' : ''
          ]" @input="handleInput" @focus="handleFocus" @blur="handleBlur" @keydown="handleKeydown">
        <template #prepend>
          <Icon name="mdi-magnify" size="16" class="text-muted-foreground" />
        </template>
        </Input>

        <!-- Clear Button -->
        <Button v-if="localValue && !loading" variant="ghost" size="sm"
          class="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0  leading-[1rem]"
          @click="clearInput">
          <Icon name="mdi-close" size="14" />
        </Button>
      </div>

      <!-- Search Button -->
      <Button variant="default" size="sm" :disabled="!localValue.trim() || loading" @click="handleSubmit"
        style="z-index: 0;" class="px-6 relative leading-[1.2]">
        <Icon v-if="loading" name="mdi-loading" size="16" class="animate-spin mr-2" />
        <Icon v-else name="mdi-magnify" size="16" class="mr-2" />
        Search
      </Button>
    </div>

    <!-- History Dropdown -->
    <Transition enter-active-class="transition-opacity duration-150" enter-from-class="opacity-0"
      enter-to-class="opacity-100" leave-active-class="transition-opacity duration-100" leave-from-class="opacity-100"
      leave-to-class="opacity-0">
      <div v-if="showDropdown && hasFilteredHistory"
        class="absolute top-[40px] left-0 right-0 z-50 bg-card border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto bg-black">
        <!-- History Header -->
        <div class="flex items-center justify-between p-3 border-b border-border">
          <div class="flex items-center text-sm text-muted-foreground leading-[1rem]">
            <Icon name="mdi-history" size="14" class="mr-2" />
            Recent searches
          </div>
          <Button v-if="hasHistory" variant="ghost" size="sm" class="h-6 text-xs leading-[.7rem]"
            @click="handleClearHistory">
            <Icon name="mdi-delete-sweep" size="12" class="mr-1" />
            Clear
          </Button>
        </div>

        <!-- History Items with Staggered Animation -->
        <div class="py-1">
          <div v-for="(item, index) in filteredHistory" :key="item.query" :class="[
              'flex items-center justify-between px-3 py-2 cursor-pointer',
              'hover:bg-accent text-accent-background hover:text-accent-foreground ',
              selectedIndex === index ? 'bg-accent text-accent-foreground '  : ''
            ]" @click="selectHistoryItem(item.query)" @mouseenter="selectedIndex = index">
            <div class="flex items-center flex-1 min-w-0 leading-[1rem] ">
              <Icon name="mdi-history" size="12" class="mr-3 flex-shrink-0 pl-1" />
              <span class="text-sm truncate">{{ item.query }}</span>
            </div>

            <div class="flex items-center space-x-2 ml-2">
              <!-- Usage count badge -->
              <span v-if="item.count > 1" class="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">
                {{ item.count }}
              </span>

              <!-- Remove button -->
              <Button variant="ghost" size="sm"
                class="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                @click.stop="removeHistoryItem(item.query)">
                <Icon name="mdi-close" size="10" />
              </Button>
            </div>
          </div>

          <!-- No results message -->
          <div v-if="filteredHistory.length === 0 && localValue"
            class="px-3 py-4 text-center text-sm text-muted-foreground">
            <Icon name="mdi-magnify-scan" size="16" class="mx-auto mb-2" />
            No matching search history
          </div>
        </div>

        <!-- Popular searches footer -->
        <div v-if="popularSearches.length > 0 && !localValue" class="border-t border-border p-3 text-accent-background">
          <div class="text-xs mb-2">Popular searches</div>
          <div class="flex flex-wrap gap-1  text-accent-foreground">
            <Chip v-for="search in popularSearches" :key="search" size="sm" variant="secondary"
              class="cursor-pointer rounded-md px-2 bg-primary  text-accent-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              @click="selectHistoryItem(search)">
              {{ search }}
            </Chip>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Click outside overlay -->
    <div v-if="showDropdown" class="fixed inset-0 z-30" @click="hideDropdown"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useSearchHistory } from '~/composables/useSearchHistory'
import Input from './Input.vue'
import Button from './Button.vue'
import Icon from './Icon.vue'
import Chip from './Chip.vue'

interface Props {
  modelValue: string
  placeholder?: string
  historyKey: string
  maxHistory?: number
  debounce?: number
  loading?: boolean
  disabled?: boolean
  autofocus?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'search-started'): void
  (e: 'search-ended'): void
  (e: 'search-submit', value: string): void
  (e: 'search-clear'): void
  (e: 'input', value: string): void
  (e: 'focus'): void
  (e: 'blur'): void
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Search...',
  maxHistory: 10,
  debounce: 300,
  loading: false,
  disabled: false,
  autofocus: false
})

const emit = defineEmits<Emits>()

// Refs
const inputRef = ref<InstanceType<typeof Input>>()
const localValue = ref(props.modelValue)
const showDropdown = ref(false)
const selectedIndex = ref(-1)
const debounceTimer = ref<NodeJS.Timeout>()

// Search history composable
const {
  history,
  hasHistory,
  addSearch,
  getFilteredHistory,
  clearHistory,
  removeItem,
  getPopularSearches
} = useSearchHistory(props.historyKey, props.maxHistory)

// Computed
const filteredHistory = computed(() => 
  getFilteredHistory(localValue.value).slice(0, 8) // Limit dropdown items
)

const hasFilteredHistory = computed(() => 
  filteredHistory.value.length > 0 || (hasHistory.value && !localValue.value)
)

const popularSearches = computed(() => 
  getPopularSearches(3) // Show top 3 popular searches
)

// Methods
const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  localValue.value = target.value
  emit('update:modelValue', localValue.value)
  emit('input', localValue.value)
  
  // Reset selection when typing
  selectedIndex.value = -1
  
  // Show dropdown if there's history or current input
  if (hasHistory.value || localValue.value) {
    showDropdown.value = true
  }
  
  // Debounced search
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  
  debounceTimer.value = setTimeout(() => {
    if (localValue.value.trim()) {
      emit('search-started')
      // Add artificial delay to show loading state
      setTimeout(() => {
        emit('search-ended')
      }, 100)
    }
  }, props.debounce)
}

const handleFocus = () => {
  emit('focus')
  if (hasHistory.value) {
    showDropdown.value = true
  }
}

const handleBlur = () => {
  emit('blur')
  // Delay hiding to allow clicking on dropdown items
  setTimeout(() => {
    hideDropdown()
  }, 150)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (!showDropdown.value || !hasFilteredHistory.value) {
    if (event.key === 'Enter') {
      handleSubmit()
    }
    return
  }
  
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      selectedIndex.value = Math.min(
        selectedIndex.value + 1,
        filteredHistory.value.length - 1
      )
      break
      
    case 'ArrowUp':
      event.preventDefault()
      selectedIndex.value = Math.max(selectedIndex.value - 1, -1)
      break
      
    case 'Enter':
      event.preventDefault()
      if (selectedIndex.value >= 0) {
        selectHistoryItem(filteredHistory.value[selectedIndex.value].query)
      } else {
        handleSubmit()
      }
      break
      
    case 'Escape':
      hideDropdown()
      inputRef.value?.blur()
      break
  }
}

const handleSubmit = () => {
  const query = localValue.value.trim()
  if (query) {
    addSearch(query)
    emit('search-submit', query)
    hideDropdown()
  }
}

const selectHistoryItem = (query: string) => {
  localValue.value = query
  emit('update:modelValue', query)
  hideDropdown()
  // Automatically trigger search when selecting from history
  nextTick(() => {
    handleSubmit()
  })
}

const removeHistoryItem = (query: string) => {
  removeItem(query)
}

const handleClearHistory = () => {
  clearHistory()
  hideDropdown()
}

const clearInput = () => {
  localValue.value = ''
  emit('update:modelValue', '')
  emit('input', '')
  emit('search-clear')
  inputRef.value?.focus()
}

const hideDropdown = () => {
  showDropdown.value = false
  selectedIndex.value = -1
}

// Watch for external value changes
watch(() => props.modelValue, (newValue) => {
  localValue.value = newValue
})

// Autofocus
onMounted(() => {
  if (props.autofocus) {
    nextTick(() => {
      inputRef.value?.focus()
    })
  }
})
</script>

<style scoped>
/* Custom scrollbar for dropdown */
.max-h-64::-webkit-scrollbar {
  width: 6px;
}

.max-h-64::-webkit-scrollbar-track {
  background: transparent;
}

.max-h-64::-webkit-scrollbar-thumb {
  background: hsl(var(--border));
  border-radius: 3px;
}

.max-h-64::-webkit-scrollbar-thumb:hover {
  background: hsl(var(--muted-foreground));
}

/* Magic UI inspired hover effects */
.group:hover .opacity-0 {
  opacity: 1;
}

/* Smooth focus ring */
.relative input:focus-within {
  box-shadow: 0 0 0 2px hsl(var(--primary) / 0.2);
}
</style>