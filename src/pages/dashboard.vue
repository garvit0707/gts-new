<template>
  <div class="min-h-screen bg-background">
    <!-- HALO Ultra-Compact Magic Header -->
    <Card class="mx-0 mb-3 p-3">
      <PageHeader title="GTS Premium Dashboard" description="System status & quick operations"
        iconName="mdi-view-dashboard" :systemOperational="systemOperational" :loading="loading"
        @refresh="refreshDashboard" :showStatus="true" :showRefresh="true"/>
    </Card>
    <Card class="mx-0 mb-3 p-0">
      <CardHeader>
        <CardTitle class="text-lg flex items-center gap-2 text-accent-background">
          <Icon name="mdi-city" size="20" class="" />
          Select Consulate Location
        </CardTitle>
        <CardDescription>
          Choose a consulate to access location-specific operations and features
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ConsulateSelector @consulate-selected="handleConsulateSelection" @action-executed="handleActionExecuted" />
      </CardContent>
    </Card>



    <!-- Floating Action Button -->
    <div class="floating-actions">
      <Transition name="fab-scale">
        <div v-show="fabOpen" class="speed-dial-actions">
          <Tooltip v-for="(action, index) in fabActions" :key="action.title" :text="action.title" position="left">
            <Button size="sm" :variant="action.color" class="speed-dial-btn" :style="{ '--delay': index * 50 + 'ms' }"
              @click="executeAction(action)">
              <Icon :name="action.icon" size="16" />
            </Button>
          </Tooltip>
        </div>
      </Transition>
      <Button size="lg" variant="default" class="fab-main rounded-full w-14 h-14" @click="fabOpen = !fabOpen"
        :class="{ 'fab-open': fabOpen }">
        <Icon :name="fabOpen ? 'mdi-close' : 'mdi-plus'" size="20" />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import ConsulateSelector from '~/components/ConsulateSelector.vue'

// Define page meta for layout
definePageMeta({
  layout: 'dashboard'
});

const router = useRouter()
const route = useRoute()

const { checkClientAuth, redirectToLogin } = useClientAuth()

// Reactive state
const loading = ref(false)
const fabOpen = ref(false)
const timeRange = ref('24h')
const showAllActivities = ref(false)
const selectedConsulate = ref(null)

// Check authentication on mount
onMounted(async () => {
  console.log('[Dashboard] Component mounted')

  // If we have a hash with tokens, wait for auth plugin to process them
  if (route.hash && route.hash.includes('id_token')) {
    console.log('[Dashboard] OAuth tokens detected, waiting for auth plugin processing...')
    // Wait a bit for the auth plugin to process the tokens
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Clean up the URL after processing
    await router.replace('/dashboard')
  }

  // Check authentication status
  const isAuth = await checkClientAuth()
  if (!isAuth) {
    console.log('[Dashboard] Authentication failed, redirecting to login')
    await redirectToLogin()
  }

  // Load initial data
  await loadDashboardData()
})

// Computed properties
const systemOperational = computed(() =>
  systemStatus.value.every(service => service.status === 'operational')
)

const lastUpdated = computed(() => {
  const now = new Date()
  return now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
})

const displayedActivities = computed(() =>
  showAllActivities.value ? recentActivities.value : recentActivities.value.slice(0, 5)
)

const displayedActions = computed(() =>
  quickActions.value.slice(0, 6) // Show first 6 actions in grid
)

// Enhanced stats data with change indicators
const stats = ref([
  {
    title: 'Total Orders',
    value: '1,234',
    change: '+12%',
    changeClass: 'text-green-600',
    changeIcon: 'mdi-trending-up',
    icon: 'mdi-package-variant',
    color: 'primary',
    route: '/orders'
  },
  {
    title: 'Today\'s Appointments',
    value: '56',
    change: '+5%',
    changeClass: 'text-green-600',
    changeIcon: 'mdi-trending-up',
    icon: 'mdi-calendar-check',
    color: 'success',
    route: '/appointments'
  },
  {
    title: 'Active AWBs',
    value: '789',
    change: '-2%',
    changeClass: 'text-red-600',
    changeIcon: 'mdi-trending-down',
    icon: 'mdi-airplane',
    color: 'warning',
    route: '/awbs'
  },
  {
    title: 'Pending Actions',
    value: '23',
    change: '+18%',
    changeClass: 'text-red-600',
    changeIcon: 'mdi-trending-up',
    icon: 'mdi-clock-alert',
    color: 'error',
    route: '/pending'
  }
])

// Quick actions
const quickActions = ref([
  {
    title: 'Create Order',
    icon: 'mdi-plus-box',
    color: 'primary',
    to: '/orders/create'
  },
  {
    title: 'Book Appointment',
    icon: 'mdi-calendar-plus',
    color: 'success',
    to: '/appointments'
  },
  {
    title: 'Track AWB',
    icon: 'mdi-map-marker-path',
    color: 'warning',
    to: '/awbs'
  },
  {
    title: 'Generate Report',
    icon: 'mdi-chart-box',
    color: 'info',
    to: '/reports'
  },
  {
    title: 'Email Templates',
    icon: 'mdi-email-edit',
    color: 'secondary',
    to: '/email-templates'
  },
  {
    title: 'User Management',
    icon: 'mdi-account-group',
    color: 'info',
    to: '/user_admin'
  },
  {
    title: 'Configuration',
    icon: 'mdi-cog',
    color: 'secondary',
    to: '/configuration'
  },
  {
    title: 'Billing',
    icon: 'mdi-currency-usd',
    color: 'success',
    to: '/billing'
  }
])

// FAB actions (primary quick actions)
const fabActions = ref([
  {
    title: 'Create Order',
    icon: 'mdi-plus-box',
    color: 'primary',
    to: '/orders/create',
    action: 'create-order'
  },
  {
    title: 'Book Appointment',
    icon: 'mdi-calendar-plus',
    color: 'success',
    to: '/appointments',
    action: 'book-appointment'
  },
  {
    title: 'Track Shipment',
    icon: 'mdi-map-marker-path',
    color: 'warning',
    to: '/awbs',
    action: 'track-shipment'
  },
  {
    title: 'Generate Report',
    icon: 'mdi-chart-box',
    color: 'info',
    to: '/reports',
    action: 'generate-report'
  }
])

// Recent activities
const recentActivities = ref([
  {
    id: 1,
    title: 'New order created',
    description: 'Order #12345 for John Doe',
    icon: 'mdi-package-variant',
    color: 'primary',
    time: '2 min ago'
  },
  {
    id: 2,
    title: 'Appointment booked',
    description: 'Pickup scheduled for tomorrow at 10:00 AM',
    icon: 'mdi-calendar-check',
    color: 'success',
    time: '15 min ago'
  },
  {
    id: 3,
    title: 'AWB generated',
    description: 'AWB #789456123 for express delivery',
    icon: 'mdi-airplane',
    color: 'warning',
    time: '1 hour ago'
  },
  {
    id: 4,
    title: 'User login',
    description: 'Admin user logged in from new device',
    icon: 'mdi-account-check',
    color: 'info',
    time: '2 hours ago'
  },
  {
    id: 5,
    title: 'System backup completed',
    description: 'Daily backup finished successfully',
    icon: 'mdi-backup-restore',
    color: 'success',
    time: '3 hours ago'
  },
  {
    id: 6,
    title: 'Payment processed',
    description: 'Invoice #INV-2024-001 paid',
    icon: 'mdi-credit-card-check',
    color: 'success',
    time: '4 hours ago'
  }
])

// System status
const systemStatus = ref([
  { name: 'API Gateway', status: 'operational', uptime: 99.9 },
  { name: 'Database', status: 'operational', uptime: 99.8 },
  { name: 'File Storage', status: 'operational', uptime: 100 },
  { name: 'Email Service', status: 'operational', uptime: 98.5 }
])


// Methods
const refreshDashboard = async () => {
  loading.value = true
  try {
    await loadDashboardData()
    console.log('Dashboard data refreshed')
  } catch (error) {
    console.error('Failed to refresh dashboard:', error)
  } finally {
    loading.value = false
  }
}

const loadDashboardData = async () => {
  await new Promise(resolve => setTimeout(resolve, 500))
}

const navigateToStat = (stat: any) => {
  if (stat.route) {
    router.push(stat.route)
  }
}

const viewActivity = (activity: any) => {
  console.log('View activity:', activity)
  router.push(`/activity/${activity.id}`)
}

const showMoreActivities = () => {
  showAllActivities.value = true
}

const trackAction = (action: any) => {
  console.log('Action clicked:', action.title)
}

const executeAction = (action: any) => {
  console.log('FAB action executed:', action.action)
  fabOpen.value = false
  if (action.to) {
    router.push(action.to)
  }
}

const handleConsulateSelection = (consulate: any) => {
  selectedConsulate.value = consulate
  console.log('Consulate selected:', consulate)
  // Store in session for other pages to use
  sessionStorage.setItem('selectedConsulate', JSON.stringify(consulate))
}

const handleActionExecuted = (action: any, consulate: any) => {
  console.log('Action executed:', action, 'for consulate:', consulate)
  // The ConsulateSelector component handles navigation
}
</script>

<style scoped>
/* HALO Design System Dashboard Styles */

/* Ultra-Compact Magic Header */
.magic-header {
  height: 44px;
  padding: 16px 24px;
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

.status-chip {
  margin-left: 8px;
}


/* Compact Cards */
.compact-card {
  border-radius: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.compact-card:hover {
  transform: translateY(-1px);
}

/* Stat Cards */
.stat-card {
  cursor: pointer;
  height: auto;
  min-height: 80px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 2px;
}

.stat-title {
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.2;
  margin-bottom: 4px;
}

.stat-change {
  font-size: 0.7rem;
  font-weight: 500;
  display: flex;
  align-items: center;
}

/* Control Panel */
.control-panel {
  @apply bg-muted/30;
}

/* Card Headers */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  @apply border-b border-border;
}

.card-title {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 500;
}

/* Activity Card */
.activity-list {
  padding: 8px 0;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  border-radius: 4px;
  margin: 0 8px;
}

.activity-item:hover {
  @apply bg-accent;
}

.activity-avatar {
  margin-right: 12px;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
}

.activity-description {
  font-size: 0.75rem;
  @apply text-muted-foreground;
  line-height: 1.2;
  margin-top: 2px;
}

.activity-time {
  font-size: 0.7rem;
  @apply text-muted-foreground;
  white-space: nowrap;
}

/* System Status */
.system-list {
  padding: 8px 0;
}

.system-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
}

.system-info {
  flex: 1;
}

.system-name {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
}

.system-uptime {
  font-size: 0.75rem;
  @apply text-muted-foreground;
  line-height: 1.2;
  margin-top: 2px;
}

.system-status {
  margin-left: 8px;
}

/* Action Cards */
.action-card {
  cursor: pointer;
  height: auto;
  min-height: 80px;
}

.action-title {
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.2;
  margin-top: 4px;
}

/* Floating Action Button */
.floating-actions {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

.speed-dial-actions {
  position: absolute;
  bottom: 70px;
  right: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.speed-dial-btn {
  animation: fabSlideIn 0.3s ease calc(var(--delay, 0ms)) both;
  @apply rounded-full w-10 h-10;
}

.fab-main {
  @apply bg-primary text-primary-foreground shadow-lg;
  transition: all 0.3s ease;
}

.fab-main:hover {
  transform: scale(1.05);
  @apply shadow-xl;
}

.fab-main.fab-open {
  transform: rotate(45deg);
}

/* Animations */
@keyframes fabSlideIn {
  from {
    transform: translateY(20px) scale(0);
    opacity: 0;
  }

  to {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
}

.fab-scale-enter-active,
.fab-scale-leave-active {
  transition: all 0.3s ease;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  transform: scale(0);
  opacity: 0;
}

/* Shimmer Effect */
.icon-badge::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transform: rotate(45deg) translateX(-100%);
  transition: transform 0.6s ease;
}

.magic-header:hover .icon-badge::before {
  transform: rotate(45deg) translateX(100%);
}

/* Mobile Responsiveness */
@media (max-width: 600px) {
  .magic-header {
    padding: 8px 12px;
  }

  .header-subtitle {
    display: none;
  }

  .floating-actions {
    bottom: 16px;
    right: 16px;
  }

  .stat-value {
    font-size: 1.25rem;
  }

  .activity-description {
    display: none;
  }
}

.animate-spin-on-loading {
  transition: transform 0.3s ease;
}
</style>