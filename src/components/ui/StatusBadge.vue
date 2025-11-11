<template>
  <Badge
    :variant="badgeVariant"
    :class="badgeClass"
    size="small"
  >
    <Icon v-if="icon" :name="icon" size="12" class="mr-1" />
    {{ displayText }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Badge from './Badge.vue'
import Icon from './Icon.vue'

// Status configuration
const statusConfig = {
  // Payment statuses
  paid: {
    variant: 'success',
    text: 'PAID',
    icon: 'mdi-check-circle',
    class: 'bg-green-500/10 text-green-700 dark:text-green-400'
  },
  pending: {
    variant: 'default',
    text: 'PENDING',
    icon: 'mdi-clock-outline',
    class: 'bg-gray-500/10 text-gray-700 dark:text-gray-400'
  },
  refunded: {
    variant: 'warning',
    text: 'REFUNDED',
    icon: 'mdi-cash-refund',
    class: 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
  },
  failed: {
    variant: 'destructive',
    text: 'FAILED',
    icon: 'mdi-alert-circle',
    class: 'bg-red-500/10 text-red-700 dark:text-red-400'
  },
  
  // Order statuses
  processing: {
    variant: 'secondary',
    text: 'PROCESSING',
    icon: 'mdi-progress-clock',
    class: 'bg-blue-500/10 text-blue-700 dark:text-blue-400'
  },
  shipped: {
    variant: 'success',
    text: 'SHIPPED',
    icon: 'mdi-package-variant',
    class: 'bg-green-500/10 text-green-700 dark:text-green-400'
  },
  delivered: {
    variant: 'success',
    text: 'DELIVERED',
    icon: 'mdi-check-all',
    class: 'bg-green-500/10 text-green-700 dark:text-green-400'
  },
  cancelled: {
    variant: 'destructive',
    text: 'CANCELLED',
    icon: 'mdi-cancel',
    class: 'bg-red-500/10 text-red-700 dark:text-red-400'
  },
  
  // Generic statuses
  active: {
    variant: 'success',
    text: 'ACTIVE',
    icon: 'mdi-check',
    class: 'bg-green-500/10 text-green-700 dark:text-green-400'
  },
  inactive: {
    variant: 'default',
    text: 'INACTIVE',
    icon: 'mdi-pause',
    class: 'bg-gray-500/10 text-gray-700 dark:text-gray-400'
  },
  completed: {
    variant: 'success',
    text: 'COMPLETED',
    icon: 'mdi-check-circle',
    class: 'bg-green-500/10 text-green-700 dark:text-green-400'
  },
  error: {
    variant: 'destructive',
    text: 'ERROR',
    icon: 'mdi-alert',
    class: 'bg-red-500/10 text-red-700 dark:text-red-400'
  }
}

// Props
const props = withDefaults(defineProps<{
  status: string
  text?: string
  showIcon?: boolean
  customConfig?: Record<string, any>
}>(), {
  showIcon: true
})

// Computed
const config = computed(() => {
  const statusLower = props.status?.toLowerCase()
  return props.customConfig?.[statusLower] || statusConfig[statusLower] || {
    variant: 'default',
    text: props.status?.toUpperCase() || 'UNKNOWN',
    icon: 'mdi-help-circle',
    class: 'bg-gray-500/10 text-gray-700 dark:text-gray-400'
  }
})

const badgeVariant = computed(() => config.value.variant as any)
const badgeClass = computed(() => config.value.class)
const displayText = computed(() => props.text || config.value.text)
const icon = computed(() => props.showIcon ? config.value.icon : null)
</script>