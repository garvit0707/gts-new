<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="UID Activity Log"
        description="Track detailed activity timeline for UIDs"
        iconName="mdi-timeline"
        :showStatus="false"
        :showRefresh="false"
      />
    </Card>

    <!-- Search Controls -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">UID</label>
          <Input
            v-model="uid"
            placeholder="Enter UID (8-9 digits)"
            :maxlength="9"
            @keydown.enter="doLoad"
          />
        </div>
        <div class="md:col-span-2">
          <label class="text-sm font-medium text-muted-foreground block mb-2">Start Date</label>
          <Input v-model="startDate" type="date" />
        </div>
        <div class="md:col-span-2">
          <label class="text-sm font-medium text-muted-foreground block mb-2">End Date</label>
          <Input v-model="endDate" type="date" />
        </div>
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">Activity Type</label>
          <Select v-model="selectedAction" :options="actionTypes" placeholder="All types" clearable />
        </div>
        <div class="md:col-span-2 flex gap-2">
          <Button @click="doLoad" :disabled="uid.length < 3 || loading" variant="default" size="sm" class="flex-1">
            <Icon name="mdi-magnify" size="16" :class="{ 'animate-spin': loading }" />
          </Button>
          <Button @click="exportToCSV" :disabled="items.length === 0" variant="default" size="sm" class="flex-1">
            <Icon name="mdi-download" size="16" />
          </Button>
        </div>
      </div>
    </Card>

    <!-- Results Summary -->
    <Card v-if="hasSearched && items.length > 0" class="mb-3 p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Icon name="mdi-account-box" size="24" class="text-primary" />
          <div>
            <h3 class="text-lg font-semibold">{{ currentUID }}</h3>
            <Badge v-if="isAcsUID" variant="default" class="bg-amber-600">ACS UID</Badge>
            <p class="text-sm text-muted-foreground">{{ items.length }} activities found</p>
          </div>
        </div>
        <div class="text-sm text-muted-foreground">Latest: {{ formatTimestamp(items[0]?.timestamp) }}</div>
      </div>
    </Card>

    <!-- Activity Timeline -->
    <div v-if="items.length > 0" class="space-y-3">
      <Card v-for="(activity, index) in items" :key="index" class="p-4">
        <div class="flex gap-4">
          <div class="flex-shrink-0">
            <div class="w-10 h-10 rounded-full flex items-center justify-center" :class="getActivityColorClass(activity.action)">
              <Icon :name="getActivityIcon(activity.action)" size="20" class="text-white" />
            </div>
          </div>
          <div class="flex-1">
            <div class="flex items-start justify-between mb-2">
              <div>
                <h4 class="font-semibold">{{ activity.description }}</h4>
                <p class="text-xs text-muted-foreground">{{ formatTimestamp(activity.timestamp) }}</p>
              </div>
              <Badge :variant="getActivityVariant(activity.action)">{{ formatActionName(activity.action) }}</Badge>
            </div>
            <div class="text-sm text-muted-foreground mb-2">
              <Icon name="mdi-account" size="14" class="mr-1" />
              {{ activity.userName || 'System' }}
            </div>
            <div v-if="activity.metadata" class="mt-2 p-3 bg-muted/30 rounded text-xs">
              <details>
                <summary class="cursor-pointer font-medium">Technical Details</summary>
                <pre class="mt-2 overflow-x-auto">{{ JSON.stringify(activity.metadata, null, 2) }}</pre>
              </details>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <!-- Empty State -->
    <Card v-if="!loading && items.length === 0 && hasSearched" class="p-12">
      <div class="flex flex-col items-center justify-center text-center space-y-3">
        <Icon name="mdi-magnify" size="64" class="text-muted-foreground" />
        <h3 class="text-lg font-semibold">No Activities Found</h3>
        <p class="text-sm text-muted-foreground">No activities found for UID "{{ currentUID }}"</p>
        <Button @click="clearSearch" variant="outline">Clear Search</Button>
      </div>
    </Card>

    <!-- Initial Instructions -->
    <Card v-if="!loading && !hasSearched" class="p-8">
      <div class="text-center space-y-4">
        <Icon name="mdi-timeline" size="64" class="text-primary" />
        <h2 class="text-xl font-semibold">UID Activity Tracking</h2>
        <p class="text-muted-foreground">Enter a UID to view detailed activity logs and timeline</p>
      </div>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useToast } from '~/composables/useToast'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'

interface Props {
  initialUid?: string
  autoSearch?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialUid: '',
  autoSearch: false
})

const toast = useToast()
const { $api } = useNuxtApp()

const loading = ref(false)
const items = ref<any[]>([])
const uid = ref(props.initialUid)
const currentUID = ref('')
const startDate = ref('')
const endDate = ref('')
const selectedAction = ref('')
const hasSearched = ref(false)
const isAcsUID = ref(false)

const actionTypes = ['document_pickup', 'document_return', 'appointment_created', 'payment_processed', 'status_update']

const doLoad = async () => {
  if (uid.value.length < 3) return

  loading.value = true
  hasSearched.value = true
  currentUID.value = uid.value

  try {
    const options = {
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
      action: selectedAction.value || undefined,
      limit: 100
    }

    const response = await $api.uidActivity.getUidActivities(currentUID.value, options)

    items.value = response.data?.activities || []
    isAcsUID.value = currentUID.value.startsWith('ACS')

    toast.success(`Found ${items.value.length} activities`)
  } catch (error) {
    console.error('Error loading UID activities:', error)
    toast.error('Failed to load activities')
  } finally {
    loading.value = false
  }
}

const clearSearch = () => {
  uid.value = ''
  currentUID.value = ''
  startDate.value = ''
  endDate.value = ''
  selectedAction.value = ''
  items.value = []
  hasSearched.value = false
}

const exportToCSV = async () => {
  if (items.value.length === 0) return

  try {
    const csvContent = await $api.uidActivity.exportActivitiesToCSV(currentUID.value, {
      startDate: startDate.value,
      endDate: endDate.value,
      action: selectedAction.value
    })

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `uid-activity-${currentUID.value}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)

    toast.success('Activities exported')
  } catch (error) {
    toast.error('Export failed')
  }
}

const getActivityColorClass = (action: string) => {
  const colorMap: Record<string, string> = {
    'document_pickup': 'bg-green-600',
    'document_return': 'bg-blue-600',
    'appointment_created': 'bg-purple-600',
    'payment_processed': 'bg-amber-600',
    'status_update': 'bg-indigo-600'
  }
  return colorMap[action] || 'bg-gray-600'
}

const getActivityVariant = (action: string): 'default' | 'secondary' | 'destructive' => {
  if (action.includes('error')) return 'destructive'
  if (action.includes('payment')) return 'default'
  return 'secondary'
}

const getActivityIcon = (action: string) => {
  const iconMap: Record<string, string> = {
    'document_pickup': 'mdi-package-up',
    'document_return': 'mdi-package-down',
    'appointment_created': 'mdi-calendar-plus',
    'payment_processed': 'mdi-cash-check',
    'status_update': 'mdi-update'
  }
  return iconMap[action] || 'mdi-timeline'
}

const formatActionName = (action: string) => {
  return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatTimestamp = (timestamp: string) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleString()
}

onMounted(() => {
  if (props.autoSearch && props.initialUid) {
    doLoad()
  }
})

defineExpose({
  doLoad,
  clearSearch
})
</script>
