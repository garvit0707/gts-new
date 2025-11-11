<template>
  <div class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader title="Email Activity Monitor" description="Track and analyze email delivery status and performance"
        iconName="mdi-email-search">
      </PageHeader>
    </Card>
    <Card class="p-3 mb-3">
      <div class="flex flex-col lg:flex-row gap-4">
        <div class="flex-1">
          <label class="text-sm font-medium text-muted-foreground mb-2 block">
            Search Email Address
          </label>
          <div class="relative">
            <Input v-model="email" placeholder="Enter email address to search logs..." class="pl-10 pr-4  text-base"
              @keyup.enter="doLoad" />
            <Icon name="mdi-email-outline" size="16"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground leading-none" />
            <div v-if="email.length > 0 && email.length <= 3" class="absolute right-3 top-1/2 -translate-y-1/2">
              <span class="text-xs text-amber-600 dark:text-amber-400">
                {{ 4 - email.length }} more char{{ 4 - email.length === 1 ? '' : 's' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Action Buttons Group || email.length <= 3-->
        <div class="flex gap-2 items-end mb-1">
          <Button variant="default" size="sm" @click="doLoad" :disabled="loading || email.length <= 3 "
            class=" shadow-sm">
            <Icon v-if="loading" name="mdi-loading" size="20" class="mr-2 animate-spin" />
            <Icon v-else name="mdi-magnify" size="16" class="mr-2" />
            {{ loading ? 'Searching...' : 'Search' }}
          </Button>

          <Button variant="outline" size="sm" @click="clearSearch" :disabled="!email && items.length === 0"
            title="Clear search">
            <Icon name="mdi-close-circle-outline" size="16" />
          </Button>

          <Button variant="ghost" size="sm" @click="doLoad" :disabled="loading || email.length <= 3" title="Refresh">
            <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': loading } , 'leading-none'" />
          </Button>
        </div>
      </div>

    </Card>
    <!-- Enhanced Data Table -->
    <Card class="border-border/50 shadow-lg">
      <CardContent class="p-0">
        <!-- Table Header with Filter -->
        <div v-if="items.length > 0" class="p-4 border-b border-border/50 bg-muted/30">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Icon name="mdi-table" size="20" class="text-muted-foreground leading-none" />
              <h3 class="font-semibold">Email Logs ({{ filteredItems.length }})</h3>
            </div>
            <div class=" flex gap-2 items-center">
              <div class="flex items-center gap-3">
                <!-- Success Stats -->
                <div
                  class="flex items-center gap-2 p-0 h-8 pl-0.5 pr-2 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div class="flex gap-2 items-center">
                    <div class="h-6 w-6 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <Icon name="mdi-check-circle" size="16" class="text-green-600 dark:text-green-400 leading-none" />
                    </div>
                    <p class="text-xs text-foreground">Delivered</p>
                    <p class="text-md font-semibold text-green-600 dark:text-green-400 ml-5">{{ successCount }}</p>
                  </div>
                </div>

                <!-- Failed Stats -->
                <div
                  class="flex items-center gap-2 p-0 h-8 pl-0.5 pr-2 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div class="flex gap-2 items-center">
                    <div class="h-6 w-6 rounded-lg bg-red-500/20 flex items-center justify-center">
                      <Icon name="mdi-alert-circle" size="16" class="text-red-600 dark:text-red-400 leading-none" />
                    </div>
                    <p class="text-xs text-foreground">Failed</p>
                    <p class="text-md font-semibold text-red-600 dark:text-red-400 ml-5">{{ errorCount }}</p>
                  </div>
                </div>

                <!-- Success Rate -->
                <div
                  class="flex items-center gap-2 p-0 h-8 pl-0.5 pr-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div class="flex gap-2 items-center">
                    <div class="h-6 w-6 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <Icon name="mdi-percent" size="16" class="text-blue-600 dark:text-blue-400 leading-none" />
                    </div>
                    <p class="text-xs text-foreground">Success Rate</p>
                    <p class="text-lg font-semibold text-blue-600 dark:text-blue-400 ml-5">
                      {{ items.length > 0 ? Math.round((successCount / items.length) * 100) : 0 }}%
                    </p>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="default" @click="exportLogs" class="shadow-sm">
                <Icon name="mdi-download" size="18" class="mr-2" />
                Export CSV
              </Button>
              <Input v-model="tableSearch" placeholder="Filter results..." class="h-9">
              <template #prepend>
                <Icon name="mdi-filter-outline" size="16" />
              </template>
              </Input>
            </div>
          </div>
        </div>

        <!-- Table Content -->
        <div v-if="loading" class="p-12">
          <div class="flex flex-col items-center justify-center space-y-4">
            <div class="relative">
              <div class="h-16 w-16 rounded-full border-4 border-muted animate-pulse"></div>
              <div
                class="absolute inset-0 h-16 w-16 rounded-full border-4 border-primary border-t-transparent animate-spin">
              </div>
            </div>
            <p class="text-muted-foreground animate-pulse">Searching email logs...</p>
          </div>
        </div>

        <div v-else-if="items.length === 0" class="p-12">
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted/50 mb-4">
              <Icon :name="email.length > 3 ? 'mdi-email-off-outline' : 'mdi-email-search-outline'" size="40"
                class="text-muted-foreground" />
            </div>
            <h3 class="text-xl font-semibold mb-2">
              {{ email.length > 3 ? 'No Email Logs Found' : 'Ready to Search' }}
            </h3>
            <p class="text-muted-foreground max-w-md mx-auto">
              {{ email.length > 3
                ? `We couldn't find any email logs for "${email}". Try a different email address.`
                : 'Enter an email address above (minimum 4 characters) to search the activity logs.'
              }}
            </p>
          </div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-muted/30 border-b border-border">
              <tr>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Email</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Type</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Template</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Status</th>
                <th class="text-left py-3 px-4 font-medium text-sm text-muted-foreground">Date/Time</th>
                <th class="text-center py-3 px-4 font-medium text-sm text-muted-foreground">Details</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="item in filteredItems" :key="item.updatedAt">
                <tr class="border-b border-border/30 hover:bg-muted/30 transition-colors cursor-pointer "
                  :class="{ 'bg-red-500/5': !item.success }" @click="toggleExpand(item)">
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2">
                      <div :class="[
                        'h-2 w-2 rounded-full',
                        item.success ? 'bg-green-500' : 'bg-red-500'
                      ]"></div>
                      <span class="font-mono text-sm text-accent-background">{{ item.email }}</span>
                    </div>
                  </td>
                  <td class="py-3 px-4">
                    <span :class="[
                      'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium',
                      getTypeClasses(item.type)
                    ]">
                      {{ item.type || 'Unknown' }}
                    </span>
                  </td>
                  <td class="py-3 px-4">
                    <code class="text-xs bg-muted px-2 py-1 rounded font-mono text-accent-background" >
                        {{ item.template || 'N/A' }}
                      </code>
                  </td>
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-1.5">
                      <Icon :name="item.success ? 'mdi-check' : 'mdi-close'" size="14"
                        :class="item.success ? 'text-green-600' : 'text-red-600'" class="leading-none"/>
                      <span :class="[
                        'text-sm font-medium',
                        item.success ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      ]">
                        {{ item.success ? 'Delivered' : 'Failed' }}
                      </span>
                    </div>
                  </td>
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-2 text-sm text-muted-foreground">
                      <Icon name="mdi-clock-outline" size="14" class="leading-none"/>
                      {{ formatDateTime(item.updatedAt) }}
                    </div>
                  </td>
                  <td class="py-3 px-4 text-center">
                    <Button variant="ghost" size="sm" class="h-8 w-8 p-0" @click.stop="toggleExpand(item)">
                      <Icon :name="expandedItems.has(item.updatedAt) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
                        size="18" />
                    </Button>
                  </td>
                </tr>

                <!-- Expanded Details Row -->
                <tr v-if="expandedItems.has(item.updatedAt)" class="border-b border-border/30">
                  <td colspan="6" class="p-0">
                    <div class="p-6 bg-muted/20">
                      <div :class="[
                        'rounded-lg p-4 border',
                        item.success
                          ? 'bg-green-500/5 border-green-600/20'
                          : 'bg-red-500/5 border-red-500/20'
                      ]">
                        <div class="flex items-start gap-3">
                          <div :class="[
                            'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                            item.success ? 'bg-green-500/20' : 'bg-red-500/20'
                          ]">
                            <Icon :name="item.success ? 'mdi-check-circle' : 'mdi-alert-circle'" size="20"
                              :class="item.success ? 'text-green-600' : 'text-red-600'" class="leading-none"/>
                          </div>
                          <div class="flex-1">
                            <h4 class="font-semibold mb-2 text-accent-background">
                              {{ item.success ? 'Email Successfully Delivered' : 'Email Delivery Failed' }}
                            </h4>
                            <div v-if="item.error" class="space-y-2">
                              <p class="text-sm text-muted-foreground">Error Details:</p>
                              <pre
                                class="bg-background rounded-lg p-3 text-xs font-mono overflow-x-auto text-accent-background">{{ item.error }}</pre>
                            </div>
                            <div v-else class="text-sm text-muted-foreground ">
                              <p>The email was successfully delivered to <strong>{{ item.email }}</strong></p>
                              <p class="mt-1 text-accent-background">Template used: <code
                                  class="bg-muted px-2 py-0.5 rounded">{{ item.template }}</code></p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <!-- Floating Action Buttons -->
    <HaloFloatingActions :actions="fabActions" openIcon="mdi-email-search" closeIcon="mdi-close"
      mainVariant="default" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useConfigurationApi } from '~/composables/api'
import { useToast } from '~/composables/useToast'
import { DateTime } from 'luxon'

// Components are auto-imported by Nuxt from ~/components/ui/

// Define layout
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const toast = useToast()
const { doLoadConfiguration } = useConfigurationApi()

// State
const loading = ref(false)
const items = ref([])
const email = ref('')
const tableSearch = ref('')
const expandedItems = ref(new Set())

// Computed
const successCount = computed(() => items.value.filter(item => item.success).length)
const errorCount = computed(() => items.value.filter(item => !item.success).length)

// Floating Action Button Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-magnify',
    title: 'Search Logs',
    handler: () => doLoad(),
    enabled: email.value.length > 3 && !loading.value,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export to CSV',
    handler: () => exportLogs(),
    enabled: items.value.length > 0,
    variant: 'secondary'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => doLoad(),
    enabled: email.value.length > 3 && !loading.value,
    variant: 'secondary'
  },
  {
    icon: 'mdi-close-circle',
    title: 'Clear Search',
    handler: () => clearSearch(),
    enabled: !!email.value || items.value.length > 0,
    variant: 'destructive'
  }
])

const filteredItems = computed(() => {
  if (!tableSearch.value) return items.value
  
  const search = tableSearch.value.toLowerCase()
  return items.value.filter(item => 
    item.email?.toLowerCase().includes(search) ||
    item.type?.toLowerCase().includes(search) ||
    item.template?.toLowerCase().includes(search) ||
    (item.error && item.error.toLowerCase().includes(search))
  )
})

// Methods
const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A'
  try {
    return DateTime.fromISO(dateStr).toFormat('MMM d, yyyy h:mm a')
  } catch {
    return dateStr
  }
}

const getTypeClasses = (type) => {
  if (!type) return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
  
  const typeMap = {
    'appointment': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    'reminder': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    'notification': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    'confirmation': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'alert': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
  }
  
  return typeMap[type.toLowerCase()] || 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
}

const toggleExpand = (item) => {
  if (expandedItems.value.has(item.updatedAt)) {
    expandedItems.value.delete(item.updatedAt)
  } else {
    expandedItems.value.clear() // Clear others for single expand
    expandedItems.value.add(item.updatedAt)
  }
}

const clearSearch = () => {
  email.value = ''
  items.value = []
  tableSearch.value = ''
  expandedItems.value.clear()
}

const doLoad = async () => {
  if (email.value.length <= 3) {
    toast.warning('Please enter at least 4 characters')
    return
  }

  items.value = []
  loading.value = true
  expandedItems.value.clear()
  tableSearch.value = ''

  try {
    const records = await doLoadConfiguration(
      'email_audit',
      email.value.toLowerCase(),
      'log'
    )
    items.value = records.data || []
    
    if (items.value.length === 0) {
      toast.info(`No email logs found for "${email.value}"`)
    } else {
      toast.success(`Found ${items.value.length} email log(s)`)
    }
  } catch (error) {
    console.error('Error loading email logs:', error)
    items.value = []
    toast.error('Failed to load email logs')
  } finally {
    loading.value = false
  }
}

const exportLogs = () => {
  if (items.value.length === 0) return
  
  // Create CSV content
  const headers = ['Email', 'Type', 'Template', 'Status', 'Date/Time', 'Error']
  const rows = items.value.map(item => [
    item.email,
    item.type || '',
    item.template || '',
    item.success ? 'Delivered' : 'Failed',
    formatDateTime(item.updatedAt),
    item.error || ''
  ])
  
  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
  
  // Download file
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `email-logs-${DateTime.now().toFormat('yyyy-MM-dd-HHmm')}.csv`
  a.click()
  window.URL.revokeObjectURL(url)
  
  toast.success('Email logs exported successfully')
}
</script>

<style scoped>
/* Smooth transitions */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  transform: translateY(-10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(10px);
  opacity: 0;
}

/* Table enhancements */
table {
  @apply w-full;
}

tbody tr {
  @apply transition-all duration-200;
}

tbody tr:hover {
  @apply bg-muted/30;
}

/* Custom scrollbar for table */
.overflow-x-auto::-webkit-scrollbar {
  height: 8px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  @apply bg-muted/20 rounded;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  @apply bg-muted-foreground/20 rounded hover:bg-muted-foreground/30;
}

/* Loading animation enhancement */
@keyframes pulse-scale {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.95);
    opacity: 0.7;
  }
}

.animate-pulse {
  animation: pulse-scale 2s ease-in-out infinite;
}
</style>