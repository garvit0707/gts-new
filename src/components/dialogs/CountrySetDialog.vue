<template>
  <Dialog v-model:open="dialog" :modal="true">
    <div class="bg-background border border-border rounded-lg shadow-lg max-w-md w-full">
      <div class="flex items-center justify-between p-6 border-b border-border">
        <div class="flex items-center space-x-3">
          <div class="flex items-center justify-center w-8 h-8 bg-primary/10 text-primary rounded-lg">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
              <line x1="4" x2="4" y1="22" y2="15"></line>
            </svg>
          </div>
          <h3 class="text-lg font-semibold">Set Country</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          @click="dialog = false"
          class="h-8 w-8 p-0"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m18 6-12 12"></path>
            <path d="m6 6 12 12"></path>
          </svg>
        </Button>
      </div>

      <div class="p-6 space-y-4">
        <p class="text-sm text-muted-foreground">Configure country setting for {{ city }}</p>
        
        <div class="space-y-2">
          <label class="text-sm font-medium text-foreground">Country Name</label>
          <div class="relative">
            <Input
              v-model="countryName"
              placeholder="Enter country name..."
              class="pl-10"
              required
            />
            <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" x2="22" y1="12" y2="12"></line>
              <path d="M10.25 5.75A8.25 8.25 0 0 1 19.25 12"></path>
              <path d="M10.25 18.25A8.25 8.25 0 0 0 19.25 12"></path>
            </svg>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end space-x-2 p-6 border-t border-border">
        <Button variant="outline" @click="dialog = false">
          Cancel
        </Button>
        <Button 
          @click="updateCountry"
          :disabled="!countryName?.trim()"
        >
          Save
        </Button>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useConfigurationApi } from '~/composables/api'

// Import shadcn-vue components
import Dialog from '~/components/ui/Dialog.vue'
import Button from '~/components/ui/Button.vue'
import Input from '~/components/ui/Input.vue'

interface Props {
  modelValue: boolean
  city: string | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'updated': []
}>()

const { updateCountryName } = useConfigurationApi()
const countryName = ref('')

const dialog = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const updateCountry = async () => {
  if (!countryName.value.trim() || !props.city) return
  
  try {
    await updateCountryName({
      rkey: props.city,
      country: countryName.value.toLowerCase(),
      hkey: 'hal',
    })
    
    dialog.value = false
    countryName.value = ''
    emit('updated')
  } catch (error) {
    console.error('Error updating country:', error)
  }
}
</script>