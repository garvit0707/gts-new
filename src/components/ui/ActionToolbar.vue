<template>
  <div class="action-toolbar" :class="toolbarClass">
    <!-- Primary Actions (Left) -->
    <div class="toolbar-section toolbar-primary">
      <slot name="primary">
        <div v-if="primaryActions.length > 0" class="action-group">
          <Button
            v-for="action in primaryActions"
            :key="action.key"
            :variant="action.variant || 'default'"
            :size="action.size || size"
            :disabled="action.disabled"
            @click="handleAction(action)"
            class="action-button"
          >
            <Icon v-if="action.icon" :name="action.icon" size="16" class="mr-1" />
            {{ action.label }}
          </Button>
        </div>
      </slot>
    </div>

    <!-- Center Content -->
    <div v-if="$slots.center" class="toolbar-section toolbar-center">
      <slot name="center" />
    </div>

    <!-- Secondary Actions (Right) -->
    <div class="toolbar-section toolbar-secondary">
      <slot name="secondary">
        <!-- Bulk Actions Dropdown -->
        <div v-if="bulkActions.length > 0 && selectedCount > 0" class="action-group">
          <!-- <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" :size="size">
                <Icon name="mdi-dots-vertical" size="16" class="mr-1" />
                Bulk Actions ({{ selectedCount }})
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                v-for="action in bulkActions"
                :key="action.key"
                :disabled="action.disabled"
                @click="handleAction(action)"
              >
                <Icon v-if="action.icon" :name="action.icon" size="16" class="mr-2" />
                {{ action.label }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> -->
        </div>

        <!-- View Options -->
        <div v-if="showViewOptions" class="action-group">
          <ButtonGroup>
            <Button
              v-for="view in viewOptions"
              :key="view.key"
              :variant="currentView === view.key ? 'default' : 'outline'"
              :size="size"
              @click="$emit('view-change', view.key)"
              class="view-button"
            >
              <Icon :name="view.icon" size="16" />
            </Button>
          </ButtonGroup>
        </div>

        <!-- Export Button -->
        <Button
          v-if="showExport"
          variant="outline"
          :size="size"
          @click="$emit('export')"
          :disabled="exportDisabled"
        >
          <Icon name="mdi-download" size="16" class="mr-1" />
          Export
        </Button>

        <!-- Settings Button -->
        <Button
          v-if="showSettings"
          variant="ghost"
          :size="size"
          @click="$emit('settings')"
        >
          <Icon name="mdi-cog" size="16" />
        </Button>

        <!-- Refresh Button -->
        <Button
          v-if="showRefresh"
          variant="ghost"
          :size="size"
          @click="$emit('refresh')"
          :disabled="loading"
        >
          <Icon 
            :name="loading ? 'mdi-loading' : 'mdi-refresh'" 
            size="16" 
            :class="loading && 'animate-spin'"
          />
        </Button>
      </slot>

      <!-- Additional Actions Slot -->
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import ButtonGroup from '~/components/ui/ButtonGroup.vue'
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '~/components/ui/dropdown-menu'

// Action interface
interface Action {
  key: string
  label: string
  icon?: string
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  handler?: () => void
}

interface ViewOption {
  key: string
  icon: string
  label?: string
}

// Props
const props = withDefaults(defineProps<{
  // Actions
  primaryActions?: Action[]
  bulkActions?: Action[]
  selectedCount?: number
  
  // View Options
  showViewOptions?: boolean
  viewOptions?: ViewOption[]
  currentView?: string
  
  // Features
  showExport?: boolean
  exportDisabled?: boolean
  showSettings?: boolean
  showRefresh?: boolean
  loading?: boolean
  
  // Layout
  layout?: 'default' | 'compact' | 'spacious'
  size?: 'sm' | 'md' | 'lg'
  sticky?: boolean
}>(), {
  primaryActions: () => [],
  bulkActions: () => [],
  selectedCount: 0,
  showViewOptions: false,
  viewOptions: () => [
    { key: 'grid', icon: 'mdi-view-grid' },
    { key: 'list', icon: 'mdi-view-list' },
    { key: 'card', icon: 'mdi-card-text' }
  ],
  currentView: 'list',
  showExport: false,
  exportDisabled: false,
  showSettings: false,
  showRefresh: true,
  loading: false,
  layout: 'default',
  size: 'md',
  sticky: false
})

// Emits
const emit = defineEmits<{
  'action': [action: Action]
  'view-change': [view: string]
  'export': []
  'settings': []
  'refresh': []
}>()

// Computed
const toolbarClass = computed(() => {
  const classes = []
  
  if (props.layout === 'compact') {
    classes.push('toolbar-compact')
  } else if (props.layout === 'spacious') {
    classes.push('toolbar-spacious')
  }
  
  if (props.sticky) {
    classes.push('toolbar-sticky')
  }
  
  return classes.join(' ')
})

// Methods
function handleAction(action: Action) {
  if (action.handler) {
    action.handler()
  }
  emit('action', action)
}
</script>

<style scoped>
.action-toolbar {
  @apply flex items-center justify-between w-full;
  @apply py-3 px-4 bg-background border-b border-border;
}

.toolbar-compact {
  @apply py-2 px-3;
}

.toolbar-spacious {
  @apply py-4 px-6;
}

.toolbar-sticky {
  @apply sticky top-0 z-40;
}

.toolbar-section {
  @apply flex items-center gap-2;
}

.toolbar-primary {
  @apply flex-1;
}

.toolbar-center {
  @apply flex-shrink-0;
}

.toolbar-secondary {
  @apply flex-shrink-0;
}

.action-group {
  @apply flex items-center gap-2;
}

.action-button {
  @apply transition-all duration-200;
}

.view-button {
  @apply px-2;
}
</style>