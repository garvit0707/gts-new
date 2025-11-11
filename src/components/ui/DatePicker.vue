<template>
  <div class="hal-date-picker">
    <Menu v-model="isOpen" :offset="4">
      <template #trigger>
        <div class="flex rounded-md bg-background text-accent-background leading-none"
          :class="{ 'hal-date-input-focused': isOpen }">
          <Icon name="mdi-calendar" class="p-2 pt-[10px]" size="16" />
          <input type="text"
            class="hal-date-field text-sm p-0 pb-[3px] pt-[3px] min-h-[34px] ml-3 text-accent-background placeholder-accent-background"
            :value="formattedDate" :placeholder="placeholder" readonly />
          <button v-if="modelValue && clearable" @click.stop="clearDate" class="hal-date-clear ">
            <Icon name="mdi-close" />
          </button>
        </div>
      </template>
      <template #content>
        <div class="bg-card p-2 w-[270px]  mx-auto">
          <div class="flex items-center justify-between text-accent-background">
            <button @click="previousMonth" class="" v-if="props.type === 'date'">
              <Icon name="mdi-chevron-left" />
            </button>
            <button @click="previousYear" class="" v-if="props.type === 'month'">
              <Icon name="mdi-chevron-double-left" />
            </button>
            <div class="hal-calendar-title">
              <span v-if="props.type === 'date'">{{ monthName }} {{ year }}</span>
              <span v-if="props.type === 'month'">{{ year }}</span>
            </div>
            <button @click="nextMonth" class="" v-if="props.type === 'date'">
              <Icon name="mdi-chevron-right" />
            </button>
            <button @click="nextYear" class="" v-if="props.type === 'month'">
              <Icon name="mdi-chevron-double-right" />
            </button>
          </div>
          <!-- Day picker -->
          <div v-if="props.type === 'date'" class="mr-2 mb-2">
            <div class="hal-calendar-weekdays">
              <div v-for="day in weekDays" :key="day" class="text-accent-background text-right">
                {{ day }}
              </div>
            </div>
            <div class="hal-calendar-days">
              <button v-for="day in calendarDays" :key="day.key"
                class="text-accent-background text-right hover:text-accent-foreground hover:bg-primary hover:rounded-md hover:ml-[5px] hover:pr-[5px] hover:mr-[-5px]"
                :class="{
                  'text-muted-foreground/60': day.isOtherMonth,
                  'text-primary': day.isToday,
                  'text-muted-foreground/100': day.isDisabled,
                  'text-white bg-primary rounded-md ml-[5px] pr-[5px] mr-[-5px]': day.isSelected,
                }" :disabled="day.isDisabled" @click="selectDate(day)">
                {{ day.date }}
              </button>
            </div>
          </div>
          <!-- Month picker -->
          <template v-if="props.type === 'month'">
            <div class="grid grid-cols-3 gap-2 mb-2">
              <button v-for="(month, index) in monthNames" :key="index" class="px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 text-accent-background
             hover:bg-primary hover:text-accent-foreground
             focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1" :class="{
              'bg-primary text-accent-background hover:bg-primary text-accent-foreground hover:text-accent-foreground': isMonthSelected(index),
              'border border-primary text-primary': isCurrentMonth(index) && !isMonthSelected(index),
              'text-gray-400 cursor-not-allowed opacity-50 hover:bg-transparent': isMonthDisabled(index)
            }" :disabled="isMonthDisabled(index)" @click="selectMonth(index+1)">
                {{ month.slice(0, 3) }}
              </button>
            </div>
          </template>
          <div v-if="showActions" class="hal-calendar-actions">
            <Button size="sm" variant="outline" @click="selectToday">Today</Button>
            <Button size="sm" variant="outline" @click="isOpen = false">Cancel</Button>
          </div>
        </div>
      </template>
    </Menu>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Menu from './Menu.vue'
import Icon from './Icon.vue'
import Button from './Button.vue'

interface Props {
  modelValue?: string | Date | null
  placeholder?: string
  format?: string
  clearable?: boolean
  minDate?: string | Date
  maxDate?: string | Date
  showActions?: boolean
  type?: 'date' | 'month'
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select date',
  format: 'MM/DD/YYYY',
  clearable: true,
  showActions: true,
  type: 'date'
})

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
}>()

const isOpen = ref(false)
const currentMonth = ref(new Date().getMonth())
const currentYear = ref(new Date().getFullYear())

// Watch modelValue to update currentMonth and currentYear
watch(() => props.modelValue, (val) => {
  if (val && props.type === 'month' && typeof val === 'string') {
    const [year] = val.split('-').map(Number)
    currentYear.value = year
  } else if (val && props.type === 'date') {
    const date = new Date(val)
    currentMonth.value = date.getMonth()
    currentYear.value = date.getFullYear()
  }
})

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const selectedDate = computed(() => {
  if (!props.modelValue) return null
  if (props.type === 'month' && typeof props.modelValue === 'string') {
    const [year, month] = props.modelValue.split('-').map(Number)
    return new Date(year, month - 1, 1)
  }
  return new Date(props.modelValue)
})

const formattedDate = computed(() => {
  if (!selectedDate.value) return ''
  const date = selectedDate.value
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const year = date.getFullYear()
  
  if (props.type === 'month') {
    return props.format
      .replace('MM/DD/YYYY', `${monthNames[date.getMonth()]} ${year}`)
      .replace('MM/YYYY', `${month}/${year}`)
      .replace('YYYY-MM', `${year}-${month}`)
  }
  
  return props.format
    .replace('MM', month)
    .replace('DD', day)
    .replace('YYYY', String(year))
})

const monthName = computed(() => monthNames[currentMonth.value])
const year = computed(() => currentYear.value)

const calendarDays = computed(() => {
  const days = []
  const firstDay = new Date(currentYear.value, currentMonth.value, 1)
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
  const startOffset = firstDay.getDay()
  
  // Previous month days
  const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0).getDate()
  for (let i = startOffset - 1; i >= 0; i--) {
    days.push({
      key: `prev-${i}`,
      date: prevMonthLastDay - i,
      isOtherMonth: true,
      isSelected: false,
      isToday: false,
      isDisabled: false,
      fullDate: new Date(currentYear.value, currentMonth.value - 1, prevMonthLastDay - i)
    })
  }
  
  // Current month days
  const today = new Date()
  for (let date = 1; date <= lastDay.getDate(); date++) {
    const fullDate = new Date(currentYear.value, currentMonth.value, date)
    days.push({
      key: `current-${date}`,
      date,
      isOtherMonth: false,
      isSelected: selectedDate.value?.toDateString() === fullDate.toDateString(),
      isToday: today.toDateString() === fullDate.toDateString(),
      isDisabled: isDateDisabled(fullDate),
      fullDate
    })
  }
  
  // Next month days
  const remainingDays = 42 - days.length
  for (let date = 1; date <= remainingDays; date++) {
    days.push({
      key: `next-${date}`,
      date,
      isOtherMonth: true,
      isSelected: false,
      isToday: false,
      isDisabled: false,
      fullDate: new Date(currentYear.value, currentMonth.value + 1, date)
    })
  }
  
  return days
})

const isDateDisabled = (date: Date): boolean => {
  if (props.minDate && date < new Date(props.minDate)) return true
  if (props.maxDate && date > new Date(props.maxDate)) return true
  return false
}

const selectDate = (day: any) => {
  if (day.isDisabled) return

  const date = day.fullDate
  const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  emit('update:modelValue', dateString)
  isOpen.value = false
}

const clearDate = () => {
  emit('update:modelValue', null)
}

const selectToday = () => {
  const today = new Date()
  if (!isDateDisabled(today)) {
    emit('update:modelValue', today.toISOString().split('T')[0])
    isOpen.value = false
  }
}

const previousMonth = () => {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

const previousYear = () => {
  currentYear.value--
}

const nextYear = () => {
  currentYear.value++
}

const selectMonth = (monthIndex: number) => {
  const monthString = `${currentYear.value}-${String(monthIndex).padStart(2, '0')}`
  if (monthString !== props.modelValue) {
    emit('update:modelValue', monthString)
  }
  isOpen.value = false
}

const isMonthSelected = (monthIndex: number): boolean => {
  if (!selectedDate.value) return false
  return selectedDate.value.getMonth() === monthIndex && 
         selectedDate.value.getFullYear() === currentYear.value
}

const isCurrentMonth = (monthIndex: number): boolean => {
  const today = new Date()
  return today.getMonth() === monthIndex && today.getFullYear() === currentYear.value
}

const isMonthDisabled = (monthIndex: number): boolean => {
  const date = new Date(currentYear.value, monthIndex, 1)
  if (props.minDate) {
    const minDate = new Date(props.minDate)
    if (date < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) return true
  }
  if (props.maxDate) {
    const maxDate = new Date(props.maxDate)
    if (date > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)) return true
  }
  return false
}
</script>

<style scoped>
.hal-date-picker {
  position: relative;
  width: 100%;
}



.hal-date-input:hover {
  border-color: var(--border-hover);
}

.hal-date-input-focused {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1);
}



.hal-date-field {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  cursor: pointer;
}





.hal-calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-4);
}

.hal-calendar-nav {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-2);
  border-radius: var(--radius-sm);
  transition: all 0.2s var(--ease-out);
}

.hal-calendar-nav:hover {
  background: var(--surface-hover);
  color: var(--text-primary);
}

.hal-calendar-title {
  font-weight: 600;
  color: var(--text-primary);
}

.hal-calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: var(--spacing-1);
  margin-bottom: var(--spacing-2);
}

.hal-calendar-weekday {
  text-align: center;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
  padding: var(--spacing-2);
}

.hal-calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5;
}

.hal-calendar-day {
  aspect-ratio: 1;
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  border-radius: var(--radius-sm);
  font-size: 0.875rem;
  transition: all 0.2s var(--ease-out);
  position: relative;
}

.hal-calendar-day:hover:not(:disabled) {
  background: var(--surface-hover);
}

.hal-calendar-day-other {
  color: var(--text-tertiary);
}

.hal-calendar-day-selected {
  background: var(--primary);
  color: white;
}

.hal-calendar-day-selected:hover {
  background: var(--primary-hover);
}

.hal-calendar-day-today::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  background: var(--primary);
  border-radius: 50%;
}

.hal-calendar-day-selected.hal-calendar-day-today::after {
  background: white;
}

.hal-calendar-day-disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.hal-calendar-actions {
  display: flex;
  justify-content: space-between;
  margin-top: var(--spacing-4);
  padding-top: var(--spacing-4);
  border-top: 1px solid var(--border);
}

/* Month picker styles */
.hal-calendar-months {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-2);
  padding: var(--spacing-2) 0;
}

.hal-calendar-month {
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 500;
  padding: var(--spacing-3) var(--spacing-2);
  transition: all 0.2s var(--ease-out);
}

.hal-calendar-month:hover:not(:disabled) {
  background: var(--surface-hover);
}

.hal-calendar-month-selected {
  background: var(--primary);
  color: white;
}

.hal-calendar-month-selected:hover {
  background: var(--primary-hover);
}

.hal-calendar-month-current {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.hal-calendar-month-disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* Theme-specific styles */
.theme-nexus .hal-date-input-focused {
  box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.2), 0 0 20px rgba(var(--primary-rgb), 0.2);
}

.theme-night .hal-calendar {
  background: var(--surface);
}

.theme-legacy .hal-calendar-day {
  border-radius: 0;
}
</style>
