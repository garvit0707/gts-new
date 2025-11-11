<template>
  <BaseDataTable
    v-bind="$attrs"
    :data="applications"
    :columns="columns"
    :loading="loading"
    selectable
    expandable
    searchable
    :external-search="true"
    :item-key="'hkey'"
    @search="$emit('search', $event)"
    @row-click="$emit('row-click', $event)"
    @row-context-menu="$emit('row-context-menu', $event)"
  >
    <!-- Pass through all slots -->
    <template v-for="(_, slot) in $slots" v-slot:[slot]="scope">
      <slot :name="slot" v-bind="scope" />
    </template>

    <!-- Default column renderers if not overridden -->
    <template #item.hkey="{ value }" v-if="!$slots['item.hkey']">
      <HaloCopyField
        :value="value"
        tooltip="Copy UUID"
        successMessage="UUID copied to clipboard"
      />
    </template>

    <template #item.paid="{ item }" v-if="!$slots['item.paid']">
      <StatusBadge :status="getPaymentStatus(item)" />
    </template>

    <template #item.trackingNumber="{ value }" v-if="!$slots['item.trackingNumber']">
      <span :class="value ? 'font-medium' : 'text-muted-foreground'">
        {{ value || "-" }}
      </span>
    </template>

    <template #item.created="{ value }" v-if="!$slots['item.created']">
      {{ formatDate(value) }}
    </template>

    <!-- Default actions if not overridden -->
    <template #actions="{ item }" v-if="!$slots.actions">
      <div class="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          @click.stop="$emit('print', item)"
          class="h-7 w-7 p-0"
        >
          <Icon name="mdi-printer" size="14" />
          <Tooltip content="Print label" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          @click.stop="$emit('edit', item)"
          class="h-7 w-7 p-0"
        >
          <Icon name="mdi-pencil" size="14" />
          <Tooltip content="Edit" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          @click.stop="$emit('delete', item)"
          class="h-7 w-7 p-0"
        >
          <Icon name="mdi-delete" size="14" class="text-destructive" />
          <Tooltip content="Delete" />
        </Button>
      </div>
    </template>

    <!-- Default expansion content if not overridden -->
    <template #expansion="{ item }" v-if="!$slots.expansion">
      <ApplicationDetails :application="item" />
    </template>

    <!-- Default stats if not overridden -->
    <template #stats="{ items }" v-if="!$slots.stats">
      <ApplicationStats :items="items" />
    </template>
  </BaseDataTable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseDataTable from '~/components/base/BaseDataTable.vue'
import HaloCopyField from '~/components/ui/HaloCopyField.vue'
import StatusBadge from '~/components/ui/StatusBadge.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Tooltip from '~/components/ui/Tooltip.vue'
import ApplicationDetails from './ApplicationDetails.vue'
import ApplicationStats from './ApplicationStats.vue'
import { DateTime } from 'luxon'

// Props
const props = withDefaults(defineProps<{
  applications: any[]
  loading?: boolean
  customColumns?: any[]
}>(), {
  applications: () => [],
  loading: false,
  customColumns: () => []
})

// Emits
defineEmits<{
  'search': [query: string]
  'row-click': [item: any, index: number]
  'row-context-menu': [event: MouseEvent, item: any, index: number]
  'print': [item: any]
  'edit': [item: any]
  'delete': [item: any]
}>()

// Default columns configuration
const defaultColumns = [
  { key: 'refid', title: 'CGI UID', sortable: true },
  { key: 'hkey', title: 'UUID', sortable: true, width: '300px' },
  { key: 'paid', title: 'Status', sortable: true },
  { key: 'trackingNumber', title: 'Tracking', sortable: true },
  { key: 'created', title: 'Created', sortable: true }
]

// Computed
const columns = computed(() => {
  return props.customColumns.length > 0 ? props.customColumns : defaultColumns
})

// Methods
function getPaymentStatus(item: any): string {
  if (item.refunded) return 'refunded'
  if (item.paid) return 'paid'
  return 'pending'
}

function formatDate(date: string): string {
  if (!date) return '-'
  return DateTime.fromISO(date).toFormat('MMM dd, yyyy')
}
</script>