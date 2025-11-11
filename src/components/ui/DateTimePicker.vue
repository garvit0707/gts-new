<template>
  <div class="hal-datetime-picker">
    <Menu v-model="isOpen" :offset="4">
      <template #trigger>
        <div class="hal-datetime-input" :class="{ 'hal-datetime-input-focused': isOpen }">
          <Icon name="mdi:calendar-clock" class="hal-datetime-icon" />
          <input
            type="text"
            class="hal-datetime-field"
            :value="formattedDateTime"
            :placeholder="placeholder"
            readonly
            @click="isOpen = true"
          />
          <button 
            v-if="modelValue && clearable"
            @click.stop="clearDateTime"
            class="hal-datetime-clear"
          >
            <Icon name="mdi:close" />
          </button>
        </div>
      </template>
      <template #content>
        <div class="hal-datetime-panel">
          <div class="hal-datetime-header">
            <h4 class="text-sm font-medium">Select Date & Time</h4>
          </div>
          
          <Tabs v-model="activeTab" class="hal-datetime-tabs">
            <TabsList class="grid w-full grid-cols-2">
              <TabsTrigger value="date">Date</TabsTrigger>
              <TabsTrigger value="time">Time</TabsTrigger>
            </TabsList>
            
            <TabsContent value="date" class="mt-4">
              <DatePicker
                v-model="selectedDate"
                :clearable="false"
                :showActions="false"
                type="date"
              />
            </TabsContent>
            
            <TabsContent value="time" class="mt-4">
              <TimePicker
                v-model="selectedTime"
                :clearable="false"
                :showActions="false"
                :use24Hour="use24Hour"
                :showSeconds="showSeconds"
              />
            </TabsContent>
          </Tabs>
          
          <div class="hal-datetime-preview">
            <span class="text-sm text-muted-foreground">Preview:</span>
            <span class="font-medium">{{ previewDateTime }}</span>
          </div>
          
          <div class="hal-datetime-actions">
            <Button size="sm" variant="outline" @click="selectNow">Now</Button>
            <Button size="sm" variant="outline" @click="isOpen = false">Cancel</Button>
            <Button size="sm" @click="confirmDateTime">OK</Button>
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
import Tabs from './Tabs.vue'
import TabsList from './TabsList.vue'
import TabsTrigger from './TabsTrigger.vue'
import TabsContent from './TabsContent.vue'
import DatePicker from './DatePicker.vue'
import TimePicker from './TimePicker.vue'

interface Props {
  modelValue?: string | Date | null
  placeholder?: string
  format?: string
  clearable?: boolean
  showSeconds?: boolean
  use24Hour?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select date and time',
  format: 'YYYY-MM-DD HH:mm',
  clearable: true,
  showSeconds: false,
  use24Hour: true,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  'change': [value: string | null]
}>()

const isOpen = ref(false)
const activeTab = ref('date')
const selectedDate = ref<string | null>(null)
const selectedTime = ref<string | null>(null)

const formattedDateTime = computed(() => {
  if (!props.modelValue) return ''
  
  try {
    const date = new Date(props.modelValue)
    if (isNaN(date.getTime())) return String(props.modelValue)
    
    return formatDateTime(date)
  } catch {
    return String(props.modelValue)
  }
})

const previewDateTime = computed(() => {
  if (!selectedDate.value || !selectedTime.value) {
    return 'Select date and time'
  }
  
  try {
    const dateStr = `${selectedDate.value}T${selectedTime.value}`
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return 'Invalid date/time'
    
    return formatDateTime(date)
  } catch {
    return 'Invalid date/time'
  }
})

function formatDateTime(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = props.use24Hour ? date.getHours() : date.getHours() % 12 || 12
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  const ampm = date.getHours() >= 12 ? 'PM' : 'AM'
  
  let formatted = props.format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', String(hours).padStart(2, '0'))
    .replace('mm', minutes)
  
  if (props.showSeconds) {
    formatted = formatted.replace('ss', seconds)
  }
  
  if (!props.use24Hour) {
    formatted += ` ${ampm}`
  }
  
  return formatted
}

function parseDateTime(value: string | Date | null): { date: string | null, time: string | null } {
  if (!value) return { date: null, time: null }
  
  try {
    const date = new Date(value)
    if (isNaN(date.getTime())) return { date: null, time: null }
    
    const dateStr = date.toISOString().split('T')[0]
    const timeStr = date.toTimeString().split(' ')[0]
    
    return { date: dateStr, time: timeStr }
  } catch {
    return { date: null, time: null }
  }
}

function selectNow() {
  const now = new Date()
  const { date, time } = parseDateTime(now)
  
  selectedDate.value = date
  selectedTime.value = time
  
  updateDateTime()
}

function updateDateTime() {
  if (!selectedDate.value || !selectedTime.value) {
    emit('update:modelValue', null)
    emit('change', null)
    return
  }
  
  try {
    const dateTimeStr = `${selectedDate.value}T${selectedTime.value}`
    const date = new Date(dateTimeStr)
    
    if (isNaN(date.getTime())) {
      emit('update:modelValue', null)
      emit('change', null)
      return
    }
    
    const formatted = formatDateTime(date)
    emit('update:modelValue', formatted)
    emit('change', formatted)
  } catch {
    emit('update:modelValue', null)
    emit('change', null)
  }
}

function confirmDateTime() {
  updateDateTime()
  isOpen.value = false
}

function clearDateTime() {
  selectedDate.value = null
  selectedTime.value = null
  emit('update:modelValue', null)
  emit('change', null)
}

// Watch for external value changes
watch(() => props.modelValue, (newValue) => {
  const { date, time } = parseDateTime(newValue)
  selectedDate.value = date
  selectedTime.value = time
}, { immediate: true })

// Watch for internal changes
watch([selectedDate, selectedTime], () => {
  if (selectedDate.value && selectedTime.value) {
    // Auto-advance to time tab after date selection
    if (activeTab.value === 'date' && selectedDate.value) {
      activeTab.value = 'time'
    }
  }
})
</script>

<style scoped>
.hal-datetime-picker {
  position: relative;
  width: 100%;
}

.hal-datetime-input {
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

.hal-datetime-input:hover {
  border-color: var(--border-hover);
}

.hal-datetime-input-focused {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1);
}

.hal-datetime-icon {
  color: var(--text-secondary);
  margin-right: var(--spacing-2);
}

.hal-datetime-field {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: var(--text-primary);
  cursor: pointer;
}

.hal-datetime-clear {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-1);
  margin: calc(var(--spacing-1) * -1);
  border-radius: var(--radius-sm);
  transition: all 0.2s var(--ease-out);
}

.hal-datetime-clear:hover {
  color: var(--text-primary);
  background: var(--surface-hover);
}

.hal-datetime-panel {
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: var(--spacing-4);
  min-width: 320px;
}

.hal-datetime-header {
  margin-bottom: var(--spacing-4);
  text-align: center;
}

.hal-datetime-tabs {
  margin-bottom: var(--spacing-4);
}

.hal-datetime-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-2);
  padding: var(--spacing-3);
  background: var(--surface);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-4);
}

.hal-datetime-actions {
  display: flex;
  justify-content: space-between;
  gap: var(--spacing-2);
  padding-top: var(--spacing-4);
  border-top: 1px solid var(--border);
}

/* Theme-specific styles */
.theme-nexus .hal-datetime-input-focused {
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.2), 0 0 20px rgba(var(--primary-rgb), 0.2);
}

.theme-night .hal-datetime-panel {
  background: var(--surface);
}

.theme-legacy .hal-datetime-tabs {
  border-radius: 0;
}
</style>