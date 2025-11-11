<template>
  <aside :class="[
    'bg-card drawer-container nav-scroller',
    {
      'drawer-collapsed': isCollapsed,
      'drawer-peek': isPeeking && isCollapsed
    }
  ]" @mouseenter="handleDrawerMouseEnter" @mouseleave="handleDrawerMouseLeave">
    <!-- Peek Trigger Area (invisible div on the left edge) -->
    <div 
      class="peek-trigger" 
      @mouseenter="handleMouseEnter"
      @focus="handleMouseEnter"
      tabindex="0"
      role="button"
      aria-label="Expand navigation menu"
    ></div>
    <!-- Toggle Button -->
    <button @click="toggleDrawer" class="drawer-toggle bg-primary leading-6"
      :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
      <Icon :name="isCollapsed ? 'mdi-menu' : 'mdi-menu-open'" size="20" class="text-accent-foreground" />
    </button>

    <!-- Header -->
    <div class="drawer-header">
      <div class="header-content">
        <h2 class="text-lg font-bold">
          <span v-if="!isCollapsed">GTS Admin</span>
          <span v-else></span>
        </h2>
        <p v-if="!isCollapsed" class="text-sm text-muted-foreground">Navigation Menu</p>
      </div>
    </div>

    <!-- Search -->
    <div v-if="!isCollapsed || isPeeking" class="px-4 pt-4">
      <Input v-model="searchQuery" placeholder="Search countries, cities, consulates..." class="w-full" @blur="clearSearch"/>
    </div>

    <!-- Menu Items -->
    <nav class="flex-1 overflow-y-auto overflow-x-hidden p-2">
      <!-- Favorites Section -->
      <div v-if="favoriteMenuItems.length > 0 && (!isCollapsed || isPeeking)" class="">
        <div
          class="px-3 pt-2 text-xs font-semibold uppercase tracking-wider leading-[.9rem] flex items-center justify-between font-bold ">
          <span class="flex items-center gap-2">
            <Icon name="mdi-star" size="18" class="text-amber-500" />
            <span>Favorites</span>
          </span>
          <button v-if="favoriteMenuItems.length > 0" @click="favoritesStore.clearFavorites"
            class="px-1  pt-1 rounded bg-transparent border-0 cursor-pointer opacity-50 transition-all duration-200"
            title="Clear all favorites">
            <Icon name="mdi-close" size="18" />
          </button>
        </div>
        <Divider class="my-3" />
        <transition-group name="favorite-item" tag="div">
          <div v-for="item in favoriteMenuItems" :key="getItemHref(item)"
            class="mb-1 text-accent-foreground font-semibold">
            <router-link :to="getItemHref(item)" class="menu-item favorite-menu-item border border-[hsl(var(--border))] 
              bg-primary leading-[1.3rem]
              transition-all duration-200
              hover:bg-secondary hover:text-bold" :title="isCollapsed && !isPeeking ? item.title : ''">
              <Icon v-if="item.icon" :name="item.icon" class="menu-icon" size="20" />
              <span v-if="!isCollapsed || isPeeking" class="menu-label">
                {{ item.title }}
              </span>
              <button v-if="!isCollapsed || isPeeking" @click.prevent="toggleFavorite(item)"
                class="favorite-toggle active pb-2" title="Remove from favorites">
                <Icon name="mdi-star" size="16" />
              </button>
            </router-link>
          </div>
        </transition-group>

        <Divider class="my-3" />
      </div>

      <!-- Collapsed State Favorites -->
      <div v-else-if="favoriteMenuItems.length > 0 && isCollapsed && !isPeeking" class="mb-2 ">
        <router-link v-for="item in favoriteMenuItems.slice(0, 5)" :key="getItemHref(item)" :to="getItemHref(item)"
          class="menu-item my-1" :title="item.title">
          <Icon v-if="item.icon" :name="item.icon"
            class="menu-icon starred hover:text-accent-foreground " size="20" />
        </router-link>
        <Divider class="my-2" />
      </div>

      <!-- Regular Menu Items -->
      <div v-for="(item, index) in filteredMenu" :key="index" class="mb-1">
        <!-- Header -->
        <div v-if="item.header" class="menu-header px-3" :class="{ 'collapsed': isCollapsed && !isPeeking }">
          <span v-if="!isCollapsed || isPeeking">{{ item.header }}</span>
          <Divider v-else class="mb-2" />
        </div>

        <!-- Divider -->
        <Divider v-else-if="item.divider" class="mt-2" />

        <!-- Menu Group -->
        <div v-else-if="item.items" class="mb-1 ">
          <div class="text-accent-background hover:text-accent-foreground ">
            <button @click="toggleExpanded(item)"
              class="menu-item group leading-[1.3rem] transition-all duration-200 font-semibold"
              :title="isCollapsed && !isPeeking ? item.title : ''">
              <Icon v-if="item.icon" :name="item.icon" class="menu-icon" size="20" />
              <span v-show="!isCollapsed || isPeeking" class="menu-label hover:font-semibold">
                {{ item.title }}
              </span>
              <Icon v-if="!isCollapsed || isPeeking" name="mdi-chevron-down" size="20"
                :class="isExpanded(item) ? 'rotate-180' : ''" class="menu-chevron" />
            </button>
          </div>
          <!-- Sub-items -->
          <div v-if="isExpanded(item) && (!isCollapsed || isPeeking)" class="sub-items ">
            <div v-for="(subItem, subIndex) in item.items" :key="subIndex" class="w-[100%] flex items-center justify-between flex-row
              my-1
              rounded-md
              cursor-pointer
              no-underline
              text-inherit
              relative overflow-hidden
              hover:bg-[hsl(var(--accent))]
              hover:text-accent-foreground
              text-accent-background 
              " @mouseenter="hoveredItem = getItemHref(subItem)" @mouseleave="hoveredItem = null"
              :class="[{ 'menu-item-active': isActive(subItem) }]">
              <router-link :to="getItemHref(subItem)" class="flex flex-row items-center  w-full h-full py-2 px-3 "
                :title="isCollapsed && !isPeeking ? subItem.title : ''">
                <Icon name="mdi-circle-outline" class="menu-icon pt-[3px]" size="10" /> <span
                v-if="!isCollapsed || isPeeking"
                  :class="['menu-label', (searchQuery && subItem.title?.toLowerCase().includes(searchQuery.toLowerCase())) ? 'font-semibold' : '']">
                  {{ subItem.title }}
                </span>
              </router-link>
              <button v-if="hoveredItem === getItemHref(subItem) && (!isCollapsed || isPeeking)"
                @click="toggleFavorite(subItem)" class="pb-1"
                :class="['mr-2 pt-1', { active: favoritesStore.isFavorite(getItemHref(subItem))}]"
                :title="favoritesStore.isFavorite(getItemHref(subItem)) ? 'Remove from favorites' : 'Add to favorites'">
                <Icon
                  :name="favoritesStore.isFavorite(getItemHref(subItem)) ? 'mdi-star favorite-toggle active' : 'mdi-star-outline'"
                  size="16" />
              </button>
            </div>
          </div>
        </div>

        <!-- Single Item -->
        <div v-else class="w-full flex items-center justify-between flex-row
        
          rounded-md
          cursor-pointer
          no-underline
          text-inherit
          relative overflow-hidden
          hover:bg-[hsl(var(--accent))]
          hover:text-accent-foreground
          text-accent-background 
          " @mouseenter="hoveredItem = getItemHref(item)" @mouseleave="hoveredItem = null" :class="[
            'leading-[1.3rem] font-semibold', { 'menu-item-active': isActive(item) }
          ]">
          <router-link :to="getItemHref(item)" class="flex flex-row items-center w-[100%] h-full py-2 px-3 "
            :title="isCollapsed && !isPeeking ? item.title : ''">
            <Icon v-if="item.icon" :name="item.icon" class="menu-icon pb-1"
              :class="{ '': isCollapsed && !isPeeking && favoritesStore.isFavorite(getItemHref(item)) }"
              size="20" />
            <span v-if="!isCollapsed || isPeeking" class="menu-label">
              {{ item.title }}
            </span>
          </router-link>
          <button v-if="hoveredItem === getItemHref(item) && (!isCollapsed || isPeeking)" @click="toggleFavorite(item)"
            :class="['mr-2 pt-1', { active: favoritesStore.isFavorite(getItemHref(item)) }]"
            :title="favoritesStore.isFavorite(getItemHref(item)) ? 'Remove from favorites' : 'Add to favorites'">
            <Icon
              :name="favoritesStore.isFavorite(getItemHref(item)) ? 'mdi-star favorite-toggle active' : 'mdi-star-outline'"
              size="16" />
          </button>
        </div>

      </div>
    </nav>

    <!-- Footer space for balance -->
    <div v-if="isCollapsed && !isPeeking" class="drawer-footer">
      <!-- Removed redundant expand button - main toggle button is sufficient -->
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue"
import Input from "~/components/ui/Input.vue"
import Icon from "~/components/ui/Icon.vue"
import Divider from "~/components/ui/Divider.vue"
import { appsMenu, countriesMenu, type MenuItem } from "~/config/menu"
import { useAppStore } from "~/stores/app"
import { useFavoritesStore } from "~/stores/favorites"
import { processLoopMenuItems, groupMenuItemsByCountry, searchMenuItems, filterMenuItemsByRole, type ProcessedMenuItem } from "~/utils/menuProcessor"
import { useRoute } from 'vue-router'
const appStore = useAppStore()
const route = useRoute();
const favoritesStore = useFavoritesStore()
const searchQuery = ref("")
const expandedItems = ref<string[]>([])
const isCollapsed = ref(true) // Default to collapsed
const isPeeking = ref(false)
const peekTimeout = ref<number | null>(null)
const hoveredItem = ref<string | null>(null)
const clearSearch = () => {
  setTimeout(() => {
    searchQuery.value = ''
  }, 300) // 2 seconds
}

// Process countries menu data
const processedCountryItems = computed(() => {
  const allProcessedItems: ProcessedMenuItem[] = []

  // Process each loop_for menu template
  for (const menuTemplate of countriesMenu) {
    const processedItems = processLoopMenuItems(menuTemplate)
    allProcessedItems.push(...processedItems)
  }

  return allProcessedItems
})

// Group countries by region for better organization
const groupedCountries = computed(() => {
  const grouped = groupMenuItemsByCountry(processedCountryItems.value)

  // Organize countries by regions
  const regions: Record<string, { countries: string[], items: ProcessedMenuItem[] }> = {
    'Middle East': {
      countries: ['Saudi Arabia', 'Qatar', 'UAE', 'Israel'],
      items: []
    },
    'Asia': {
      countries: ['China', 'Bangladesh', 'Vietnam', 'Thailand', 'Taiwan', 'Philippines', 'Sri Lanka'],
      items: []
    },
    'Europe': {
      countries: ['Poland', 'Serbia', 'Switzerland', 'Turkiye', 'Ukraine', 'North Macedonia', 'Bulgaria', 'Croatia', 'Romania', 'Czech Republic'],
      items: []
    },
    'Other': {
      countries: ['Tunisia', 'Armenia', 'Albania', 'Azerbaijan', 'Georgia'],
      items: []
    }
  }

  // Assign countries to regions
  for (const [country, items] of Object.entries(grouped)) {
    let assigned = false
    for (const [regionName, region] of Object.entries(regions)) {
      if (region.countries.includes(country)) {
        region.items.push(...items)
        assigned = true
        break
      }
    }
    // If country not in predefined regions, add to Other
    if (!assigned) {
      regions.Other.items.push(...items)
    }
  }

  // Remove empty regions
  const filteredRegions: Record<string, ProcessedMenuItem[]> = {}
  for (const [regionName, region] of Object.entries(regions)) {
    if (region.items.length > 0) {
      filteredRegions[regionName] = region.items
    }
  }

  return filteredRegions
})

// Load saved state from localStorage
onMounted(() => {
  const savedState = localStorage.getItem('sidebar-collapsed')
  if (savedState !== null) {
    isCollapsed.value = savedState === 'true'
  }

  // Update app store
  appStore.drawer = !isCollapsed.value
})

// Compute favorite menu items
const favoriteMenuItems = computed(() => {
  const items: MenuItem[] = []

  // Helper function to find items recursively
  function findItem(menuItems: MenuItem[], path: string): MenuItem | null {
    for (const item of menuItems) {
      if (getItemHref(item) === path) {
        return item
      }
      if (item.items) {
        let found = findItem(item.items, path)
        if (found) {
          found.icon = found.icon || item.icon
          return found
        }
      }
    }
    return null
  }
  function findConsulate(menuItems: MenuItem[], path: string): MenuItem | null {
    const parts = path.split("/");
    const city = parts[parts.length - 1];

    for (const menu of menuItems) {
      if (menu.loop_for) {
        for (const loop of menu.loop_for) {
          const loopCity = typeof loop === "string" ? loop : loop.city;
          if (loopCity.toLowerCase() === city.toLowerCase()) {
            return {
              ...menu,
              title: `${loopCity}, ${typeof loop === "string" ? "" : loop.country}`,
              loop_value: loopCity,
              loop_for
                : loop,
              href: `/countries/${loop?.city || '#'}`,
              icon: "mdi-earth",
            };
          }
        }
      }
    }
    return null

  }

  // Get all favorite items
  for (const path of favoritesStore.favorites) {
    if (path && path.startsWith('/countries/')) {
      const item = findConsulate(countriesMenu, path)
      if (item) {
        items.push(item)
      }
    } else {
      const item = findItem(appsMenu, path)
      if (item) {
        items.push(item)
      }
    }
  }
  return items
})

// Handle mouse enter for peek functionality
function handleMouseEnter() {
  if (isCollapsed.value) {
    // Clear any existing timeout
    if (peekTimeout.value) {
      clearTimeout(peekTimeout.value)
    }

    // Show peek after a longer delay
    peekTimeout.value = setTimeout(() => {
      isPeeking.value = true
    }, 500) as unknown as number
  }
}

// Handle mouse enter on the drawer (cancels hide timeout)
function handleDrawerMouseEnter() {
  if (isCollapsed.value && isPeeking.value) {
    // Clear any hide timeout if we're re-entering the drawer
    if (peekTimeout.value) {
      clearTimeout(peekTimeout.value)
    }
  }
}

// Handle mouse leave for the entire drawer
function handleDrawerMouseLeave(event: MouseEvent) {
  if (isCollapsed.value && isPeeking.value) {
    // Get the drawer element
    const drawer = event.currentTarget as HTMLElement
    const relatedTarget = event.relatedTarget as HTMLElement

    // Check if we're actually leaving the drawer (not just moving to a child element)
    if (!drawer.contains(relatedTarget)) {
      // Clear any existing timeout
      if (peekTimeout.value) {
        clearTimeout(peekTimeout.value)
      }

      // Hide peek after a delay
      peekTimeout.value = setTimeout(() => {
        isPeeking.value = false
      }, 300) as unknown as number
    }
  }
}

// Toggle drawer collapsed state
function toggleDrawer() {
  isCollapsed.value = !isCollapsed.value
  isPeeking.value = false

  // Save state to localStorage
  localStorage.setItem('sidebar-collapsed', String(isCollapsed.value))

  // Update app store
  appStore.drawer = !isCollapsed.value

  // Clear any peek timeouts
  if (peekTimeout.value) {
    clearTimeout(peekTimeout.value)
  }
}

// Toggle favorite
function toggleFavorite(item: MenuItem) {
  const path = getItemHref(item)
  favoritesStore.toggleFavorite(path)
}

// Filtered menu that combines apps menu and processed countries // kepet commented might needed in future
const filteredMenu = computed(() => {
  let combinedMenu: MenuItem[] = [...appsMenu]

  // Add country/consulate menu items organized by region
  // if (processedCountryItems.value.length > 0) {
  // Add divider before countries section
  // combinedMenu.push({ divider: true })
  // combinedMenu.push({ header: "Countries & Consulates" })

  // if (!searchQuery.value) {
  // When no search, organize by regions
  for (const [regionName, regionItems] of Object.entries(groupedCountries.value)) {
    if (regionItems.length > 0) {
      combinedMenu.push({
        title: regionName,
        group: "countries",
        icon: "mdi-earth",
        name: regionName,
        items: regionItems as MenuItem[]
      })
    }
  }
//   } else {
//     // When searching, show filtered results without regional grouping
//     const searchedCountries = searchMenuItems(processedCountryItems.value, searchQuery.value)
//     combinedMenu.push(...searchedCountries as MenuItem[])
//   }
// }

  // Apply search filter to the entire combined menu
  if (!searchQuery.value) return combinedMenu

  const query = searchQuery.value.toLowerCase()
  const filteredMenu: MenuItem[] = []

  // Process items in order, keeping track of the last header we saw
  for (let i = 0; i < combinedMenu.length; i++) {
    const item = combinedMenu[i]

    if (item.header || item.divider) {
      // For headers, check if any of the following items (until next header/divider) match
      let hasMatchingContent = false
      let headerItem = item

      // Look ahead to see if there's matching content under this header
      for (let j = i + 1; j < combinedMenu.length; j++) {
        const nextItem = combinedMenu[j]

        if (nextItem.header || nextItem.divider) {
          // Stop looking if we hit another header/divider
          break
        }

        // Check if this item matches
        const nextItemMatches =
          nextItem.title?.toLowerCase().includes(query) ||
          nextItem.name?.toLowerCase().includes(query) ||
          ('countryData' in nextItem && (nextItem as any).countryData && (
            (nextItem as any).countryData.country.toLowerCase().includes(query) ||
            (nextItem as any).countryData.city.toLowerCase().includes(query) ||
            (nextItem as any).countryData.countryCode.toLowerCase().includes(query)
          ))

        if (nextItemMatches) {
          hasMatchingContent = true
          break
        }

        // Check sub-items if they exist
        if (nextItem.items) {
          const hasMatchingSubItems = nextItem.items.some(sub => {
            const subMatches =
              sub.title?.toLowerCase().includes(query) ||
              sub.name?.toLowerCase().includes(query) ||
              ('countryData' in sub && sub.countryData && (
                sub.countryData.country.toLowerCase().includes(query) ||
                sub.countryData.city.toLowerCase().includes(query) ||
                sub.countryData.countryCode.toLowerCase().includes(query)
              ))

            return subMatches
          })

          if (hasMatchingSubItems) {
            hasMatchingContent = true
            break
          }
        }
      }

      // Only add the header if it has matching content
      if (hasMatchingContent) {
        filteredMenu.push(headerItem)
      }
    } else if (item.divider) {
      // Always include dividers (but only if we have content before them)
      if (filteredMenu.length > 0) {
        filteredMenu.push(item)
      }
    } else {
      // For regular items, check if they match
      const itemMatches =
        item.title?.toLowerCase().includes(query) ||
        item.name?.toLowerCase().includes(query) ||
        ('countryData' in item && (item as any).countryData && (
          (item as any).countryData.country.toLowerCase().includes(query) ||
          (item as any).countryData.city.toLowerCase().includes(query) ||
          (item as any).countryData.countryCode.toLowerCase().includes(query)
        ))

      // If item has sub-items, filter them individually
      if (item.items) {
        const filteredSubItems = item.items.filter(sub => {
          const subMatches =
            sub.title?.toLowerCase().includes(query) ||
            sub.name?.toLowerCase().includes(query) ||
            ('countryData' in sub && sub.countryData && (
              sub.countryData.country.toLowerCase().includes(query) ||
              sub.countryData.city.toLowerCase().includes(query) ||
              sub.countryData.countryCode.toLowerCase().includes(query)
            ))

          return subMatches
        })

        // Only return the item if it has matching sub-items
        if (filteredSubItems.length > 0) {
          filteredMenu.push({
            ...item,
            items: filteredSubItems
          })
        }
      } else if (itemMatches) {
        // Single items without sub-items - return if they match
        filteredMenu.push(item)
      }
    }
  }

  return filteredMenu
})

function getItemId(item: MenuItem): string {
  // For regional groupings, use a unique identifier
  if (item.group === "countries" && item.title) {
    return `region-${item.title}`
  }
  // For city items with countryData, use a unique identifier
  if ('countryData' in item && (item as any).countryData) {
    const data = (item as any).countryData
    return `${data.countryCode}-${data.city}`
  }
  return item.name || item.title || ""
}

function isActive(item: MenuItem) {
  return route.path === getItemHref(item)
}

function getItemHref(item: MenuItem): string {
  if (typeof item.href === "string") return item.href
  if (item.href?.path) {
    // For processed country items, include query parameters in the href
    if (item.href.query && Object.keys(item.href.query).length > 0) {
      const queryString = new URLSearchParams(item.href.query).toString()
      return `${item.href.path}?${queryString}`
    }
    return `${item.href.path}`
  } else {
    return `/countries/${item.countryData?.city || '#'}`
  }
}

function toggleExpanded(item: MenuItem) {
  const id = getItemId(item)
  const index = expandedItems.value.indexOf(id)
  if (index > -1) {
    expandedItems.value.splice(index, 1)
  } else {
    expandedItems.value.push(id)
  }
  // Log for debugging
  console.log('Toggled expansion for:', id, 'Expanded items:', expandedItems.value)
}

function hasMatchingSubItems(item: MenuItem, query: string): boolean {
  if (!item.items) return false

  const lowerQuery = query.toLowerCase()
  return item.items.some(sub => {
    if (sub.title?.toLowerCase().includes(lowerQuery)) return true
    if (sub.name?.toLowerCase().includes(lowerQuery)) return true

    // Check nested country data
    if ('countryData' in sub && sub.countryData) {
      const subCountryData = (sub as any).countryData
      if (subCountryData.country.toLowerCase().includes(lowerQuery)) return true
      if (subCountryData.city.toLowerCase().includes(lowerQuery)) return true
      if (subCountryData.countryCode.toLowerCase().includes(lowerQuery)) return true
    }
    return false
  })
}

function isExpanded(item: MenuItem): boolean {
  const id = getItemId(item)
  const manuallyExpanded = expandedItems.value.includes(id)

  // If manually expanded, keep it expanded
  if (manuallyExpanded) return true

  // Auto-expand during search if has matching sub-items
  if (searchQuery.value && hasMatchingSubItems(item, searchQuery.value)) {
    return true
  }

  return false
}
</script>

<style scoped>
.drawer-container {
  position: relative;
  width: 320px;
  height: 100vh;
  border-right: 1px solid hsl(var(--border));
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow: hidden;
}

/* Peek trigger area */
.peek-trigger {
  position: absolute;
  left: 0;
  top: 0;
  width: 10px;
  height: 100%;
  z-index: 100;
  cursor: e-resize;
}

.drawer-container.drawer-collapsed {
  width: 74px;
}

.drawer-container.drawer-peek {
  width: 320px;
  box-shadow: 4px 0 12px rgba(0, 0, 0, 0.1);
  z-index: 50;
}

/* Toggle button */
.drawer-toggle {
  position: absolute;
  top: 17px;
  right: 20px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid hsl(var(--border));
  cursor: pointer;
  transition: all 0.2s;
}

.drawer-toggle:hover {
  background: hsl(var(--accent));
  transform: scale(1.05);
}

.drawer-collapsed .drawer-toggle {
  right: 16px;
}

/* Header */
.drawer-header {
  padding: 0.5rem 1rem;
  border-bottom: 1px solid hsl(var(--border));
  min-height: 64px;
}

.header-content {
  transition: all 0.3s ease;
}

.drawer-collapsed .header-content {
  text-align: center;
  padding: 0.5rem 1rem;

}

/* Menu items */
.menu-item-wrapper,
.sub-item-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  color: inherit;
  position: relative;
  overflow: hidden;
}

.menu-item:hover {
  background: hsl(var(--accent));
}

.favorite-menu-item.collapsed {
  padding: 0.375rem;
  margin-bottom: 0.25rem;
}

/* Favorite toggle button */
.favorite-toggle {
  position: absolute;
  right: 3px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
  opacity: 0;
  transition: all 0.2s;
  z-index: 10;
}

.menu-item-wrapper:hover .favorite-toggle,
.sub-item-wrapper:hover .favorite-toggle,
.favorite-toggle.active {
  opacity: 1;
}

.favorite-toggle:hover {
  background: hsl(var(--accent));
  transform: translateY(-50%) scale(1.1);
}

.favorite-toggle.active {
  color: #facc15;
}

.favorite-toggle.active:hover {
  color: #fbbf24;
}



.clear-favorites-btn:hover {
  opacity: 1;
  background: hsl(var(--accent));
}

/* Starred icon in collapsed state */
.menu-icon.starred {
  position: relative;
}

.menu-icon.starred::after {
  content: "⭐";
  position: absolute;
  top: -4px;
  right: -4px;
  font-size: 10px;
}

/* Collapsed favorites section */
.collapsed-favorites {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.25rem;
}

.menu-icon {
  flex-shrink: 0;
  transition: transform 0.2s;
}

.menu-item:hover .menu-icon {
  transform: scale(1.1);
}

/* Center icons only for single menu items (not group items or sub-items) */
.drawer-collapsed:not(.drawer-peek) .menu-item:not(.group):not(.sub-item) .menu-icon {
  margin: 0 auto;
}

/* Keep group menu items (with submenus) left-aligned when collapsed */
.drawer-collapsed:not(.drawer-peek) .menu-item.group .menu-icon {
  margin: 0;
}

/* Keep submenu items left-aligned even when collapsed */
.drawer-collapsed:not(.drawer-peek) .sub-item .menu-icon {
  margin: 0 0.5rem 0 0;
}

.menu-label {
  flex: 1;
  margin-left: 0.75rem;
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.menu-item.group .menu-label {
  flex: 0 1 auto;
  margin-right: 0.75rem;
}

.menu-chevron {
  flex-shrink: 0;
  transition: transform 0.3s;
  margin-left: auto;
  min-width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Sub items */
.sub-items {
  margin-left: 1rem;
  margin-top: 0.25rem;
}

.sub-item {
  font-size: 0.8125rem;
  padding: 0.375rem 0.75rem;
  padding-right: 2.5rem;
  /* Make room for star button */
}

/* Menu header */


.menu-header.collapsed {
  padding: 0.25rem;
  text-align: center;
}

/* Footer */
.drawer-footer {
  padding: 0.5rem;
  /* Minimal footer for visual balance */
}

.menu-item.router-link-active,
.menu-item-active {
  background: hsl(var(--accent));
  color: hsl(var(--accent-foreground));
}

/* Animations */
.favorite-item-enter-active,
.favorite-item-leave-active {
  transition: all 0.3s ease;
}

.favorite-item-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.favorite-item-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.favorite-item-move {
  transition: transform 0.3s ease;
}

/* Responsive */
@media (max-width: 768px) {
  .drawer-container {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 100;
  }

  .drawer-collapsed:not(.drawer-peek) {
    transform: translateX(-100%);
  }
}
</style>
