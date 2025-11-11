<template>
  <div 
    :class="cn(
      'fixed inset-y-0 left-0 z-50 w-80 bg-background border-r border-border transform transition-transform duration-300 ease-in-out',
      {
        'translate-x-0': drawer,
        '-translate-x-full': !drawer
      }
    )"
  >
    <!-- Header with Logo -->
    <div class="drawer-header border-b border-border">
      <div class="flex items-center p-4">
        <div class="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-lg mr-3">
          <span class="text-lg font-bold">GTS</span>
        </div>
        <div>
          <h2 class="text-lg font-bold mb-0">GTS Premium</h2>
          <p class="text-sm text-muted-foreground mb-0">Admin Portal</p>
        </div>
      </div>
    </div>

    <!-- Search and Favorites Controls -->
    <div class="p-3">
      <Input
        v-model="searchQuery"
        placeholder="Search menu..."
        class="mb-2"
      />
      <Button
        variant="ghost"
        size="sm"
        @click="toggleFavoritesOnly"
        :class="{ 'text-yellow-600': showOnlyFavorites }"
        class="w-full justify-start"
      >
        <Icon name="mdi-star" size="16" class="mr-2" />
        {{ showOnlyFavorites ? "Show all" : "Show favorites only" }}
      </Button>
    </div>

    <!-- Menu Content -->
    <div class="flex-1 overflow-y-auto">
      <!-- Favorites Section -->
      <div v-if="shouldShowFavorites" class="px-3 py-2">
        <div class="flex items-center text-sm font-medium text-muted-foreground mb-2">
          <Icon name="mdi-star" size="16" class="mr-2 text-yellow-600" />
          Favorites ({{ favorites.length }})
        </div>

        <template v-for="favId in favorites" :key="favId">
          <div v-if="favoriteItemsMap[favId]" class="mb-1">
            <NuxtLink
              :to="getItemHref(favoriteItemsMap[favId])"
              class="flex items-center p-2 rounded-md hover:bg-accent text-sm group"
            >
              <Icon :name="favoriteItemsMap[favId].icon || 'mdi-folder'" size="16" class="mr-3" />
              {{ favoriteItemsMap[favId].title }}
              <Button
                variant="ghost"
                size="sm"
                @click.stop="removeFavorite(favId)"
                class="ml-auto opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
              >
                <Icon name="mdi-star" size="12" class="text-yellow-600" />
              </Button>
            </NuxtLink>
          </div>
        </template>
        
        <div class="border-t border-border my-2"></div>
      </div>

      <!-- Main Menu Items -->
      <div class="px-3">
        <template v-for="(item, index) in visibleDisplayedMenu" :key="getItemId(item) || item.header || item.title || `item-${index}`">
          <!-- Header -->
          <div
            v-if="item.header && hasRole(item.role)"
            class="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 py-2 mt-4 first:mt-0"
          >
            {{ item.header }}
          </div>

          <!-- Menu Item -->
          <NuxtLink
            v-else-if="!item.header && hasRole(item.role)"
            :to="getItemHref(item)"
            class="flex items-center p-2 rounded-md hover:bg-accent text-sm group mb-1"
            :class="{ 'bg-primary text-primary-foreground': isActiveItem(item) }"
          >
            <Icon :name="item.icon || 'mdi-folder'" size="16" class="mr-3" />
            {{ item.title }}
            <Button
              v-if="!favorites.includes(getItemId(item))"
              variant="ghost"
              size="sm"
              @click.stop="addFavorite(getItemId(item))"
              class="ml-auto opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
            >
              <Icon name="mdi-star" size="12" />
            </Button>
          </NuxtLink>
        </template>
      </div>
    </div>
  </div>

  <!-- Overlay -->
  <div
    v-if="drawer"
    class="fixed inset-0 bg-black/50 z-40 lg:hidden"
    @click="appStore.toggleDrawer()"
  ></div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { cn } from '~/lib/utils'
import { useAppStore } from '~/stores/app'
import { useAuthStore } from '~/stores/auth'
import Button from '~/components/ui/Button.vue'
import Input from '~/components/ui/Input.vue'
import Icon from '~/components/ui/Icon.vue'

// Stores
const appStore = useAppStore()
const authStore = useAuthStore()
const route = useRoute()

// State
const searchQuery = ref('')
const showOnlyFavorites = ref(false)
const expandedItems = ref<string[]>(['core'])
const favorites = ref<string[]>([])

// Computed
const drawer = computed(() => appStore.drawer)

// Sample menu items - replace with your actual menu structure
const menuItems = ref([
  { header: 'Core Operations' },
  { title: 'Dashboard', href: '/dashboard', icon: 'mdi-view-dashboard', id: 'dashboard' },
  { title: 'Applications', href: '/applications', icon: 'mdi-file-document', id: 'applications' },
  { title: 'HAL Processing', href: '/hal-optimized', icon: 'mdi-package-variant', id: 'hal' },
  { title: 'Batch Management', href: '/create-batch', icon: 'mdi-archive', id: 'batch' },
  
  { header: 'Configuration' },
  { title: 'System Config', href: '/configuration', icon: 'mdi-cog', id: 'config' },
  { title: 'Country Config', href: '/country-config', icon: 'mdi-earth', id: 'country-config' },
  { title: 'User Admin', href: '/user-admin', icon: 'mdi-account-multiple', id: 'user-admin' },
  
  { header: 'Reports & Analytics' },
  { title: 'Trends', href: '/trends', icon: 'mdi-chart-line', id: 'trends' },
  { title: 'Invoices', href: '/invoices', icon: 'mdi-receipt', id: 'invoices' },
  { title: 'Payments', href: '/payments', icon: 'mdi-credit-card', id: 'payments' },
])

// Computed properties
const favoriteItemsMap = computed(() => {
  const map: Record<string, any> = {}
  menuItems.value.forEach(item => {
    if (item.id) {
      map[item.id] = item
    }
  })
  return map
})

const filteredMenu = computed(() => {
  if (!searchQuery.value) return menuItems.value
  
  return menuItems.value.filter(item => {
    if (item.header) return false
    return item.title?.toLowerCase().includes(searchQuery.value.toLowerCase())
  })
})

const visibleDisplayedMenu = computed(() => {
  if (showOnlyFavorites.value) {
    return menuItems.value.filter(item => {
      if (item.header) return false
      return favorites.value.includes(item.id)
    })
  }
  return searchQuery.value ? filteredMenu.value : menuItems.value
})

const shouldShowFavorites = computed(() => {
  return favorites.value.length > 0 && !showOnlyFavorites.value
})

// Methods
const hasRole = (role?: string) => {
  if (!role) return true
  return authStore.hasRole(role)
}

const getItemId = (item: any) => {
  return item.id || item.title?.replace(/\s+/g, '-').toLowerCase()
}

const getItemHref = (item: any) => {
  return item.href || item.to || `/${item.title?.replace(/\s+/g, '-').toLowerCase()}`
}

const isActiveItem = (item: any) => {
  const href = getItemHref(item)
  return route.path === href || route.path.startsWith(href + '/')
}

const toggleFavoritesOnly = () => {
  showOnlyFavorites.value = !showOnlyFavorites.value
}

const addFavorite = (itemId: string) => {
  if (!favorites.value.includes(itemId)) {
    favorites.value.push(itemId)
    // Save to localStorage
    localStorage.setItem('menu-favorites', JSON.stringify(favorites.value))
  }
}

const removeFavorite = (itemId: string) => {
  const index = favorites.value.indexOf(itemId)
  if (index > -1) {
    favorites.value.splice(index, 1)
    // Save to localStorage
    localStorage.setItem('menu-favorites', JSON.stringify(favorites.value))
  }
}

// Load favorites from localStorage on mount
onMounted(() => {
  const saved = localStorage.getItem('menu-favorites')
  if (saved) {
    try {
      favorites.value = JSON.parse(saved)
    } catch (e) {
      console.warn('Failed to parse saved favorites')
    }
  }
})
</script>

<style scoped>
/* Additional styles can be added here if needed */
</style>