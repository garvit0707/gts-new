<template>
  <div class="json-field relative " :style="{ marginLeft: `${level * 24}px` }">
    <!-- Connection Line -->
    <div v-if="level > 0"
      class="absolute -left-6 top-0 w-6 h-6 border-l-2 border-b-2 border-slate-200 dark:border-gray-600 rounded-bl-lg">
    </div>

    <!-- Field Container -->
    <div class="group bg-card rounded-xl border  p-2 mb-0 ">
      <!-- Field Header -->
      <div class="flex items-center justify-between mb-3">
        <!-- Field Key and Type -->
        <div class="flex items-center gap-3">
          <!-- Expand button - always visible for objects/arrays -->
          <Button v-if="isObject(fieldValue) || isArray(fieldValue)" variant="default" size="sm" @click="toggleExpand"
            class="p-1 rounded-full transition-colors h-6">
            <Icon :name="'mdi-chevron-right'" size="16" class="transition-transform duration-100"
              :class="{ 'rotate-90': !expanded }" />
          </Button>

          <div v-if="!isEditingKey" class="flex items-center gap-2 group/key">
            <span @dblclick="startKeyEdit"
              class="text-lg font-semibold cursor-pointer bg-background rounded-lg pl-2  text-accent-background transition-colors"
              :class="{ 'cursor-not-allowed': readOnly }">
              {{ fieldKey }}
              <Icon v-if="!readOnly" name="mdi-pencil" size="14"
                class="ml-2 opacity-0 group-hover/key:opacity-100 transition-opacity text-slate-400" />
            </span>
          </div>
          <div v-else class="flex items-center gap-2">
            <Input v-model="editKeyValue" @blur="finishKeyEdit" @keyup.enter="finishKeyEdit"
              @keyup.escape="cancelKeyEdit" class="px-3 py-1 text-lg font-semibold min-w-32 bg-background"
              ref="keyEditInput" />
          </div>
          <!-- Type Indicator Badge -->
          <Badge :class="getTypeColorClasses(fieldType)"
            class="px-2  text-[10px] font-semibold rounded-md hover:text-accent-background">
            {{ fieldType }}
          </Badge>
        </div>
        <!-- Actions - Only show on hover -->
        <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Button v-if="isObject(fieldValue) || isArray(fieldValue)" variant="default" size="sm" @click="navigate"
            class="px-2 transition-colors">
            <Icon name="mdi-open-in-new" size="16" class="" />
          </Button>

          <Button v-if="!readOnly" variant="default" size="sm" @click="clone" class="px-2 transition-colors">
            <Icon name="mdi-content-copy" size="16" class="" />
          </Button>

          <Button v-if="!readOnly" variant="default" size="sm" @click="remove" class="px-2 transition-colors">
            <Icon name="mdi-delete" size="16" />
          </Button>
        </div>
      </div>

      <!-- Field Value Editor -->
      <div class="space-y-4">
        <!-- String Value -->
        <div v-if="fieldType === 'string'" class="space-y-2">
          <Textarea v-if="(fieldValue as string)?.length > 50" :modelValue="fieldValue as string"
            @update:modelValue="updateValue" :readonly="readOnly"
            class="w-full px-4 py-3 rounded-lg shadow-sm focus:ring-2 transition-all  min-h-[80px] text-sm"
            placeholder="Enter string value" />
          <Input v-else :modelValue="fieldValue as string" @update:modelValue="updateValue" :readonly="readOnly"
            class="w-full px-4 py-3  border  rounded-lg shadow-sm focus:ring-2 transition-all  text-sm"
            placeholder="Enter string value" />
        </div>

        <!-- Number Value -->
        <div v-else-if="fieldType === 'number'" class="space-y-2">
          <Input :modelValue="fieldValue as number" @update:modelValue="updateValue" type="number" :readonly="readOnly"
            class="w-full px-4 py-3 border rounded-lg shadow-sm focus:ring-2 transition-all  text-sm"
            placeholder="Enter number value" />
        </div>

        <!-- Boolean Value -->
        <div v-else-if="fieldType === 'boolean'"
          class="flex items-center justify-between gap-3 p-1.5  rounded-lg border bg-background">
          <Label class="text-sm font-medium text-muted-foreground">
            {{ fieldValue ? 'True' : 'False' }}
          </Label>
          <Switch :modelValue="fieldValue as boolean" @update:modelValue="updateValue" :disabled="readOnly"
            class="data-[state=checked]:bg-blue-500" />
        </div>

        <!-- Null Value -->
        <div v-else-if="fieldType === 'null'" class="space-y-2">
          <div class="flex items-center gap-3 bg-background p-1 rounded-lg border justify-between">
            <div
              class="px-3 py-1 bg-slate-200 dark:bg-gray-700 rounded-md text-sm font-mono text-slate-600 dark:text-slate-300">
              null
            </div>
            <Button v-if="!readOnly" variant="default" size="sm" @click="changeType"
              class="px-3 py-1 text-sm hover:bg-blue-50 hover:border-blue-200">
              Change Type
            </Button>
          </div>
        </div>

        <!-- Array Edit Mode -->
        <div v-else-if="isArray(fieldValue)" class="space-y-4">
          <!-- Array Items - Always show editable fields -->
          <div v-if="!expanded" class="space-y-3 border p-2 rounded-lg">
            <div v-for="(item, index) in (fieldValue as any[])" :key="index"
              class="group flex items-start gap-3 rounded-lg hover:border-slate-300 dark:hover:border-gray-600 transition-all">
              <div
                class="flex-shrink-0 w-8 h-8 bg-primary text-primary-background rounded-md flex items-center justify-center">
                <span class="text-xs font-mono ">{{ index }}</span>
              </div>

              <!-- Editable input for each array item -->
              <div class="flex-1">
                <Input v-if="typeof item === 'string'" :modelValue="String(item)"
                  @update:modelValue="updateArrayItem(index, $event)" :readonly="readOnly"
                  class="w-full px-4 py-3 border rounded-lg focus:ring-2 transition-all text-base"
                  :placeholder="`Enter text for item ${index}`" />

                <Input v-else-if="typeof item === 'number'" :modelValue="Number(item)"
                  @update:modelValue="updateArrayItem(index, Number($event))" type="number" step="any"
                  :readonly="readOnly" class="w-full px-4 py-3 border rounded-lg focus:ring-2 transition-all text-base"
                  :placeholder="`Enter number for item ${index}`" />

                <!-- Boolean toggle for boolean items -->
                <div v-else-if="typeof item === 'boolean'"
                  class="flex items-center gap-3 p-1 pl-3  rounded-lg bg-transparent justify-between">
                  <Label class="text-base font-medium text-muted-foreground">
                    {{ item ? 'True' : 'False' }}
                  </Label>
                  <Switch :modelValue="Boolean(item)" @update:modelValue="updateArrayItem(index, $event)"
                    :disabled="readOnly" />
                </div>
                <!-- Object items display as simple info instead of JSON input -->
                <div v-else class="text-xs bg-background text-accent-background px-3 py-2 rounded border">
                  Object with
                  <span class="bg-primary text-accent-foreground px-2 py-1 rounded-full font-mono text-xs ml-1">
                    {{ Object.keys(item).length }} properties</span>
                </div>
              </div>

              <!-- Remove item button -->
              <Button v-if="!readOnly" variant="transparent" size="sm" @click="removeArrayItem(index)" class="p-2">
                <Icon name="mdi-delete" size="16" />
              </Button>
            </div>

            <!-- Add new item button -->
            <Button v-if="!readOnly" variant="outline" size="sm" @click="addArrayItem"
              class="w-full py-4 border-2 border-dashed border-slate-300 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-all rounded-lg">
              <Icon name="mdi-plus" size="20" class="mr-2" />
              Add Item
            </Button>
          </div>
        </div>

        <!-- Object Preview -->
        <div v-else-if="isObject(fieldValue)" class="space-y-3">
          <!-- Preview when collapsed - Show ALL properties -->
          <div v-if="!expanded" class="ml-6 space-y-2 max-h-40 overflow-y-auto">
            <div v-for="[key, value] in Object.entries(fieldValue as object)" :key="key"
              class="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
              <div class="w-2 h-2 rounded-full bg-slate-300 dark:bg-gray-600 flex-shrink-0"></div>
              <span class="font-mono text-xs bg-slate-100 dark:bg-gray-700 px-2 py-1 rounded flex-shrink-0">{{ key
                }}</span>
              <span class="truncate text-muted-foreground">{{ getPreviewValue(value) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { detectType } from '../utils/jsonHelpers'

// UI Components
import Button from '~/components/ui/Button.vue'
import Input from '~/components/ui/Input.vue'
import Textarea from '~/components/ui/Textarea.vue'
import Switch from '~/components/ui/Switch.vue'
import Label from '~/components/ui/Label.vue'
import Badge from '~/components/ui/Badge.vue'
import Icon from '~/components/ui/Icon.vue'

interface Props {
  fieldKey: string
  fieldValue: any
  path: string[]
  level: number
  readOnly?: boolean
  expanded?: boolean
}

interface Emits {
  (e: 'update', data: { path: string[]; value: any }): void
  (e: 'remove', key: string): void
  (e: 'clone', key: string): void
  (e: 'navigate', path: string[]): void
  (e: 'rename-key', data: { oldKey: string; newKey: string }): void
  (e: 'toggle-expand', path: string[]): void
}

const props = withDefaults(defineProps<Props>(), {
  readOnly: false,
  expanded: false
})

const emit = defineEmits<Emits>()

// State
const isEditingKey = ref(false)
const editKeyValue = ref('')
const keyEditInput = ref<InstanceType<typeof Input> | null>(null)

// Computed
const fieldType = computed(() => detectType(props.fieldValue))

// Methods
const isObject = (value: any): boolean => {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

const isArray = (value: any): boolean => {
  return Array.isArray(value)
}

const getTypeColorClasses = (type: string): string => {
  switch (type) {
    case 'string': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'number': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    case 'boolean': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
    case 'null': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    case 'array': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
    case 'object': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
    default: return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
  }
}

const getPreviewValue = (value: any): string => {
  if (value === null) return 'null'
  if (typeof value === 'string') {
    return value.length > 20 ? `"${value.substring(0, 17)}..."` : `"${value}"`
  }
  if (typeof value === 'object') {
    if (Array.isArray(value)) return `Array(${value.length})`
    return `Object(${Object.keys(value).length})`
  }
  return String(value)
}

const getObjectDisplayName = (obj: any): string => {
  if (!obj || typeof obj !== 'object') return 'Item'
  
  // Common identifying keys to look for
  const identifyingKeys = ['name', 'id', 'key', 'title', 'label', 'type', 'code']
  
  for (const key of identifyingKeys) {
    if (obj[key] && typeof obj[key] === 'string') {
      return obj[key]
    }
  }
  
  // If no identifying key found, use the first string property
  const keys = Object.keys(obj)
  for (const key of keys) {
    if (typeof obj[key] === 'string' && obj[key].length > 0) {
      return obj[key]
    }
  }
  
  // If still nothing found, show first key name
  if (keys.length > 0) {
    return keys[0]
  }
  
  return 'Object'
}

const updateValue = (newValue: any) => {
  emit('update', { path: props.path, value: newValue })
}

const updateArrayItem = (index: number, newValue: any) => {
  const newArray = [...(props.fieldValue as any[])]
  newArray[index] = newValue
  emit('update', { path: props.path, value: newArray })
}

const updateArrayItemJSON = (index: number, jsonString: string) => {
  try {
    const parsedValue = JSON.parse(jsonString)
    updateArrayItem(index, parsedValue)
  } catch (error) {
    // Handle JSON parsing error silently or show validation
    console.warn('Invalid JSON for array item:', error)
  }
}

const removeArrayItem = (index: number) => {
  const newArray = [...(props.fieldValue as any[])]
  newArray.splice(index, 1)
  emit('update', { path: props.path, value: newArray })
}

const addArrayItem = () => {
  const currentArray = props.fieldValue as any[]
  const newArray = [...currentArray]
  
  // Determine the type of new item based on existing items
  if (currentArray.length > 0) {
    const lastItem = currentArray[currentArray.length - 1]
    if (typeof lastItem === 'string') {
      newArray.push('')
    } else if (typeof lastItem === 'number') {
      newArray.push(0)
    } else if (typeof lastItem === 'boolean') {
      newArray.push(false)
    } else {
      newArray.push({})
    }
  } else {
    // Default to string for empty arrays
    newArray.push('')
  }
  
  emit('update', { path: props.path, value: newArray })
}

const remove = () => {
  emit('remove', props.fieldKey)
}

const clone = () => {
  emit('clone', props.fieldKey)
}

const navigate = () => {
  emit('navigate', props.path)
}

const toggleExpand = () => {
  emit('toggle-expand', props.path)
}

const startKeyEdit = async () => {
  if (props.readOnly) return
  
  isEditingKey.value = true
  editKeyValue.value = props.fieldKey
  
  await nextTick()
  keyEditInput.value?.inputRef?.focus()
  keyEditInput.value?.select()
}

const finishKeyEdit = () => {
  if (!isEditingKey.value) return
  
  const newKey = editKeyValue.value.trim()
  if (newKey && newKey !== props.fieldKey) {
    emit('rename-key', { oldKey: props.fieldKey, newKey })
  }
  
  cancelKeyEdit()
}

const cancelKeyEdit = () => {
  isEditingKey.value = false
  editKeyValue.value = ''
}

const changeType = () => {
  // For null values, provide a way to change type
  updateValue('')
}
</script>

<style scoped>
.json-field {
  transition: all 0.2s ease-in-out;
}

.json-field:hover {
  transform: translateY(-1px);
}

/* Smooth transitions for expand/collapse */
.json-field .transition-transform {
  transition: transform 0.2s ease-in-out;
}

/* Connection line animations */
.json-field::before {
  content: '';
  position: absolute;
  left: -12px;
  top: 12px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: hsl(var(--primary));
  opacity: 0;
  transition: opacity 0.2s ease-in-out;
}

.json-field:hover::before {
  opacity: 1;
}

/* Badge animations */
.badge-enter-active,
.badge-leave-active {
  transition: all 0.3s ease;
}

.badge-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

.badge-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>