<template>
  <div class="relative">
    <Tooltip :text="`${currentThemeName} Theme`" position="bottom">
      <Button
        variant="ghost"
        size="sm"
        @click="toggleMenu"
        @mouseenter="startPreview"
        @mouseleave="endPreview"
        :class="previewTheme ? 'bg-accent' : ''"
      >
        <Icon :name="currentThemeIcon" size="20" />
      </Button>
    </Tooltip>

    <!-- Menu Dropdown -->
    <div
      v-if="menuOpen"
      class="absolute right-0 mt-2 w-80 bg-popover border border-border rounded-lg shadow-lg z-100"
      @click.stop
    >
      <Card>
        <CardHeader class="pb-2">
          <div class="flex items-center">
            <Icon name="mdi-palette" class="mr-2" size="20" />
            <h3 class="text-lg font-semibold">Theme Selector</h3>
          </div>
        </CardHeader>
        
        <Divider />

        <CardContent class="p-0">
          <List>
            <ListItem
              v-for="theme in themes"
              :key="theme.id"
              @click="selectTheme(theme.id)"
              @mouseenter="previewTheme = theme.id"
              @mouseleave="previewTheme = null"
              :class="{ 'bg-accent': currentTheme === theme.id, 'theme-preview': previewTheme === theme.id }"
              class="cursor-pointer"
            >
              <template #prepend>
                <Icon :name="theme.icon" size="20" :class="`text-${theme.iconColor}-500`" />
              </template>

              <div>
                <ListItemTitle>{{ theme.name }}</ListItemTitle>
                <div class="text-sm text-muted-foreground">{{ theme.description }}</div>
              </div>

              <template #append>
                <div class="flex items-center space-x-1">
                  <div
                    v-for="color in theme.previewColors"
                    :key="color"
                    class="w-4 h-4 rounded-full border border-gray-300"
                    :style="{ backgroundColor: color }"
                  />
                </div>
              </template>
            </ListItem>
          </List>
        </CardContent>

        <Divider />

        <CardContent class="p-4">
          <div class="flex items-center space-x-2">
            <Switch
              v-model="systemThemeDetection"
              @update:model-value="handleSystemThemeToggle"
            />
            <span class="text-sm">Auto-detect system theme</span>
          </div>
        </CardContent>

        <CardContent class="p-4 pt-0 text-xs text-muted-foreground">
          <div class="flex items-center space-x-2 mb-2">
            <Icon name="mdi-keyboard" size="16" />
            <span>Keyboard shortcuts:</span>
          </div>
          <div class="space-y-1">
            <div>Ctrl/Cmd + Shift + 1-4: Quick theme switch</div>
            <div>Ctrl/Cmd + Shift + T: Toggle theme menu</div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>

  <!-- Click outside to close menu -->
  <div
    v-if="menuOpen"
    class="fixed inset-0 z-40"
    @click="menuOpen = false"
  ></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useHaloTheme } from '~/composables/useHaloTheme'

// Import shadcn-vue components
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import CardHeader from '~/components/ui/CardHeader.vue'
import CardContent from '~/components/ui/CardContent.vue'
import List from '~/components/ui/List.vue'
import ListItem from '~/components/ui/ListItem.vue'
import ListItemTitle from '~/components/ui/ListItemTitle.vue'
import Divider from '~/components/ui/Divider.vue'
import Switch from '~/components/ui/Switch.vue'
import Icon from '~/components/ui/Icon.vue'
import Tooltip from '~/components/ui/Tooltip.vue'

// Theme configuration
const themes = [
  {
    id: 'haloDawn',
    name: 'HALO Dawn',
    description: 'Light theme with clean blues',
    icon: 'mdi-weather-sunny',
    iconColor: 'blue',
    previewColors: ['#1976D2', '#E0E0E0', '#00BCD4', '#F5F5F5']
  },
  {
    id: 'haloNight',
    name: 'HALO Night',
    description: 'Dark theme with deep space blues',
    icon: 'mdi-weather-night',
    iconColor: 'indigo',
    previewColors: ['#1565C0', '#616161', '#03DAC6', '#1E1E1E']
  },
  {
    id: 'haloNexus',
    name: 'HALO Nexus',
    description: 'Modern theme with vibrant teals',
    icon: 'mdi-atom',
    iconColor: 'teal',
    previewColors: ['#00897B', '#546E7A', '#64DD17', '#F8F9FA']
  },
  {
    id: 'haloLegacy',
    name: 'HALO Legacy',
    description: 'Classic theme with traditional navy',
    icon: 'mdi-crown',
    iconColor: 'deep-purple',
    previewColors: ['#3949AB', '#795548', '#FFB300', '#FFF8F3']
  }
]

// Halo theme composable
const { currentTheme, setTheme } = useHaloTheme()

// State
const menuOpen = ref(false)
const previewTheme = ref<string | null>(null)
const systemThemeDetection = ref(false)

// Computed
const currentThemeName = computed(() => {
  const themeObj = themes.find(t => t.id === currentTheme.value)
  return themeObj?.name || 'Unknown'
})

const currentThemeIcon = computed(() => {
  const themeObj = themes.find(t => t.id === currentTheme.value)
  return themeObj?.icon || 'mdi-palette'
})

// Methods
const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const selectTheme = async (themeId: string) => {
  await setTheme(themeId)
  localStorage.setItem('halo-theme-auto', 'false')
  systemThemeDetection.value = false
  menuOpen.value = false
}

const startPreview = () => {
  if (!menuOpen.value && currentTheme.value) {
    previewTheme.value = currentTheme.value
  }
}

const endPreview = () => {
  if (!menuOpen.value) {
    previewTheme.value = null
  }
}

const handleSystemThemeToggle = (value: boolean) => {
  localStorage.setItem('halo-theme-auto', value.toString())
  
  if (value) {
    detectSystemTheme()
  }
}

const detectSystemTheme = async () => {
  if (!window.matchMedia) return
  
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const themeId = prefersDark ? 'halo-night' : 'halo-dawn'
  
  await setTheme(themeId)
  localStorage.setItem('halo-theme', themeId)
}

// Keyboard shortcuts
const handleKeyPress = (e: KeyboardEvent) => {
  const isModifier = e.ctrlKey || e.metaKey
  
  if (isModifier && e.shiftKey) {
    switch (e.key) {
      case '1':
        e.preventDefault()
        selectTheme('haloDawn')
        break
      case '2':
        e.preventDefault()
        selectTheme('haloNight')
        break
      case '3':
        e.preventDefault()
        selectTheme('haloNexus')
        break
      case '4':
        e.preventDefault()
        selectTheme('haloLegacy')
        break
      case 'T':
      case 't':
        e.preventDefault()
        menuOpen.value = !menuOpen.value
        break
    }
  }
}

// System theme change listener
const systemThemeListener = (e: MediaQueryListEvent) => {
  if (systemThemeDetection.value) {
    detectSystemTheme()
  }
}

// Lifecycle
onMounted(() => {
  // Check for auto-detect preference
  const autoDetect = localStorage.getItem('halo-theme-auto') === 'true'
  systemThemeDetection.value = autoDetect
  
  if (autoDetect) {
    detectSystemTheme()
  }
  
  // Add keyboard listener
  window.addEventListener('keydown', handleKeyPress)
  
  // Add system theme change listener
  if (window.matchMedia) {
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)')
    darkModeQuery.addEventListener('change', systemThemeListener)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  
  if (window.matchMedia) {
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)')
    darkModeQuery.removeEventListener('change', systemThemeListener)
  }
})
</script>

<style scoped>
.color-preview {
  margin-left: 8px;
}

.color-swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.theme-preview {
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.v-list-item {
  transition: all 0.3s ease;
}

.v-list-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.04);
}
</style>