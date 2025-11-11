<template>
  <Card class="camera-card">
    <!-- Camera Preview -->
    <div v-if="!isPhotoTaken" class="camera-preview-container">
      <video
        ref="videoRef"
        autoplay
        playsinline
        class="camera-preview"
        :class="{ 'camera-active': isCameraActive }"
      />

      <!-- Camera Overlay -->
      <div class="camera-overlay">
        <div class="camera-guide-circle" />
      </div>

      <!-- Camera Controls -->
      <div class="camera-controls">
        <Button
          @click="capturePhoto"
          size="lg"
          class="capture-btn"
          :disabled="!isCameraActive"
        >
          <div class="capture-btn-inner">
            <Icon name="mdi-camera" :size="32" />
          </div>
        </Button>
        <p class="camera-instruction">Tap to capture photo</p>
      </div>
    </div>

    <!-- Photo Editing (Crop) -->
    <div v-else class="photo-edit-container">
      <div class="crop-preview-grid">
        <!-- Canvas for Cropper -->
        <div class="crop-canvas-container">
          <h4 class="crop-title">Adjust Photo</h4>
          <canvas
            ref="canvasRef"
            class="crop-canvas"
          />
        </div>

        <!-- Preview -->
        <div class="crop-preview-container">
          <h4 class="crop-title">Preview</h4>
          <div class="crop-preview-box">
            <img
              v-if="croppedImage"
              :src="croppedImage"
              alt="Cropped preview"
              class="crop-preview-image"
            />
            <div v-else class="crop-preview-placeholder">
              <Icon name="mdi-image-outline" :size="48" class="text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>

      <!-- Crop Controls -->
      <div class="crop-controls">
        <Button
          @click="resetPhoto"
          variant="outline"
          size="default"
        >
          <Icon name="mdi-refresh" :size="18" class="mr-2" />
          Retake Photo
        </Button>
        <Button
          @click="acceptPhoto"
          variant="default"
          size="default"
          class="bg-green-600 hover:bg-green-700"
        >
          <Icon name="mdi-check" :size="18" class="mr-2" />
          Accept Photo
        </Button>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import Cropper from 'cropperjs'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import Icon from '~/components/ui/Icon.vue'

const emit = defineEmits<{
  'photo-captured': [imageData: string]
  'photo-accepted': [imageData: string]
  'photo-reset': []
}>()

// Refs
const videoRef = ref<HTMLVideoElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const cropper = ref<any>(null)
const stream = ref<MediaStream | null>(null)

// State
const isCameraActive = ref(false)
const isPhotoTaken = ref(false)
const croppedImage = ref('')

// Methods
const initCamera = async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.error('Camera not supported')
    return
  }

  try {
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user', // Front camera for selfies
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    })

    if (videoRef.value && stream.value) {
      videoRef.value.srcObject = stream.value
      await videoRef.value.play()
      isCameraActive.value = true
    }
  } catch (error) {
    console.error('Camera access error:', error)
  }
}

const stopCamera = () => {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  isCameraActive.value = false
}

const capturePhoto = () => {
  if (!videoRef.value || !canvasRef.value) return

  const canvas = canvasRef.value
  const video = videoRef.value

  // Set canvas size to video dimensions
  canvas.width = video.videoWidth || 640
  canvas.height = video.videoHeight || 480

  // Draw video frame to canvas
  const context = canvas.getContext('2d')
  if (context) {
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
  }

  // Stop camera
  stopCamera()
  isPhotoTaken.value = true

  // Initialize cropper
  initCropper()

  emit('photo-captured', canvas.toDataURL('image/png'))
}

const initCropper = () => {
  if (!canvasRef.value) return

  cropper.value = new Cropper(canvasRef.value, {
    aspectRatio: 1,
    viewMode: 1,
    dragMode: 'move',
    autoCropArea: 0.8,
    restore: false,
    guides: true,
    center: true,
    highlight: false,
    cropBoxMovable: true,
    cropBoxResizable: true,
    toggleDragModeOnDblclick: false,
    crop: () => {
      if (cropper.value) {
        const croppedCanvas = cropper.value.getCroppedCanvas()
        croppedImage.value = croppedCanvas.toDataURL('image/png')
      }
    }
  })
}

const resetPhoto = () => {
  if (cropper.value) {
    cropper.value.destroy()
    cropper.value = null
  }

  isPhotoTaken.value = false
  croppedImage.value = ''

  // Clear canvas
  if (canvasRef.value) {
    const context = canvasRef.value.getContext('2d')
    if (context) {
      context.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
    }
  }

  // Restart camera
  initCamera()
  emit('photo-reset')
}

const acceptPhoto = () => {
  if (croppedImage.value) {
    emit('photo-accepted', croppedImage.value)
  }
}

// Lifecycle
onMounted(() => {
  initCamera()
})

onUnmounted(() => {
  stopCamera()
  if (cropper.value) {
    cropper.value.destroy()
  }
})

// Expose methods
defineExpose({
  resetPhoto,
  getCroppedImage: () => croppedImage.value
})
</script>

<style scoped>
/* Customer-Facing Camera Capture - Mobile-First */
.camera-card {
  border-radius: 16px;
  overflow: hidden;
  background: rgb(var(--card));
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

/* Camera Preview */
.camera-preview-container {
  position: relative;
  background: #000;
  aspect-ratio: 4/3;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.camera-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1); /* Mirror for selfie */
  opacity: 0;
  transition: opacity 0.5s ease;
}

.camera-preview.camera-active {
  opacity: 1;
}

/* Camera Overlay */
.camera-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.camera-guide-circle {
  width: 280px;
  height: 280px;
  border: 3px dashed rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.3);
  animation: guidePulse 2s ease-in-out infinite;
}

@keyframes guidePulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.05); opacity: 1; }
}

/* Camera Controls */
.camera-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24px;
  background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.capture-btn {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  padding: 0;
  background: white;
  border: 4px solid rgba(var(--primary) / 0.8);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  transition: all 0.2s ease;
}

.capture-btn:hover:not(:disabled) {
  transform: scale(1.1);
  box-shadow: 0 6px 30px rgba(0, 0, 0, 0.4);
}

.capture-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.capture-btn-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: rgba(var(--primary) / 0.9);
}

.camera-instruction {
  color: white;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

/* Photo Editing */
.photo-edit-container {
  padding: 20px;
  background: rgb(var(--muted) / 0.2);
}

.crop-preview-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.crop-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 12px;
  color: rgb(var(--foreground));
}

.crop-canvas-container {
  min-height: 300px;
}

.crop-canvas {
  width: 100%;
  height: auto;
  max-height: 400px;
  border-radius: 8px;
  background: #000;
}

.crop-preview-container {
  display: flex;
  flex-direction: column;
}

.crop-preview-box {
  flex: 1;
  background: rgb(var(--background));
  border: 2px dashed rgba(var(--border) / 0.5);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 20px;
}

.crop-preview-image {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.crop-preview-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.3;
}

.crop-controls {
  display: flex;
  gap: 12px;
  justify-content: center;
  padding-top: 20px;
  border-top: 1px solid rgba(var(--border) / 0.5);
}

/* Mobile Optimization - CRITICAL */
@media (max-width: 768px) {
  .photo-edit-container {
    padding: 16px;
  }

  .crop-preview-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .crop-canvas-container {
    min-height: 250px;
  }

  .crop-canvas {
    max-height: 300px;
  }

  .crop-preview-box {
    min-height: 200px;
  }

  .camera-guide-circle {
    width: 220px;
    height: 220px;
  }

  .camera-controls {
    padding: 20px 16px;
  }

  .capture-btn {
    width: 64px;
    height: 64px;
  }

  .camera-instruction {
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .photo-edit-container {
    padding: 12px;
  }

  .crop-preview-grid {
    gap: 12px;
  }

  .crop-title {
    font-size: 0.9rem;
  }

  .crop-controls {
    flex-direction: column;
    gap: 8px;
  }

  .crop-controls :deep(button) {
    width: 100%;
    min-height: 48px; /* Large touch targets */
  }

  .camera-guide-circle {
    width: 180px;
    height: 180px;
  }

  .capture-btn {
    width: 60px;
    height: 60px;
  }
}

/* Landscape mode on mobile */
@media (max-width: 768px) and (orientation: landscape) {
  .camera-preview-container {
    aspect-ratio: 16/9;
  }

  .camera-guide-circle {
    width: 160px;
    height: 160px;
  }
}
</style>
