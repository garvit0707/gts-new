<template>
  <div class="min-h-screen bg-background">
    <Card class="mx-0 mb-3 p-3">
      <PageHeader title="Configuration Items" description="Configuration Items" iconName="mdi-table" :showStatus="false"
        :showRefresh="false" />
    </Card>
    <div class="">
      <!-- Compact Control Panel -->
      <Card class="mb-4">
        <CardContent class="p-4">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div class="md:col-span-3">
              <Select v-model="prefix" :options="prefixOptions" placeholder="Configuration Type" prepend="mdi-cog"
                class="w-full" />
            </div>

            <div class="md:col-span-3">
              <!-- <Input v-model="filterPrefix" placeholder="Filter" class="w-full" @keyup.enter="loadConfiguration">
              <template #prepend>
                <Icon name="filter" size="16" />
              </template>
              </Input> -->
            </div>

            <div class="md:col-span-6 flex justify-end gap-2">
              <Button variant="default" size="sm" @click="loadConfiguration" :disabled="loading" class="action-btn">
                <Icon name="mdi-refresh" size="16" class="mr-2" />
                Load
              </Button>

              <Button variant="default" size="sm" @click="openNewDialog"
                class="action-btn bg-green-600 hover:bg-green-700">
                <Icon name="mdi-plus" size="16" class="mr-2" />
                New
              </Button>

              <Button v-if="selectedItems.length > 0" variant="destructive" size="sm" @click="bulkDelete"
                class="action-btn">
                <Icon name="mdi-delete" size="16" class="mr-2" />
                Delete ({{ selectedItems.length }})
              </Button>

              <Divider orientation="vertical" class="mx-2" />

              <Button variant="ghost" size="sm" @click="exportRecords" :disabled="items.length === 0">
                <Icon name="mdi-download" size="16" class="mr-2" />
                Export
                <Badge v-if="selectedItems.length > 0" variant="destructive" class="ml-2">
                  {{ selectedItems.length }}
                </Badge>
              </Button>

              <Button variant="ghost" size="sm" @click="triggerFileImport">
                <Icon name="mdi-upload" size="16" class="mr-2" />
                Import
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <!-- Simplified Data Table Structure -->
      <DataTable :show-header="false" v-model:selected="selectedItems" :headers="currentHeaders" :items="items"
        :search="search" :loading="loading" :items-per-page="10" selectable item-value="rkey" class="compact-table"
        title="Configuration Items" header-icon="mdi-table" searchable search-placeholder="Search configurations..."
        item-key="rkey">
        <!-- <template #item.rkey="{ item }"> -->
          <div class="flex items-center rkey-cell group">
            <code class="text-xs rkey-code px-2 py-1 rounded bg-muted font-mono">{{ item.rkey }}</code>
            <Button variant="ghost" size="sm" @click.stop="copyRkey(item.rkey)"
              class="ml-2 copy-btn opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0">
              <Icon name="mdi-content-copy" size="12" />
            </Button>
          </div>
        <!-- </template> -->
        <template #item.sendEmailAt="{ item }">
          <Chip v-if="prefix === 'courier'" size="small" :variant="getEmailTimeVariant(item)">
            {{ getSendEmailAtText(item) }}
          </Chip>
        </template>

        <template #item.updatedAt="{ item }">
          <span v-if="item.updatedAt" class="text-sm">
            {{ formatDate(item.updatedAt) }}
          </span>
          <span v-else class="text-muted-foreground">-</span>
        </template>

        <template #item.isDebug="{ item }">
          <Switch v-if="prefix === 'courier'" v-model="item.isDebug" size="sm" @click.stop
            @update:modelValue="toggleDebug(item)" />
        </template>

        <template #item.actions="{ item }">
          <div class="flex justify-start gap-3">
            <Button variant="ghost" size="sm" @click="editItem(item)" class="action-icon-btn h-8 w-8 p-0">
              <Icon name="mdi-pencil" size="14" />
              <Tooltip content="Edit" />
            </Button>

            <Button variant="ghost" size="sm" @click="cloneItem(item)" class="action-icon-btn h-8 w-8 p-0">
              <Icon name="mdi-content-copy" size="14" />
              <Tooltip content="Clone" />
            </Button>

            <Button variant="ghost" size="sm" @click="copyJson(item)" class="action-icon-btn h-8 w-8 p-0">
              <Icon name="mdi-code-json" size="14" />
              <Tooltip content="Copy JSON" />
            </Button>

            <Button v-if="prefix === 'hal_pickup' || prefix === 'hal_dropoff'" variant="ghost" size="sm"
              @click="copyStoreUrl(item)" class="action-icon-btn h-8 w-8 p-0">
              <Icon name="mdi-link" size="14" />
              <Tooltip content="Copy URL" />
            </Button>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Edit/Create Dialog with Enhanced Width -->
    <Dialog :open="dialog" @update:open="dialog = $event" persistent>
      <div class="max-h-[85vh] flex flex-col overflow-hidden rounded-lg bg-card max-w-[90vw] lg:max-w-[1200px] nav-scroller border border-primary" >
        <div class="flex items-center justify-between border-b p-2 bg-primary text-primary-foreground">
          <div class="flex items-center gap-2 leading-none">
            <Icon :name="editedIndex === -1 ? 'mdi-plus' : 'mdi-pencil'" size="20" />
            <h2 class="text-lg font-semibold">{{ formTitle }}</h2>
          </div>
          <Button variant="secondary" size="sm" @click="close" class="h-8 w-8 p-0">
            <Icon name="mdi-close" size="16" />
          </Button>
        </div>

        <div class="dialog-content p-6">
          <div class="space-y-4">
            <div class="flex flex-col md:flex-row gap-4">
              <Input v-model="editedItem.hkey" placeholder="Hash Key (Required)" class="flex-1">
              <template #prepend>
                <Icon name="mdi-key" size="16" />
              </template>
              </Input>
               <Input v-model="editedItem.rkey" placeholder="Range Key" readonly class="flex-1">
              <template #prepend>
                <Icon name="mdi-identifier" size="16" />
              </template>
              </Input>
              <Button variant="default" @click="genUUID">
                Generate UUID
              </Button>
            </div>

            <!-- Courier Email Configuration -->
            <div v-if="prefix === 'courier' && editedItem.rkey" class="mt-6">
              <Divider class="my-4" />
              <email-rule-editor v-model="editedItem.sendEmailRule"
                :sendEmailImmediately="editedItem.sendEmailImmediately" @update:sendEmailImmediately="
                  editedItem.sendEmailImmediately = $event
                " @delete:sendEmailRule="handleDeleteSendEmailRule" />
            </div>

            <Divider class="my-4" />

            <div class="grid grid-cols-12 json-editor-container">
              <JsonFormEditor v-model="editedItem" title="JSON Configuration Editor" breadcrumb-root="Configuration" class="col-span-12" />
            </div>
          </div>
        </div>

        <Divider />

        <div class="dialog-actions p-4">
          <Button variant="outline" @click="copyNewUUID">
            <Icon name="mdi-identifier" size="16" class="mr-2" />
            Copy New UUID
          </Button>
          <div class="flex-1" />
          <div class="flex gap-2">
            <Button variant="ghost" @click="close"> Cancel </Button>
            <Button variant="default" @click="onJsonSave" :disabled="saving || !editedItem.hkey">
              <Icon name="mdi-content-save" size="16" class="mr-2" />
              {{ saving ? "Saving..." : "Save Configuration" }}
            </Button>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- File Input -->
    <input ref="fileInput" type="file" accept="application/json" style="display: none" @change="importRecords" />

    <!-- Enhanced Snackbar with Icons -->
    <Snackbar v-model="snackbar" :timeout="timeout" :color="snackbar_color" :message="snackbar_message"
      location="top-right" />

    <!-- Floating Action Speed Dial -->
    <div class="floating-actions">
      <Transition name="fab-scale">
        <div v-show="speedDialOpen" class="speed-dial-actions">
          <Button size="sm" @click="openNewDialog" class="speed-dial-btn">
            <Icon name="mdi-plus" size="16" />
            <Tooltip content="New Item" side="left" />
          </Button>
          <Button size="sm" @click="exportRecords" :disabled="items.length === 0" class="speed-dial-btn">
            <Icon name="mdi-download" size="16" />
            <Tooltip content="Export" side="left" />
          </Button>
          <Button size="sm" @click="triggerFileImport" class="speed-dial-btn">
            <Icon name="mdi-upload" size="16" />
            <Tooltip content="Import" side="left" />
          </Button>
          <Button v-if="selectedItems.length > 0" size="sm" @click="bulkDelete" variant="destructive"
            class="speed-dial-btn">
            <Icon name="mdi-delete" size="16" />
            <Tooltip :content="`Delete Selected (${selectedItems.length})`" side="left" />
          </Button>
        </div>
      </Transition>
      <Button size="lg" :variant="'default'" @click="speedDialOpen = !speedDialOpen" class="rounded-full w-14 h-14">
        <Icon :name="speedDialOpen ? 'mdi-close' : 'mdi-dots-vertical'" size="20" />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "vue-router";
import JsonFormEditor from "~/components/JsonFormEditor/index.vue";
import EmailRuleEditor from "@/components/EmailRuleEditor.vue";
import { useConfigurationApi } from "~/composables/api";
import { DateTime } from "luxon";

// UI Components
// Components are auto-imported by Nuxt from ~/components/ui/

// Define page meta
definePageMeta({
  layout: "dashboard",
});

// Composables
const router = useRouter()
const { doUpdateConfiguration, doLoadConfiguration } = useConfigurationApi();

// Define config definitions
const defaultActions = [
  {
    key: "edit",
    icon: "mdi-pencil",
    method: "editItem",
    tooltip: "Edit item",
    order: 1,
  },
  {
    key: "clone",
    icon: "mdi-content-copy",
    method: "cloneItem",
    tooltip: "Clone item",
    order: 2,
  },
  {
    key: "copyJson",
    icon: "mdi-content-paste",
    method: "copyJson",
    tooltip: "Copy JSON",
    order: 3,
  },
];

const configDefinitions = {
  default: {
    fields: [],
    headers: [
      { title: "Hkey", key: "hkey", sortable: true },
      { title: "Rkey", key: "rkey", sortable: true },
    ],
    actions: [],
  },
  skeleton_records_configuration: {
    fields: ["updatedAt"],
    headers: [
      { title: "Hkey", key: "hkey", sortable: true },
      { title: "Rkey", key: "rkey", sortable: true },
      { title: "Updated At", key: "updatedAt", sortable: true },
    ],
    actions: [],
  },
  courier_configuration: {
    fields: ["sendEmailAt", "updatedAt", "isDebug"],
    headers: [
      { title: "Rkey", key: "rkey", sortable: true },
      { title: "Send Email At", key: "sendEmailAt", sortable: true },
      { title: "Updated At", key: "updatedAt", sortable: true },
      { title: "Debug", key: "isDebug", sortable: false },
    ],
    actions: [],
  },
  hal_dropoff_configuration: {
    fields: ["country", "city", "fromCity"],
    headers: [
      { title: "Hkey", key: "hkey", sortable: true },
      { title: "Rkey", key: "rkey", sortable: true },
      { title: "Country", key: "country", sortable: true },
      { title: "City", key: "city", sortable: true },
      { title: "From City", key: "fromCity", sortable: true },
    ],
    actions: [],
  },
  hal_pickup_configuration: {
    fields: ["city"],
    headers: [
      { title: "Hkey", key: "hkey", sortable: true },
      { title: "Rkey", key: "rkey", sortable: true },
      { title: "City", key: "city", sortable: true },
    ],
    actions: [],
  },
  iwp_configuration: {
    fields: ["country", "city"],
    headers: [
      { title: "Hkey", key: "hkey", sortable: true },
      { title: "Rkey", key: "rkey", sortable: true },
      { title: "Country", key: "country", sortable: true },
      { title: "City", key: "city", sortable: true },
    ],
    actions: [],
  },
};

// State
const loading = ref(false);
const saving = ref(false);
const prefix = ref("courier");
const filterPrefix = ref("");
const snackbar = ref(false);
const snackbar_message = ref("");
const snackbar_color = ref("green");
const timeout = ref(5000);
const dialog = ref(false);
const formTitle = computed(() =>
  editedIndex.value === -1
    ? "New Configuration Item"
    : "Edit Configuration Item"
);
const editedIndex = ref(-1);
const editedItem = ref<any>({
  hkey: "",
  rkey: "",
});
const defaultItem = {
  hkey: "",
  rkey: "",
};
const search = ref("");
const items = ref<any[]>([]);
const selectedItems = ref<string[]>([]);
const fileInput = ref<HTMLInputElement>();
// Remove hoveredRow as it's handled by CSS in shadcn-vue
const speedDialOpen = ref(false);
const prefixOptions = ref(
  [
    "courier",
    "rapyd",
    "vfsglobal",
    "hal_pickup",
    "hal_dropoff",
    "iwp",
    "skeleton_records",
    "vat_invoice",
  ].sort()
);

const itemsPerPageOptions = ref([
  { value: 10, title: "10" },
  { value: 25, title: "25" },
  { value: 50, title: "50" },
  { value: -1, title: "All" },
]);

// Computed
const currentConfig = computed(() => {
  const configKey = prefix.value ? `${prefix.value}_configuration` : "default";
  return configDefinitions[configKey] || configDefinitions.default;
});

const dialogWidth = computed(() => {
  return prefix.value === "courier" ? "1200px" : "800px";
});

const currentHeaders = computed(() => {
  const headers = [...currentConfig.value.headers];
  headers.push({
    title: "Actions",
    key: "actions",
    sortable: false,
    align: "end",
    width: "200px",
  });
  return headers;
});

// Helper functions
const getEmailTimeVariant = (item: any) => {
  if (item.sendEmailImmediately) return "error";
  if (item.sendEmailRule) return "default";
  return "secondary";
};

// Methods

const bulkDelete = async () => {
  if (selectedItems.value.length === 0) {
    snackbar_message.value = "No items selected for deletion";
    snackbar_color.value = "warning";
    snackbar.value = true;
    return;
  }

  if (
    !confirm(
      `Are you sure you want to delete ${selectedItems.value.length} selected items? This action cannot be undone.`
    )
  ) {
    return;
  }

  loading.value = true;
  let successCount = 0;
  let errorCount = 0;

  try {
    for (const rkey of selectedItems.value) {
      try {
        const item = items.value.find((i) => i.rkey === rkey);
        if (item) {
          // Create a delete record by setting deleted flag and updating
          const deleteRecord = {
            ...item,
            deleted: true,
            deletedAt: new Date().toISOString(),
          };
          await doUpdateConfiguration(deleteRecord);
          successCount++;
        }
      } catch (error) {
        console.error(`Error deleting item ${rkey}:`, error);
        errorCount++;
      }
    }

    snackbar_message.value = `Bulk delete completed: ${successCount} succeeded, ${errorCount} failed`;
    snackbar_color.value = errorCount === 0 ? "success" : "warning";
    snackbar.value = true;

    if (successCount > 0) {
      selectedItems.value = [];
      await loadConfiguration();
    }
  } catch (error) {
    console.error("Bulk delete error:", error);
    snackbar_message.value = "Error during bulk delete operation";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

const openNewDialog = () => {
  // Navigate to full-page editor for new item
  router.push({
    path: '/configuration-edit',
    query: {
      prefix: prefix.value
    }
  });
};

const onJsonSave = async () => {
  if (!editedItem.value.hkey) {
    snackbar_message.value = "Error: Hkey is a required field.";
    snackbar_color.value = "error";
    snackbar.value = true;
    return;
  }

  saving.value = true;

  try {
    if (editedIndex.value === -1) {
      delete editedItem.value.version;
      if (!editedItem.value.rkey) {
        editedItem.value.rkey = uuidv4();
      }
    }

    await doUpdateConfiguration(editedItem.value);
    snackbar_message.value = `${editedItem.value.hkey} successfully saved`;
    snackbar_color.value = "green";
    snackbar.value = true;
    close();
    await loadConfiguration();
  } catch (error: any) {
    console.error("Error saving configuration:", error);
    snackbar_message.value =
      error?.response?.data?.message || "Error saving configuration";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    saving.value = false;
  }
};

const genUUID = () => {
  editedItem.value.rkey = uuidv4();
};

const copyNewUUID = () => {
  const uuid = uuidv4();
  navigator.clipboard.writeText(uuid);
  snackbar_message.value = "New UUID copied to clipboard";
  snackbar_color.value = "success";
  snackbar.value = true;
};

const cloneItem = (item: any) => {
  const clonedItem = JSON.parse(JSON.stringify(item));
  clonedItem.rkey = filterPrefix.value || "";
  delete clonedItem.version;
  editedIndex.value = -1;
  editedItem.value = clonedItem;
  dialog.value = true;
};

const close = () => {
  dialog.value = false;
  setTimeout(() => {
    editedItem.value = Object.assign({}, defaultItem);
    editedIndex.value = -1;
  }, 300);
};

const editItem = (item: any) => {
  // Navigate to full-page editor instead of opening modal
  router.push({
    path: '/configuration-edit',
    query: {
      prefix: prefix.value,
      rkey: item.rkey
    }
  });
};

const copyJson = (item: any) => {
  const json = JSON.stringify(item, null, 2);
  navigator.clipboard.writeText(json);
  snackbar_message.value = "JSON copied to clipboard";
  snackbar_color.value = "success";
  snackbar.value = true;
};

const copyRkey = (rkey: string) => {
  navigator.clipboard.writeText(rkey);
  snackbar_message.value = "Range key copied";
  snackbar_color.value = "success";
  snackbar.value = true;
};

const loadConfiguration = async () => {
  if (!prefix.value) {
    snackbar_message.value = "Please select a configuration type";
    snackbar_color.value = "warning";
    snackbar.value = true;
    return;
  }

  items.value = [];
  loading.value = true;

  try {
    const response = await doLoadConfiguration(
      prefix.value,
      filterPrefix.value
    );
    const records = response.data || [];

    for (let index = 0; index < records.length; index++) {
      const element = records[index];
      if (prefix.value === "courier") {
        element.sendEmailAt = getSendEmailAtSortValue(element);
      }
      items.value.push(element);
    }

    snackbar_message.value = `Loaded ${records.length} records`;
    snackbar_color.value = "success";
    snackbar.value = true;
  } catch (error) {
    console.error("Error loading configuration:", error);
    snackbar_message.value = "Error loading configuration";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

const exportRecords = () => {
  try {
    const dataToExport =
      selectedItems.value && selectedItems.value.length > 0
        ? items.value.filter((item) => selectedItems.value.includes(item.rkey))
        : items.value;
    const jsonData = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `configuration_${prefix.value}_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    snackbar_message.value = `Exported ${dataToExport.length} records`;
    snackbar_color.value = "success";
    snackbar.value = true;
  } catch (error) {
    console.error("Export Error:", error);
    snackbar_message.value = "Error exporting records";
    snackbar_color.value = "error";
    snackbar.value = true;
  }
};

const triggerFileImport = () => {
  fileInput.value?.click();
};

const importRecords = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const records = JSON.parse(e.target?.result as string);
      if (!Array.isArray(records)) {
        throw new Error("Imported JSON must be an array of records");
      }

      loading.value = true;
      let successCount = 0;
      let errorCount = 0;

      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        if (!record.hkey) {
          errorCount++;
          continue;
        }

        try {
          delete record.version;
          await doUpdateConfiguration(record);
          successCount++;
        } catch (apiError: any) {
          errorCount++;
          console.error(`Error updating record ${i + 1}:`, apiError);
        }
      }

      snackbar_message.value = `Import complete: ${successCount} succeeded, ${errorCount} failed`;
      snackbar_color.value = errorCount === 0 ? "success" : "warning";
      snackbar.value = true;

      if (successCount > 0) {
        await loadConfiguration();
      }
    } catch (parseError: any) {
      console.error("Import Error:", parseError);
      snackbar_message.value = "Error importing records: " + parseError.message;
      snackbar_color.value = "error";
      snackbar.value = true;
    } finally {
      loading.value = false;
      if (fileInput.value) {
        fileInput.value.value = "";
      }
    }
  };

  reader.onerror = (error) => {
    console.error("File Reading Error:", error);
    snackbar_message.value = "Error reading file";
    snackbar_color.value = "error";
    snackbar.value = true;
  };

  reader.readAsText(file);
};

const toggleDebug = async (item: any) => {
  try {
    const updatedItem = { ...item };
    await doUpdateConfiguration(updatedItem);

    snackbar_message.value = `Debug mode ${updatedItem.isDebug ? "enabled" : "disabled"}`;
    snackbar_color.value = "success";
    snackbar.value = true;
  } catch (error: any) {
    console.error("Error toggling debug:", error);
    snackbar_message.value =
      error?.response?.data?.message || "Error toggling debug mode";
    snackbar_color.value = "error";
    snackbar.value = true;

    // Revert the change
    const index = items.value.findIndex((i) => i.rkey === item.rkey);
    if (index !== -1) {
      items.value[index].isDebug = !items.value[index].isDebug;
    }
  }
};

const handleDeleteSendEmailRule = () => {
  if (editedItem.value && "sendEmailRule" in editedItem.value) {
    delete editedItem.value.sendEmailRule;
  }
};

const getSendEmailAtText = (item: any) => {
  if (item.sendEmailImmediately === true) {
    return "Immediately";
  }

  if (item.sendEmailRule && typeof item.sendEmailRule === "object") {
    const rule = item.sendEmailRule;
    const days = rule.daysInFuture || 0;
    const time = rule.sendTime || "00:00";
    const timezone = rule.timezone || "UTC";

    let dayText = "";
    if (days === 0) {
      dayText = "Today";
    } else if (days === 1) {
      dayText = "Tomorrow";
    } else {
      dayText = `In ${days} days`;
    }

    return `${dayText} at ${time} ${timezone}`;
  }

  return "Default";
};

const getSendEmailAtSortValue = (item: any) => {
  if (item.sendEmailImmediately === true) {
    return 0;
  }

  if (item.sendEmailRule && typeof item.sendEmailRule === "object") {
    const days = item.sendEmailRule.daysInFuture || 0;
    return 2 + days;
  }

  return 1;
};

const getEmailTimeColor = (item: any) => {
  if (item.sendEmailImmediately) return "error";
  if (item.sendEmailRule) return "primary";
  return "grey";
};

const copyStoreUrl = (item: any) => {
  if (!item.rkey || !item.city) {
    snackbar_message.value = "Missing required fields";
    snackbar_color.value = "error";
    snackbar.value = true;
    return;
  }

  const domain = window.location.origin;
  const type = prefix.value === "hal_pickup" ? "pickup" : "dropoff";
  const url = `${domain}/store/${type}/${item.rkey}/${item.city}`;

  navigator.clipboard.writeText(url).then(() => {
    snackbar_message.value = `Store URL copied`;
    snackbar_color.value = "success";
    snackbar.value = true;
  });
};

const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    // Try to parse the date string
    const date = DateTime.fromISO(dateString);
    if (date.isValid) {
      return date.toFormat("yyyy-MM-dd HH:mm:ss");
    }
    // If ISO parsing fails, try parsing as a custom format
    const customDate = DateTime.fromFormat(
      dateString,
      "yyyy-MM-dd'T'HH:mm:ss.SSSZZ"
    );
    if (customDate.isValid) {
      return customDate.toFormat("yyyy-MM-dd HH:mm:ss");
    }
    // Return original if parsing fails
    return dateString;
  } catch (e) {
    return dateString;
  }
};

// Lifecycle
onMounted(async () => {
  // Load initial data with default courier configuration
  if (prefix.value) {
    await loadConfiguration();
  }
});

// Watchers
watch(prefix, (val) => {
  if (val) loadConfiguration();
});
</script>

<style scoped>
/* Ultra-Compact Magic Header Design */
.magic-header {
  background: linear-gradient(135deg,
      rgba(var(--primary) / 0.03) 0%,
      rgba(var(--primary) / 0.05) 100%);
  border: 1px solid rgba(var(--primary) / 0.1);
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.magic-header::after {
  content: "";
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 1px;
  width: 100px;
  background: linear-gradient(90deg,
      transparent,
      rgba(var(--primary) / 0.5),
      transparent);
  animation: borderBeam 3s linear infinite;
}

@keyframes borderBeam {
  0% {
    transform: translateX(-100px);
  }

  100% {
    transform: translateX(100vw);
  }
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Icon badge with shimmer effect */
.icon-badge {
  width: 32px;
  height: 32px;
  background: rgba(var(--primary) / 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.magic-header:hover .icon-badge {
  transform: rotate(360deg);
  background: rgba(var(--primary) / 0.15);
}

.header-text {
  flex: 1;
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
}

.header-subtitle {
  font-size: 0.875rem;
  opacity: 0.7;
  line-height: 1.2;
}

/* Header actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Control panel enhancements */
.control-panel {
  background: rgba(var(--background) / 0.98);
  border: 1px solid rgba(var(--primary) / 0.08);
  transition: all 0.3s ease;
}

.control-panel:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Action buttons */
.action-btn {
  transition: all 0.2s ease;
}

.action-btn:hover {
  transform: translateY(-1px);
}

/* Compact table header */
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  height: 60px;
  background: rgba(var(--primary) / 0.02);
  border-bottom: 1px solid rgba(var(--primary) / 0.08);
}

.table-title {
  display: flex;
  align-items: center;
  font-weight: 500;
  font-size: 0.875rem;
}

.table-search {
  max-width: 300px;
}

/* Data table enhancements */
.data-table-card {
  overflow: hidden;
  border: 1px solid rgba(var(--primary) / 0.08);
}

.compact-table {
  font-size: 0.875rem;
}

/* RKey styling */
.rkey-cell {
  position: relative;
}

.rkey-code {
  font-family: "JetBrains Mono", "Fira Code", monospace;
  font-size: 0.8rem;
  background: rgba(var(--primary) / 0.1);
  border-radius: 4px;
}

.copy-btn {
  transition: all 0.2s ease;
}

.copy-btn:hover {
  transform: scale(1.1);
}

/* Action icon buttons */
.action-icon-btn {
  transition: all 0.2s ease;
  opacity: 0.9;
}

.action-icon-btn:hover {
  transform: scale(1.15);
  opacity: 1;
}

/* JSON editor styling */
.json-editor-container {
  overflow-y: auto;
  transition: all 0.3s ease;
}

.json-editor-container:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.json-editor-container :deep(.vjs-tree) {
  font-family: "JetBrains Mono", "Fira Code", monospace;
  font-size: 13px;
  line-height: 1.6;
}

/* Dialog enhancements */
.dialog-container {
  background: rgb(var(--background));
  border: 1px solid rgb(var(--border));
  border-radius: 8px;
  overflow: hidden;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;

}

.dialog-content {
  flex: 1;
  overflow-y: auto;
}

.dialog-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
}

.dialog-scrollable {
  /* max-height: 85vh; */
}

/* Floating Action Button (FAB) */
.floating-actions {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 100;
}

.fab-main:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(var(--primary) / 0.4);
}

.speed-dial-actions {
  position: absolute;
  bottom: 64px;
  right: 8px;
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
}

.speed-dial-btn {
  animation: fabSlideIn 0.3s ease calc(var(--delay, 0ms)) both;
  @apply rounded-full w-10 h-10 mr-2;
}

@keyframes popIn {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }

  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

.fab-scale-enter-active,
.fab-scale-leave-active {
  transition: all 0.3s ease;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  opacity: 0;
  transform: scale(0);
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .magic-header {
    padding: 8px 12px;
  }

  .header-subtitle {
    display: none;
  }

  .floating-actions {
    bottom: 16px;
    right: 16px;
  }

  .table-search {
    max-width: 200px;
  }

  .table-header {
    padding: 8px 12px;
  }
}
</style>