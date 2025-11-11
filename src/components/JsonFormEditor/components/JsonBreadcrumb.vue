<template>
  <div class="flex items-center space-x-1 text-sm">
    <!-- Root -->
    <Button
      variant="ghost"
      size="sm"
      @click="navigateToPath([])"
      class="h-6 px-2 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
    >
      <Icon name="mdi-home" size="12" class="mr-1" />
      {{ rootName }}
    </Button>
    
    <!-- Path segments -->
    <template v-for="(segment, index) in path" :key="index">
      <Icon name="mdi-chevron-right" size="12" class="text-muted-foreground" />
      
      <div v-if="index === path.length - 1 && !readOnly" class="flex items-center group">
        <!-- Editable current segment -->
        <Input
          v-if="isEditing && editingIndex === index"
          v-model="editValue"
          @blur="finishEdit"
          @keyup.enter="finishEdit"
          @keyup.escape="cancelEdit"
          class="h-6 px-2 text-xs w-20"
          ref="editInput"
        />
        <Button
          v-else
          variant="ghost"
          size="sm"
          @click="navigateToPath(path.slice(0, index + 1))"
          @dblclick="startEdit(index, segment)"
          class="h-6 px-2 text-xs hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-700 dark:hover:text-purple-300 group-hover:bg-purple-50 dark:group-hover:bg-purple-900/20 transition-colors"
        >
          {{ segment }}
          <Icon 
            name="mdi-pencil" 
            size="10" 
            class="ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-purple-500 dark:text-purple-400" 
          />
        </Button>
      </div>
      
      <div v-else>
        <!-- Non-editable segment -->
        <Button
          variant="ghost"
          size="sm"
          @click="navigateToPath(path.slice(0, index + 1))"
          class="h-6 px-2 text-xs hover:bg-green-50 dark:hover:bg-green-900/20 hover:text-green-700 dark:hover:text-green-300 transition-colors"
        >
          {{ segment }}
        </Button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'

// UI Components
import Button from '~/components/ui/Button.vue'
import Input from '~/components/ui/Input.vue'
import Icon from '~/components/ui/Icon.vue'

interface Props {
  path: string[]
  rootName?: string
  readOnly?: boolean
}

interface Emits {
  (e: 'navigate', path: string[]): void
  (e: 'rename-key', data: { oldKey: string; newKey: string }): void
}

const props = withDefaults(defineProps<Props>(), {
  rootName: 'Root',
  readOnly: false
})

const emit = defineEmits<Emits>()

// State
const isEditing = ref(false)
const editingIndex = ref(-1)
const editValue = ref('')
const editInput = ref<HTMLInputElement>()

// Methods
const navigateToPath = (newPath: string[]) => {
  emit('navigate', newPath)
}

const startEdit = async (index: number, currentValue: string) => {
  if (props.readOnly) return
  
  isEditing.value = true
  editingIndex.value = index
  editValue.value = currentValue
  
  await nextTick()
  editInput.value?.focus()
  editInput.value?.select()
}

const finishEdit = () => {
  if (!isEditing.value) return
  
  const oldKey = props.path[editingIndex.value]
  const newKey = editValue.value.trim()
  
  if (newKey && newKey !== oldKey) {
    emit('rename-key', { oldKey, newKey })
  }
  
  cancelEdit()
}

const cancelEdit = () => {
  isEditing.value = false
  editingIndex.value = -1
  editValue.value = ''
}
</script>