<template>
  <div id="pageTable" class="min-h-screen bg-background">
    <!-- Enhanced Data Table with HALO Design -->
    <DataTable
    :separate-header="true"
      title="Air Waybills"
      sub-title="Search and Track your Air Waybills"
      header-icon="mdi-airplane"
      :headers="complex.headers"
      :items="complex.items"
      :loading="loading"
      v-model:selected="complex.selected"
      selectable
      searchable
      search-history-key="awbs-search"
      search-placeholder="Enter AWB number (e.g., 1234567890) and click Search"
      loading-type="shimmer"
      :skeleton-rows="3"
      external-search
      item-key="hkey"
      :show-refresh-button="false"
      @search-submit="handleDataTableSearch"
      @search-clear="handleSearchClear"
      class="compact-table"
    >
      <!-- Stats Toolbar -->
      <template #stats="{ items }">
        <Chip size="small" variant="secondary" class="mr-2 leading-none text-accent-background ">
          <Icon name="mdi-database" size="12" class="mr-1" />
          {{ items.length }} {{ items.length === 1 ? 'record' : 'records' }}
        </Chip>
        <Chip v-if="lastSearch" size="small" variant="outline" class="mr-2 leading-none hover:text-accent-foreground">
          <Icon name="mdi-magnify" size="12" class="mr-1" />
          {{ lastSearch }}
        </Chip>
      </template>

      <!-- Custom Row Rendering with HaloCopyField -->
      <template #item="{ item, index, isSelected, toggleSelect }">
        <TableRow
          :class="[
            { 'bg-muted/30': isSelected },
            'hover:bg-muted/50 table-row-hover cursor-pointer'
          ]"
          @click="viewDetails(item)"
          :data-index="index"
          @contextmenu.prevent.stop="handleRowContextMenu($event, item, index)"
        >
          <TableCell class="compact-cell">
            <Checkbox
              :modelValue="isSelected"
              @update:modelValue="toggleSelect"
              @click.stop
              size="small"
              class=""
            />
          </TableCell>
          <TableCell class="compact-cell font-medium">
            {{ item.awb }}
          </TableCell>
          <TableCell class="compact-cell">
            <HaloCopyField
              :value="item.hkey"
              tooltip="Copy UUID"
              successMessage="UUID copied to clipboard"
            />
          </TableCell>
          <TableCell class="compact-cell">
            <span class="text-sm">{{ item.uid || "-" }}</span>
          </TableCell>
          <TableCell class="compact-cell">
            <Chip
              v-if="item.internal_code"
              size="small"
              variant="outline"
            >
              {{ item.internal_code }}
            </Chip>
            <span v-else class="text-muted-foreground">—</span>
          </TableCell>
          <TableCell class="compact-cell">
            <span v-if="item.createdAt" class="text-sm">
              {{ formatDate(item.createdAt) }}
            </span>
            <span v-else class="text-muted-foreground">—</span>
          </TableCell>
        </TableRow>
      </template>

      <!-- Loading slot -->
      <template #loading>
        <div class="p-8">
          <Skeleton type="table-row" class="mb-2" />
          <Skeleton type="table-row" class="mb-2" />
          <Skeleton type="table-row" />
        </div>
      </template>

      <!-- No data slot -->
      <template #no-data>
        <div class="text-center py-12">
          <Icon 
            name="mdi-airplane-search" 
            size="64" 
            class="text-muted-foreground mx-auto mb-4 opacity-20" 
          />
          <p class="text-lg font-medium mb-2">
            {{ hasSearched ? 'No AWB Found' : 'Search for AWB Records' }}
          </p>
          <p class="text-muted-foreground mb-4">
            {{ hasSearched 
              ? `No records found for AWB "${lastSearch}"` 
              : 'Enter an AWB number above to search' 
            }}
          </p>
          <Button
            v-if="hasSearched"
            variant="outline"
            size="sm"
            @click="clearSearch"
          >
            <Icon name="mdi-refresh" size="16" class="mr-2" />
            Clear Search
          </Button>
        </div>
      </template>
    </DataTable>

    <!-- Floating Action Button -->
    <HaloFloatingActions
      :actions="speedDialActions"
      :visible="false"
      @open="speedDialOpen = true"
      @close="speedDialOpen = false"
    />

    <!-- Context Menu -->
    <HaloContextMenu
      :show="showContextMenu"
      :x="x"
      :y="y"
      :actions="contextMenuActions"
      @close="showContextMenu = false"
    />

    <!-- Details Dialog -->
    <Dialog :open="detailsDialog" @close="detailsDialog = false">
      <Card class="w-full max-w-2xl">
        <div class="flex items-center justify-between p-4 border-b">
          <div class="flex items-center leading-none">
            <Icon name="mdi-airplane" size="20" class="mr-2 text-primary" />
            <h2 class="text-lg font-semibold text-accent-background">AWB Details</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            @click="detailsDialog = false"
            class="h-8 w-8 p-0"
          >
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>
        
        <div v-if="selectedItem" class="p-4">
          <div class="grid gap-4">
            <div class="grid grid-cols-3 gap-2 text-sm">
              <span class="font-medium text-muted-foreground">AWB Number:</span>
              <span class="col-span-2 font-mono text-accent-background">{{ selectedItem.awb }}</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-sm">
              <span class="font-medium text-muted-foreground">UUID:</span>
              <div class="col-span-2 text-accent-background">
                <HaloCopyField
                  :value="selectedItem.hkey"
                  tooltip="Copy UUID"
                  successMessage="UUID copied to clipboard"
                  variant="inline"
                />
              </div>
            </div>
            <div class="grid grid-cols-3 gap-2 text-sm">
              <span class="font-medium text-muted-foreground">CGI UID:</span>
              <span class="col-span-2 text-accent-background">{{ selectedItem.uid || 'N/A' }}</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-sm">
              <span class="font-medium text-muted-foreground">Product Code:</span>
              <span class="col-span-2 ">
                <Chip
                  v-if="selectedItem.internal_code"
                  size="small"
                  variant="outline"
                  class="text-accent-background hover:text-accent-foreground "
                >
                  {{ selectedItem.internal_code }}
                </Chip>
                <span v-else>N/A</span>
              </span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-sm">
              <span class="font-medium text-muted-foreground">Created Date:</span>
              <span class="col-span-2 text-accent-background">
                {{ formatDate(selectedItem.createdAt) || 'N/A' }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 p-4 border-t">
          <Button
            variant="ghost"
            size="sm"
            @click="detailsDialog = false"
          >
            Close
          </Button>
          <Button
            variant="default"
            size="sm"
            @click="exportSingleRecord"
          >
            <Icon name="mdi-download" size="16" class="mr-2" />
            Export
          </Button>
        </div>
      </Card>
    </Dialog>

    <!-- Snackbar -->
    <Snackbar
      v-model="snackbar"
      :message="snackbar_message"
      :color="snackbar_color"
      :timeout="timeout"
      location="bottom-right"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useUtilApi } from '~/composables/api/useUtilApi';
import { useToast } from '~/composables/useToast';

// Components are auto-imported by Nuxt from ~/components/ui/

// Define page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
});

// Composables
const { doAwbLookup } = useUtilApi();
const { showToast } = useToast();

// State
const search = ref('');
const loading = ref(false);
const hasSearched = ref(false);
const lastSearch = ref('');
const speedDialOpen = ref(false);
const detailsDialog = ref(false);
const selectedItem = ref<any>(null);
const showContextMenu = ref(false);
const x = ref(0);
const y = ref(0);
const contextMenuItem = ref<any>(null);

// Snackbar state
const snackbar = ref(false);
const snackbar_message = ref('');
const snackbar_color = ref<'success' | 'error' | 'warning' | 'info'>('success');
const timeout = ref(10000);

const complex = ref({
  selected: [] as any[],
  headers: [
    { title: 'AWB', key: 'awb', width: '140px' },
    { title: 'UUID', key: 'hkey', width: '200px' },
    { title: 'CGI UID', key: 'uid', width: '120px' },
    { title: 'Product Code', key: 'internal_code', width: '120px' },
    { title: 'Created At', key: 'createdAt', width: '150px' }
  ],
  items: [] as any[],
});

// Computed properties
const speedDialActions = computed(() => [
  {
    icon: 'mdi-refresh',
    title: 'Refresh Search',
    color: 'primary',
    handler: doMySearch,
    enabled: !!lastSearch.value,
  },
  {
    icon: 'mdi-plus',
    title: 'New AWB',
    color: 'success',
    handler: setupNewAWB,
    enabled: true,
  },
  {
    icon: 'mdi-download',
    title: 'Export Data',
    color: 'info',
    handler: exportData,
    enabled: complex.value.items.length > 0,
  },
  {
    icon: 'mdi-history',
    title: 'Search History',
    color: 'secondary',
    handler: showHistory,
    enabled: true,
  },
]);

const contextMenuActions = computed(() => [
  {
    icon: 'mdi-eye',
    title: 'View Details',
    color: 'primary',
    handler: () => viewDetails(contextMenuItem.value),
    enabled: true,
  },
  {
    icon: 'mdi-content-copy',
    title: 'Copy AWB',
    color: 'secondary',
    handler: () => copyAwbToClipboard(contextMenuItem.value?.awb),
    enabled: !!contextMenuItem.value?.awb,
  },
  {
    icon: 'mdi-download',
    title: 'Export Record',
    color: 'info',
    handler: exportSingleRecord,
    enabled: true,
  },
]);

// Methods
const handleDataTableSearch = (query: string) => {
  search.value = query;
  doMySearch();
};

const handleSearchClear = () => {
  // Use existing clearSearch method
  clearSearch();
};

const doMySearch = async () => {
  const val = search.value?.trim();
  
  if (!val) {
    snackbar_message.value = 'Please enter an AWB number to search';
    snackbar_color.value = 'warning';
    snackbar.value = true;
    return;
  }

  loading.value = true;
  hasSearched.value = true;
  lastSearch.value = val;
  complex.value.items = [];

  try {
    const response = await doAwbLookup(val);
    if (response.data.Item) {
      complex.value.items = [response.data.Item];
      
      snackbar_message.value = 'AWB record found successfully';
      snackbar_color.value = 'success';
      snackbar.value = true;
    } else {
      snackbar_message.value = `No AWB found for "${val}"`;
      snackbar_color.value = 'warning';
      snackbar.value = true;
    }
  } catch (error) {
    console.error('Error searching AWB:', error);
    snackbar_message.value = 'Error searching for AWB record';
    snackbar_color.value = 'error';
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

const clearSearch = () => {
  search.value = '';
  complex.value.items = [];
  hasSearched.value = false;
  lastSearch.value = '';
};

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return dateString;
  }
};

const viewDetails = (item: any) => {
  selectedItem.value = item;
  detailsDialog.value = true;
  showContextMenu.value = false;
};

const handleRowContextMenu = (e: MouseEvent, item: any, index: number) => {
  e.preventDefault();
  e.stopImmediatePropagation();

  contextMenuItem.value = item;
  x.value = e.clientX;
  y.value = e.clientY;
  showContextMenu.value = true;
};

const copyAwbToClipboard = async (awb: string) => {
  if (!awb) return;
  
  try {
    await navigator.clipboard.writeText(awb);
    showToast('AWB copied to clipboard', 'success');
  } catch (error) {
    console.error('Failed to copy AWB:', error);
    showToast('Failed to copy AWB', 'error');
  }
  showContextMenu.value = false;
};

const exportData = () => {
  if (complex.value.items.length === 0) {
    snackbar_message.value = 'No data to export';
    snackbar_color.value = 'warning';
    snackbar.value = true;
    return;
  }
  
  exportRecords(complex.value.items);
};

const exportSingleRecord = () => {
  if (!selectedItem.value) return;
  
  exportRecords([selectedItem.value]);
  detailsDialog.value = false;
};

const exportRecords = (records: any[]) => {
  // Convert data to CSV
  const headers = ['AWB', 'UUID', 'CGI UID', 'Product Code', 'Created At'];
  const rows = records.map(item => [
    item.awb || '',
    item.hkey || '',
    item.uid || '',
    item.internal_code || '',
    item.createdAt || ''
  ]);
  
  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  // Download CSV
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `awb_export_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);

  snackbar_message.value = `Exported ${records.length} record${records.length > 1 ? 's' : ''}`;
  snackbar_color.value = 'success';
  snackbar.value = true;
};

const setupNewAWB = () => {
  speedDialOpen.value = false;
  // TODO: Implement new AWB setup
  snackbar_message.value = 'New AWB setup - Feature coming soon';
  snackbar_color.value = 'info';
  snackbar.value = true;
};

const showHistory = () => {
  speedDialOpen.value = false;
  // TODO: Implement search history
  snackbar_message.value = 'Search history - Feature coming soon';
  snackbar_color.value = 'info';
  snackbar.value = true;
};

// Close context menu when clicking outside
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (!target.closest('.floating-actions') && !target.closest('[data-context-menu]')) {
    showContextMenu.value = false;
  }
};

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
#pageTable {
  min-height: calc(100vh - 64px);
}

/* Compact Cell Styles */
.compact-cell {
  padding: 8px 8px !important;
  height: 40px !important;
}

/* Action Button Styles */
.action-btn {
  opacity: 1;
  transition: none;
}

/* Table Row Hover */
.table-row-hover {
  transition: all 0.2s ease;
}

.table-row-hover:hover {
  transform: translateX(1px);
}

.table-row-hover:hover .action-btn {
  opacity: 1;
}

/* Fix for mobile responsiveness */
@media (max-width: 640px) {
  .compact-cell {
    padding: 6px 8px !important;
    font-size: 0.875rem;
  }
}
</style>
