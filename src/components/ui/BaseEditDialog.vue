<template>
  <Dialog :open="dialog" @update:open="dialog = $event" persistent>
    <Card class="base-edit-dialog  nav-scroller border border-primary ">
      <!-- Header -->
      <div class="dialog-header">
        <div class="header-content">
          <div class="icon-badge">
            <Icon :name="headerIcon" size="20" />
          </div>
          <div class="header-text">
            <h3 class="header-title">{{ title }}</h3>
            <p class="header-subtitle">{{ subtitle }}</p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="icon"
          @click="close"
          :disabled="loading"
          class=" w-8 h-8"
        >
          <Icon name="mdi-close" size="18" />
        </Button>
      </div>

      <Divider />

      <!-- Content -->
      <div class="dialog-content p-6 space-y-6">
        <slot name="content" />
      </div>

      <!-- Actions -->
      <div class="dialog-actions">
        <slot name="actions-left" />
        <Spacer />
        <!-- <Button
          variant="ghost"
          @click="close"
          :disabled="loading"
          class="mr-3"
        >
          Cancel
        </Button> -->
        <Button
          variant="default"
          @click="$emit('save')"
          :loading="loading"
          :disabled="saveDisabled"
        >
          <Icon :name="loading ? 'mdi-loading' : 'mdi-content-save'" class="mr-2" />
          {{ saveButtonText }}
        </Button>
      </div>
    </Card>
  </Dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Dialog from './Dialog.vue'
import Card from './Card.vue'
import Button from './Button.vue'
import Icon from './Icon.vue'
import Divider from './Divider.vue'
import Spacer from './Spacer.vue'

interface Props {
  modelValue: boolean
  title: string
  subtitle?: string
  headerIcon?: string
  loading?: boolean
  saveDisabled?: boolean
  saveButtonText?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  subtitle: '',
  headerIcon: 'mdi-pencil',
  loading: false,
  saveDisabled: false,
  saveButtonText: 'Save'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': []
  'close': []
}>()

const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const close = () => {
  if (!props.loading) {
    emit('close')
    dialog.value = false
  }
}
</script>

<style scoped>
.base-edit-dialog {
  @apply w-[90vw] lg:max-w-4xl overflow-hidden;
  min-width: 1150px;
}

.dialog-header {
  @apply flex items-center justify-between p-2;
  @apply bg-primary text-primary-foreground;
  /* @apply border-b border-primary/10; */
}

.header-content {
  @apply flex items-center gap-3;
}

.icon-badge {
  @apply pb-3 rounded-xl relative bg-primary dark:bg-gray-900 flex items-center justify-center h-12 w-12 bg-background;
  @apply bg-gradient-to-br from-primary/10 to-primary/5;
  @apply rounded-lg text-accent-background;
}

.header-text {
  @apply flex flex-col justify-center;
}

.header-title {
  @apply text-lg font-semibold m-0 ;
}

.header-subtitle {
  @apply text-sm  m-0;
}

.dialog-content {
  @apply max-h-[70vh] overflow-y-auto;
}

.dialog-actions {
  @apply flex items-center p-4 border-t border-border;
  @apply bg-background;
}

/* Custom scrollbar */
.dialog-content::-webkit-scrollbar {
  @apply w-2;
}

.dialog-content::-webkit-scrollbar-track {
  @apply bg-muted/30;
}

.dialog-content::-webkit-scrollbar-thumb {
  @apply bg-muted-foreground/30 rounded-full;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  @apply bg-muted-foreground/50;
}
</style>