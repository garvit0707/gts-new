<template>
  <v-autocomplete
    v-model="internalValue"
    :items="items"
    :label="label"
    :placeholder="placeholder"
    :multiple="multiple"
    :chips="chips"
    :closable-chips="chips"
    :clearable="clearable || showClearOption"
    :item-title="itemText"
    :item-value="itemValue"
    :hide-details="hideDetails"
    :disabled="disabled"
    :loading="loading"
    :search-input.sync="search"
    :menu-props="{ maxHeight: 400 }"
    variant="outlined"
    density="compact"
  >
    <template v-slot:prepend-item v-if="showSelectAll && multiple">
      <v-list-item
        ripple
        @click="toggleSelectAll"
      >
        <template v-slot:prepend>
          <v-checkbox-btn
            :indeterminate="someSelected && !allSelected"
            :model-value="allSelected"
          />
        </template>
        <v-list-item-title>Select All</v-list-item-title>
      </v-list-item>
      <v-divider class="mt-2"></v-divider>
    </template>

    <template v-slot:chip="{ item, props: chipProps }" v-if="chips && maxChips > 0">
      <v-chip
        v-if="getChipIndex(item.raw) < maxChips"
        v-bind="chipProps"
        closable
        size="small"
        @click:close="removeItem(item.raw)"
      >
        {{ getItemText(item.raw) }}
      </v-chip>
      <v-chip
        v-else-if="getChipIndex(item.raw) === maxChips"
        size="small"
      >
        +{{ internalValue.length - maxChips }} more
      </v-chip>
    </template>
  </v-autocomplete>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'

interface Props {
  modelValue?: any
  items: any[]
  label?: string
  placeholder?: string
  multiple?: boolean
  chips?: boolean
  maxChips?: number
  clearable?: boolean
  showClearOption?: boolean
  itemText?: string
  itemValue?: string
  hideDetails?: boolean
  disabled?: boolean
  loading?: boolean
  showSelectAll?: boolean
  selectAllByDefault?: boolean
  searchable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  items: () => [],
  label: '',
  placeholder: '',
  multiple: false,
  chips: false,
  maxChips: -1,
  clearable: false,
  showClearOption: false,
  itemText: 'title',
  itemValue: 'value',
  hideDetails: true,
  disabled: false,
  loading: false,
  showSelectAll: false,
  selectAllByDefault: false,
  searchable: true
})

const emit = defineEmits(['update:modelValue'])

const internalValue = ref<any>(props.multiple ? [] : null)
const search = ref('')

const allSelected = computed(() => {
  if (!props.multiple || !Array.isArray(internalValue.value)) return false
  return internalValue.value.length === props.items.length
})

const someSelected = computed(() => {
  if (!props.multiple || !Array.isArray(internalValue.value)) return false
  return internalValue.value.length > 0
})

const getItemText = (item: any): string => {
  if (typeof item === 'string') return item
  return item[props.itemText] || item.text || item.title || item.name || ''
}

const getItemValue = (item: any): any => {
  if (typeof item === 'string') return item
  return item[props.itemValue] || item.value || item.id || item
}

const getChipIndex = (item: any): number => {
  const value = getItemValue(item)
  return internalValue.value.findIndex((v: any) => v === value)
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    internalValue.value = []
  } else {
    internalValue.value = props.items.map(item => getItemValue(item))
  }
}

const removeItem = (item: any) => {
  const value = getItemValue(item)
  const index = internalValue.value.findIndex((v: any) => v === value)
  if (index > -1) {
    internalValue.value.splice(index, 1)
  }
}

// Watch for external value changes
watch(() => props.modelValue, (newVal) => {
  internalValue.value = newVal
}, { immediate: true })

// Watch for internal value changes and emit
watch(internalValue, (newVal) => {
  emit('update:modelValue', newVal)
}, { deep: true })

// Handle select all by default
onMounted(() => {
  if (props.selectAllByDefault && props.multiple && props.items.length > 0) {
    if (!internalValue.value || (Array.isArray(internalValue.value) && internalValue.value.length === 0)) {
      internalValue.value = props.items.map(item => getItemValue(item))
    }
  }
})
</script>