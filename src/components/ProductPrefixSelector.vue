<template>
  <div class="relative col-span-12 lg:col-span-4 lg:col-span-3" @click.self="closeMenu">
    <Label class="text-accent-background text-sm">Product Prefix</Label>
    <div class="flex items-center gap-2" @click.stop>
      <Select v-model="localPrefixes" :options="prefixOptions" placeholder="Select products..." multiple
        class="w-[100%] pl-1" icon="shopping-cart" searchable />
      <!-- Favorites Button -->
      <Button variant="ghost" size="sm" @click.stop="showFavoritesMenu = !showFavoritesMenu"
        class="leading-none"
        :class="hasFavoriteActive() ? 'text-warning' : ''">
        <Icon :name="hasFavoriteActive() ? 'mdi-star' : 'mdi-star-outline'" size="20" />
      </Button>
    </div>

    <!-- Favorites Menu -->
    <div v-if="showFavoritesMenu"
      class="absolute top-full mt-2 right-0 z-50 bg-card border rounded-lg shadow-lg p-4 min-w-[350px]" @click.stop>
      <h4 class="font-semibold mb-2 text-accent-background">Favorite Groupings</h4>

      <!-- Keyword Search -->
      <div class="mb-3">
        <Input v-model="keyword" placeholder="Search favorites..." />
      </div>

      <!-- Dropdown to Add More Items -->
      <div class="mb-3">
        <Label class="text-sm text-accent-background">Select/Deselect Prefixes</Label>
        <Select v-model="localPrefixes" :options="availablePrefixes" placeholder="Select prefixes..." multiple
          class="w-full" searchable />
      </div>

      <div class="space-y-2 max-h-60 overflow-y-auto">
        <div v-for="(favorite, index) in filteredFavorites" :key="index"
          class="flex items-center justify-between p-2 hover:bg-accent rounded cursor-pointer leading-none"
          @click="loadFavorite(favorite)" 
          :class="localPrefixes.length == favorite.prefixes.length ? 'bg-primary text-accent-foreground hover:text-accent-foreground' : 'text-accent-background hover:text-accent-foreground'">
          <div class="flex items-center gap-2" >
            <Icon :name="favorite.isDefault ? 'mdi-star' : 'mdi-star-outline'" size="16"
              @click.stop="setDefaultFavorite(index)" class="cursor-pointer text-yellow-400"
             />
            <span>{{ favorite.name }}</span>
            <span class="text-xs">({{ favorite.prefixes.length }})</span>
          </div>
          <Button :variant="favorite.isDefault ? 'ghost' : 'default'" size="xs" @click.stop="deleteFavorite(index)" class="leading-none p-1">
            <Icon name="mdi-close" size="14" />
          </Button>
        </div>
      </div>
      <div class="mt-3 pt-3 border-t">
        <div class="flex gap-2">
          <Input v-model="newFavoriteName" placeholder="Save current selection as..."
            @keyup.enter="saveFavorite" />
          <Button size="sm" @click="saveFavorite" :disabled="!newFavoriteName || modelValue.length === 0">
            Save
          </Button>
        </div>
      </div>
    </div>
     <div v-if="showFavoritesMenu" class="fixed inset-0 z-40" @click="showFavoritesMenu = false"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useToast } from '~/composables/useToast'

// Import shadcn components
import Label from '~/components/ui/Label.vue'
import Select from '~/components/ui/Select.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Input from '~/components/ui/Input.vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  prefixOptions: {
    type: Array,
    default: () => []
  },
  storageKey: {
    type: String,
    default: 'product_prefix_favorite_groupings'
  }
})

const emit = defineEmits(['update:modelValue'])

const toast = useToast()

// Local state for Select
const localPrefixes = ref([...props.modelValue])

// State
const showFavoritesMenu = ref(false)
const favoriteGroupings = ref([])
const newFavoriteName = ref('')
const keyword = ref('')


// Computed
const filteredFavorites = computed(() => {
  if (!keyword.value) return favoriteGroupings.value
  const lowerKeyword = keyword.value.toLowerCase()
  return favoriteGroupings.value.filter(fav =>
    fav.name.toLowerCase().includes(lowerKeyword)
  )
})

const availablePrefixes = computed(() => {
  return props.prefixOptions
})

// Methods
// Watch localPrefixes and emit changes
watch(localPrefixes, (newVal) => {
  if (JSON.stringify(newVal) !== JSON.stringify(props.modelValue)) {
    emit('update:modelValue', newVal)
  }
})

// Watch prop changes and update local
watch(() => props.modelValue, (newVal) => {
  if (JSON.stringify(localPrefixes.value) !== JSON.stringify(newVal)) {
    localPrefixes.value = [...newVal]
  }
})

const loadFavoritesFromStorage = () => {
  try {
    const stored = localStorage.getItem(props.storageKey)
    if (stored) {
      favoriteGroupings.value = JSON.parse(stored)
    }
  } catch (error) {
    console.error("Error loading favorites:", error)
    favoriteGroupings.value = []
  }
}

const saveFavoritesToStorage = () => {
  try {
    localStorage.setItem(
      props.storageKey,
      JSON.stringify(favoriteGroupings.value)
    )
  } catch (error) {
    console.error("Error saving favorites:", error)
  }
}

const saveFavorite = () => {
  if (!newFavoriteName.value || localPrefixes.value.length === 0) return

  const newFavorite = {
    name: newFavoriteName.value,
    prefixes: [...localPrefixes.value],
    isDefault: favoriteGroupings.value.length === 0, // First favorite is default
  }

  favoriteGroupings.value.push(newFavorite)
  saveFavoritesToStorage()
  newFavoriteName.value = ""
  showFavoritesMenu.value = false
  toast.success(`Favorite "${newFavorite.name}" saved successfully`)
}

const loadFavorite = (favorite) => {
  localPrefixes.value = [...favorite.prefixes]
  showFavoritesMenu.value = false
  toast.success(`Loaded favorite "${favorite.name}"`)
}

const deleteFavorite = (index) => {
  const deletedName = favoriteGroupings.value[index].name
  const wasDefault = favoriteGroupings.value[index].isDefault
  favoriteGroupings.value.splice(index, 1)

  // If we deleted the default and there are still favorites, make the first one default
  if (wasDefault && favoriteGroupings.value.length > 0) {
    favoriteGroupings.value[0].isDefault = true
  }

  saveFavoritesToStorage()
  toast.success(`Deleted favorite "${deletedName}"`)
}

const setDefaultFavorite = (index) => {
  const favoriteName = favoriteGroupings.value[index].name
  // Clear all defaults
  favoriteGroupings.value.forEach((fav, i) => {
    fav.isDefault = i === index
  })
  saveFavoritesToStorage()
  toast.success(`Set "${favoriteName}" as default favorite`)
}

const hasFavoriteActive = () => {
  if (!localPrefixes.value || localPrefixes.value.length === 0)
    return false

  return favoriteGroupings.value.some((favorite) => {
    if (favorite.prefixes.length !== localPrefixes.value.length) return false
    return favorite.prefixes.every((prefix) =>
      localPrefixes.value.includes(prefix)
    )
  })
}

const closeMenu = () => {
  showFavoritesMenu.value = false
}



// Lifecycle
onMounted(() => {
  loadFavoritesFromStorage()
})
</script>

<style scoped>
/* Add any scoped styles if needed */
</style>
