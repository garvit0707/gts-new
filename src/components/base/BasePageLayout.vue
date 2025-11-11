<template>
  <div class="min-h-screen bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <!-- Page Header -->
    <div 
      v-if="showHeader"
      class="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div class="container flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
        <!-- Title Section -->
        <div class="flex items-center gap-4">
          <h1 class="text-lg font-semibold md:text-xl">{{ title }}</h1>
          <span v-if="subtitle" class="text-sm text-muted-foreground">{{ subtitle }}</span>
          <Badge v-if="badge" :variant="badgeVariant" class="ml-2">
            {{ badge }}
          </Badge>
        </div>

        <!-- Action Section -->
        <div class="flex items-center gap-2">
          <!-- Search -->
          <div v-if="showSearch" class="relative">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              v-model="searchQuery"
              type="search"
              :placeholder="searchPlaceholder"
              class="pl-8 w-[200px] lg:w-[300px]"
              @input="handleSearch"
            />
          </div>

          <!-- Refresh Button -->
          <Button
            v-if="showRefresh"
            variant="ghost"
            size="icon"
            @click="$emit('refresh')"
            :disabled="loading"
          >
            <RefreshCw :class="['h-4 w-4', loading && 'animate-spin']" />
          </Button>

          <!-- Custom Actions Slot -->
          <slot name="actions" />
        </div>
      </div>
    </div>

    <!-- Breadcrumbs -->
    <div v-if="breadcrumbs?.length" class="container px-4 sm:px-6 lg:px-8 py-2">
      <nav class="flex" aria-label="Breadcrumb">
        <ol class="inline-flex items-center space-x-1 md:space-x-3">
          <li v-for="(crumb, index) in breadcrumbs" :key="index" class="inline-flex items-center">
            <ChevronRight v-if="index > 0" class="h-4 w-4 text-muted-foreground mx-1" />
            <NuxtLink
              v-if="crumb.to"
              :to="crumb.to"
              class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {{ crumb.label }}
            </NuxtLink>
            <span v-else class="text-sm font-medium text-foreground">
              {{ crumb.label }}
            </span>
          </li>
        </ol>
      </nav>
    </div>

    <!-- Main Content Area -->
    <main class="container px-4 sm:px-6 lg:px-8 py-6">
      <!-- Loading State -->
      <div v-if="loading && showLoadingState" class="flex items-center justify-center min-h-[400px]">
        <div class="text-center">
          <Loader2 class="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p class="text-muted-foreground">{{ loadingText }}</p>
        </div>
      </div>

      <!-- Error State -->
      <Alert v-else-if="error" variant="destructive" class="mb-6">
        <AlertCircle class="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{{ error }}</AlertDescription>
      </Alert>

      <!-- Main Content Slot -->
      <div v-else :class="contentClass">
        <slot />
      </div>

      <!-- Empty State -->
      <div 
        v-if="!loading && showEmptyState && isEmpty" 
        class="flex flex-col items-center justify-center min-h-[400px] text-center"
      >
        <!-- <component :is="emptyIcon" class="h-12 w-12 text-muted-foreground mb-4" /> -->
        <h3 class="text-lg font-medium mb-2">{{ emptyTitle }}</h3>
        <p class="text-sm text-muted-foreground mb-4 max-w-md">{{ emptyDescription }}</p>
        <Button v-if="emptyAction" @click="$emit('empty-action')">
          {{ emptyAction }}
        </Button>
      </div>
    </main>

    <!-- Floating Actions (HALO Pattern) -->
    <HaloFloatingActions 
      v-if="showFloatingActions && !loading"
      :actions="floatingActions"
      @action="handleFloatingAction"
    />

    <!-- Footer -->
    <footer v-if="showFooter" class="border-t mt-auto">
      <div class="container px-4 sm:px-6 lg:px-8 py-4">
        <slot name="footer">
          <div class="flex items-center justify-between text-sm text-muted-foreground">
            <span>{{ footerText }}</span>
            <slot name="footer-actions" />
          </div>
        </slot>
      </div>
    </footer>
  </div>
</template>


<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { 
  // Search, 
  // RefreshCw, 
  // ChevronRight, 
  // Loader2, 
  // AlertCircle,
  // Package,
} from 'lucide-vue-next'
import Input from '@/components/ui/Input.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Alert from '@/components/ui/Alert.vue'
import AlertDescription from '@/components/ui/AlertDescription.vue'
import AlertTitle from '@/components/ui/AlertTitle.vue'
import HaloFloatingActions from '@/components/ui/HaloFloatingActions.vue'
import { useDebounceFn } from '@vueuse/core'

interface Breadcrumb {
  label: string
  to?: string
}

interface FloatingAction {
  key: string
  icon: any
  label: string
  variant?: string
}

interface Props {
  // Header Props
  title?: string
  subtitle?: string
  badge?: string
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline'
  showHeader?: boolean
  
  // Search Props
  showSearch?: boolean
  searchPlaceholder?: string
  searchValue?: string
  searchDebounce?: number
  
  // Actions
  showRefresh?: boolean
  
  // Navigation
  breadcrumbs?: Breadcrumb[]
  
  // Content Props
  contentClass?: string
  loading?: boolean
  showLoadingState?: boolean
  loadingText?: string
  error?: string | null
  
  // Empty State Props
  isEmpty?: boolean
  showEmptyState?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: string
  emptyIcon?: any
  
  // Floating Actions
  showFloatingActions?: boolean
  floatingActions?: FloatingAction[]
  
  // Footer
  showFooter?: boolean
  footerText?: string
}

const props = withDefaults(defineProps<Props>(), {
  showHeader: true,
  showSearch: false,
  searchPlaceholder: 'Search...',
  searchDebounce: 300,
  showRefresh: false,
  showLoadingState: true,
  loadingText: 'Loading...',
  contentClass: '',
  showEmptyState: false,
  emptyTitle: 'No data found',
  emptyDescription: 'Try adjusting your search or filters',
  // emptyIcon: Package,
  showFloatingActions: true,
  floatingActions: () => [],
  showFooter: false,
  footerText: ''
})

const emit = defineEmits<{
  'update:searchValue': [value: string]
  'search': [value: string]
  'refresh': []
  'empty-action': []
  'floating-action': [key: string]
}>()

// Local search state
const searchQuery = ref(props.searchValue || '')

// Watch for external search value changes
watch(() => props.searchValue, (newValue) => {
  if (newValue !== undefined) {
    searchQuery.value = newValue
  }
})

// Debounced search handler
const handleSearch = useDebounceFn((value: string) => {
  emit('update:searchValue', value)
  emit('search', value)
}, props.searchDebounce)

// Handle floating action clicks
const handleFloatingAction = (key: string) => {
  emit('floating-action', key)
}
</script>

<style scoped>
/* HALO-specific theme enhancements */
:root {
  --halo-header-height: 3.5rem;
  --halo-content-spacing: 1.5rem;
}

/* Smooth transitions for theme changes */
* {
  @apply transition-colors duration-200;
}

/* Compact layout for space efficiency (50-70% reduction) */
.container {
  @apply max-w-7xl mx-auto;
}

/* Loading animation enhancement */
@keyframes pulse-scale {
  0%, 100% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.05); opacity: 1; }
}

.animate-pulse-scale {
  animation: pulse-scale 2s ease-in-out infinite;
}
</style>