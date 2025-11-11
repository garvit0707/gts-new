<template>
  <div class="min-h-screen bg-background">
    <Card class="mb-3 p-3">
      <PageHeader
        title="Recent UID Activity"
        description="Dashboard of recent UID activity across the system"
        iconName="mdi-timeline-clock"
        :showStatus="false"
        :showRefresh="false"
      >
        <Button @click="refreshData" :disabled="loading" variant="ghost" size="sm" class="h-8 w-8 p-0">
          <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': loading }" />
        </Button>
      </PageHeader>
    </Card>

    <!-- Stats -->
    <div class="mb-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
      <Card class="p-4 text-center">
        <div class="text-2xl font-semibold text-primary">{{ totalRecords }}</div>
        <div class="text-xs text-muted-foreground">Total Records</div>
      </Card>
      <Card class="p-4 text-center">
        <div class="text-2xl font-semibold text-green-600">{{ uniqueUIDs }}</div>
        <div class="text-xs text-muted-foreground">Unique UIDs</div>
      </Card>
      <Card class="p-4 text-center">
        <div class="text-2xl font-semibold text-amber-600">{{ uniqueCities }}</div>
        <div class="text-xs text-muted-foreground">Cities</div>
      </Card>
      <Card class="p-4 text-center">
        <div class="text-2xl font-semibold text-blue-600">{{ recentActivityCount }}</div>
        <div class="text-xs text-muted-foreground">Last 24 Hours</div>
      </Card>
    </div>

    <!-- Filters -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div class="md:col-span-4">
          <Input v-model="search" placeholder="Search UIDs..." />
        </div>
        <div class="md:col-span-3">
          <Select v-model="selectedCity" :options="cityOptions" placeholder="Filter by City" clearable />
        </div>
        <div class="md:col-span-3">
          <Select v-model="selectedAction" :options="actionOptions" placeholder="Filter by Action" clearable />
        </div>
        <div class="md:col-span-2">
          <Button @click="exportToCSV" :disabled="filteredItems.length === 0" variant="default" size="sm" class="w-full">
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export
          </Button>
        </div>
      </div>
    </Card>

    <!-- DataTable -->
    <DataTable :items="filteredItems" :headers="headers" :loading="loading" :searchable="false" :paginated="true" :itemsPerPage="25">
      <template #item.uid="{ item }">
        <Badge variant="default">{{ item.uid }}</Badge>
      </template>
      <template #item.city="{ item }">
        <Badge v-if="item.city" variant="secondary">{{ item.city }}</Badge>
        <span v-else class="text-muted-foreground">--</span>
      </template>
      <template #item.actions="{ item }">
        <Button @click="viewUIDDetails(item.uid)" variant="ghost" size="sm" class="h-8 w-8 p-0">
          <Icon name="mdi-eye" size="14" />
        </Button>
      </template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '~/composables/useToast'
import { useAuthStore } from '~/stores/auth'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import DataTable from '~/components/ui/DataTable.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const { $api } = useNuxtApp()

const loading = ref(false)
const items = ref<any[]>([])
const search = ref('')
const selectedCity = ref('')
const selectedAction = ref('')

const headers = [
  { title: 'UID', key: 'uid', sortable: true },
  { title: 'Last Activity', key: 'lastActionDescription', sortable: true },
  { title: 'City', key: 'city', sortable: true },
  { title: 'Tracking Number', key: 'trackingNumber', sortable: true },
  { title: 'Timestamp', key: 'createdAt', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false }
]

const filteredItems = computed(() => {
  let filtered = items.value

  if (selectedCity.value) {
    filtered = filtered.filter(item => item.city === selectedCity.value)
  }

  if (selectedAction.value) {
    filtered = filtered.filter(item => item.lastAction === selectedAction.value)
  }

  if (search.value) {
    const searchLower = search.value.toLowerCase()
    filtered = filtered.filter(item => item.uid?.toLowerCase().includes(searchLower))
  }

  return filtered
})

const cityOptions = computed(() => {
  const cities = [...new Set(items.value.map(item => item.city).filter(Boolean))]
  return cities.sort()
})

const actionOptions = computed(() => {
  const actions = [...new Set(items.value.map(item => item.lastAction).filter(Boolean))]
  return actions.sort()
})

const totalRecords = computed(() => items.value.length)
const uniqueUIDs = computed(() => new Set(items.value.map(item => item.uid)).size)
const uniqueCities = computed(() => new Set(items.value.map(item => item.city).filter(Boolean)).size)
const recentActivityCount = computed(() => {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
  return items.value.filter(item => new Date(item.createdAt) > twentyFourHoursAgo).length
})

const loadRecentUIDs = async () => {
  loading.value = true

  try {
    const response = await $api.uidActivity.getRecentUIDs(168, 1000)

    if (response.data) {
      items.value = Array.isArray(response.data) ? response.data : response.data.recentUIDs || []
      items.value.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }

    toast.success(`Loaded ${items.value.length} recent activities`)
  } catch (error) {
    console.error('Error loading recent UIDs:', error)
    toast.error('Failed to load recent UID activity')
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await loadRecentUIDs()
}

const viewUIDDetails = (uid: string) => {
  router.push(`/uid-log/${uid}`)
}

const exportToCSV = () => {
  if (filteredItems.value.length === 0) return

  const csv = [
    'UID,Last Action,Description,City,Tracking Number,Timestamp',
    ...filteredItems.value.map(item =>
      `${item.uid},"${item.lastAction}","${item.lastActionDescription}",${item.city || ''},${item.trackingNumber || ''},${item.createdAt}`
    )
  ].join('\n')

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `recent-uids-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)

  toast.success('Exported successfully')
}

onMounted(() => {
  // Check admin access
  const userGroups = authStore.user?.['cognito:groups'] || []
  if (!userGroups.includes('admin')) {
    router.push('/')
    return
  }

  loadRecentUIDs()
})
</script>
