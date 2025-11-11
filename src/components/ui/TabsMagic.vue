<template>
  <div :class="cn('w-full', className)">
    <!-- Tab List Container -->
    <div class="relative">
      <!-- Background Track -->
      <div class="absolute inset-0 bg-muted/50 rounded-lg backdrop-blur-sm" />
      
      <!-- Tab List -->
      <div 
        ref="tabListRef"
        class="relative flex items-center gap-1 p-1"
        role="tablist"
      >
        <!-- Active Tab Indicator (Sliding Background) -->
        <div
          class="absolute bg-background shadow-sm rounded-md transition-all duration-300 ease-out"
          :style="{
            left: `${indicatorPosition.left}px`,
            width: `${indicatorPosition.width}px`,
            height: `${indicatorPosition.height}px`,
            top: '4px'
          }"
        >
          <!-- Gradient Border Effect -->
          <div class="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-md blur-sm" />
          <div class="absolute inset-[1px] bg-background rounded-md" />
        </div>

        <!-- Tab Triggers -->
        <button
          v-for="tab in tabs"
          :key="tab.value"
          ref="tabRefs"
          :class="cn(
            'relative z-10 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium',
            'rounded-md transition-all duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
            {
              'text-foreground': modelValue === tab.value,
              'text-muted-foreground hover:text-foreground/80': modelValue !== tab.value,
              'cursor-not-allowed opacity-50': tab.disabled
            }
          )"
          :disabled="tab.disabled"
          :aria-selected="modelValue === tab.value"
          role="tab"
          @click="!tab.disabled && selectTab(tab.value)"
        >
          <!-- Tab Icon -->
          <Icon 
            v-if="tab.icon" 
            :name="tab.icon" 
            :size="16"
            :class="{
              'text-primary': modelValue === tab.value,
              'text-muted-foreground': modelValue !== tab.value
            }"
          />
          
          <!-- Tab Label -->
          <span>{{ tab.label }}</span>
          
          <!-- Tab Badge -->
          <Badge 
            v-if="tab.badge"
            :variant="modelValue === tab.value ? 'default' : 'secondary'"
            class="ml-1 h-5 px-1.5 text-xs"
          >
            {{ tab.badge }}
          </Badge>

          <!-- Active Tab Glow -->
          <div 
            v-if="modelValue === tab.value"
            class="absolute inset-0 bg-primary/5 rounded-md animate-pulse"
          />
        </button>
      </div>
    </div>

    <!-- Tab Panels -->
    <div class="mt-6">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        v-show="modelValue === tab.value"
        role="tabpanel"
        :aria-labelledby="`tab-${tab.value}`"
        class="focus:outline-none"
      >
        <Transition
          enter-active-class="transition-all duration-300"
          leave-active-class="transition-all duration-200"
          enter-from-class="opacity-0 translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
          mode="out-in"
        >
          <div v-if="modelValue === tab.value" :key="tab.value">
            <slot :name="`panel-${tab.value}`" :tab="tab" />
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { cn } from '~/lib/utils'
import Icon from './Icon.vue'
import Badge from './Badge.vue'

interface Tab {
  value: string
  label: string
  icon?: string
  badge?: string | number
  disabled?: boolean
}

interface Props {
  modelValue: string
  tabs: Tab[]
  className?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// Refs
const tabListRef = ref<HTMLDivElement>()
const tabRefs = ref<HTMLButtonElement[]>([])
const indicatorPosition = ref({ left: 0, width: 0, height: 0 })

// Computed
const modelValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Methods
const selectTab = (value: string) => {
  modelValue.value = value
}

const updateIndicatorPosition = async () => {
  await nextTick()
  
  const activeIndex = props.tabs.findIndex(tab => tab.value === props.modelValue)
  if (activeIndex === -1 || !tabRefs.value[activeIndex]) return
  
  const activeTab = tabRefs.value[activeIndex]
  const container = tabListRef.value
  
  if (!activeTab || !container) return
  
  const containerRect = container.getBoundingClientRect()
  const tabRect = activeTab.getBoundingClientRect()
  
  indicatorPosition.value = {
    left: tabRect.left - containerRect.left,
    width: tabRect.width,
    height: tabRect.height
  }
}

// Watchers
watch(() => props.modelValue, updateIndicatorPosition)
watch(() => props.tabs, updateIndicatorPosition, { deep: true })

// Lifecycle
onMounted(() => {
  updateIndicatorPosition()
  
  // Update on window resize
  window.addEventListener('resize', updateIndicatorPosition)
})

// Cleanup
onUnmounted(() => {
  window.removeEventListener('resize', updateIndicatorPosition)
})
</script>