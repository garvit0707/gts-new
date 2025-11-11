<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="DTP Optimized"
        :description="`Enhanced Document Transfer Protocol ${selectedCity ? '- ' + selectedCity : ''}`"
        iconName="mdi-transfer"
        :showStatus="false"
        :showRefresh="false"
      >
        <div class="flex items-center gap-2">
          <Badge v-if="totalWaiting > 0" variant="default">
            <Icon name="mdi-clock-outline" size="14" class="mr-1" />
            {{ totalWaiting }} Available
          </Badge>
          <Badge v-if="filteredItems.length > 0" variant="secondary">
            {{ paginatedItems.length }}/{{ filteredItems.length }} Shown
          </Badge>
        </div>
      </PageHeader>
    </Card>

    <!-- Search and Filter Controls -->
    <Card class="mb-3 p-4">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <!-- City Selection with Favorites -->
        <div class="md:col-span-4">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Select Location
          </label>
          <SelectAutocomplete
            v-model="selectedCityOption"
            :options="citySearchOptions"
            placeholder="Search cities..."
            :loading="isLoadingDtpData"
            :disabled="isLoadingDtpData"
            searchable
          >
            <template #prepend-item="{ item }">
              <Icon
                :name="isCityFavorite(item.city) ? 'mdi-star' : 'mdi-star-outline'"
                :size="16"
                :class="isCityFavorite(item.city) ? 'text-yellow-500' : 'text-muted-foreground'"
              />
            </template>
            <template #append>
              <Button
                @click="toggleFavoriteCity"
                :disabled="!selectedCityOption"
                variant="ghost"
                size="sm"
                class="h-8 w-8 p-0"
              >
                <Icon
                  :name="isFavoriteCity ? 'mdi-star' : 'mdi-star-outline'"
                  :size="20"
                  :class="isFavoriteCity ? 'text-yellow-500' : 'text-muted-foreground'"
                />
              </Button>
            </template>
          </SelectAutocomplete>
        </div>

        <!-- Search Input -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Search
          </label>
          <Input
            v-model="searchPrefix"
            placeholder="Passport#, UID, HAL..."
            :class="visibleCardsCount === 1 ? 'border-green-500' : ''"
          />
          <p v-if="visibleCardsCount === 1" class="text-xs text-green-600 mt-1">
            Found 1 match!
          </p>
        </div>

        <!-- Filter Options -->
        <div class="md:col-span-3">
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Time Filter
          </label>
          <div class="inline-flex rounded-md shadow-sm w-full" role="group">
            <Button
              @click="filterOption = 'all'"
              :variant="filterOption === 'all' ? 'default' : 'outline'"
              size="sm"
              class="flex-1 rounded-r-none"
            >
              All
            </Button>
            <Button
              @click="filterOption = 'today'"
              :variant="filterOption === 'today' ? 'default' : 'outline'"
              size="sm"
              class="flex-1 rounded-none -ml-px"
            >
              Today
            </Button>
            <Button
              @click="filterOption = 'rest'"
              :variant="filterOption === 'rest' ? 'default' : 'outline'"
              size="sm"
              class="flex-1 rounded-l-none -ml-px"
            >
              Rest
            </Button>
          </div>
        </div>

        <!-- Actions -->
        <div class="md:col-span-2">
          <Button
            @click="refresh"
            :disabled="isLoadingDtpData"
            variant="default"
            size="sm"
            class="w-full"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" :class="{ 'animate-spin': isLoadingDtpData }" />
            Refresh
          </Button>
        </div>
      </div>
    </Card>

    <!-- Results Grid -->
    <div v-if="paginatedItems.length > 0" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <Card
          v-for="(item, index) in paginatedItems"
          :key="index"
          class="document-card cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1"
          :class="{ 'border-2 border-green-500 bg-green-50 dark:bg-green-950': visibleCardsCount === 1 }"
          @click="selectDocument(item)"
        >
          <CardContent class="p-3 space-y-3">
            <!-- Header -->
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon name="mdi-account" size="16" class="text-primary" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate">{{ item.firstName }} {{ item.lastName }}</p>
                <p class="text-xs text-muted-foreground">{{ item.uid }}</p>
              </div>
              <Badge :variant="getStatusVariant(item.status)" class="text-xs">
                {{ item.status }}
              </Badge>
            </div>

            <Divider />

            <!-- Details -->
            <div class="space-y-1 text-xs">
              <div class="flex justify-between">
                <span class="text-muted-foreground">Passport:</span>
                <span class="font-medium">{{ item.passportNumber || 'N/A' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">HAL:</span>
                <span class="font-medium">{{ item.halNumber || 'N/A' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Updated:</span>
                <span class="font-medium">{{ formatDate(item.lastUpdated) }}</span>
              </div>
            </div>

            <!-- Action Button -->
            <Button
              @click.stop="processDocument(item)"
              variant="default"
              size="sm"
              class="w-full mt-2"
            >
              <Icon name="mdi-arrow-right" size="16" class="mr-2" />
              Process
            </Button>
          </CardContent>
        </Card>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="flex justify-center mt-6">
        <div class="flex items-center gap-2">
          <Button
            @click="currentPage--"
            :disabled="currentPage === 1"
            variant="outline"
            size="sm"
          >
            Previous
          </Button>
          <span class="text-sm text-muted-foreground px-3">
            Page {{ currentPage }} of {{ totalPages }}
          </span>
          <Button
            @click="currentPage++"
            :disabled="currentPage >= totalPages"
            variant="outline"
            size="sm"
          >
            Next
          </Button>
        </div>
      </div>
    </div>

    <!-- No Results State -->
    <Card v-else-if="!isLoadingDtpData && selectedCity" class="p-12">
      <div class="flex flex-col items-center justify-center text-center space-y-3">
        <Icon name="mdi-folder-open-outline" size="64" class="text-muted-foreground" />
        <h3 class="text-lg font-semibold">No documents found</h3>
        <p class="text-sm text-muted-foreground">
          {{ searchPrefix ? 'Try adjusting your search criteria' : 'No documents available for processing' }}
        </p>
      </div>
    </Card>

    <!-- Select City State -->
    <Card v-else-if="!isLoadingDtpData" class="p-12">
      <div class="flex flex-col items-center justify-center text-center space-y-3">
        <Icon name="mdi-map-marker-outline" size="64" class="text-muted-foreground" />
        <h3 class="text-lg font-semibold">Select a location</h3>
        <p class="text-sm text-muted-foreground">
          Choose a city from the dropdown to view available documents
        </p>
      </div>
    </Card>

    <!-- Snackbar for notifications -->
    <Snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :message="snackbar.message"
      :timeout="snackbar.timeout"
      location="top-right"
    />

    <!-- Floating Actions -->
    <HaloFloatingActions :actions="fabActions" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useToast } from '~/composables/useToast'
import Badge from '~/components/ui/Badge.vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import CardContent from '~/components/ui/CardContent.vue'
import Divider from '~/components/ui/Divider.vue'
import HaloFloatingActions from '~/components/ui/HaloFloatingActions.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import SelectAutocomplete from '~/components/ui/SelectAutocomplete.vue'
import Snackbar from '~/components/ui/Snackbar.vue'

// Page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Types
interface Document {
  uid: string
  firstName: string
  lastName: string
  status: string
  passportNumber?: string
  halNumber?: string
  lastUpdated: string
  city: string
}

interface CityOption {
  city: string
  display: string
  label?: string
  value?: string
}

// Composables
const toast = useToast()

// State
const isLoadingDtpData = ref(false)
const selectedCityOption = ref<string>('')
const citySearchText = ref('')
const searchPrefix = ref('')
const filterOption = ref<'all' | 'today' | 'rest'>('all')
const items = ref<Document[]>([])
const favoriteCities = ref<string[]>([])
const currentPage = ref(1)
const itemsPerPage = ref(12)
const prefixField = ref<any>(null)

const snackbar = ref({
  show: false,
  message: '',
  color: 'info',
  timeout: 3000,
  icon: 'mdi-information'
})

// Mock city data - replace with API call
const allCities = ref<CityOption[]>([
  { city: 'new_york', display: 'New York', label: 'New York', value: 'new_york' },
  { city: 'london', display: 'London', label: 'London', value: 'london' },
  { city: 'toronto', display: 'Toronto', label: 'Toronto', value: 'toronto' },
  { city: 'dubai', display: 'Dubai', label: 'Dubai', value: 'dubai' },
  { city: 'singapore', display: 'Singapore', label: 'Singapore', value: 'singapore' },
])

// Computed
const citySearchOptions = computed(() => {
  if (!citySearchText.value) {
    // Show favorites first, then all cities
    const favorites = allCities.value.filter(city =>
      favoriteCities.value.includes(city.city)
    )
    const others = allCities.value.filter(city =>
      !favoriteCities.value.includes(city.city)
    )
    return [...favorites, ...others]
  }

  return allCities.value.filter(city =>
    city.display.toLowerCase().includes(citySearchText.value.toLowerCase())
  )
})

const selectedCity = computed(() => {
  return allCities.value.find(city => city.city === selectedCityOption.value)?.display || ''
})

const isFavoriteCity = computed(() => {
  return selectedCityOption.value && favoriteCities.value.includes(selectedCityOption.value)
})

const filteredItems = computed(() => {
  let filtered = items.value

  // Filter by search prefix
  if (searchPrefix.value) {
    const search = searchPrefix.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.uid.toLowerCase().includes(search) ||
      item.passportNumber?.toLowerCase().includes(search) ||
      item.halNumber?.toLowerCase().includes(search) ||
      `${item.firstName} ${item.lastName}`.toLowerCase().includes(search)
    )
  }

  // Filter by time option
  if (filterOption.value === 'today') {
    const today = new Date().toDateString()
    filtered = filtered.filter(item =>
      new Date(item.lastUpdated).toDateString() === today
    )
  } else if (filterOption.value === 'rest') {
    const today = new Date().toDateString()
    filtered = filtered.filter(item =>
      new Date(item.lastUpdated).toDateString() !== today
    )
  }

  return filtered
})

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredItems.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredItems.value.length / itemsPerPage.value)
})

const visibleCardsCount = computed(() => {
  return paginatedItems.value.length
})

const totalWaiting = computed(() => {
  return items.value.length
})

// FAB Actions
const fabActions = computed(() => [
  {
    icon: 'mdi-star-plus',
    title: 'Add to Favorites',
    handler: () => toggleFavoriteCity(),
    enabled: !!selectedCityOption.value,
    variant: 'default'
  },
  {
    icon: 'mdi-download',
    title: 'Export Results',
    handler: () => exportResults(),
    enabled: paginatedItems.value.length > 0,
    variant: 'default'
  },
  {
    icon: 'mdi-refresh',
    title: 'Refresh',
    handler: () => refresh(),
    enabled: true,
    variant: 'secondary'
  }
])

// Methods
const loadDocuments = async () => {
  if (!selectedCityOption.value) {
    items.value = []
    return
  }

  isLoadingDtpData.value = true

  try {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Mock data
    items.value = [
      {
        uid: 'DTP001',
        firstName: 'John',
        lastName: 'Doe',
        status: 'Ready',
        passportNumber: 'P123456789',
        halNumber: 'HAL001',
        lastUpdated: new Date().toISOString(),
        city: selectedCityOption.value
      },
      {
        uid: 'DTP002',
        firstName: 'Jane',
        lastName: 'Smith',
        status: 'Processing',
        passportNumber: 'P987654321',
        halNumber: 'HAL002',
        lastUpdated: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        city: selectedCityOption.value
      }
    ]

    toast.success(`Loaded ${items.value.length} documents for ${selectedCity.value}`)
  } catch (error) {
    console.error('Error loading documents:', error)
    toast.error('Error loading documents')
    items.value = []
  } finally {
    isLoadingDtpData.value = false
  }
}

const refresh = () => {
  loadDocuments()
}

const toggleFavoriteCity = () => {
  if (!selectedCityOption.value) return

  const index = favoriteCities.value.indexOf(selectedCityOption.value)
  if (index === -1) {
    favoriteCities.value.push(selectedCityOption.value)
    toast.success(`Added ${selectedCity.value} to favorites`)
  } else {
    favoriteCities.value.splice(index, 1)
    toast.success(`Removed ${selectedCity.value} from favorites`)
  }

  // Save to localStorage
  localStorage.setItem('dtp-favorite-cities', JSON.stringify(favoriteCities.value))
}

const isCityFavorite = (cityCode: string) => {
  return favoriteCities.value.includes(cityCode)
}

const selectDocument = (document: Document) => {
  toast.info(`Selected: ${document.firstName} ${document.lastName}`)
}

const processDocument = (document: Document) => {
  toast.info(`Processing document for ${document.firstName} ${document.lastName}`)
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const statusMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'Ready': 'default',
    'Processing': 'secondary',
    'Pending': 'outline',
    'Error': 'destructive',
    'Complete': 'default'
  }
  return statusMap[status] || 'secondary'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return 'N/A'
  try {
    return new Date(dateStr).toLocaleDateString()
  } catch {
    return dateStr
  }
}

const exportResults = () => {
  const data = {
    city: selectedCity.value,
    totalDocuments: items.value.length,
    filteredDocuments: filteredItems.value.length,
    filterOption: filterOption.value,
    searchPrefix: searchPrefix.value,
    documents: filteredItems.value,
    exportedAt: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `dtp-${selectedCity.value}-${new Date().toISOString().split('T')[0]}.json`
  link.click()
  URL.revokeObjectURL(url)

  toast.success('Results exported successfully')
}

// Watchers
watch(selectedCityOption, () => {
  currentPage.value = 1
  loadDocuments()
})

watch(searchPrefix, () => {
  currentPage.value = 1
})

watch(filterOption, () => {
  currentPage.value = 1
})

// Lifecycle
onMounted(() => {
  // Load favorite cities from localStorage
  const saved = localStorage.getItem('dtp-favorite-cities')
  if (saved) {
    try {
      favoriteCities.value = JSON.parse(saved)
    } catch (error) {
      console.error('Error loading favorite cities:', error)
    }
  }

  // Focus on prefix field
  nextTick(() => {
    prefixField.value?.focus()
  })
})
</script>

<style scoped>
/* Card hover effects */
.document-card {
  transition: all 0.2s ease;
}

.document-card:hover {
  transform: translateY(-2px);
}
</style>
