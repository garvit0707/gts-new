<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h3 mb-6">HALO Theme System Demo</h1>
      </v-col>
    </v-row>

    <!-- Theme Info Card -->
    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>
            <v-icon start>{{ currentTheme.icon }}</v-icon>
            Current Theme: {{ currentTheme.name }}
          </v-card-title>
          <v-card-text>
            <p class="mb-4">{{ currentTheme.description }}</p>
            <div class="d-flex align-center ga-2 mb-4">
              <span class="text-body-2">Theme Mode:</span>
              <v-chip :color="isDark ? 'grey-darken-3' : 'grey-lighten-3'" size="small">
                {{ isDark ? 'Dark' : 'Light' }}
              </v-chip>
            </div>
            <div class="d-flex align-center ga-2 mb-4">
              <span class="text-body-2">Auto-detect:</span>
              <v-switch
                v-model="autoDetect"
                density="compact"
                hide-details
                @update:model-value="setAutoDetect"
              />
            </div>
            <v-btn
              color="primary"
              @click="toggleTheme"
              prepend-icon="mdi-theme-light-dark"
            >
              Toggle Theme
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Color Palette -->
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Color Palette</v-card-title>
          <v-card-text>
            <v-row dense>
              <v-col
                v-for="(value, colorName) in displayColors"
                :key="colorName"
                cols="6"
                sm="4"
              >
                <div class="color-sample">
                  <div
                    class="color-box"
                    :style="{ backgroundColor: value }"
                  />
                  <div class="text-caption">{{ formatColorName(colorName) }}</div>
                  <div class="text-caption text-disabled">{{ value }}</div>
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Component Examples -->
    <v-row class="mt-6">
      <v-col cols="12">
        <h2 class="text-h4 mb-4">Component Examples</h2>
      </v-col>

      <!-- Buttons -->
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Buttons</v-card-title>
          <v-card-text>
            <div class="d-flex flex-wrap ga-2">
              <v-btn color="primary">Primary</v-btn>
              <v-btn color="secondary">Secondary</v-btn>
              <v-btn color="accent">Accent</v-btn>
              <v-btn color="success">Success</v-btn>
              <v-btn color="warning">Warning</v-btn>
              <v-btn color="error">Error</v-btn>
            </div>
            <div class="d-flex flex-wrap ga-2 mt-4">
              <v-btn variant="outlined" color="primary">Outlined</v-btn>
              <v-btn variant="text" color="primary">Text</v-btn>
              <v-btn variant="tonal" color="primary">Tonal</v-btn>
              <v-btn variant="elevated" color="primary">Elevated</v-btn>
              <v-btn variant="flat" color="primary">Flat</v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Chips -->
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Chips & Tags</v-card-title>
          <v-card-text>
            <div class="d-flex flex-wrap ga-2">
              <v-chip color="primary">Primary</v-chip>
              <v-chip color="secondary">Secondary</v-chip>
              <v-chip color="accent">Accent</v-chip>
              <v-chip color="success">Success</v-chip>
              <v-chip color="warning">Warning</v-chip>
              <v-chip color="error">Error</v-chip>
            </div>
            <div class="d-flex flex-wrap ga-2 mt-4">
              <v-chip variant="outlined" color="primary">Outlined</v-chip>
              <v-chip variant="text" color="primary">Text</v-chip>
              <v-chip variant="tonal" color="primary">Tonal</v-chip>
              <v-chip variant="elevated" color="primary">Elevated</v-chip>
              <v-chip variant="flat" color="primary">Flat</v-chip>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Alerts -->
      <v-col cols="12">
        <v-card>
          <v-card-title>Alerts</v-card-title>
          <v-card-text>
            <v-alert type="info" class="mb-2">
              This is an info alert with the current theme colors
            </v-alert>
            <v-alert type="success" class="mb-2">
              This is a success alert with the current theme colors
            </v-alert>
            <v-alert type="warning" class="mb-2">
              This is a warning alert with the current theme colors
            </v-alert>
            <v-alert type="error">
              This is an error alert with the current theme colors
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Form Elements -->
      <v-col cols="12">
        <v-card>
          <v-card-title>Form Elements</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field
                  label="Text Input"
                  placeholder="Enter some text"
                  variant="outlined"
                  color="primary"
                />
                <v-select
                  :items="['Option 1', 'Option 2', 'Option 3']"
                  label="Select"
                  variant="outlined"
                  color="primary"
                />
                <v-checkbox
                  label="Checkbox"
                  color="primary"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-textarea
                  label="Textarea"
                  placeholder="Enter multiple lines of text"
                  variant="outlined"
                  color="primary"
                  rows="3"
                />
                <v-radio-group
                  v-model="radioValue"
                  color="primary"
                >
                  <v-radio label="Radio 1" value="1" />
                  <v-radio label="Radio 2" value="2" />
                </v-radio-group>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Data Table -->
      <v-col cols="12">
        <v-card>
          <v-card-title>Data Table</v-card-title>
          <v-card-text>
            <v-table>
              <thead>
                <tr>
                  <th>Theme</th>
                  <th>Type</th>
                  <th>Primary Color</th>
                  <th>Accent Color</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="theme in themes" :key="theme.id">
                  <td>{{ theme.name }}</td>
                  <td>
                    <v-chip size="small" :color="theme.isDark ? 'grey-darken-3' : 'grey-lighten-3'">
                      {{ theme.isDark ? 'Dark' : 'Light' }}
                    </v-chip>
                  </td>
                  <td>
                    <div class="d-flex align-center ga-2">
                      <div
                        class="color-dot"
                        :style="{ backgroundColor: theme.previewColors[0] }"
                      />
                      {{ theme.previewColors[0] }}
                    </div>
                  </td>
                  <td>
                    <div class="d-flex align-center ga-2">
                      <div
                        class="color-dot"
                        :style="{ backgroundColor: theme.previewColors[2] }"
                      />
                      {{ theme.previewColors[2] }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Theme Schedule Demo -->
    <v-row class="mt-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>Theme Scheduling (Demo)</v-card-title>
          <v-card-text>
            <p class="mb-4">
              You can schedule themes to change automatically based on time of day.
              This is useful for automatically switching between light and dark themes.
            </p>
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="scheduleLight"
                  label="Light theme starts at"
                  type="time"
                  variant="outlined"
                  hint="e.g., 06:00 for 6 AM"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="scheduleDark"
                  label="Dark theme starts at"
                  type="time"
                  variant="outlined"
                  hint="e.g., 18:00 for 6 PM"
                />
              </v-col>
            </v-row>
            <v-btn
              color="primary"
              @click="applySchedule"
              :disabled="!scheduleLight || !scheduleDark"
            >
              Apply Schedule
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHaloTheme } from '~/composables/useHaloTheme'

// Theme composable
const {
  currentTheme,
  isDark,
  isAutoDetectEnabled,
  themes,
  themeColors,
  setTheme,
  toggleTheme,
  setAutoDetect,
  scheduleTheme
} = useHaloTheme()

// Local state
const radioValue = ref('1')
const autoDetect = ref(isAutoDetectEnabled.value)
const scheduleLight = ref('06:00')
const scheduleDark = ref('18:00')

// Display only main colors
const displayColors = computed(() => {
  const colors = themeColors.value
  return {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    error: colors.error,
    warning: colors.warning,
    info: colors.info,
    success: colors.success,
    background: colors.background,
    surface: colors.surface
  }
})

// Format color names for display
const formatColorName = (name: string) => {
  return name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ')
}

// Apply theme schedule
const applySchedule = () => {
  scheduleTheme({
    light: { start: scheduleLight.value, theme: 'haloDawn' },
    dark: { start: scheduleDark.value, theme: 'haloNight' }
  })
}
</script>

<style scoped>
.color-sample {
  text-align: center;
  margin-bottom: 16px;
}

.color-box {
  width: 100%;
  height: 60px;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.color-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.12);
}
</style>