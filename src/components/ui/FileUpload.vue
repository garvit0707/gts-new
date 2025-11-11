<template>
  <div class="hal-file-upload">
    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="handleFileChange"
      class="hidden"
    />
    
    <!-- Drag and Drop Zone -->
    <div
      v-if="showDropzone"
      class="hal-dropzone"
      :class="{
        'hal-dropzone-active': isDragging,
        'hal-dropzone-disabled': disabled,
        'hal-dropzone-error': hasError
      }"
      @click="openFileDialog"
      @drop="handleDrop"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @dragenter.prevent
    >
      <div class="hal-dropzone-content">
        <Icon :name="uploadIcon" class="hal-dropzone-icon" />
        <div class="hal-dropzone-text">
          <p class="hal-dropzone-title">{{ dropzoneTitle }}</p>
          <p class="hal-dropzone-subtitle">{{ dropzoneSubtitle }}</p>
        </div>
        <Button
          v-if="showButton"
          size="sm"
          variant="secondary"
          :disabled="disabled"
          @click.stop="openFileDialog"
        >
          <Icon name="mdi-folder-open" class="mr-2" />
          Browse Files
        </Button>
      </div>
      
      <!-- File Preview List -->
      <div v-if="files.length > 0" class="hal-file-list">
        <div
          v-for="(file, index) in files"
          :key="`${file.name}-${index}`"
          class="hal-file-item"
        >
          <Icon :name="getFileIcon(file)" class="hal-file-icon" />
          <div class="hal-file-info">
            <span class="hal-file-name">{{ file.name }}</span>
            <span class="hal-file-size">{{ formatFileSize(file.size) }}</span>
          </div>
          <Button
            v-if="!readonly"
            size="icon"
            variant="ghost"
            @click.stop="removeFile(index)"
            class="hal-file-remove"
          >
            <Icon name="mdi-close" />
          </Button>
        </div>
      </div>
    </div>
    
    <!-- Compact Mode -->
    <div v-else class="hal-file-compact">
      <Button
        :variant="variant"
        :size="size"
        :disabled="disabled"
        @click="openFileDialog"
      >
        <Icon name="mdi-upload" class="mr-2" />
        {{ buttonText }}
        <Badge v-if="files.length > 0" variant="secondary" class="ml-2">
          {{ files.length }}
        </Badge>
      </Button>
      
      <!-- Compact File List -->
      <div v-if="files.length > 0 && showFileList" class="hal-file-list-compact">
        <Chip
          v-for="(file, index) in files"
          :key="`${file.name}-${index}`"
          size="sm"
          variant="secondary"
          closable
          @close="removeFile(index)"
          class="hal-file-chip"
        >
          <Icon :name="getFileIcon(file)" size="14" class="mr-1" />
          {{ file.name }}
        </Chip>
      </div>
    </div>
    
    <!-- Error Message -->
    <div v-if="errorMessage" class="hal-file-error">
      <Icon name="mdi-alert-circle" size="16" />
      <span>{{ errorMessage }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Button from './Button.vue'
import Icon from './Icon.vue'
import Badge from './Badge.vue'
import Chip from './Chip.vue'

interface Props {
  modelValue?: File[] | File | null
  accept?: string
  multiple?: boolean
  disabled?: boolean
  readonly?: boolean
  maxSize?: number // in bytes
  maxFiles?: number
  showDropzone?: boolean
  showButton?: boolean
  showFileList?: boolean
  buttonText?: string
  dropzoneTitle?: string
  dropzoneSubtitle?: string
  variant?: 'default' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  accept: '*',
  multiple: false,
  disabled: false,
  readonly: false,
  showDropzone: true,
  showButton: true,
  showFileList: true,
  buttonText: 'Upload File',
  dropzoneTitle: 'Drop files here or click to browse',
  dropzoneSubtitle: 'or drag and drop your files here',
  variant: 'default',
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: File[] | File | null]
  'change': [files: File[]]
  'error': [message: string]
}>()

// State
const fileInput = ref<HTMLInputElement>()
const isDragging = ref(false)
const hasError = ref(false)
const errorMessage = ref('')
const files = ref<File[]>([])

// Computed
const uploadIcon = computed(() => {
  if (hasError.value) return 'mdi-alert-circle'
  if (isDragging.value) return 'mdi-cloud-upload'
  return 'mdi-upload'
})

// Methods
const openFileDialog = () => {
  if (!props.disabled && fileInput.value) {
    fileInput.value.click()
  }
}

const validateFiles = (fileList: File[]): boolean => {
  errorMessage.value = ''
  hasError.value = false
  
  // Check max files
  if (props.maxFiles && fileList.length > props.maxFiles) {
    errorMessage.value = `Maximum ${props.maxFiles} files allowed`
    hasError.value = true
    emit('error', errorMessage.value)
    return false
  }
  
  // Check file sizes
  if (props.maxSize) {
    const oversizedFiles = fileList.filter(file => file.size > props.maxSize!)
    if (oversizedFiles.length > 0) {
      errorMessage.value = `File size must be less than ${formatFileSize(props.maxSize)}`
      hasError.value = true
      emit('error', errorMessage.value)
      return false
    }
  }
  
  return true
}

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    processFiles(Array.from(input.files))
  }
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
  
  if (props.disabled || !event.dataTransfer?.files) return
  
  processFiles(Array.from(event.dataTransfer.files))
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (!props.disabled) {
    isDragging.value = true
  }
}

const handleDragLeave = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
}

const processFiles = (newFiles: File[]) => {
  if (!validateFiles(newFiles)) return
  
  if (props.multiple) {
    files.value = [...files.value, ...newFiles]
  } else {
    files.value = newFiles.slice(0, 1)
  }
  
  updateModel()
}

const removeFile = (index: number) => {
  files.value.splice(index, 1)
  updateModel()
}

const updateModel = () => {
  const value = props.multiple ? files.value : (files.value[0] || null)
  emit('update:modelValue', value)
  emit('change', files.value)
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileIcon = (file: File): string => {
  const ext = file.name.split('.').pop()?.toLowerCase()
  const iconMap: Record<string, string> = {
    pdf: 'mdi-file-pdf',
    doc: 'mdi-file-word',
    docx: 'mdi-file-word',
    xls: 'mdi-file-excel',
    xlsx: 'mdi-file-excel',
    ppt: 'mdi-file-powerpoint',
    pptx: 'mdi-file-powerpoint',
    zip: 'mdi-folder-zip',
    rar: 'mdi-folder-zip',
    '7z': 'mdi-folder-zip',
    jpg: 'mdi-file-image',
    jpeg: 'mdi-file-image',
    png: 'mdi-file-image',
    gif: 'mdi-file-image',
    svg: 'mdi-file-image',
    mp4: 'mdi-file-video',
    avi: 'mdi-file-video',
    mov: 'mdi-file-video',
    mp3: 'mdi-file-music',
    wav: 'mdi-file-music',
    txt: 'mdi-file-document',
    csv: 'mdi-file-delimited',
    json: 'mdi-code-json'
  }
  return iconMap[ext || ''] || 'mdi-file'
}

// Watch for external model changes
watch(() => props.modelValue, (newValue) => {
  if (newValue === null) {
    files.value = []
  } else if (Array.isArray(newValue)) {
    files.value = newValue
  } else if (newValue instanceof File) {
    files.value = [newValue]
  }
}, { immediate: true })
</script>

<style scoped>
.hal-file-upload {
  width: 100%;
}

/* Hidden file input */
.hidden {
  display: none;
}

/* Dropzone Styles */
.hal-dropzone {
  border: 2px dashed var(--border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-6);
  text-align: center;
  cursor: pointer;
  transition: all 0.3s var(--ease-out);
  background: var(--surface);
}

.hal-dropzone:hover:not(.hal-dropzone-disabled) {
  border-color: var(--primary);
  background: rgba(var(--primary-rgb), 0.02);
}

.hal-dropzone-active {
  border-color: var(--primary);
  background: rgba(var(--primary-rgb), 0.05);
  transform: scale(1.01);
}

.hal-dropzone-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hal-dropzone-error {
  border-color: var(--destructive);
  background: rgba(var(--destructive-rgb), 0.02);
}

.hal-dropzone-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-3);
}

.hal-dropzone-icon {
  font-size: 3rem;
  color: var(--text-secondary);
  transition: all 0.3s var(--ease-out);
}

.hal-dropzone-active .hal-dropzone-icon {
  color: var(--primary);
  transform: translateY(-4px);
}

.hal-dropzone-text {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-1);
}

.hal-dropzone-title {
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;
}

.hal-dropzone-subtitle {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0;
}

/* File List */
.hal-file-list {
  margin-top: var(--spacing-4);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2);
  max-height: 200px;
  overflow-y: auto;
}

.hal-file-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
  padding: var(--spacing-3);
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  text-align: left;
  transition: all 0.2s var(--ease-out);
}

.hal-file-item:hover {
  border-color: var(--border-hover);
  transform: translateX(2px);
}

.hal-file-icon {
  color: var(--text-secondary);
  font-size: 1.25rem;
  flex-shrink: 0;
}

.hal-file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-1);
  min-width: 0;
}

.hal-file-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hal-file-size {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.hal-file-remove {
  opacity: 0;
  transition: opacity 0.2s var(--ease-out);
}

.hal-file-item:hover .hal-file-remove {
  opacity: 1;
}

/* Compact Mode */
.hal-file-compact {
  display: inline-flex;
  flex-direction: column;
  gap: var(--spacing-3);
  align-items: flex-start;
}

.hal-file-list-compact {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-2);
}

.hal-file-chip {
  max-width: 200px;
}

/* Error Message */
.hal-file-error {
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
  margin-top: var(--spacing-2);
  padding: var(--spacing-2) var(--spacing-3);
  background: rgba(var(--destructive-rgb), 0.1);
  border: 1px solid rgba(var(--destructive-rgb), 0.2);
  border-radius: var(--radius-sm);
  color: var(--destructive);
  font-size: 0.875rem;
}

/* Theme-specific styles */
.theme-nexus .hal-dropzone-active {
  box-shadow: 0 0 20px rgba(var(--primary-rgb), 0.2);
}

.theme-night .hal-dropzone {
  background: var(--surface);
}

.theme-night .hal-file-item {
  background: var(--surface);
}

.theme-legacy .hal-dropzone,
.theme-legacy .hal-file-item {
  border-radius: 0;
}
</style>