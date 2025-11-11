<template>
  <div class="menu-wrapper" ref="wrapperRef">
    <!-- Trigger Slot -->
    <div ref="triggerRef" @click="toggleMenu">
      <slot name="trigger" />
    </div>

    <!-- Content Slot -->
    <div
      v-if="modelValue"
      ref="menuRef"
      class="menu-container absolute z-50 right-0"
      :style="menuStyle"
    >
      <div
        class="menu-content border border-border rounded-md shadow-lg mt-2 min-w-[250px] bg-card"
        :class="className"
      >
        <slot name="content" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

interface Props {
  modelValue: boolean
  offset?: number
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  offset: 4,
  placement: 'bottom-start'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const wrapperRef = ref<HTMLElement>()
const triggerRef = ref<HTMLElement>()
const menuRef = ref<HTMLElement>()
const menuStyle = ref({})

const toggleMenu = () => {
  emit('update:modelValue', !props.modelValue)
}

const updatePosition = async () => {
  if (!props.modelValue || !triggerRef.value || !menuRef.value) return

  await nextTick()

  const triggerRect = triggerRef.value.getBoundingClientRect()
  const menuRect = menuRef.value.getBoundingClientRect()

  let top = triggerRect.height + props.offset
  let left = 0

  switch (props.placement) {
    case 'bottom-start':
      left = 0
      break
    case 'bottom-end':
      left = triggerRect.width - menuRect.width
      break
    case 'top-start':
      top = -menuRect.height - props.offset
      left = 0
      break
    case 'top-end':
      top = -menuRect.height - props.offset
      left = triggerRect.width - menuRect.width
      break
  }

  // Simplified adjustment - can be expanded if needed
  menuStyle.value = {
    top: `${top}px`,
    left: `${left}px`
  }
}

const closeMenu = (event: MouseEvent) => {
  if (!wrapperRef.value?.contains(event.target as Node)) {
    emit('update:modelValue', false)
  }
}

watch(() => props.modelValue, async (newValue) => {
  if (newValue) {
    document.addEventListener('click', closeMenu)
    await updatePosition()
  } else {
    document.removeEventListener('click', closeMenu)
  }
})

onMounted(() => {
  if (props.modelValue) {
    document.addEventListener('click', closeMenu)
  }
})

onUnmounted(() => {
  document.removeEventListener('click', closeMenu)
})
</script>

<style scoped>
.menu-wrapper {
  position: relative;
  display: inline-block;
  width: 100%;
}

.menu-container {
  animation: menuOpen 0.15s ease-out;
}

@keyframes menuOpen {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
