<template>
  <component
    :is="to ? 'NuxtLink' : 'div'"
    :to="to"
    :target="target"
    class="list-item flex items-center px-3 py-2 cursor-pointer transition-colors hover:bg-accent hover:text-accent-foreground"
    :class="[
      disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
      density === 'compact' && 'py-1',
      className
    ]"
    @click="handleClick"
  >
    <div v-if="$slots.prepend || prependIcon" class="list-item-prepend mr-3 flex items-center">
      <Icon v-if="prependIcon" :name="prependIcon" />
      <slot name="prepend" />
    </div>
    
    <div class="list-item-content flex-1">
      <div v-if="title || $slots.default" class="list-item-title font-medium">
        <slot name="title">{{ title }}</slot>
        <slot />
      </div>
      <div v-if="subtitle" class="list-item-subtitle text-sm text-muted-foreground">
        {{ subtitle }}
      </div>
    </div>
    
    <div v-if="$slots.append" class="list-item-append ml-3">
      <slot name="append" />
    </div>
  </component>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import Icon from './Icon.vue'

interface Props {
  to?: string
  title?: string  
  subtitle?: string
  disabled?: boolean
  target?: string
  prependIcon?: string
  className?: string
}

const props = defineProps<Props>()

const listContext = inject<any>('listContext', {})
const density = listContext.density || 'default'

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const handleClick = (event: MouseEvent) => {
  if (!props.disabled) {
    emit('click', event)
  }
}
</script>