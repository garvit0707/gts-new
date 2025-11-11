<template>
  <div class="relative">
    <!-- Trigger -->
    <Button ref="triggerRef" variant="ghost" size="sm" @click="menuOpen = !menuOpen"
      class="h-9 w-20 p-0 flex items-center justify-around hover:bg-accent" :class="{ 'bg-accent': previewTheme }"
      @mouseenter="startPreview" @mouseleave="endPreview">
      <Icon name="color-palatte" size="18" />
      <Icon name="chevron-right" size="16" class="p-0 m-0 w-4" />
      <Icon :name="currentTheme.icon" size="18" />
    </Button>
    <!-- Dropdown & overlay teleported to <body> so it escapes any stacking context -->
    <Teleport to="body">
      <div v-if="menuOpen">
        <!-- Overlay -->
        <div class="fixed inset-0 z-[9998]" @click="menuOpen = false"></div>
        <div class="fixed w-80 rounded-lg shadow-lg z-[9999]" :style="panelStyle" role="dialog" aria-modal="true"
          @click.stop>
          <Card>
            <CardHeader class="pb-3 px-3">
              <div class="flex items-center space-x-2">
                <Icon name="color-palatte" size="18" class="text-foreground" />
                <h3 class="text-foreground font-semibold">Theme Selector</h3>
              </div>
            </CardHeader>
            <CardContent class="pt-0 space-y-2 px-3">
              <div v-for="theme in themes" :key="theme.id" @click="selectTheme(theme.id)"
                @mouseenter="previewTheme = theme.id" @mouseleave="previewTheme = null" :class="[
                  'flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors',
                  currentTheme?.id === theme.id
                    ? 'bg-primary text-accent-foreground'
                    : 'hover:bg-accent text-accent-background hover:text-accent-foreground',
                  previewTheme === theme.id ? 'bg-accent/80' : ''
                ]">
                <!-- Theme Icon -->
                <div class="flex-shrink-0">
                  <Icon :name="theme.icon" size="20" />
                </div>
                <!-- Theme Info -->
                <div class="flex-1 min-w-0">
                  <div class="flex flex-row items-center justify-between">
                    <div class="font-medium">{{ theme.name }}</div>
                    <div class="flex space-x-1 p-1 rounded"
                      :class="[currentTheme?.id === theme.id ? 'bg-foreground/30' : 'bg-background/30']">
                      <div v-for="color in theme.previewColors" :key="color"
                        class="w-3 h-3 rounded-full border border-border/20" :style="{ backgroundColor: color }"></div>
                    </div>
                    <div v-if="currentTheme?.id === theme.id" class="flex-shrink-0">
                      <Icon name="check-square" size="20" />
                    </div>
                  </div>
                  <div class="text-sm opacity-70">{{ theme.description }}</div>
                </div>
              </div>
            </CardContent>
            <div class="border-t border-border p-3">
              <div class="flex items-center justify-between text-sm">
                <label class="flex items-center space-x-2 cursor-pointer">
                  <input id="auto-detect" type="checkbox" v-model="isAutoDetectEnabled"
                    @change="setAutoDetect(isAutoDetectEnabled)"
                    class="h-4 w-4 rounded border-gray-300 text-black focus:ring-primary" />
                  <span class="text-sm text-foreground">Auto-detect system theme</span>
                </label>
                <Button variant="ghost" size="sm" @click="toggleTheme" class="h-6 text-xs">
                  Quick Switch
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Teleport>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import Button from '~/components/ui/Button.vue'
import Card from '~/components/ui/Card.vue'
import CardHeader from '~/components/ui/CardHeader.vue'
import CardContent from '~/components/ui/CardContent.vue'
import Icon from './ui/Icon.vue'
// Composables
const {
  currentTheme,
  currentThemeId,
  themes,
  isAutoDetectEnabled,
  setTheme,
  toggleTheme,
  setAutoDetect
} = useHaloTheme()
// State
const menuOpen = ref(false)
const previewTheme = ref<string | null>(null)
const previewTimeout = ref<NodeJS.Timeout | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({ right: '7rem', top: '3.5rem' }) // sane default
// Computed
const currentThemeName = computed(() => currentTheme.value?.name || 'Unknown')
// Methods
const selectTheme = (themeId: string) => {
  setTheme(themeId)
  menuOpen.value = false
  previewTheme.value = null
}
const startPreview = () => {
  if (previewTimeout.value) {
    clearTimeout(previewTimeout.value)
  }
}
const endPreview = () => {
  previewTimeout.value = setTimeout(() => {
    previewTheme.value = null
  }, 100)
}
// When opening, position the fixed panel just under the trigger (best-effort)
const positionPanel = () => {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  // Small offset below the button
  const top = rect.bottom + 8
  // Align right edges (like your original absolute right-0)
  const right = Math.max(8, window.innerWidth - rect.right)
  panelStyle.value = {
    top: `${top}px`,
    right: `${right}px`
  }
}
watch(menuOpen, async (open) => {
  if (open) {
    await nextTick()
    positionPanel()
  }
})
</script>
<style scoped>
/* Optional: nothing required here */
</style>