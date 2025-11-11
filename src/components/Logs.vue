<template>
  <div class="p-4 h-full bg-card">
    <Card class="p-3 mb-3 bg-background">
      <PageHeader :title="`Logs`" iconName="mdi-printer-pos-sync-outline" description="View, Export and Clear Logs">
        <div class="flex gap-2">
          <Button variant="default" size="default" @click.stop="clearLogs()" class="text-md leading-none"
            :disabled="logs.length === 0">
            <Icon name="mdi-close-circle-multiple-outline" size="16" class="mr-2" />
            Clear
          </Button>
          <Button variant="default" size="default" @click.stop="exportToCSV()" class="text-md leading-none"
            :disabled="logs.length === 0">
            <Icon name="mdi-export-variant" size="16" class="mr-2" />
            Export
          </Button>
        </div>
      </PageHeader>
    </Card>

    <DataTable :headers="headers" :items="sortedLogs" :paginated="true" :showHeader="false" :searchable="false"
      tableClass="bg-background" :selectable="false">
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import * as DBService from '~/utils/indexedDBService'
import DataTable from './ui/DataTable.vue'
import Card from './ui/Card.vue'
import PageHeader from './ui/PageHeader.vue'
import Button from './ui/Button.vue'
import Icon from './ui/Icon.vue'

// Props
interface Props {
  logs: Array<{
    timeStamp: string
    uid?: string
    message: string
  }>
}

const props = defineProps<Props>()

// Table headers
const headers = [
  {
    title: 'Time',
    key: 'timeStamp',
    width: '150px',
    format: (value: string) => formatTimestamp(value)
  },
  {
    title: 'UID',
    key: 'uid',
    width: '120px',
    format: (value: string) => value || '-'
  },
  {
    title: 'Message',
    key: 'message'
  }
]

// Computed
const sortedLogs = computed(() => {
  return [...props.logs].sort((a, b) => {
    return new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
  })
})

// Methods
const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp)
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}

const exportToCSV = () => {
  if (!props.logs || props.logs.length === 0) return

  const headers = ['Time', 'UID', 'Message']
  const rows = props.logs.map(log => [
    formatTimestamp(log.timeStamp),
    log.uid || '-',
    log.message
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `logs-${new Date().toISOString()}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const clearLogs = async () => {
  await DBService.clearStore()
  // Parent component will need to refresh logs
  window.location.reload()
}
</script>

<style scoped>

</style>
