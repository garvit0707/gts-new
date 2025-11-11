<template>
  <div class="list-group">
    <!-- Activator button -->
    <button
      @click="toggleExpanded"
      :class="cn(
        'w-full flex items-center px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800',
        'transition-colors duration-200',
        isExpanded && 'bg-gray-50 dark:bg-gray-800',
        className
      )"
    >
      <slot name="activator" :props="{ expanded: isExpanded, toggle: toggleExpanded }" />
      <Icon 
        :name="isExpanded ? 'mdi-chevron-down' : 'mdi-chevron-right'" 
        class="ml-auto text-muted-foreground" 
        size="20" 
      />
    </button>
    
    <!-- Expandable content -->
    <div
      v-if="isExpanded"
      class="list-group-content ml-4 border-l border-gray-200 dark:border-gray-700 pl-4"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject } from 'vue'
import { cn } from '@/lib/utils'
import Icon from './Icon.vue'

interface Props {
  value: string
  className?: string
}

const props = defineProps<Props>()

const listContext = inject<any>('listContext', {})

const isExpanded = computed({
  get: () => {
    return listContext.opened?.includes(props.value) || false
  },
  set: (expanded: boolean) => {
    const currentOpened = listContext.opened || []
    if (expanded) {
      if (!currentOpened.includes(props.value)) {
        listContext.updateOpened?.([...currentOpened, props.value])
      }
    } else {
      listContext.updateOpened?.(currentOpened.filter((item: string) => item !== props.value))
    }
  }
})

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}
</script>