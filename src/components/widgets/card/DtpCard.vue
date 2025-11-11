<template>
  <v-card>
    <v-card-title>
      <div class="d-flex justify-space-between align-center">
        <span>{{ hal.name1 }}</span>
        <v-btn
          :icon="true"
          size="small"
          color="primary"
          @click="markDelivered"
          :loading="loading"
        >
          <v-icon>mdi-check</v-icon>
        </v-btn>
      </div>
    </v-card-title>
    <v-card-text>
      <div class="text-subtitle-2">{{ hal.trackingNumber }}</div>
      <div v-if="hal.passportNumber" class="text-caption">
        Passport: {{ hal.passportNumber }}
      </div>
      <div class="text-caption">UID: {{ hal.uid }}</div>
      <div v-if="hal.ds160 || hal.iwpInfo?.ds160" class="text-caption">
        DS160: {{ hal.ds160 || hal.iwpInfo?.ds160 }}
      </div>
      <div class="text-caption">
        Created: {{ new Date(hal.createdAt).toLocaleString() }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAtlasApi, useInvoicingApi } from '~/composables/api'

// Props
interface Props {
  hal: {
    trackingNumber: string
    passportNumber?: string
    uid: string
    name1: string
    createdAt: string
    iwpInfo?: {
      ds160?: string
    }
    ds160?: string
  }
  city: string
  atlas360: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  removed: []
}>()

// Composables
const { doMarkDocumentTracker } = useAtlasApi()
const { doUpdateHALDocument } = useInvoicingApi()

// State
const loading = ref(false)

// Methods
const markDelivered = async () => {
  loading.value = true
  
  try {
    let newStatus = 'Delivered To Post'
    
    if (props.hal.trackingNumber.startsWith('HAL')) {
      newStatus = 'Returned to Post'
    }
    
    const promises = []
    
    // Preserve exact API calls as they were before
    promises.push(
      doMarkDocumentTracker(
        props.hal.trackingNumber,
        props.hal.uid,
        newStatus,
        props.atlas360
      )
    )
    
    promises.push(
      doUpdateHALDocument(
        'dtp',
        props.city,
        props.hal.trackingNumber
      )
    )
    
    await Promise.all(promises)
    
    // Emit removed event on success
    emit('removed')
  } catch (error) {
    console.error('Error marking delivered:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.v-card {
  margin-bottom: 16px;
}
</style>