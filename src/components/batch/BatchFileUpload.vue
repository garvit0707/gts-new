<template>
  <div class="bg-card border rounded-lg shadow-sm batch-file-upload text-accent-background">
    <div class="flex items-center p-4 border-b text-accent-background">
      <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      <h3 class="text-lg font-semibold">File Upload</h3>
    </div>

    <div class="p-4">
      <div class="upload-area">
        <input
          ref="fileInput"
          type="file"
          :accept="acceptedTypes"
          :multiple="multiple"
          style="display: none"
          @change="handleFileSelect"
        />

        <div
          class="drop-zone flex flex-col items-center justify-center"
          :class="{ 'drag-over': isDragOver }"
          @click="openFileDialog"
          @dragover.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
          @drop.prevent="handleDrop"
        >
          <svg
            :class="['w-12 h-12 mb-4', isDragOver ? 'text-blue-600' : 'text-gray-400']"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              v-if="isDragOver"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
            <path
              v-else
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <p class="text-xl font-semibold mb-2 ">
            {{ isDragOver ? 'Drop files here' : 'Upload Files' }}
          </p>
          <p class="text-sm text-muted-foreground mb-2">
            Click to browse or drag and drop files
          </p>
          <p class="text-xs text-muted-foreground">
            Accepted formats: {{ acceptedTypes }}
          </p>
        </div>

        <!-- File List -->
        <div v-if="files.length" class="mt-4">
          <ul class="space-y-2">
            <li
              v-for="(file, index) in files"
              :key="index"
              class="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg file-item"
            >
              <div class="flex items-center space-x-3">
                <svg
                  :class="['w-5 h-5', getFileIcon(file.name).color]"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    v-if="getFileIcon(file.name).icon === 'mdi-file-excel'"
                    fill-rule="evenodd"
                    d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                    clip-rule="evenodd"
                  />
                  <path
                    v-else-if="getFileIcon(file.name).icon === 'mdi-file-delimited'"
                    fill-rule="evenodd"
                    d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                    clip-rule="evenodd"
                  />
                  <path
                    v-else
                    fill-rule="evenodd"
                    d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                    clip-rule="evenodd"
                  />
                </svg>
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ file.name }}</p>
                  <p class="text-xs text-gray-500">{{ formatFileSize(file.size) }}</p>
                </div>
              </div>

              <div class="flex items-center space-x-2">
                <div v-if="file.uploading" class="flex items-center space-x-2">
                  <div class="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span class="text-xs text-gray-600">{{ file.progress }}%</span>
                </div>
                <svg
                  v-else-if="file.uploaded"
                  class="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                <button
                  v-else
                  class="text-gray-400 hover:text-gray-600"
                  @click="removeFile(index)"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Upload Actions -->
      <div v-if="files.length" class="mt-4 flex justify-end space-x-2">
        <button
          class="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          @click="clearFiles"
        >
          Clear All
        </button>
        <button
          class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="uploading"
          @click="uploadFiles"
        >
          <span v-if="uploading" class="flex items-center">
            <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            Uploading...
          </span>
          <span v-else>
            Upload {{ files.length }} File{{ files.length !== 1 ? 's' : '' }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface FileItem extends File {
  uploading?: boolean
  uploaded?: boolean
  progress?: number
}

interface Props {
  acceptedTypes?: string
  multiple?: boolean
  maxFileSize?: number // in MB
}

const props = withDefaults(defineProps<Props>(), {
  acceptedTypes: '.xlsx,.xls,.csv',
  multiple: false,
  maxFileSize: 10
})

// Emits
const emit = defineEmits<{
  fileSelected: [event: Event]
  filesSelected: [files: FileList]
  fileUploaded: [file: File, result: any]
  uploadComplete: [results: any[]]
  uploadError: [error: string]
}>()

// Local state
const fileInput = ref<HTMLInputElement>()
const files = ref<FileItem[]>([])
const isDragOver = ref(false)
const uploading = ref(false)

const openFileDialog = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    processFiles(target.files)
    // Emit the file-selected event that start-batch.vue expects
    emit('fileSelected', event)
  }
}

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false
  if (event.dataTransfer?.files) {
    processFiles(event.dataTransfer.files)
  }
}

const processFiles = (fileList: FileList) => {
  const newFiles = Array.from(fileList).filter(file => {
    // Check file size
    if (file.size > props.maxFileSize * 1024 * 1024) {
      alert(`File ${file.name} is too large. Maximum size is ${props.maxFileSize}MB`)
      return false
    }
    
    // Check file type
    const extension = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!props.acceptedTypes.includes(extension)) {
      alert(`File ${file.name} is not an accepted file type`)
      return false
    }
    
    return true
  }) as FileItem[]
  
  if (!props.multiple) {
    files.value = newFiles.slice(0, 1)
  } else {
    files.value.push(...newFiles)
  }
  
  emit('filesSelected', fileList)
}

const removeFile = (index: number) => {
  files.value.splice(index, 1)
}

const clearFiles = () => {
  files.value = []
}

const uploadFiles = async () => {
  uploading.value = true
  const results = []
  
  try {
    for (const file of files.value) {
      file.uploading = true
      file.progress = 0
      
      // Simulate upload progress
      const uploadPromise = new Promise((resolve, reject) => {
        const interval = setInterval(() => {
          file.progress = (file.progress || 0) + 10
          if (file.progress >= 100) {
            clearInterval(interval)
            file.uploading = false
            file.uploaded = true
            resolve({ file, success: true })
          }
        }, 100)
      })
      
      const result = await uploadPromise
      results.push(result)
      emit('fileUploaded', file, result)
    }
    
    emit('uploadComplete', results)
  } catch (error) {
    emit('uploadError', error as string)
  } finally {
    uploading.value = false
  }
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
      return { icon: 'mdi-file-excel', color: 'text-green-600' }
    case 'csv':
      return { icon: 'mdi-file-delimited', color: 'text-blue-600' }
    case 'pdf':
      return { icon: 'mdi-file-pdf-box', color: 'text-red-600' }
    default:
      return { icon: 'mdi-file', color: 'text-gray-600' }
  }
}
</script>

<style scoped>
.drop-zone {
  border: 2px dashed rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.drop-zone:hover,
.drop-zone.drag-over {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.04);
}

.file-item {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 4px;
  margin-bottom: 8px;
}
</style>