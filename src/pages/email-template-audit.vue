<template>
  <div class="min-h-screen bg-background">
    <!-- HALO Ultra-Compact Magic Header -->
    <div class="magic-header">
      <div class="header-content">
        <div class="icon-badge">
          <Icon name="mdi-email-search" size="20" class="shimmer-icon" />
        </div>
        <div class="header-text">
          <h1 class="header-title">Email Template Audit Log</h1>
          <span class="header-subtitle">Track changes and modifications to email templates</span>
        </div>
        <Spacer />
        <div class="header-actions">
          <Button 
            variant="ghost" 
            size="sm"
            @click="refreshData"
            :disabled="loading"
          >
            <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': loading }" />
          </Button>
        </div>
      </div>
    </div>

    <div class="dashboard-content">

      <!-- Admin Only Alert -->
      <Alert v-if="!isAdmin" variant="destructive" class="mb-6">
        <Icon name="mdi-alert-triangle" size="16" />
        <AlertTitle>Access Denied</AlertTitle>
        <AlertDescription>This page is restricted to administrators only.</AlertDescription>
      </Alert>

    <template v-if="isAdmin">
        <!-- Enhanced Modern Filter Card -->
        <Card class="enhanced-filter-card mb-6">
          <div class="filter-card-header">
            <div class="flex items-center">
              <div class="filter-icon-badge">
                <Icon name="mdi-filter" size="16" />
              </div>
              <h3 class="filter-title">Advanced Filters</h3>
            </div>
            <Badge variant="outline" class="results-badge">{{ filteredLogs.length }} results</Badge>
          </div>
          
          <CardContent class="p-6">
            <!-- Template and User Filters -->
            <div class="filter-grid">
              <div class="filter-group">
                <label class="filter-label">
                  <Icon name="mdi-email" size="16" class="mr-2" />
                  Template Type
                </label>
                <Select 
                  v-model="selectedTemplate" 
                  :options="templateOptions"
                  placeholder="Select template type..."
                  class="enhanced-select"
                />
              </div>
              
              <div class="filter-group">
                <label class="filter-label">
                  <Icon name="mdi-account" size="16" class="mr-2" />
                  User Email
                </label>
                <div class="enhanced-input-group">
                  <Input
                    v-model="userFilter"
                    placeholder="Search by user email..."
                    class="enhanced-input"
                  />
                </div>
              </div>
              
              <div class="filter-group">
                <label class="filter-label">
                  <Icon name="mdi-cog" size="16" class="mr-2" />
                  Action Type
                </label>
                <Select 
                  v-model="actionFilter" 
                  :options="actionOptions"
                  placeholder="Select action type..."
                  class="enhanced-select"
                />
              </div>
            </div>

            <!-- Date Range Section -->
            <div class="date-range-section">
              <div class="date-range-header">
                <Icon name="mdi-calendar" size="20" class="mr-2 text-primary" />
                <h4 class="date-range-title">Date Range</h4>
                <span class="date-range-subtitle">Default: Last 7 days</span>
              </div>
              
              <div class="date-inputs-grid">
                <div class="date-input-group">
                  <label class="date-label">From Date</label>
                  <Input
                    v-model="dateFrom"
                    type="date"
                    class="enhanced-date-input"
                  />
                </div>
                
                <div class="date-input-group">
                  <label class="date-label">To Date</label>
                  <Input
                    v-model="dateTo"
                    type="date"
                    class="enhanced-date-input"
                  />
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="action-buttons-section">
              <ShimmerButton
                @click="loadAuditLogs"
                :disabled="loading"
                class="search-button"
                shimmer-color="#ffffff"
                background="linear-gradient(135deg, rgb(var(--primary)) 0%, rgb(var(--primary)/0.8) 100%)"
              >
                <Icon name="mdi-magnify" size="16" class="mr-2" />
                {{ loading ? 'Searching...' : 'Search Audit Logs' }}
              </ShimmerButton>
              
              <Button variant="outline" @click="clearFilters" class="clear-button">
                <Icon name="mdi-delete" size="16" class="mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        <!-- Audit Log Table -->
        <Card>
          <CardHeader class="pb-4">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-semibold">Audit Log Results</h2>
              <Badge variant="outline">{{ filteredLogs.length }} audit logs found</Badge>
            </div>
          </CardHeader>
          <CardContent class="p-0">
            <!-- Debug Info -->
            <div v-if="filteredLogs.length === 0 && auditLogs.length > 0" class="p-4 bg-yellow-50 border-l-4 border-yellow-400">
              <p class="text-sm text-yellow-800">
                Debug: {{ auditLogs.length }} raw logs loaded, but {{ filteredLogs.length }} after filtering.
                Filters: Template={{ selectedTemplate }}, User={{ userFilter }}, Action={{ actionFilter }}
              </p>
            </div>
            
            <!-- Simplified Table Implementation -->
            <div v-if="loading" class="p-8 text-center">
              <Icon name="mdi-loading" size="24" class="animate-spin" />
              <p class="mt-2 text-muted-foreground">Loading audit logs...</p>
            </div>
            
            <div v-else-if="filteredLogs.length === 0" class="p-8 text-center">
              <Icon name="mdi-database-search" size="48" class="mx-auto text-muted-foreground mb-4" />
              <h3 class="text-lg font-medium mb-2">No audit logs found</h3>
              <p class="text-muted-foreground">
                {{ auditLogs.length === 0 ? 'No data available for the selected date range' : 'Try adjusting your filters' }}
              </p>
            </div>
            
            <div v-else class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-border">
                    <th class="text-left p-3 font-medium text-sm text-muted-foreground">Timestamp</th>
                    <th class="text-left p-3 font-medium text-sm text-muted-foreground">Template</th>
                    <th class="text-left p-3 font-medium text-sm text-muted-foreground">User</th>
                    <th class="text-left p-3 font-medium text-sm text-muted-foreground">Action</th>
                    <th class="text-right p-3 font-medium text-sm text-muted-foreground">Changes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="(item, index) in filteredLogs" 
                    :key="index"
                    class="border-b border-border hover:bg-accent/50 transition-colors duration-200"
                  >
                    <td class="p-3">
                      <div class="text-sm font-medium text-foreground">{{ formatDateTime(item?.timestamp) }}</div>
                    </td>
                    <td class="p-3">
                      <div class="space-y-1">
                        <div class="font-medium text-foreground">{{ item?.configuration?.hkey || 'N/A' }}</div>
                        <div class="text-xs text-muted-foreground">{{ item?.configuration?.rkey || 'N/A' }}</div>
                      </div>
                    </td>
                    <td class="p-3">
                      <div class="text-sm font-medium text-foreground">{{ item?.user || 'N/A' }}</div>
                    </td>
                    <td class="p-3">
                      <Badge 
                        :variant="getActionColor(item?.action) === 'success' ? 'default' : 
                                 getActionColor(item?.action) === 'info' ? 'secondary' : 'destructive'"
                      >
                        {{ item?.action || 'N/A' }}
                      </Badge>
                    </td>
                    <td class="p-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        @click="viewChanges(item)"
                        class="flex items-center"
                      >
                        <Icon name="mdi-eye" size="14" class="mr-1" />
                        View Changes
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      <!-- Changes Dialog -->
      <Dialog v-model:open="changesDialog" :modal="true">
        <div class="bg-background border border-border rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between p-6 border-b border-border bg-primary text-primary-foreground">
            <h3 class="text-lg font-semibold">Configuration Changes</h3>
            <Button
              variant="ghost"
              size="sm"
              @click="changesDialog = false"
              class="h-8 w-8 p-0 text-primary-foreground hover:bg-primary-foreground/10"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m18 6-12 12"></path>
                <path d="m6 6 12 12"></path>
              </svg>
            </Button>
          </div>

          <div class="p-6 space-y-6">
            <div v-if="selectedLog" class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div class="space-y-2">
                <div class="text-xs text-muted-foreground uppercase tracking-wide">Template</div>
                <div class="font-semibold text-foreground">{{ selectedLog?.configuration?.hkey || 'N/A' }}</div>
              </div>
              <div class="space-y-2">
                <div class="text-xs text-muted-foreground uppercase tracking-wide">Key</div>
                <div class="font-semibold text-foreground">{{ selectedLog?.configuration?.rkey || 'N/A' }}</div>
              </div>
              <div class="space-y-2">
                <div class="text-xs text-muted-foreground uppercase tracking-wide">User</div>
                <div class="font-semibold text-foreground">{{ selectedLog?.user || 'N/A' }}</div>
              </div>
              <div class="space-y-2">
                <div class="text-xs text-muted-foreground uppercase tracking-wide">Time</div>
                <div class="font-semibold text-foreground">{{ formatDateTime(selectedLog?.timestamp) }}</div>
              </div>
              <div class="space-y-2 md:col-span-2">
                <div class="text-xs text-muted-foreground uppercase tracking-wide">Action</div>
                <Badge 
                  :variant="getActionColor(selectedLog?.action) === 'success' ? 'default' : 
                           getActionColor(selectedLog?.action) === 'info' ? 'secondary' : 'destructive'"
                >
                  {{ selectedLog?.action || 'N/A' }}
                </Badge>
              </div>
            </div>

            <Separator />

            <div v-if="selectedLog && selectedLog.action !== 'create'">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-3">
                  <h4 class="text-base font-semibold text-foreground">Before</h4>
                  <div class="bg-muted/50 rounded-lg p-4 border">
                    <pre class="text-xs font-mono text-foreground whitespace-pre-wrap overflow-x-auto max-h-96">{{ formatJson(selectedLog.before) }}</pre>
                  </div>
                </div>
                <div class="space-y-3">
                  <h4 class="text-base font-semibold text-foreground">After</h4>
                  <div class="bg-muted/50 rounded-lg p-4 border">
                    <pre class="text-xs font-mono text-foreground whitespace-pre-wrap overflow-x-auto max-h-96">{{ formatJson(selectedLog.after) }}</pre>
                  </div>
                </div>
              </div>
            </div>
            <div v-else-if="selectedLog">
              <div class="space-y-3">
                <h4 class="text-base font-semibold text-foreground">Created Configuration</h4>
                <div class="bg-muted/50 rounded-lg p-4 border">
                  <pre class="text-xs font-mono text-foreground whitespace-pre-wrap overflow-x-auto max-h-96">{{ formatJson(selectedLog.after) }}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Dialog>
    </template>

    <!-- Enhanced Floating Action Buttons -->
    <div v-if="isAdmin" class="floating-actions">
      <Tooltip>
        <ShimmerButton
          @click="loadAuditLogs"
          :disabled="loading"
          class="floating-refresh-btn"
          shimmer-color="#ffffff"
          background="linear-gradient(135deg, rgb(var(--primary)) 0%, rgb(var(--primary)/0.9) 100%)"
          border-radius="50px"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
            <path d="M21 3v5h-5"></path>
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
            <path d="M3 21v-5h5"></path>
          </svg>
        </ShimmerButton>
        <TooltipContent>Refresh Audit Logs</TooltipContent>
      </Tooltip>

      <Tooltip>
        <Button
          variant="outline"
          @click="exportLogs"
          class="floating-export-btn"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7,10 12,15 17,10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
        </Button>
        <TooltipContent>Export to CSV</TooltipContent>
      </Tooltip>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { DateTime } from 'luxon'
import { useToast } from '~/composables/useToast'
import { useAuthStore } from '~/stores/auth'
import { useConfigurationApi } from '~/composables/api'

// Import shadcn-vue components
// Components are auto-imported by Nuxt from ~/components/ui/

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types 
interface AuditLog {
  timestamp?: string | null
  configuration?: {
    hkey?: string
    rkey?: string
  } | null
  user?: string | null
  action?: string | null
  before?: any
  after?: any
}

// Stores and composables
const toast = useToast()
const authStore = useAuthStore()
const { doLoadAuditLogs: apiDoLoadAuditLogs } = useConfigurationApi()

// Auth
const isAdmin = computed(() => authStore.isAdmin)

// Scrolling
const scrolled = ref(false)

// Data
const loading = ref(false)
const auditLogs = ref<AuditLog[]>([])
const selectedLog = ref<AuditLog | null>(null)

// Filters
const selectedTemplate = ref<string>('')
const userFilter = ref('')
const actionFilter = ref<string>('')
// Initialize date range: from = today-7days, to = today
const today = new Date()
const sevenDaysAgo = new Date(today)
sevenDaysAgo.setDate(today.getDate() - 7)

const dateFrom = ref<string>(sevenDaysAgo.toISOString().split('T')[0])
const dateTo = ref<string>(today.toISOString().split('T')[0])
// Dialogs
const changesDialog = ref(false)

// Options
const actionOptions = [
  { label: 'All Actions', value: '' },
  { label: 'Create', value: 'create' },
  { label: 'Update', value: 'update' },
  { label: 'Delete', value: 'delete' }
]

const templateOptions = [
  { label: 'All Templates', value: '' },
  { label: 'Appointment Reminder', value: 'appointment_reminder' },
  { label: 'Product Receipt', value: 'product_receipt' },
  { label: 'Pickup Reminder', value: 'pickup_reminder' },
  { label: 'Inbound Label', value: 'inbound_label' },
  { label: 'IWP Confirmation', value: 'iwp_confirmation' },
  { label: 'Tracking Instructions', value: 'tracking_instructions' },
  { label: 'Payment Reminder', value: 'payment_reminder' }
]

// Computed
const filteredLogs = computed(() => {
  let logs = [...auditLogs.value]

  // Filter by template
  if (selectedTemplate.value) {
    logs = logs.filter((log) =>
      log?.configuration?.hkey
        ?.toLowerCase()
        ?.includes(selectedTemplate.value!.toLowerCase()) || false
    )
  }

  // Filter by user
  if (userFilter.value) {
    logs = logs.filter((log) =>
      log?.user?.toLowerCase()?.includes(userFilter.value.toLowerCase()) || false
    )
  }

  // Filter by action
  if (actionFilter.value) {
    logs = logs.filter((log) => log?.action === actionFilter.value)
  }

  // Filter by date range
  if (dateFrom.value) {
    const fromDate = DateTime.fromISO(dateFrom.value).startOf('day')
    logs = logs.filter((log) => {
      const logDate = DateTime.fromISO(log.timestamp)
      return logDate >= fromDate
    })
  }

  if (dateTo.value) {
    const toDate = DateTime.fromISO(dateTo.value).endOf('day')
    logs = logs.filter((log) => {
      const logDate = DateTime.fromISO(log.timestamp)
      return logDate <= toDate
    })
  }

  return logs
})

// Methods
const loadAuditLogs = async () => {
  loading.value = true
  try {
    // Include date range in API call parameters
    const params = {
      dateFrom: dateFrom.value || undefined,
      dateTo: dateTo.value || undefined,
      templateFilter: selectedTemplate.value || undefined,
      userFilter: userFilter.value || undefined,
      actionFilter: actionFilter.value || undefined
    }
    
    console.log('Loading audit logs with params:', params)
    const response = await apiDoLoadAuditLogs(params)
    
    if (response && response.data) {
      auditLogs.value = Array.isArray(response.data) ? response.data : []
      console.log('Loaded audit logs:', auditLogs.value.length)
      toast.success(`Loaded ${auditLogs.value.length} audit logs`)
    } else {
      console.warn('No data in response:', response)
      auditLogs.value = []
      toast.warning('No audit logs found for the selected criteria')
    }
  } catch (error: any) {
    console.error('Error loading audit logs:', error)
    auditLogs.value = []
    toast.error('Failed to load audit logs: ' + (error.message || 'Unknown error'))
  } finally {
    loading.value = false
  }
}

const clearFilters = () => {
  selectedTemplate.value = ''
  userFilter.value = ''
  actionFilter.value = ''
  
  // Reset to default date range (today-7days to today)
  const today = new Date()
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(today.getDate() - 7)
  
  dateFrom.value = sevenDaysAgo.toISOString().split('T')[0]
  dateTo.value = today.toISOString().split('T')[0]
}

const formatDateTime = (timestamp: string | null | undefined) => {
  if (!timestamp) return 'N/A'
  try {
    return DateTime.fromISO(timestamp).toLocaleString(DateTime.DATETIME_MED)
  } catch (error) {
    return 'Invalid Date'
  }
}

const getActionColor = (action: string | null | undefined) => {
  if (!action) return 'grey'
  switch (action) {
    case 'create':
      return 'success'
    case 'update':
      return 'info'
    case 'delete':
      return 'error'
    default:
      return 'grey'
  }
}

const viewChanges = (item: AuditLog) => {
  selectedLog.value = item
  changesDialog.value = true
}

const formatJson = (obj: any) => {
  if (!obj) return 'N/A'
  try {
    return JSON.stringify(obj, null, 2)
  } catch (error) {
    return String(obj)
  }
}

const refreshData = () => {
  loadAuditLogs()
}

const exportLogs = () => {
  if (!filteredLogs.value.length) {
    toast.warning('No logs to export')
    return
  }

  // Convert logs to CSV
  const headers = ['Timestamp', 'Template', 'Key', 'User', 'Action']
  const rows = filteredLogs.value.map(log => [
    formatDateTime(log.timestamp),
    log.configuration.hkey,
    log.configuration.rkey,
    log.user,
    log.action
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
  a.download = `email-template-audit-${DateTime.now().toFormat('yyyy-MM-dd')}.csv`
  a.click()
  window.URL.revokeObjectURL(url)

  toast.success('Audit logs exported successfully')
}

// Scroll handler
const handleScroll = () => {
  scrolled.value = window.scrollY > 10
}

// Lifecycle
onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  if (isAdmin.value) {
    // Load audit logs with default date range on mount
    loadAuditLogs()
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.email-audit-page {
  @apply space-y-6;
}

/* HALO Design System Dashboard Styles */

.magic-header {
  height: 44px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  @apply bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20;
}

.header-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  position: relative;
  @apply bg-primary/10 text-primary;
}

.shimmer-icon {
  position: relative;
  z-index: 2;
}

.header-text {
  flex: 1;
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
}

.header-subtitle {
  font-size: 0.875rem;
  opacity: 0.7;
  line-height: 1.2;
}

.dashboard-content {
  padding: 0 16px 24px;
}

.icon-badge::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255,255,255,0.4), transparent);
  transform: rotate(45deg) translateX(-100%);
  transition: transform 0.6s ease;
}

.magic-header:hover .icon-badge::before {
  transform: rotate(45deg) translateX(100%);
}

/* Enhanced Filter Card Styles */
.enhanced-filter-card {
  @apply border border-border/50 rounded-xl overflow-hidden;
  background: linear-gradient(135deg, rgb(var(--card)) 0%, rgb(var(--muted) / 0.3) 100%);
  backdrop-filter: blur(10px);
}

.filter-card-header {
  @apply flex items-center justify-between p-4 border-b border-border/50;
  background: linear-gradient(135deg, rgb(var(--muted) / 0.2) 0%, transparent 100%);
}

.filter-icon-badge {
  @apply w-8 h-8 rounded-lg mr-3 flex items-center justify-center;
  background: linear-gradient(135deg, rgb(var(--primary) / 0.1) 0%, rgb(var(--primary) / 0.05) 100%);
  color: rgb(var(--primary));
}

.filter-title {
  @apply text-lg font-semibold text-foreground;
}

.results-badge {
  @apply px-3 py-1 text-xs font-medium rounded-full;
  background: linear-gradient(135deg, rgb(var(--primary) / 0.1) 0%, rgb(var(--accent) / 0.1) 100%);
  color: rgb(var(--primary));
  border: 1px solid rgb(var(--primary) / 0.2);
}

.filter-grid {
  @apply grid grid-cols-1 md:grid-cols-3 gap-6 mb-6;
}

.filter-group {
  @apply space-y-3;
}

.filter-label {
  @apply flex items-center text-sm font-semibold text-foreground;
}

.enhanced-select, .enhanced-input {
  @apply rounded-lg border-border/50 bg-background/50 backdrop-blur-sm;
  @apply focus:border-primary/50 focus:ring-2 focus:ring-primary/20;
  @apply transition-all duration-200;
}

.enhanced-input-group {
  @apply relative;
}

.enhanced-input {
  @apply w-full pl-4 pr-4;
}

/* Date Range Section */
.date-range-section {
  @apply mt-8 p-4 rounded-lg border border-border/30;
  background: linear-gradient(135deg, rgb(var(--muted) / 0.1) 0%, transparent 100%);
}

.date-range-header {
  @apply flex items-center mb-4;
}

.date-range-title {
  @apply text-base font-semibold text-foreground;
}

.date-range-subtitle {
  @apply ml-auto text-xs text-muted-foreground;
}

.date-inputs-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.date-input-group {
  @apply space-y-2;
}

.date-label {
  @apply text-sm font-medium text-foreground;
}

.enhanced-date-input {
  @apply rounded-lg border-border/50 bg-background/70;
  @apply focus:border-primary/50 focus:ring-2 focus:ring-primary/20;
  @apply transition-all duration-200;
}

/* Action Buttons Section */
.action-buttons-section {
  @apply flex items-center justify-center space-x-4 mt-8 pt-6;
  @apply border-t border-border/30;
}

.search-button {
  @apply px-8 py-3 font-semibold transition-transform duration-200;
  @apply hover:scale-105 active:scale-95;
}

.clear-button {
  @apply px-6 py-3 font-medium transition-all duration-200;
  @apply hover:scale-105 active:scale-95;
  @apply border-border/50 bg-background/50 backdrop-blur-sm;
}

/* Enhanced Data Table */
.audit-data-table {
  @apply min-h-96 rounded-lg overflow-hidden;
  background: linear-gradient(135deg, rgb(var(--card)) 0%, rgb(var(--background)) 100%);
}

/* Enhanced Floating Actions */
.floating-actions {
  @apply fixed bottom-6 right-6 flex flex-col space-y-3 z-50;
}

.floating-refresh-btn {
  @apply h-14 w-14 rounded-full shadow-xl;
  @apply hover:scale-110 active:scale-95;
  @apply transition-all duration-300 ease-out;
}

.floating-export-btn {
  @apply h-12 w-12 rounded-full shadow-lg;
  @apply hover:scale-110 active:scale-95;
  @apply transition-all duration-300 ease-out;
  @apply bg-background/80 backdrop-blur-sm border border-border/50;
}

.floating-actions > *:hover {
  @apply shadow-2xl;
}

/* Improved Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.enhanced-filter-card {
  animation: fadeInUp 0.6s ease-out;
}

.enhanced-magic-header {
  animation: fadeInUp 0.4s ease-out;
}

/* Enhanced Hover Effects */
.enhanced-select:hover, .enhanced-input:hover {
  @apply border-primary/30 shadow-sm;
  transform: translateY(-1px);
}

.enhanced-date-input:hover {
  @apply border-primary/30 shadow-sm;
  transform: translateY(-1px);
}

/* Theme-specific enhancements */
.theme-dawn .enhanced-magic-header {
  background: linear-gradient(135deg, rgb(59 130 246 / 0.05) 0%, rgb(147 197 253 / 0.08) 100%);
}

.theme-night .enhanced-magic-header {
  background: linear-gradient(135deg, rgb(30 64 175 / 0.1) 0%, rgb(59 130 246 / 0.05) 100%);
}

.theme-nexus .enhanced-magic-header {
  background: linear-gradient(135deg, rgb(20 184 166 / 0.05) 0%, rgb(94 234 212 / 0.08) 100%);
}

.theme-legacy .enhanced-magic-header {
  background: linear-gradient(135deg, rgb(99 102 241 / 0.05) 0%, rgb(165 180 252 / 0.08) 100%);
}

/* Responsive Design */
@media (max-width: 768px) {
  .filter-grid {
    @apply grid-cols-1 gap-4;
  }
  
  .date-inputs-grid {
    @apply grid-cols-1 gap-3;
  }
  
  .action-buttons-section {
    @apply flex-col space-x-0 space-y-3;
  }
  
  .enhanced-title {
    @apply text-xl;
  }
  
  .floating-actions {
    @apply bottom-4 right-4;
  }
  
  .floating-refresh-btn {
    @apply h-12 w-12;
  }
  
  .floating-export-btn {
    @apply h-10 w-10;
  }
}

/* Code block styling */
pre {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  line-height: 1.4;
}

/* Focus and accessibility improvements */
.enhanced-select:focus,
.enhanced-input:focus,
.enhanced-date-input:focus {
  @apply outline-none ring-2 ring-primary/30 ring-offset-2;
}

/* Smooth transitions for all interactive elements */
* {
  @apply transition-colors duration-200;
}

button {
  @apply transition-all duration-200 ease-in-out;
}
</style>