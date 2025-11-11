<template>
  <section class="rounded-lg border border-neutral-200 bg-white shadow-sm">
    <!-- Header -->
    <div class="border-b border-neutral-200 px-4 py-3 sm:px-5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Icon name="mdi-draw" :size="20" class="text-neutral-700" aria-hidden="true" />
          <div>
            <h3 class="text-base font-semibold text-neutral-900">{{ title }}</h3>
            <p v-if="subtitle" class="text-sm text-neutral-600">{{ subtitle }}</p>
          </div>
        </div>
        <Button
          @click="handleUndo"
          variant="outline"
          size="sm"
          class="text-sm"
        >
          <Icon name="mdi-undo" :size="16" class="mr-1.5" />
          Clear
        </Button>
      </div>
    </div>

    <!-- Signature pad container -->
    <div class="relative p-4 sm:p-5">
      <VueSignaturePad
        ref="signaturePadRef"
        :custom-style="{
          border: '2px solid #d4d4d8',
          borderRadius: '0.5rem',
          backgroundColor: '#ffffff'
        }"
        :height="height"
        :options="{
          onBegin: () => {
            signaturePadRef?.resizeCanvas();
            emit('begin');
          },
          onEnd: () => {
            emit('end');
          }
        }"
        class="block w-full touch-none cursor-crosshair"
      />

      <!-- Guide overlay (when empty) -->
      <div
        v-if="!hasSignature"
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-neutral-400"
      >
        <Icon name="mdi-gesture-tap" :size="32" class="mb-2 opacity-30" />
        <p class="text-sm opacity-50">{{ guideText }}</p>
      </div>
    </div>

    <!-- Instructions footer -->
    <div class="border-t border-neutral-200 bg-neutral-50 px-4 py-3 sm:px-5">
      <div class="flex items-start gap-2 text-sm text-neutral-600">
        <Icon name="mdi-information-outline" :size="16" class="mt-0.5 flex-shrink-0" />
        <p>{{ instructions }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import VueSignaturePad from 'vue-signature-pad'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'

interface Props {
  title?: string
  subtitle?: string
  height?: string
  guideText?: string
  instructions?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Signature Required',
  subtitle: 'Please sign below',
  height: '200px',
  guideText: 'Sign with your finger or stylus',
  instructions: 'Your signature will be used for verification purposes'
})

const emit = defineEmits<{
  'signature-saved': [data: string]
  'begin': []
  'end': []
  'cleared': []
}>()

const signaturePadRef = ref<any>(null)
const hasSignature = ref(false)

const handleUndo = () => {
  signaturePadRef.value?.undoSignature()
  hasSignature.value = false
  emit('cleared')
}

const saveSignature = () => {
  const result = signaturePadRef.value?.saveSignature()
  if (result && !result.isEmpty) {
    hasSignature.value = true
    emit('signature-saved', result.data)
    return result
  }
  return null
}

const isEmpty = () => {
  const result = signaturePadRef.value?.saveSignature()
  return !result || result.isEmpty
}

const clear = () => {
  handleUndo()
}

defineExpose({
  saveSignature,
  isEmpty,
  clear,
  undo: handleUndo
})

watch(() => signaturePadRef.value, (pad) => {
  if (pad) {
    const canvas = pad.$el?.querySelector('canvas')
    if (canvas) {
      canvas.addEventListener('mouseup', () => {
        hasSignature.value = !isEmpty()
      })
      canvas.addEventListener('touchend', () => {
        hasSignature.value = !isEmpty()
      })
    }
  }
})
</script>
