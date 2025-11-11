<template>
  <BaseDataTable
    v-bind="$attrs"
    :data="billingRecords"
    :columns="columns"
    :loading="loading"
    :title="title"
    :header-icon="'mdi-credit-card'"
    @refresh="$emit('refresh')"
  >
    <!-- Pass through all slots -->
    <template v-for="(_, slot) in $slots" v-slot:[slot]="scope">
      <slot :name="slot" v-bind="scope" />
    </template>

    <!-- Default column renderers -->
    <template #item.rkey="{ value }" v-if="!$slots['item.rkey']">
      <div class="flex items-center gap-2">
        <div class="h-2 w-2 rounded-full" :class="getDayIndicatorClass(value)"></div>
        <span class="font-medium text-foreground">{{ formatDay(value) }}</span>
      </div>
    </template>

    <template #item.product="{ value }" v-if="!$slots['item.product']">
      <ProductBadge :product="value" />
    </template>

    <template #item.totalCount="{ value }" v-if="!$slots['item.totalCount']">
      <div class="text-right">
        <span class="font-bold text-lg">{{ formatNumber(value) }}</span>
      </div>
    </template>

    <template #item.amount="{ value }" v-if="!$slots['item.amount']">
      <CurrencyDisplay :amount="value" :currency="currency" />
    </template>

    <!-- Default stats -->
    <template #stats="{ items }" v-if="!$slots.stats">
      <BillingStats :items="items" :month="month" />
    </template>

    <!-- Default empty state -->
    <template #empty v-if="!$slots.empty">
      <div class="text-center py-12">
        <Icon name="mdi-receipt-text-outline" size="48" class="text-muted-foreground mx-auto mb-4" />
        <p class="text-muted-foreground mb-4">
          {{ emptyMessage || 'No billing records found for selected criteria' }}
        </p>
        <Button variant="outline" size="sm" @click="$emit('refresh')">
          Try Again
        </Button>
      </div>
    </template>
  </BaseDataTable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DateTime } from 'luxon'
import BaseDataTable from '~/components/base/BaseDataTable.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import ProductBadge from '~/components/ui/ProductBadge.vue'
import CurrencyDisplay from '~/components/ui/CurrencyDisplay.vue'
import BillingStats from './BillingStats.vue'

// Props
const props = withDefaults(defineProps<{
  billingRecords: any[]
  loading?: boolean
  month?: string
  currency?: string
  customColumns?: any[]
  title?: string
  emptyMessage?: string
}>(), {
  billingRecords: () => [],
  loading: false,
  currency: 'USD',
  customColumns: () => []
})

// Emits
defineEmits<{
  'refresh': []
}>()

// Default columns
const defaultColumns = [
  { key: 'rkey', title: 'Day', sortable: true, width: '150px' },
  { key: 'product', title: 'Product', sortable: true },
  { key: 'totalCount', title: 'Count', sortable: true, align: 'right' as const },
  { key: 'amount', title: 'Amount', sortable: true, align: 'right' as const }
]

// Computed
const columns = computed(() => {
  return props.customColumns.length > 0 ? props.customColumns : defaultColumns
})

const title = computed(() => {
  if (props.title) return props.title
  if (props.month) {
    return `Billing Records - ${DateTime.fromISO(props.month).toFormat('MMMM yyyy')}`
  }
  return 'Billing Records'
})

// Methods
function formatDay(day: string): string {
  if (!day) return '-'
  // Assuming day is in format 'YYYY-MM-DD' or just 'DD'
  const dayNum = day.split('-').pop()
  return `Day ${dayNum}`
}

function getDayIndicatorClass(day: string): string {
  const dayNum = parseInt(day.split('-').pop() || '0')
  if (dayNum <= 10) return 'bg-green-500'
  if (dayNum <= 20) return 'bg-blue-500'
  return 'bg-purple-500'
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value)
}
</script>