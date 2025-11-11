<template>
  <div class="hal-window">
    <template v-for="(item, index) in items" :key="item">
      <Transition
        v-if="transitionName"
        :name="transitionName"
        mode="out-in"
      >
        <div v-if="modelValue === item" class="hal-window-item">
          <slot :name="`window-${item}`">
            <slot />
          </slot>
        </div>
      </Transition>

      <!-- No transition -->
      <div
        v-else-if="modelValue === item"
        class="hal-window-item"
      >
        <slot :name="`window-${item}`">
          <slot />
        </slot>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
interface Props {
  modelValue: string | number
  items?: (string | number)[]
  transition?: 'slide' | 'fade' | false
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  transition: 'fade'
})

const transitionName = computed(() => {
  if (!props.transition) return null
  return props.transition === 'slide' ? 'window-slide' : 'window-fade'
})
</script>
