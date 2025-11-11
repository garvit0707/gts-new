<template>
  <div id="pageTable" class="min-h-screen bg-background">
    <!-- Enhanced Data Table with HALO Design -->
    <DataTable :separate-header="true" :show-header="true" title="Applications"
      sub-title="Search and manage applications" header-icon="mdi-apps" :headers="complex.headers"
      :items="filteredItems" :loading="loading" v-model:selected="complex.selected" selectable expandable searchable
      search-history-key="applications-search"
      search-placeholder="Enter UID (e.g., 12345678), Email, or UUID and click Search" loading-type="shimmer"
      :skeleton-rows="6" external-search item-key="hkey" :show-refresh-button="true"
      @search-submit="handleDataTableSearch" @search-clear="handleSearchClear" class="compact-table">
      <!-- Advanced Filters Slot -->
      <template #filters>
        <div class="px-4 pb-4">
          <div class="flex items-center gap-4">
            <Checkbox v-model="paid" label="Show Paid Only" class="compact-checkbox" />
            <div v-if="printers.length > 0" class="flex items-center gap-4">
              <Checkbox v-model="jspmStatus" label="JSPM Status" class="compact-checkbox" />
              <Select v-model="selectedPrinter" :options="printers" placeholder="Select Printer" class="w-48" />
            </div>
          </div>
        </div>
      </template>

      <!-- Stats Toolbar -->
      <template #stats="{ items }" class="flex items-center justify-end">
        <Chip size="small" variant="secondary"
          class="mr-2 leading-none bg-green-500 hover:bg-green-700 rounded text-accent-foreground">
          <Icon name="mdi-check-circle" size="12" class="mr-1" />
          {{items.filter((i) => i.paid).length}} paid
        </Chip>
        <Chip size="small" variant="secondary"
          class="mr-2 leading-none bg-blue-500 hover:bg-blue-700 rounded text-accent-foreground">
          <Icon name="mdi-package-variant" size="12" class="mr-1" />
          {{items.filter((i) => i.trackingNumber).length}} shipped
        </Chip>
        <Chip size="small" variant="secondary"
          class="mr-2 leading-none bg-amber-500 hover:bg-amber-700 rounded text-accent-foreground">
          <Icon name="mdi-cash-refund" size="12" class="mr-1" />
          {{items.filter((i) => i.refunded).length}} refunded
        </Chip>
      </template>

      <!-- Custom Row Rendering with HaloCopyField -->
      <template #item="{ item, index, isSelected, toggleSelect, isExpanded, toggleExpansion }">
        <TableRow :class="[
            { 'bg-muted/30': isSelected },
            'hover:bg-muted/50 table-row-hover cursor-pointer'
          ]" @click="handleRowClick(item, index, toggleExpansion)" :data-index="index"
          @contextmenu.prevent.stop="handleRowContextMenu($event, item, index)">
          <TableCell class="compact-cell">
            <Checkbox :modelValue="isSelected" @update:modelValue="toggleSelect" @click.stop size="small" />
          </TableCell>
          <TableCell class="compact-cell">
            <div class="flex items-center">
              <Icon :name="'mdi-chevron-right'" size="16"
                class="mr-2 ml-[-4  px] text-muted-foreground transition-transform duration-200"
                :class="{ 'rotate-90': isExpanded }" />
              {{ item.refid }}
            </div>
          </TableCell>
          <TableCell class="compact-cell">
            <HaloCopyField :value="item.hkey" tooltip="Copy UUID" successMessage="UUID copied to clipboard" />
          </TableCell>
          <TableCell class="compact-cell">
            <Chip :variant="
                item.paid ? 'success' : item.refunded ? 'warning' : 'default'
              " size="small">
              {{ paidStr(item) }}
            </Chip>
          </TableCell>
          <TableCell class="compact-cell">{{ item.trackingNumber || "-" }}</TableCell>
          <TableCell class="compact-cell">{{ createdAtFulfilledAt(item) }}</TableCell>
          <TableCell class="compact-cell">
            <Button variant="ghost" size="sm" @click.stop="deleteMe(item)"
              class="action-btn h-auto p-1 leading-[1.1rem]">
              <Icon name="mdi-delete" size="16" class="" />
              <Tooltip content="Delete record" />
            </Button>
          </TableCell>
        </TableRow>
      </template>

      <!-- Row Expansion Content -->
      <template #expansion="{ item, index, expanded }">
        <Order v-if="item.address" :row="item" :admin="true" />
        <pre v-else class="text-xs overflow-x-auto">{{
          JSON.stringify(item, null, 2)
        }}</pre>
      </template>

      <!-- Loading slot -->
      <template #loading>
        <div class="p-8">
          <Skeleton type="table-row" class="mb-2" />
          <Skeleton type="table-row" class="mb-2" />
          <Skeleton type="table-row" class="mb-2" />
          <Skeleton type="table-row" class="mb-2" />
          <Skeleton type="table-row" />
        </div>
      </template>

      <!-- No data slot -->
      <template #no-data>
        <div class="text-center py-8">
          <Icon name="mdi-magnify" size="48" class="text-muted-foreground mx-auto mb-2" />
          <p class="text-muted-foreground mb-4">No applications found</p>
          <Button variant="outline" size="sm" @click="doMySearch">
            Try Again
          </Button>
        </div>
      </template>
    </DataTable>

    <!-- Applicant Banner -->
    <Card v-if="applicant" class="mt-4">
      <div class="p-3 flex items-center">
        <Icon name="mdi-account" size="16" class="mr-2" />
        <span class="text-sm">
          Applicant UID: <strong>{{ applicant.UID__c }}</strong>
        </span>
      </div>
    </Card>

    <!-- Floating Action Button -->
    <HaloFloatingActions :actions="speedDialActions" @open="speedDialOpen = true" @close="speedDialOpen = false" />

    <!-- Context Menu -->
    <HaloContextMenu :show="showContextMenu" :x="x" :y="y" :actions="contextMenuActions"
      @close="showContextMenu = false" />

    <!-- Snackbar -->
    <Snackbar v-model="snackbar" :message="snackbar_message" :color="snackbar_color" :timeout="timeout"
      location="bottom-right" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, nextTick, computed, defineAsyncComponent } from "vue";
import { useAuthStore } from "~/stores/auth";
import {
  useInvoicingApi,
  useUtilApi,
  useSearchApi,
  useAtlasApi,
} from "~/composables/api";
// Lazy load Order component for better performance
const Order = defineAsyncComponent(() => import("~/components/widgets/Order.vue"));
import { usePrintManager } from "~/composables/usePrintManager";
import { useToast } from "~/composables/useToast";

// Components are auto-imported by Nuxt from ~/components/ui/

// Define page meta
definePageMeta({
  layout: "dashboard",
  // middleware: "auth", // Temporarily disabled for testing
});

// Composables
const auth = useAuthStore();
const { doCreatePayment, doSendReceipt, doRefund, doFindLabel } =
  useInvoicingApi();
const { doForceRelationship, doUpdate, doDelete } = useUtilApi();
const { doSearch } = useSearchApi();
const { doSearchInAtlas } = useAtlasApi();
const { jspmStatus, printers, selectedPrinter, printALabel } =
  usePrintManager();
const { showToast } = useToast();

// State
const snackbar = ref(false);
const snackbar_message = ref("");
const snackbar_color = ref<"success" | "error" | "warning" | "info">("success");
const timeout = ref(10000);
const expansion = ref(true);
const applicant = ref(null);
const paid = ref(true);
const search = ref("");
const search_fields = ref([
  { label: "UID", value: "uid" },
  { label: "UUID v4", value: "uuidv4" },
  { label: "Email", value: "email" }
]);
const selectedSearchField = ref("uid");
const showContextMenu = ref(false);
const x = ref(0);
const y = ref(0);
const loading = ref(false);
const speedDialOpen = ref(false);

const complex = ref({
  selected: [] as any[],
  headers: [
    { title: "CGI UID", key: "refid" },
    { title: "UUID", key: "hkey" },
    { title: "Paid", key: "paid" },
    { title: "Tracking Number", key: "trackingNumber" },
    { title: "Created At", key: "created" },
    { title: "Action", key: "", sortable: false },
  ],
  items: [] as any[],
  allItems: [] as any[], // Store all items before filtering
});

// Computed property to filter items based on paid checkbox
const filteredItems = computed(() => {
  if (!paid.value) {
    return complex.value.allItems;
  }
  
  return complex.value.allItems.filter(item => 
    item.paid || item.refunded || item.trackingNumber
  );
});

const itemsPerPageOptions = ref([10, 25, 50, { value: -1, title: "All" }]);

watch(loading, (newValue) => {
  console.log(newValue)
});

// Computed
const speedDialActions = computed(() => [
  {
    icon: "mdi-refresh",
    title: "Refresh",
    color: "primary",
    handler: doMySearch,
    enabled: true,
  },
  {
    icon: "mdi-receipt",
    title: "Send Receipt",
    color: "info",
    handler: sendReceipt,
    enabled: complex.value.selected.length > 0,
  },
  {
    icon: "mdi-printer",
    title: "Print Label",
    color: "success",
    handler: printLabel,
    enabled: complex.value.selected.length > 0 && printers.value.length > 0,
  },
  {
    icon: "mdi-cash-refund",
    title: "Refund Payment",
    color: "warning",
    handler: refundPayment,
    enabled: complex.value.selected.length > 0,
  },
]);

const contextMenuActions = computed(() => [
  {
    icon: "mdi-refresh",
    title: "Reset",
    color: "primary",
    handler: resetRecord,
    enabled: true,
  },
  {
    icon: "mdi-swap-horizontal",
    title: "Change to Redirect",
    color: "info",
    handler: changeToRedirect,
    enabled: complex.value.selected.length === 2,
  },
  {
    icon: "mdi-receipt",
    title: "Send Receipt",
    color: "success",
    handler: sendReceipt,
    enabled: true,
  },
  {
    icon: "mdi-cash-refund",
    title: "Refund Payment",
    color: "warning",
    handler: refundPayment,
    enabled: true,
  },
  {
    icon: "mdi-printer",
    title: "Print Label",
    color: "primary",
    handler: printLabel,
    enabled: printers.value.length > 0,
  },
  ...(hasPermission()
    ? [
        {
          icon: "mdi-currency-usd",
          title: "Override Payment",
          color: "error",
          handler: override,
          enabled: true,
        },
        {
          icon: "mdi-link-variant",
          title: "Force Relationship",
          color: "error",
          handler: forceRelationships,
          enabled: true,
        },
      ]
    : []),
]);

// Debounce helper
let searchTimeout: NodeJS.Timeout;
const debounceSearch = (callback: () => void, delay = 300) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(callback, delay);
};

// Watchers with debouncing
watch(search, (val) => {
  debounceSearch(() => {
    // automatically figure out what our data is
    const trimmedVal = val?.trim() || '';
    
    if (trimmedVal.includes("@")) {
      // Email pattern detected
      selectedSearchField.value = "email";
    } else if (trimmedVal.includes("-") && trimmedVal.length > 20) {
      // UUID pattern detected (contains dashes and is long)
      selectedSearchField.value = "uuidv4";
    } else if (/^\d{8,9}$/.test(trimmedVal)) {
      // 8 or 9 digit number - UID pattern
      selectedSearchField.value = "uid";
    } else if (trimmedVal.length === 8 && /^\d+$/.test(trimmedVal)) {
      // Exactly 8 digits - UID
      selectedSearchField.value = "uid";
    }
    // If none of the above patterns match, keep current selection
  });
});

// Methods
const override = () => {
  // Use either first selected item or the right-clicked item
  const element = complex.value.selected.length > 0 
    ? complex.value.selected[0] 
    : contextMenuItem.value;
    
  if (!element) {
    snackbar_message.value = 'No item selected for override.';
    snackbar_color.value = 'warning';
    snackbar.value = true;
    return;
  }
  
  if (confirm(`Are you sure you want to override this payment?`)) {
    doCreatePayment(element.hkey).then((response) => {
      console.log(response);

      if (response.data.status === "failed") {
        snackbar_message.value = `Error creating payment.`;
        snackbar_color.value = "error";
        snackbar.value = true;
      } else {
        snackbar_message.value = `Payment has been created.`;
        snackbar_color.value = "success";
        snackbar.value = true;
      }
    });
  }
};

const forceRelationships = () => {
  // Use either first selected item or the right-clicked item
  const element = complex.value.selected.length > 0 
    ? complex.value.selected[0] 
    : contextMenuItem.value;
    
  if (!element) {
    snackbar_message.value = 'No item selected for force relationship.';
    snackbar_color.value = 'warning';
    snackbar.value = true;
    return;
  }
  
  if (confirm(`Are you sure you want to force the relationship?`)) {
    doForceRelationship(element.hkey).then((response) => {
      console.log(response);

      if (response.data.status === "failed") {
        snackbar_message.value = `Error updating relationships.`;
        snackbar_color.value = "error";
        snackbar.value = true;
      } else {
        snackbar_message.value = `Relationships have been updated.`;
        snackbar_color.value = "success";
        snackbar.value = true;
      }
    });
  }
};

const hasPermission = () => {
  // check the override_payment role
  const groups = auth.user?.["cognito:groups"] || [];
  return groups.includes("override_payment");
};

const sendReceipt = () => {
  // Use either selected items or the right-clicked item
  const itemsToProcess = complex.value.selected.length > 0 
    ? complex.value.selected 
    : contextMenuItem.value ? [contextMenuItem.value] : [];
    
  itemsToProcess.forEach((element) => {
    doSendReceipt(element.hkey).then((response) => {
      console.log(response);

      if (response.data.status === "failed") {
        snackbar_message.value = `Receipt could not be sent.`;
        snackbar_color.value = "error";
        snackbar.value = true;
      } else {
        snackbar_message.value = `Receipt has been sent.`;
        snackbar_color.value = "success";
        snackbar.value = true;
      }
    });
  });
};

const refundPayment = () => {
  // Use either selected items or the right-clicked item
  const itemsToProcess = complex.value.selected.length > 0 
    ? complex.value.selected 
    : contextMenuItem.value ? [contextMenuItem.value] : [];
    
  itemsToProcess.forEach((element) => {
    doRefund(element.hkey).then((response) => {
      console.log(response);
      let body = response.data.body;

      // manual refund is json already
      try {
        body = JSON.parse(response.data.body);
      } catch (error) {
        //do nothing
      }

      if (body.status === "failed") {
        snackbar_message.value = `Refund could not be completed.`;
        snackbar_color.value = "error";
        snackbar.value = true;
      } else {
        snackbar_message.value = `Refund has been processed.`;
        snackbar_color.value = "success";
        snackbar.value = true;

        // refresh our display
        doMySearch();
      }
    });
  });
};

const printLabel = () => {
  // Use either selected items or the right-clicked item
  const itemsToProcess = complex.value.selected.length > 0 
    ? complex.value.selected 
    : contextMenuItem.value ? [contextMenuItem.value] : [];
    
  itemsToProcess.forEach((element) => {
    doFindLabel(element.hkey).then((response) => {
      console.log(response);

      if (response.data.labelBase64) {
        snackbar_message.value = `Printing Label Now`;
        snackbar_color.value = "success";
        snackbar.value = true;

        printALabel(response.data.labelBase64, response.data.labelFormat);
      } else {
        snackbar_message.value = `Label could not be found`;
        snackbar_color.value = "error";
        snackbar.value = true;
      }
    });
  });
};

const resetRecord = () => {
  // Use either selected items or the right-clicked item
  const itemsToReset = complex.value.selected.length > 0 
    ? complex.value.selected 
    : contextMenuItem.value ? [contextMenuItem.value] : [];
    
  console.log('Resetting items:', itemsToReset);
  
  itemsToReset.forEach((element) => {
    element.hasBeenReset = true;
    element.fulfilled = false;
    element.fulfilledAt = null;
    element.cart.quantity_fulfilled = 0;
    element.quantity_fulfilled = 0;

    console.log('Calling doUpdate for:', element.hkey);
    doUpdate(element).then((response) => {
      console.log('Reset API response:', response);
      snackbar_message.value = 'Record has been reset.';
      snackbar_color.value = 'success';
      snackbar.value = true;
    }).catch((error) => {
      console.error('Reset API error:', error);
      snackbar_message.value = 'Failed to reset record.';
      snackbar_color.value = 'error';
      snackbar.value = true;
    });
  });
};

const changeToRedirect = () => {
  let withAWB = null;
  let withoutAWB = null;

  complex.value.selected.forEach((element) => {
    if (element.trackingNumber) {
      withAWB = element;
    } else {
      withoutAWB = element;
    }
  });

  if (withAWB && withoutAWB) {
    // only two required fields
    withoutAWB.cart.originalAWB = withAWB.trackingNumber;
    withoutAWB.cart.isShipmentRedirect = true;
    console.log(withoutAWB);

    return doUpdate(withoutAWB);
  }
};


const handleRowClick = (item: any, index: number, toggleExpansion: Function) => {
  // Only toggle expansion, don't affect selection
  toggleExpansion();
};


const handleDataTableSearch = (query: string) => {
  // Update the search value and trigger search
  search.value = query;
  doMySearch();
};

const handleSearchClear = () => {
  // Clear search value and table data
  search.value = '';
  complex.value.items = [];
  complex.value.allItems = [];
  applicant.value = null;
};

// Store the context menu target item
const contextMenuItem = ref(null);

const handleRowContextMenu = (e: MouseEvent, item: any, index: number) => {
  console.log('Context menu triggered:', e, item, index);
  
  e.preventDefault();
  e.stopImmediatePropagation();

  // Store the right-clicked item for context menu actions
  contextMenuItem.value = item;
  
  // Set position and show context menu
  x.value = e.clientX;
  y.value = e.clientY;
  showContextMenu.value = true;
  
  console.log('Context menu visible at:', x.value, y.value);
};

const deleteMe = (item: any) => {
  if (
    confirm(`Are you sure you want to delete the ${item.rkey} for this record?`)
  ) {
    console.log(item.hkey, item.rkey);
    return doDelete(item.hkey, item.rkey).then((response) => {
      complex.value.items = [];
      complex.value.allItems = [];
    });
  }
};

const doMySearch = async () => {
  // Trim whitespace and validate input
  const val = search.value?.trim() || '';
  
  if (!val) {
    snackbar_message.value = "Please enter a search value";
    snackbar_color.value = "warning";
    snackbar.value = true;
    return;
  }
  
  complex.value.items = [];
  complex.value.allItems = [];
  applicant.value = null;
  loading.value = true;
  console.log(loading.value);
  try {
    switch (selectedSearchField.value) {
      case "uid": // search dynamodb only
        // return doSearch(val).then((items) => {
        //   // Filter for __main__ range key only
        //   const mainItems = items.data.Items.filter(item => item.rkey === '__main__');
          
        //   // Store all items for filtering
        //   complex.value.allItems = mainItems;
        // });
        const items = await doSearch(val);
        const mainItems = items.data.Items.filter(item => item.rkey === '__main__');
        complex.value.allItems = mainItems;
        break;

      case "email":
        return doSearchInAtlas(val, selectedSearchField.value).then((items) => {
          if (items.data && items.data.applicant) {
            // we now have a UID save it and allow us to search on it
            applicant.value = items.data.applicant;

            return doSearch(items.data.applicant.UID__c).then((items) => {
              // Filter for __main__ range key only and store all items
              complex.value.allItems = items.data.Items.filter(item => item.rkey === '__main__');
            });
          }
        });

      case "uuidv4": // search dynamodb only
        paid.value = false;
        return doSearch(val)
          .then((response) => {
            if (response.data.Item) {
              complex.value.allItems = [response.data.Item];
            }
          })
          .catch((error) => {
            console.log(`error received when searching for ${val}`);
          });

      default:
        break;
    }
  } catch (error) {
    snackbar_message.value = "Error searching applications";
    snackbar_color.value = "error";
    snackbar.value = true;
    console.error(error);
  } finally {
    loading.value = false;
  }
};

// Memoized helper functions for better performance
const itemStatusMap = new WeakMap();
const paidStr = (item: any) => {
  if (itemStatusMap.has(item)) {
    return itemStatusMap.get(item);
  }
  
  let status;
  if (item.paid) {
    status = true;
  } else if (item.refunded) {
    status = "Refunded";
  } else {
    status = false;
  }
  
  itemStatusMap.set(item, status);
  return status;
};

const itemDateMap = new WeakMap();
const createdAtFulfilledAt = (item: any) => {
  if (itemDateMap.has(item)) {
    return itemDateMap.get(item);
  }
  
  let result = "N/A";

  try {
    if (item.createdAt) {
      result = item.createdAt.substring(0, 10);
    } else if (item.fulfilledAt) {
      result = item.fulfilledAt.substring(0, 10);
    }
  } catch (e) {
    // do nothing just log the error
    console.log(e);
  }

  itemDateMap.set(item, result);
  return result;
};

// copyToClipboard functionality is now handled by HaloCopyField component
</script>

<style scoped>
/* Control Panel Styles */
.control-panel {
  background-color: white !important;
  transition: all 0.3s ease;
}

.dark .control-panel {
  background-color: rgb(17 24 39) !important;
}

.control-panel:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.compact-checkbox {
  max-width: fit-content;
}

/* Fix input contrast */
.control-panel input[type="text"],
.control-panel input[type="search"],
.control-panel input {
  background-color: white !important;
  color: rgb(31 41 55) !important;
}

.control-panel input::placeholder {
  color: rgb(107 114 128) !important;
  opacity: 1 !important;
}

.dark .control-panel input[type="text"],
.dark .control-panel input[type="search"],
.dark .control-panel input {
  background-color: rgb(31 41 55) !important;
  color: rgb(229 231 235) !important;
}

.dark .control-panel input::placeholder {
  color: rgb(156 163 175) !important;
}

/* Compact Cell Styles */
.compact-cell {
  padding: 1px 8px !important;
  height: 40px !important;
}

/* Action Button Styles */
.action-btn {
  opacity: 1;
  transition: none;
}

/* Expansion Row Styles */
.expansion-row {
  background: rgba(var(--primary) / 0.02);
}

.expansion-content {
  background: rgba(var(--background) / 0.95);
  border-radius: 8px;
  padding: 16px;
  font-size: 0.8rem;
  overflow-x: auto;
}
</style>