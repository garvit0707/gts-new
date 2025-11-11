<template>
  <Dialog :open="modelValue" @update:open="$emit('update:modelValue', $event)">
    <DialogContent class="sm:max-w-md bg-card" className="bg-card border-primary">
      <DialogHeader className="bg-card">
        <DialogTitle class="flex items-center gap-2 text-accent-background">
          <Icon name="mdi-plus" size="20" />
          Add New Field
        </DialogTitle>
        <DialogDescription>
          Enter the field name and select its initial type and value.
        </DialogDescription>
      </DialogHeader>
      
      <div class="space-y-4 py-4">
        <div class="space-y-2">
          <Label htmlFor="field-key">Field Name</Label>
          <Input id="field-key" v-model="fieldKey" placeholder="Enter field name"
            :class="{ 'border-red-500': keyError }" @input="validateKey" />
          <p v-if="keyError" class="text-sm text-red-500">{{ keyError }}</p>
        </div>

        <div class="space-y-2">
          <Label htmlFor="field-type">Type</Label>
          <Select v-model="fieldType" :options="typeOptions" placeholder="Select type"/> 
        </div>

        <div class="space-y-2">
          <Label htmlFor="field-value">Initial Value</Label>
          <div v-if="fieldType === 'string'">
            <Input id="field-value" v-model="stringValue" placeholder="Enter string value" />
          </div>
          <div v-else-if="fieldType === 'number'">
            <Input id="field-value" v-model.number="numberValue" type="number" placeholder="Enter number value" />
          </div>
          <div v-else-if="fieldType === 'boolean'">
            <div class="flex items-center space-x-2">
              <Switch id="boolean-value" v-model="booleanValue" />
              <Label htmlFor="boolean-value">{{ booleanValue ? 'True' : 'False' }}</Label>
            </div>
          </div>
          <div v-else-if="fieldType === 'object'">
            <p class="text-sm text-muted-foreground">Empty object will be created</p>
          </div>
          <div v-else-if="fieldType === 'array'">
            <p class="text-sm text-muted-foreground">Empty array will be created</p>
          </div>
          <div v-else-if="fieldType === 'null'">
            <p class="text-sm text-muted-foreground">Null value will be set</p>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="$emit('update:modelValue', false)">
          Cancel
        </Button>
        <Button @click="handleAdd" :disabled="!fieldKey || !!keyError">
          Add Field
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { getDefaultValue } from '../utils/jsonHelpers'

// UI Components
import Dialog from '~/components/ui/Dialog.vue'
import DialogContent from '~/components/ui/DialogContent.vue'
import DialogHeader from '~/components/ui/DialogHeader.vue'
import DialogTitle from '~/components/ui/DialogTitle.vue'
import DialogDescription from '~/components/ui/DialogDescription.vue'
import DialogFooter from '~/components/ui/DialogFooter.vue'
import Button from '~/components/ui/Button.vue'
import Input from '~/components/ui/Input.vue'
import Label from '~/components/ui/Label.vue'
import Select from '~/components/ui/Select.vue'
import Switch from '~/components/ui/Switch.vue'
import Icon from '~/components/ui/Icon.vue'

interface Props {
  modelValue: boolean
  existingKeys: string[]
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'add', data: { key: string; type: string; value: any }): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// State
const fieldKey = ref('')
const fieldType = ref('string')
const stringValue = ref('')
const numberValue = ref(0)
const booleanValue = ref(false)
const keyError = ref('')

// Type options for Select component
const typeOptions = [
  { label: 'String', value: 'string' },
  { label: 'Number', value: 'number' },
  { label: 'Boolean', value: 'boolean' },
  { label: 'Object', value: 'object' },
  { label: 'Array', value: 'array' },
  { label: 'Null', value: 'null' }
]

// Computed
const currentValue = computed(() => {
  switch (fieldType.value) {
    case 'string':
      return stringValue.value
    case 'number':
      return numberValue.value
    case 'boolean':
      return booleanValue.value
    case 'object':
    case 'array':
    case 'null':
      return getDefaultValue(fieldType.value)
    default:
      return stringValue.value
  }
})

// Methods
const validateKey = () => {
  keyError.value = ''
  
  if (!fieldKey.value.trim()) {
    keyError.value = 'Field name is required'
    return
  }
  
  if (props.existingKeys.includes(fieldKey.value)) {
    keyError.value = 'Field name already exists'
    return
  }
  
  // Check for valid JavaScript identifier
  if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(fieldKey.value)) {
    keyError.value = 'Field name must be a valid identifier'
    return
  }
}

const handleAdd = () => {
  validateKey()
  if (keyError.value) return
  
  emit('add', {
    key: fieldKey.value,
    type: fieldType.value,
    value: currentValue.value
  })
  
  // Reset form
  fieldKey.value = ''
  fieldType.value = 'string'
  stringValue.value = ''
  numberValue.value = 0
  booleanValue.value = false
  keyError.value = ''
  
  emit('update:modelValue', false)
}

// Watch for dialog open/close to reset form
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    // Reset form when opening
    fieldKey.value = ''
    fieldType.value = 'string'
    stringValue.value = ''
    numberValue.value = 0
    booleanValue.value = false
    keyError.value = ''
  }
})
</script>