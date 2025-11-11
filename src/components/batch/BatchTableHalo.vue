<template>
  <v-data-table
    :headers="headers"
    :items="applicants"
    density="compact"
    :items-per-page="50"
    :items-per-page-options="[25, 50, 100, -1]"
    class="batch-table-halo"
    fixed-header
    height="calc(100vh - 300px)"
  >
    <!-- Custom headers with compact styling -->
    <template v-slot:[`header.index`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>
    
    <template v-slot:[`header.refid`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>
    
    <template v-slot:[`header.UUID`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>
    
    <template v-slot:[`header.paid`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>
    
    <template v-slot:[`header.uid`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>
    
    <template v-slot:[`header.category`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>
    
    <template v-slot:[`header.isBatched`]="{ column }">
      <span class="compact-header">{{ column.title }}</span>
    </template>

    <!-- Custom cells -->
    <template v-slot:[`item.index`]="{ item }">
      <span class="text-caption">{{ item.index + 1 }}</span>
    </template>
    
    <template v-slot:[`item.refid`]="{ item }">
      <span class="text-body-2 font-weight-medium">{{ item.surname || '-' }}</span>
    </template>
    
    <template v-slot:[`item.UUID`]="{ item }">
      <span class="text-body-2">{{ item.givenname || '-' }}</span>
    </template>
    
    <template v-slot:[`item.paid`]="{ item }">
      <span class="text-caption font-mono">{{ item.passport || '-' }}</span>
    </template>
    
    <template v-slot:[`item.uid`]="{ item }">
      <div v-if="item.multiple && item.applicants?.length > 1" class="uid-selector">
        <v-select
          :model-value="item.uid"
          :items="item.uids"
          density="compact"
          variant="outlined"
          hide-details
          class="uid-select"
          @update:model-value="(val) => handleUidChange(item, val)"
        >
          <template v-slot:item="{ item: uid, props }">
            <v-list-item v-bind="props" density="compact">
              <v-list-item-title class="text-caption">{{ uid }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">
                {{ getApplicantInfo(item, uid) }}
              </v-list-item-subtitle>
            </v-list-item>
          </template>
        </v-select>
        <v-btn
          v-if="item.uid"
          icon
          size="x-small"
          variant="text"
          color="error"
          @click="clearUid(item)"
          class="ml-1"
        >
          <v-icon size="14">mdi-close</v-icon>
          <v-tooltip activator="parent" location="top">Clear selection</v-tooltip>
        </v-btn>
      </div>
      <div v-else class="d-flex align-center">
        <span class="text-caption font-mono">{{ item.uid || '-' }}</span>
        <v-icon 
          v-if="item.uids?.length > 1" 
          size="14" 
          class="ml-1"
          color="warning"
        >
          mdi-alert
        </v-icon>
      </div>
    </template>
    
    <template v-slot:[`item.category`]="{ item }">
      <v-chip 
        v-if="item.category"
        :color="getCategoryColor(item.category)"
        size="x-small"
        variant="tonal"
        class="category-chip"
      >
        {{ item.category }}
      </v-chip>
      <span v-else class="text-caption text-medium-emphasis">-</span>
    </template>
    
    <template v-slot:[`item.isBatched`]="{ item }">
      <v-icon 
        :color="item.isBatched ? 'success' : 'grey'"
        size="small"
      >
        {{ item.isBatched ? 'mdi-check-circle' : 'mdi-circle-outline' }}
      </v-icon>
    </template>

    <!-- Loading state -->
    <template v-slot:loading>
      <v-skeleton-loader
        v-for="i in 5"
        :key="i"
        type="table-row"
        class="my-1"
      />
    </template>

    <!-- No data state -->
    <template v-slot:no-data>
      <div class="text-center pa-4">
        <v-icon size="48" class="mb-2 text-medium-emphasis">
          mdi-table-off
        </v-icon>
        <p class="text-body-1 text-medium-emphasis">
          No applicants loaded
        </p>
        <p class="text-caption text-medium-emphasis">
          Upload a file to start processing
        </p>
      </div>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import { useHaloTheme } from '~/composables/useHaloTheme'

interface Applicant {
  surname: string
  givenname: string
  passport: string
  uid: string
  appointmentDate: string
  visaClass: string | null
  isBatched: boolean
  uids: string[]
  category: string | null
  applicants: any[]
  index: number
  applicant?: any
  multiple?: boolean
}

interface Props {
  applicants: Applicant[]
  headers: any[]
}

const props = defineProps<Props>()
const { themeColors } = useHaloTheme()

const emit = defineEmits<{
  'update-uid-selection': [oldUid: string, newUid: string, passport: string]
  'clear-uid-selection': [oldUid: string, newUid: string, passport: string]
}>()

const handleUidChange = (item: Applicant, newUid: string) => {
  if (item.uid && newUid) {
    emit('update-uid-selection', item.uid, newUid, item.passport)
  }
}

const clearUid = (item: Applicant) => {
  if (item.uid) {
    emit('clear-uid-selection', item.uid, '', item.passport)
  }
}

const getApplicantInfo = (item: Applicant, uid: string) => {
  const applicant = item.applicants?.find(a => a.UID__c === uid)
  if (applicant) {
    return `${applicant.FirstName} ${applicant.LastName}`
  }
  return ''
}

const getCategoryColor = (category: string) => {
  switch (category?.toLowerCase()) {
    case 'exact':
      return 'success'
    case 's/np':
    case 'passport':
      return 'info'
    case 'r/a':
      return 'warning'
    case 'r':
      return 'orange'
    case 'm':
      return 'purple'
    default:
      return 'grey'
  }
}
</script>

<style scoped lang="scss">
.batch-table-halo {
  :deep(.v-table__wrapper) {
    border: none;
  }
  
  :deep(.v-data-table__th) {
    background: v-bind('`rgba(${themeColors?.primary || "0,0,0"}, 0.04)`') !important;
    font-size: 0.75rem !important;
    font-weight: 600 !important;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 8px 12px !important;
    height: 32px !important;
  }
  
  :deep(.v-data-table__td) {
    padding: 8px 12px !important;
    height: 36px !important;
    font-size: 0.875rem;
  }
  
  :deep(tbody tr) {
    &:hover {
      background: v-bind('`rgba(${themeColors?.primary || "0,0,0"}, 0.04)`') !important;
    }
  }
}

.compact-header {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.uid-selector {
  display: flex;
  align-items: center;
  max-width: 200px;
  
  .uid-select {
    flex: 1;
    min-width: 120px;
    
    :deep(.v-input__control) {
      height: 24px;
    }
    
    :deep(.v-field__input) {
      padding: 0 8px;
      font-size: 0.75rem;
      min-height: 24px;
    }
  }
}

.category-chip {
  font-size: 0.625rem;
  height: 18px;
  
  :deep(.v-chip__content) {
    padding: 0 6px;
  }
}

.font-mono {
  font-family: 'Roboto Mono', monospace;
  font-size: 0.75rem;
}

// Theme-specific styles
.v-theme--haloDawn {
  .batch-table-halo :deep(.v-data-table__th) {
    background: rgba(25, 118, 210, 0.04) !important;
    color: #0D47A1;
  }
}

.v-theme--haloNight {
  .batch-table-halo :deep(.v-data-table__th) {
    background: rgba(144, 202, 249, 0.08) !important;
    color: #90CAF9;
  }
}

.v-theme--haloNexus {
  .batch-table-halo :deep(.v-data-table__th) {
    background: rgba(0, 137, 123, 0.04) !important;
    color: #00695C;
  }
}

.v-theme--haloLegacy {
  .batch-table-halo :deep(.v-data-table__th) {
    background: rgba(57, 73, 171, 0.04) !important;
    color: #283593;
  }
}
</style>