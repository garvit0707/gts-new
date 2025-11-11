<template>
  <!-- Trigger wrapper -->
  <div
    ref="triggerEl"
    class="inline-block"
    @mouseenter="showTooltip = true; $nextTick(updatePosition)"
    @mouseleave="showTooltip = false"
    @focus="showTooltip = true; $nextTick(updatePosition)"
    @blur="showTooltip = false"
  >
    <slot />
  </div>

  <!-- Tooltip content (teleported to body) -->
  <teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showTooltip"
        ref="tooltipEl"
        class="fixed z-[9999] px-3 py-1.5 text-sm text-white bg-gray-900 rounded-md shadow-lg whitespace-nowrap pointer-events-none"
        :style="tooltipStyle"
      >
        <slot name="content" />
      </div>
    </Transition>
  </teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

const props = defineProps<{
  side?: 'top' | 'bottom' | 'left' | 'right'
}>()

const showTooltip = ref(false)
const triggerEl = ref<HTMLElement | null>(null)
const tooltipEl = ref<HTMLElement | null>(null)
const tooltipStyle = ref<Record<string, string>>({})

function updatePosition() {
  if (!triggerEl.value || !tooltipEl.value) return

  const triggerRect = triggerEl.value.getBoundingClientRect()
  const tooltipRect = tooltipEl.value.getBoundingClientRect()

  let top = triggerRect.top - tooltipRect.height - 8 // 8px gap
  let left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2

  // If no space above → show below
  if (top < 0) {
    top = triggerRect.bottom + 8
  }

  tooltipStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
  }
}

onMounted(() => {
  window.addEventListener('scroll', updatePosition, true)
  window.addEventListener('resize', updatePosition)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
})
</script>
