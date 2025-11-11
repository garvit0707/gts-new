<template>
  <div class="hal-time-picker">
    <Menu v-model="isOpen" :offset="4">
      <template #trigger>
        <div class="hal-time-input" :class="{ 'hal-time-input-focused': isOpen }">
          <Icon name="mdi:clock-outline" class="hal-time-icon" />
          <input
            type="text"
            class="hal-time-field"
            :value="formattedTime"
            :placeholder="placeholder"
            readonly
            @click="isOpen = true"
          />
          <button 
            v-if="modelValue && clearable"
            @click.stop="clearTime"
            class="hal-time-clear"
          >
            <Icon name="mdi:close" />
          </button>
        </div>
      </template>
      <template #content>
        <div class="hal-time-panel">
          <div class="hal-time-header">
            <h4 class="text-sm font-medium">Select Time</h4>
          </div>
          
          <div class="hal-time-selectors">
            <!-- Hours -->
            <div class="hal-time-column">
              <div class="hal-time-column-header">Hour</div>
              <div class="hal-time-scroll">
                <button
                  v-for="hour in hours"
                  :key="hour"
                  class="hal-time-option"
                  :class="{ 'hal-time-option-selected': selectedHour === hour }"
                  @click="selectHour(hour)"
                >
                  {{ String(hour).padStart(2, '0') }}
                </button>
              </div>
            </div>
            
            <!-- Minutes -->
            <div class="hal-time-column">
              <div class="hal-time-column-header">Minute</div>
              <div class="hal-time-scroll">
                <button
                  v-for="minute in minutes"
                  :key="minute"
                  class="hal-time-option"
                  :class="{ 'hal-time-option-selected': selectedMinute === minute }"
                  @click="selectMinute(minute)"
                >
                  {{ String(minute).padStart(2, '0') }}
                </button>
              </div>
            </div>
            
            <!-- Seconds (if enabled) -->
            <div v-if="showSeconds" class="hal-time-column">
              <div class="hal-time-column-header">Second</div>
              <div class="hal-time-scroll">
                <button
                  v-for="second in seconds"
                  :key="second"
                  class="hal-time-option"
                  :class="{ 'hal-time-option-selected': selectedSecond === second }"
                  @click="selectSecond(second)"
                >
                  {{ String(second).padStart(2, '0') }}
                </button>
              </div>
            </div>
            
            <!-- AM/PM (if 12-hour format) -->
            <div v-if="!use24Hour" class="hal-time-column">
              <div class="hal-time-column-header">Period</div>
              <div class="hal-time-scroll">
                <button
                  class="hal-time-option"
                  :class="{ 'hal-time-option-selected': selectedPeriod === 'AM' }"
                  @click="selectPeriod('AM')"
                >
                  AM
                </button>
                <button
                  class="hal-time-option"
                  :class="{ 'hal-time-option-selected': selectedPeriod === 'PM' }"
                  @click="selectPeriod('PM')"
                >
                  PM
                </button>
              </div>
            </div>
          </div>
          
          <div v-if="showActions" class="hal-time-actions">
            <Button size="sm" variant="outline" @click="selectNow">Now</Button>
            <Button size="sm" variant="outline" @click="isOpen = false">Cancel</Button>
            <Button size="sm" @click="confirmTime">OK</Button>
          </div>
        </div>
      </template>
    </Menu>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Menu from './Menu.vue'
import Button from './Button.vue'
import Icon from './Icon.vue'

interface Props {
  modelValue?: string | null
  placeholder?: string
  format?: string
  clearable?: boolean
  showSeconds?: boolean
  use24Hour?: boolean
  minuteStep?: number
  secondStep?: number
  showActions?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select time',
  format: 'HH:mm',
  clearable: true,
  showSeconds: false,
  use24Hour: true,
  minuteStep: 1,
  secondStep: 1,
  showActions: true,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  'change': [value: string | null]
}>()

const isOpen = ref(false)
const selectedHour = ref(0)
const selectedMinute = ref(0)
const selectedSecond = ref(0)
const selectedPeriod = ref<'AM' | 'PM'>('AM')

// Generate time options
const hours = computed(() => {
  const hourList = []
  const maxHour = props.use24Hour ? 23 : 12
  const startHour = props.use24Hour ? 0 : 1
  
  for (let i = startHour; i <= maxHour; i++) {
    hourList.push(i)
  }
  return hourList
})

const minutes = computed(() => {
  const minuteList = []
  for (let i = 0; i < 60; i += props.minuteStep) {
    minuteList.push(i)
  }
  return minuteList
})

const seconds = computed(() => {
  const secondList = []
  for (let i = 0; i < 60; i += props.secondStep) {
    secondList.push(i)
  }
  return secondList
})

const formattedTime = computed(() => {
  if (!props.modelValue) return ''
  
  try {
    const time = parseTimeString(props.modelValue)
    if (!time) return props.modelValue
    
    return formatTime(time.hour, time.minute, time.second, time.period)
  } catch {
    return props.modelValue
  }
})

// Watch for external value changes
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    const time = parseTimeString(newValue)
    if (time) {
      selectedHour.value = time.hour
      selectedMinute.value = time.minute
      selectedSecond.value = time.second
      selectedPeriod.value = time.period
    }
  }
}, { immediate: true })

function parseTimeString(timeStr: string) {
  const time24Regex = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/
  const time12Regex = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i
  
  let match = timeStr.match(props.use24Hour ? time24Regex : time12Regex)
  
  if (!match) {
    // Try the opposite format as fallback
    match = timeStr.match(props.use24Hour ? time12Regex : time24Regex)
  }
  
  if (!match) return null
  
  let hour = parseInt(match[1])
  const minute = parseInt(match[2])
  const second = parseInt(match[3] || '0')
  const period = (match[4]?.toUpperCase() as 'AM' | 'PM') || 'AM'
  
  // Convert 12-hour to 24-hour for internal storage
  if (!props.use24Hour && period === 'PM' && hour !== 12) {
    hour += 12
  } else if (!props.use24Hour && period === 'AM' && hour === 12) {
    hour = 0
  }
  
  return { hour, minute, second, period }
}

function formatTime(hour: number, minute: number, second: number, period: 'AM' | 'PM') {
  let displayHour = hour
  
  if (!props.use24Hour) {
    displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  }
  
  const parts = [
    String(displayHour).padStart(2, '0'),
    String(minute).padStart(2, '0')
  ]
  
  if (props.showSeconds) {
    parts.push(String(second).padStart(2, '0'))
  }
  
  let formatted = parts.join(':')
  
  if (!props.use24Hour) {
    formatted += ` ${period}`
  }
  
  return formatted
}

function selectHour(hour: number) {
  selectedHour.value = hour
  updateTime()
}

function selectMinute(minute: number) {
  selectedMinute.value = minute
  updateTime()
}

function selectSecond(second: number) {
  selectedSecond.value = second
  updateTime()
}

function selectPeriod(period: 'AM' | 'PM') {
  selectedPeriod.value = period
  updateTime()
}

function updateTime() {
  let hour = selectedHour.value
  
  // Convert to 24-hour format for value
  if (!props.use24Hour) {
    if (selectedPeriod.value === 'PM' && hour !== 12) {
      hour += 12
    } else if (selectedPeriod.value === 'AM' && hour === 12) {
      hour = 0
    }
  }
  
  const formatted = formatTime(hour, selectedMinute.value, selectedSecond.value, selectedPeriod.value)
  emit('update:modelValue', formatted)
  emit('change', formatted)
}

function selectNow() {
  const now = new Date()
  selectedHour.value = now.getHours()
  selectedMinute.value = now.getMinutes()
  selectedSecond.value = now.getSeconds()
  
  if (!props.use24Hour) {
    selectedPeriod.value = selectedHour.value >= 12 ? 'PM' : 'AM'
    if (selectedHour.value > 12) {
      selectedHour.value -= 12
    } else if (selectedHour.value === 0) {
      selectedHour.value = 12
    }
  }
  
  updateTime()
}

function confirmTime() {
  isOpen.value = false
}

function clearTime() {
  emit('update:modelValue', null)
  emit('change', null)
}
</script>

<style scoped>
.hal-time-picker {
  position: relative;
  width: 100%;
}

.hal-time-input {
  display: flex;
  align-items: center;
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0 var(--spacing-3);
  height: 40px;
  cursor: pointer;
  transition: all 0.2s var(--ease-out);
}

.hal-time-input:hover {
  border-color: var(--border-hover);
}

.hal-time-input-focused {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1);
}

.hal-time-icon {
  color: var(--text-secondary);
  margin-right: var(--spacing-2);
}

.hal-time-field {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: var(--text-primary);
  cursor: pointer;
}

.hal-time-clear {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-1);
  margin: calc(var(--spacing-1) * -1);
  border-radius: var(--radius-sm);
  transition: all 0.2s var(--ease-out);
}

.hal-time-clear:hover {
  color: var(--text-primary);
  background: var(--surface-hover);
}

.hal-time-panel {
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: var(--spacing-4);
  min-width: 280px;
}

.hal-time-header {
  margin-bottom: var(--spacing-4);
  text-align: center;
}

.hal-time-selectors {
  display: flex;
  gap: var(--spacing-2);
  margin-bottom: var(--spacing-4);
}

.hal-time-column {
  flex: 1;
  min-width: 60px;
}

.hal-time-column-header {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-align: center;
  margin-bottom: var(--spacing-2);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.hal-time-scroll {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.hal-time-option {
  width: 100%;
  padding: var(--spacing-2);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-primary);
  font-size: 0.875rem;
  transition: all 0.2s var(--ease-out);
  text-align: center;
}

.hal-time-option:hover {
  background: var(--surface-hover);
}

.hal-time-option-selected {
  background: var(--primary);
  color: white;
}

.hal-time-option-selected:hover {
  background: var(--primary-hover);
}

.hal-time-actions {
  display: flex;
  justify-content: space-between;
  gap: var(--spacing-2);
  padding-top: var(--spacing-4);
  border-top: 1px solid var(--border);
}

/* Custom scrollbar */
.hal-time-scroll::-webkit-scrollbar {
  width: 4px;
}

.hal-time-scroll::-webkit-scrollbar-track {
  background: var(--surface);
}

.hal-time-scroll::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 2px;
}

.hal-time-scroll::-webkit-scrollbar-thumb:hover {
  background: var(--border-hover);
}

/* Theme-specific styles */
.theme-nexus .hal-time-input-focused {
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.2), 0 0 20px rgba(var(--primary-rgb), 0.2);
}

.theme-night .hal-time-panel {
  background: var(--surface);
}

.theme-legacy .hal-time-option {
  border-radius: 0;
}
</style>