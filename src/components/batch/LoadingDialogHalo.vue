<template>
  <v-dialog
    :model-value="visible"
    persistent
    max-width="400"
    class="loading-dialog-halo"
  >
    <v-card class="loading-card">
      <div class="loading-header">
        <v-icon size="20" class="header-icon">mdi-loading</v-icon>
        <span class="header-title">Processing</span>
      </div>
      
      <v-card-text class="text-center py-4">
        <div class="progress-container">
          <v-progress-circular
            :indeterminate="!total || count === 0"
            :model-value="progressPercentage"
            :size="80"
            :width="4"
            color="primary"
            class="mb-3"
          >
            <span v-if="total && count > 0" class="progress-text">
              {{ Math.round(progressPercentage) }}%
            </span>
          </v-progress-circular>
        </div>
        
        <p class="message-text mb-2">{{ message }}</p>
        
        <div v-if="total && count >= 0" class="count-info">
          <v-chip size="x-small" variant="tonal">
            {{ count }} / {{ total }}
          </v-chip>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useHaloTheme } from '~/composables/useHaloTheme'

interface Props {
  visible: boolean
  message: string
  count?: number
  total?: number
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
  total: 0
})

const { themeColors } = useHaloTheme()

const progressPercentage = computed(() => {
  if (!props.total || props.total === 0) return 0
  return (props.count / props.total) * 100
})
</script>

<style scoped lang="scss">
.loading-dialog-halo {
  .loading-card {
    overflow: hidden;
    border-radius: 12px;
  }
  
  .loading-header {
    height: 36px;
    background: linear-gradient(135deg, 
      v-bind('`rgba(${themeColors?.primary || "0,0,0"}, 0.05)`') 0%,
      v-bind('`rgba(${themeColors?.primary || "0,0,0"}, 0.08)`') 100%);
    border-bottom: 1px solid v-bind('`rgba(${themeColors?.primary || "0,0,0"}, 0.1)`');
    display: flex;
    align-items: center;
    padding: 0 16px;
    gap: 8px;
    
    .header-icon {
      animation: spin 2s linear infinite;
    }
    
    .header-title {
      font-size: 0.875rem;
      font-weight: 500;
    }
  }
  
  .progress-container {
    position: relative;
    display: inline-block;
    
    &::before {
      content: '';
      position: absolute;
      inset: -10px;
      background: radial-gradient(circle, 
        v-bind('`rgba(${themeColors?.primary || "0,0,0"}, 0.1)`') 0%,
        transparent 70%);
      animation: pulse 2s ease-in-out infinite;
    }
  }
  
  .progress-text {
    font-size: 1.25rem;
    font-weight: 600;
  }
  
  .message-text {
    font-size: 0.875rem;
    color: v-bind('`rgba(${themeColors?.on-surface || "0,0,0"}, 0.8)`');
  }
  
  .count-info {
    display: flex;
    justify-content: center;
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { 
    opacity: 0.5;
    transform: scale(1);
  }
  50% { 
    opacity: 0.8;
    transform: scale(1.1);
  }
}

// Theme-specific styles
.v-theme--haloDawn {
  .loading-header {
    background: linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(25, 118, 210, 0.08) 100%);
    border-bottom-color: rgba(25, 118, 210, 0.1);
    color: #0D47A1;
  }
}

.v-theme--haloNight {
  .loading-header {
    background: linear-gradient(135deg, rgba(144, 202, 249, 0.08) 0%, rgba(144, 202, 249, 0.12) 100%);
    border-bottom-color: rgba(144, 202, 249, 0.15);
    color: #90CAF9;
  }
}

.v-theme--haloNexus {
  .loading-header {
    background: linear-gradient(135deg, rgba(0, 137, 123, 0.05) 0%, rgba(0, 137, 123, 0.08) 100%);
    border-bottom-color: rgba(0, 137, 123, 0.1);
    color: #00695C;
  }
}

.v-theme--haloLegacy {
  .loading-header {
    background: linear-gradient(135deg, rgba(57, 73, 171, 0.05) 0%, rgba(57, 73, 171, 0.08) 100%);
    border-bottom-color: rgba(57, 73, 171, 0.1);
    color: #283593;
  }
}
</style>