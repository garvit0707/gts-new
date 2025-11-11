<template>
  <div class="consulate-selector">
    <!-- Search and Filter Bar -->
    <Card class="mb-4 ">
      <CardContent class="p-4">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <!-- Country/Region Filter -->
          <div class="md:col-span-3">
            <Select v-model="selectedCountry" :options="countryOptions" placeholder="All Countries" prepend="mdi-earth"
              class="w-full" @change="filterConsulates" />
          </div>

          <!-- Search Input -->
          <div class="md:col-span-4">
            <HaloSearchInput v-model="searchQuery" placeholder="Search consulate or city..." class="w-full"
              @update:modelValue="filterConsulates" />
          </div>

          <!-- Selected Consulate Display -->
          <div class="md:col-span-3">
            <div v-if="selectedConsulate" class="flex items-center gap-2">
              <Badge variant="secondary" class="px-3 py-1">
                <Icon name="mdi-check-circle" size="14" class="mr-1" />
                {{ selectedConsulate.city }}, {{ selectedConsulate.country }}
              </Badge>
              <Button variant="ghost" size="sm" @click="clearSelection" class="h-6 w-6 p-0">
                <Icon name="mdi-close" size="14" />
              </Button>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="md:col-span-2 flex justify-end gap-2">
            <Button variant="ghost" size="sm" @click="showFavorites = !showFavorites" class="leading-4.5 "
              :class="{ 'bg-accent': showFavorites }">
              <Icon name="mdi-star" size="16" :class="{ 'text-amber-500': showFavorites }" />
            </Button>
            <Button variant="ghost" size="sm" @click="refreshConsulates">
              <Icon name="refresh" size="16" :class="{ 'animate-spin': loading }" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Consulates Grid -->
    <div v-if="!selectedConsulate" class="consulates-grid">
      <TransitionGroup name="list-fade" tag="div"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        <Card v-for="consulate in displayedConsulates" :key="`${consulate.countryCode}-${consulate.city}`"
          class="consulate-card cursor-pointer hover:shadow-lg transition-all duration-200 bg-background"
          :class="{ 'ring-2 ring-primary': isSelected(consulate) }" @click="selectConsulate(consulate)">
          <CardContent class="p-4">
            <!-- Top section -->
            <div class="flex items-start justify-between">
              <div>
                <!-- City -->
                <h2 class="text-lg font-bold text-foreground">
                  <Icon name="mdi-city" size="20" />
                  {{ consulate.city }}
                </h2>
                <!-- Country -->
                <p class="text-sm text-muted-foreground mt-1">
                  {{ consulate.country }} &nbsp;<Badge
                    class="mt-2 bg-primary text-white text-xs font-semibold px-2 py-0.5 rounded-md shadow-sm">
                    {{ consulate.countryCode }}
                  </Badge>
                </p>

                <!-- Country code badge -->

              </div>

              <!-- Favorite button -->
              <button @click.stop="toggleFavorite(consulate)" class="p-1 rounded-lg transition">
                <Icon :name="isFavorite(consulate) ? 'mdi-star' : 'mdi-star-outline'" size="20"
                  class="hover:text-amber-400"
                  :class="{ 'text-amber-400': isFavorite(consulate), 'text-gray-400': !isFavorite(consulate) }" />
              </button>
            </div>

            <!-- Actions block -->
            <div v-if="consulate.actions"
              class="mt-4 bg-card hover:bg-accent hover:text-accent-foreground rounded-xl px-3 py-2 text-center text-sm text-foreground">
              {{ consulate.actions.length }} Actions Available
            </div>
          </CardContent>
        </Card>
      </TransitionGroup>
    </div>
     
    <BaseModal v-if="selectedConsulate" v-model="showModal" size="xl" title="Large Modal" :showHeader=false
      class="p-0 m-0 modal-lg" @close="clearSelection">
      <Card class="rounded-xl border border-border z-50">
        <CardHeader class="pb-3 flex flex-row items-start justify-between bg-background p-2 m-4 rounded-lg ">
          <div class="flex items-start justify-between">
            <div>
              <!-- City -->
              <h2 class="text-lg font-bold text-foreground">
                <Icon name="mdi-city" size="20" />
                {{ selectedConsulate?.city }}
              </h2>
              <!-- Country -->
              <p class="text-sm text-muted-foreground">
                {{ selectedConsulate?.country }}
                &nbsp;<Badge class="mt-2 bg-primary text-white text-xs font-semibold px-2 py-0.5 rounded-md shadow-sm">
                  {{ selectedConsulate?.countryCode }}
                </Badge>
              </p>

              <!-- Country code badge -->

            </div>

            <!-- Favorite button -->
          </div>
          <Button variant="outline" size="sm" @click="clearSelection">
            <Icon name="mdi-arrow-left" size="16" class="mr-2" />
            Back to Selection
          </Button>

        </CardHeader>

        <CardContent class="px-4 pb-4 ">
          <Card v-if="filterAction(selectedConsulate?.actions).length === 0 && isDirect"
            class="flex justify-center text-accent-background py-4">
            <p>No Action Available</p>
          </Card>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3">
            <Card v-for="action in filterAction(selectedConsulate?.actions)" :key="action.name"
              class="action-card cursor-pointer hover:bg-accent transition-all bg-background text-accent-background hover:text-accent-foreground"
              @click="executeAction(action)">
              <CardContent class="p-4">
                <div class="flex items-center gap-3">
                  <div class="action-icon bg-card leading-[1.5rem]">
                    <Icon :name="getActionIcon(action.title)" size="24" class="text-primary" />
                  </div>
                  <div class="flex-1">
                    <h4 class="font-medium text-sm ">{{ action.title }}</h4>
                    <p class="text-xs mt-1">
                      {{ getActionDescription(action) }}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </CardContent>
      </Card>

    </BaseModal>

    <!-- Empty State -->
    <div v-if="!loading && displayedConsulates.length === 0 && !selectedConsulate" class="empty-state">
      <Card class="border-none shadow-none">
        <CardContent class="text-center py-12">
          <Icon name="mdi-city-variant-outline" size="48" class="text-muted-foreground mb-4" />
          <h3 class="text-lg font-medium mb-2 text-accent-background">No Consulates Found</h3>
          <p class="text-sm text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </CardContent>
      </Card>
    </div>


  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Card from '~/components/ui/Card.vue'
import CardContent from '~/components/ui/CardContent.vue'
import CardHeader from '~/components/ui/CardHeader.vue'
import Button from '~/components/ui/Button.vue'
import Badge from '~/components/ui/Badge.vue'
import Icon from '~/components/ui/Icon.vue'
import Select from '~/components/ui/Select.vue'
import HaloSearchInput from '~/components/ui/HaloSearchInput.vue'
import { countriesMenu } from '~/config/menu'
import { useFavoritesStore } from '~/stores/favorites'
import BaseModal from './base/BaseModal.vue'

interface ConsulateAction {
  title: string
  name: string
  href: {
    path: string
    query?: Record<string, any>
  }
}

interface Consulate {
  country: string
  city: string
  countryCode: string
  actions?: ConsulateAction[]
  isAcs?: boolean
}

const props = defineProps<{
  actionFilter?: string // Filter for specific action types (e.g., 'batch', 'passport')
  autoSelect?: boolean // Auto-select if only one consulate available
  isDirect?: boolean  // Direct action Selector
}>()

function filterAction(actions: any) {
  if (!props.isDirect) {
    return actions
  } else {
    const action = actions.filter((ele: any, ind: number) => {
      return ele.href.path === route.path
    })
    if (action.length === 1) {
      executeAction(action[0])
      return action
    }
    return action
  }
}

const emit = defineEmits<{
  'consulate-selected': [consulate: Consulate]
  'action-executed': [action: ConsulateAction, consulate: Consulate]
}>()

const router = useRouter()
const route = useRoute()
const favoritesStore = useFavoritesStore()

const loading = ref(false)
const searchQuery = ref('')
const selectedCountry = ref('')
const selectedConsulate = ref<Consulate | null>(null)
const showFavorites = ref(false)
const allConsulates = ref<Consulate[]>([])
const showModal = ref(true)

// Process consulates from menu configuration
const processConsulates = () => {
  const consulatesList: Consulate[] = []

  for (const menuTemplate of countriesMenu) {
    if (menuTemplate.loop_for) {
      for (const loopItem of menuTemplate.loop_for) {
        let consulate: Consulate

        if (typeof loopItem === 'string') {
          // China format
          consulate = {
            country: 'China',
            city: loopItem,
            countryCode: 'CHN',
            actions: menuTemplate.items as ConsulateAction[]
          }
        } else {
          // Full object format
          consulate = {
            ...loopItem,
            actions: menuTemplate.items as ConsulateAction[]
          }
        }

        consulatesList.push(consulate)
      }
    }
  }

  return consulatesList
}

// Get unique countries for filter dropdown
const countryOptions = computed(() => {
  const countries = new Set(allConsulates.value.map(c => c.country))
  return Array.from(countries).sort().map(country => ({
    label: country,
    value: country
  }))
})
// Filter and display consulates
const displayedConsulates = computed(() => {
  let filtered = [...allConsulates.value]

  if (props.isDirect) {
    let isDirectFiltered = filtered.map((ele:any) => {
      return {
        ...ele,
        actions : ele.actions.filter((ele:any)=>{
          return ele.href.path === route.path
        })
      }
    })

    filtered = isDirectFiltered.filter((ele) => ele.actions.length>0)
  }
  // Filter by country
  if (selectedCountry.value) {
    filtered = filtered.filter(c => c.country === selectedCountry.value)
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(c =>
      c.city.toLowerCase().includes(query) ||
      c.country.toLowerCase().includes(query) ||
      c.countryCode.toLowerCase().includes(query)
    )
  }

  // Filter by favorites
  if (showFavorites.value) {
    filtered = filtered.filter(c => isFavorite(c))
  }

  // Sort by country, then city
  return filtered.sort((a, b) => {
    const favA = isFavorite(a) ? 0 : 1
    const favB = isFavorite(b) ? 0 : 1

    if (favA !== favB) return favA - favB
    if (a.country !== b.country) {
      return a.country.localeCompare(b.country)
    }
    return a.city.localeCompare(b.city)
  })
})

// Check if consulate is selected
const isSelected = (consulate: Consulate) => {
  return selectedConsulate.value?.city === consulate.city &&
    selectedConsulate.value?.country === consulate.country
}

// Check if consulate is favorite
const isFavorite = (consulate: Consulate) => {
  const path = `/consulate/${consulate.countryCode}/${consulate.city}`
  return favoritesStore.isFavorite(path)
}

// Toggle favorite status
const toggleFavorite = (consulate: Consulate) => {
  const path = `/consulate/${consulate.countryCode}/${consulate.city}`
  favoritesStore.toggleFavorite(path)
}

// Select a consulate
const selectConsulate = (consulate: Consulate) => {
  selectedConsulate.value = consulate
  emit('consulate-selected', consulate)
showModal.value = true
  // Store in session for persistence
  sessionStorage.setItem('selectedConsulate', JSON.stringify(consulate))
}

// Clear selection
const clearSelection = () => {
  selectedConsulate.value = null
  sessionStorage.removeItem('selectedConsulate')
}

// Filter consulates
const filterConsulates = () => {
  // Filtering is handled by computed property
}

// Refresh consulates list
const refreshConsulates = () => {
  loading.value = true
  setTimeout(() => {
  selectedCountry.value = ''
  selectedConsulate.value = null
  searchQuery.value = ''
  allConsulates.value = processConsulates()
  loading.value = false
  }, 300)
}


// Execute an action
const executeAction = (action: ConsulateAction) => {
  if (!selectedConsulate.value) return
  emit('action-executed', action, selectedConsulate.value)

  // Build the full URL with consulate parameters
  const query = {
    ...action.href.query,
    consulate: `${selectedConsulate.value.city}`,
    country: selectedConsulate.value.country,
    product_prefix: selectedConsulate.value.countryCode,
    batch_id: `${selectedConsulate.value.countryCode}${selectedConsulate.value.city}`,
    atlas360:`true` // added true for now // hardcoded
  }
  if (props.isDirect) {
    // router.replace({ path: '/' }).then(() => {
    //   router.replace({ path: action.href.path, query })
    // })
    window.location.href = router.resolve({
      path: action.href.path,
      query
    }).href
  } else {
    router.push({
      path: action.href.path,
      query
    })
  }
  showModal.value = false
}

// Get icon for action
const getActionIcon = (title: string): string => {
  const iconMap: Record<string, string> = {
    'Start Batch': 'mdi-play-circle',
    'Create Batch': 'mdi-plus-box',
    'Process Passports': 'mdi-passport',
    'Bulk': 'mdi-passport-biometric',
    'Individual': 'mdi-account',
    'Status': 'mdi-update',
    'Schedule': 'mdi-calendar-clock',
    'Sorting': 'mdi-sort',
    'IV Batch': 'mdi-file-document'
  }

  for (const [key, icon] of Object.entries(iconMap)) {
    if (title.includes(key)) return icon
  }

  return 'mdi-file-document-outline'
}

// Get action description
const getActionDescription = (action: ConsulateAction): string => {
  const descriptions: Record<string, string> = {
    'Start Batch By UID': 'Process applications by UID',
    'Start Batch By PPT': 'Process by passport number',
    'Start Batch By Barcode': 'Process using barcode scan',
    'Status Updater': 'Update application status',
    'Individual': 'Process individual passports',
    'Bulk': 'Bulk passport processing',
    'Schedule': 'Manage processing schedule',
    'Sorting': 'Sort and organize applications'
  }

  return descriptions[action.title] || 'Process applications'
}

// Initialize
onMounted(() => {
  // Load consulates
  allConsulates.value = processConsulates()
  clearSelection()

  // Check for stored selection
  const stored = sessionStorage.getItem('selectedConsulate')
  if (stored) {
    try {
      selectedConsulate.value = JSON.parse(stored)
    } catch (e) {
      console.error('Failed to parse stored consulate:', e)
    }
  }

  // Check for query parameters
  if (route.query.consulate) {
    // Try to find and select the consulate from query
    const consulateString = route.query.consulate as string
    const parts = consulateString.split(', ')
    if (parts.length === 2) {
      const found = allConsulates.value.find(c =>
        c.city === parts[0] && c.country === parts[1]
      )
      if (found) {
        selectConsulate(found)
      }
    }
  }

  // Auto-select if only one consulate and autoSelect is true
  if (props.autoSelect && allConsulates.value.length === 1) {
    selectConsulate(allConsulates.value[0])
  }
})
</script>

<style scoped>
.consulate-selector {
  min-height: 400px;
}

.consulate-card {
  transition: all 0.2s ease;
  cursor: pointer;
}

.consulate-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-card {
  transition: all 0.2s ease;
}

.action-card:hover {
  transform: translateY(-1px);
}

.action-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.favorite-btn {
  transition: all 0.2s ease;
}

.favorite-btn:hover {
  transform: scale(1.1);
}

.list-fade-enter-active,
.list-fade-leave-active {
  transition: all 0.3s ease;
}

.list-fade-enter-from,
.list-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.empty-state {
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>