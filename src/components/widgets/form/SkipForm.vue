<template>
  <Card class="p-3 mt-3 bg-background flex justify-center items-center">
    <Button @click="doNext()" variant="default">{{ console.log("4623742742974920874238", applicant) }}
      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
      Skip! {{ applicant?.Name || '' }}
    </Button>
  </Card>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import Button from '~/components/ui/Button.vue';
import Card from '~/components/ui/Card.vue';

interface Props {
  applicant?: {
    Name?: string
  } | null
  auto?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  applicant: () => ({}),
  auto: false
})

const emit = defineEmits<{
  skip: []
}>()

const doNext = () => {
  emit('skip')
}

onMounted(async () => {
  console.log('SkipForm mounted', props.applicant)

  if (props.auto) {
    await new Promise(resolve => setTimeout(() => resolve('waited 750ms'), 750))
    doNext()
  }
})
</script>
