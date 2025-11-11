<template>
  <Card class="p-3 mt-3 bg-background">
    <div class="mb-2">
      <nav class="flex space-x-4">
        <button
          @click="activeTab = 0"
          :class="[
            'py-1 px-4 text-sm font-medium rounded-md transition-colors' ,
            activeTab === 0
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground  hover:bg-accent hover:text-accent-foreground'
          ]"
        >
          Applicant
        </button>
        <button
          @click="activeTab = 1"
          :class="[
            'py-1 px-4 text-sm font-medium rounded-md transition-colors',
            activeTab === 1
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted  text-muted-foreground  hover:bg-accent hover:text-accent-foreground'
          ]"
        >
          DB Record
        </button>
      </nav>
    </div>

    <div v-if="activeTab === 0" class="space-y-4 bg-card rounded-lg">
      <div v-if="formattedApplicant && Object.keys(formattedApplicant).length > 0">
        <div
          v-for="(value, key) in formattedApplicant"
          :key="key"
          class="px-3 py-1 bg-muted/20 rounded-md"
        >
          <strong class="text-foreground font-semibold text-sm">{{ formatKey(key) }}:</strong>
          <span v-if="typeof value === 'object' || value == null" class="block mt-2">
            <pre class="bg-background p-2 rounded text-[12px] font-mono text-foreground overflow-y-auto">{{ JSON.stringify(value, null, 2) }}</pre>
          </span>
          <span v-else class="ml-2 text-foreground text-sm">{{ value }}</span>
        </div>
      </div>
      <div v-else class="text-center py-8 text-muted-foreground">
        No applicant data available
      </div>
    </div>

    <div v-if="activeTab === 1" class="space-y-4">
      <div v-if="formattedDbRecord && Object.keys(formattedDbRecord).length > 0">
        <div
          v-for="(value, key) in formattedDbRecord"
          :key="key"
          class="p-3 bg-muted/20 rounded-md"
        >
          <strong class="text-foreground font-semibold">{{ formatKey(key) }}:</strong>
          <span v-if="typeof value === 'object' && value !== null" class="block mt-2">
            <pre class="bg-muted p-2 rounded text-sm font-mono text-foreground overflow-y-auto">{{ JSON.stringify(value, null, 2) }}</pre>
          </span>
          <span v-else class="ml-2 text-foreground">{{ value }}</span>
        </div>
      </div>
      <div v-else class="text-center py-8 text-muted-foreground">
        No DB record data available
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Card from '~/components/ui/Card.vue'

// Props
interface Props {
  applicant?: Record<string, any> | null
  dbRecord?: Record<string, any> | null
}

const props = withDefaults(defineProps<Props>(), {
  applicant: null,
  dbRecord: null,
})

// Reactive data
const activeTab = ref(0)

// Computed
const formattedApplicant = computed(() => {
  if (!props.applicant) return {}
  return sortObjectKeys(props.applicant)
})

const formattedDbRecord = computed(() => {
  if (!props.dbRecord) return {}
  return sortObjectKeys(props.dbRecord)
})

// Methods
const sortObjectKeys = (obj: Record<string, any>) => {
  return Object.keys(obj)
    .sort()
    .reduce((acc, key) => {
      acc[key] = obj[key]
      return acc
    }, {} as Record<string, any>)
}

const formatKey = (key: string) => {
  // Convert snake_case or camelCase to Title Case with spaces
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim()
}
</script>
