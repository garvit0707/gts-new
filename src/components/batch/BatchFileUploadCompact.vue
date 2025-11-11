<template>
  <div class="batch-file-upload-compact">
    <input
      ref="fileInput"
      type="file"
      accept=".xlsx,.xls,.csv"
      style="display: none"
      @change="handleFileSelect"
    />
    
    <v-btn
      v-if="!selectedFile"
      color="primary"
      variant="outlined"
      size="small"
      prepend-icon="mdi-file-upload"
      @click="openFileDialog"
      class="upload-btn"
    >
      Select File
    </v-btn>
    
    <div v-else class="file-info">
      <v-chip
        size="small"
        closable
        @click:close="clearFile"
        class="file-chip"
      >
        <v-icon 
          start 
          size="small"
          :color="getFileIcon(selectedFile.name).color"
        >
          {{ getFileIcon(selectedFile.name).icon }}
        </v-icon>
        {{ selectedFile.name }}
        <span class="text-caption ml-2">({{ formatFileSize(selectedFile.size) }})</span>
      </v-chip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  city?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'file-selected': [event: Event]
  'error': [message: string]
}>()

const fileInput = ref<HTMLInputElement>()
const selectedFile = ref<File | null>(null)

const openFileDialog = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) return
  
  // Validate file type
  const extension = '.' + file.name.split('.').pop()?.toLowerCase()
  if (!['.xlsx', '.xls', '.csv'].includes(extension)) {
    emit('error', `Invalid file type. Please select an Excel or CSV file.`)
    return
  }
  
  // Validate file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    emit('error', `File is too large. Maximum size is 10MB.`)
    return
  }
  
  selectedFile.value = file
  emit('file-selected', event)
}

const clearFile = () => {
  selectedFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const reset = () => {
  clearFile()
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileIcon = (fileName: string) => {
  const extension = fileName.split('.').pop()?.toLowerCase()
  switch (extension) {
    case 'xlsx':
    case 'xls':
      return { icon: 'mdi-file-excel', color: 'green' }
    case 'csv':
      return { icon: 'mdi-file-delimited', color: 'blue' }
    default:
      return { icon: 'mdi-file', color: 'grey' }
  }
}

// Expose reset method
defineExpose({
  reset
})
</script>

<style scoped lang="scss">
.batch-file-upload-compact {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .upload-btn {
    height: 32px;
  }
  
  .file-info {
    display: flex;
    align-items: center;
  }
  
  .file-chip {
    max-width: 300px;
    
    :deep(.v-chip__content) {
      display: flex;
      align-items: center;
    }
  }
}

// Theme-specific styles
.v-theme--haloDawn {
  .file-chip {
    background: rgba(25, 118, 210, 0.08);
    border: 1px solid rgba(25, 118, 210, 0.2);
  }
}

.v-theme--haloNight {
  .file-chip {
    background: rgba(144, 202, 249, 0.12);
    border: 1px solid rgba(144, 202, 249, 0.2);
  }
}

.v-theme--haloNexus {
  .file-chip {
    background: rgba(0, 137, 123, 0.08);
    border: 1px solid rgba(0, 137, 123, 0.2);
  }
}

.v-theme--haloLegacy {
  .file-chip {
    background: rgba(57, 73, 171, 0.08);
    border: 1px solid rgba(57, 73, 171, 0.2);
  }
}
</style>