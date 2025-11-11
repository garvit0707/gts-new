<template>
  <form @submit.prevent="handleSubmit" class="base-form-layout" :class="formClass">
    <!-- Form Header -->
    <div v-if="title || description || $slots.header" class="form-header">
      <slot name="header">
        <div v-if="title || description" class="form-header-content">
          <h2 v-if="title" class="form-title">{{ title }}</h2>
          <p v-if="description" class="form-description">{{ description }}</p>
        </div>
      </slot>
    </div>

    <!-- Form Body -->
    <div class="form-body" :class="bodyClass">
      <slot />
    </div>

    <!-- Form Footer/Actions -->
    <div v-if="showActions" class="form-actions" :class="actionsClass">
      <slot name="actions">
        <div class="form-actions-left">
          <slot name="actions-left" />
        </div>
        <div class="form-actions-right">
          <Button
            v-if="showCancel"
            type="button"
            variant="outline"
            :size="buttonSize"
            @click="handleCancel"
            :disabled="loading"
          >
            {{ cancelText }}
          </Button>
          <Button
            v-if="showSubmit"
            type="submit"
            :variant="submitVariant"
            :size="buttonSize"
            :disabled="loading || submitDisabled"
            :loading="loading"
          >
            <Icon v-if="loading" name="mdi-loading" size="16" class="mr-2 animate-spin" />
            {{ loading ? loadingText : submitText }}
          </Button>
        </div>
      </slot>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'

// Props
const props = withDefaults(defineProps<{
  // Content
  title?: string
  description?: string
  
  // Form behavior
  loading?: boolean
  submitDisabled?: boolean
  preventSubmit?: boolean
  
  // Actions
  showActions?: boolean
  showSubmit?: boolean
  showCancel?: boolean
  submitText?: string
  cancelText?: string
  loadingText?: string
  submitVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost'
  buttonSize?: 'sm' | 'md' | 'lg'
  
  // Layout
  layout?: 'default' | 'inline' | 'horizontal'
  spacing?: 'compact' | 'normal' | 'relaxed'
  
  // Custom classes
  formClass?: string
  bodyClass?: string
  actionsClass?: string
}>(), {
  loading: false,
  submitDisabled: false,
  preventSubmit: false,
  showActions: true,
  showSubmit: true,
  showCancel: true,
  submitText: 'Submit',
  cancelText: 'Cancel',
  loadingText: 'Submitting...',
  submitVariant: 'default',
  buttonSize: 'md',
  layout: 'default',
  spacing: 'normal'
})

// Emits
const emit = defineEmits<{
  submit: [event?: Event]
  cancel: []
}>()

// Methods
function handleSubmit(event: Event) {
  if (!props.preventSubmit && !props.loading) {
    emit('submit', event)
  }
}

function handleCancel() {
  emit('cancel')
}
</script>

<style scoped>
.base-form-layout {
  @apply w-full;
}

/* Header Styles */
.form-header {
  @apply mb-6;
}

.form-header-content {
  @apply space-y-2;
}

.form-title {
  @apply text-2xl font-semibold text-foreground;
}

.form-description {
  @apply text-sm text-muted-foreground;
}

/* Body Styles */
.form-body {
  @apply space-y-4;
}

.form-body.compact {
  @apply space-y-2;
}

.form-body.relaxed {
  @apply space-y-6;
}

/* Actions Styles */
.form-actions {
  @apply flex items-center justify-between mt-6 pt-6 border-t border-border;
}

.form-actions-left {
  @apply flex items-center gap-2;
}

.form-actions-right {
  @apply flex items-center gap-2;
}

/* Layout Variations */
.base-form-layout.inline .form-body {
  @apply flex flex-wrap gap-4;
}

.base-form-layout.horizontal .form-body {
  @apply grid grid-cols-12 gap-4;
}
</style>