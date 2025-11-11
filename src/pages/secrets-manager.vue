<template>
  <div class="min-h-screen bg-background">
    <div>
      <!-- Clean Control Panel -->
      <Card class="mb-4">
        <CardContent class="p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div
                class="p-3 rounded-xl relative bg-primary dark:bg-gray-900 flex items-center justify-center h-12 w-12"
              >
                <Icon
                  name="mdi-key-variant"
                  size="24"
                  class="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent-foreground"
                />
              </div>
              <div>
                <h1
                  class="text-lg font-semibold text-accent-background tracking-tight"
                >
                  Secrets Manager
                </h1>
                <p class="text-sm text-muted-foreground">
                  Manage application secrets and credentials
                </p>
              </div>
            </div>
            <!-- <div class="flex items-center gap-3">
              <Badge
                v-if="currentStage"
                variant="secondary"
                class="flex items-center gap-1.5 px-3 py-1.5 justify-center font-medium"
              >
                <Icon name="mdi-server" size="10" class="" />
                <span>{{ currentStage.toUpperCase() }}</span>
              </Badge> -->

              <!-- <Button  
                variant="ghost" 
                size="sm"
                @click="loadSecrets"
                :disabled="loading"
              >
                <Icon name="mdi-refresh" size="16" :class="{ 'animate-spin': loading }" />
              </Button> -->
            <!-- </div> -->
          </div>
        </CardContent>
      </Card>

      <!-- Secrets Table with DataTable -->
      <DataTable
        :headers="headers"
        :items="filteredItems"
        :search="search"
        :loading="loading"
        :items-per-page="10"
        item-value="name"
        class="compact-table"
        show-header
        title="Secret Keys"
        header-icon="mdi-key-chain"
        searchable
        search-placeholder="Search secrets..."
        @refresh="loadSecrets"
        >
        <!-- showRefreshButton = "true" -->
        <template #header-actions>
          <Button
            variant="ghost"
            size="sm"
            @click="exportSecrets()"
            title="Export Secrets"
          >
            <Icon name="mdi-download" size="18" />
            Export
          </Button>
        </template>
        <template #item.name="{ item }">
          <div class="flex items-center gap-2 group">
            <div
              class="w-8 h-8 flex items-center justify-center bg-primary/10 rounded-md"
            >
              <Icon name="mdi-key" size="14" class="text-primary" />
            </div>
            <code class="text-xs bg-muted px-2 py-1 rounded font-mono rkey-code ">
              {{ item.name.replace(`${currentStage}/`, "") }}
            </code>
            <Button
              variant="ghost"
              size="sm"
              @click.stop="copyName(item.name)"
              class="ml-2 copy-btn opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
            >
              <Icon name="mdi-content-copy" size="12" />
            </Button>
          </div>
        </template>

        <template #item.description="{ item }">
          <span v-if="item.description" class="text-sm">
            {{ item.description }}
          </span>
          <span v-else class="text-sm text-muted-foreground italic">
            No description
          </span>
        </template>

        <template #item.lastChangedDate="{ item }">
          <div class="text-sm text-foreground">
            {{ formatDate(item.lastChangedDate) }}
          </div>
          <div
            class="text-xs text-muted-foreground flex items-center mt-1"
            v-if="item.lastChangedBy"
          >
            <Icon name="mdi-account" size="12" class="mr-1" />
            {{ item.lastChangedBy }}
          </div>
        </template>

        <template #item.lastAccessedDate="{ item }">
          <span class="text-sm text-muted-foreground">
            {{ formatDate(item.lastAccessedDate) }}
          </span>
        </template>

        <template #item.actions="{ item }">
          <div class="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              @click="editSecret(item)"
              title="Edit secret"
            >
              <Icon name="mdi-pencil" size="16" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              @click="copySecretValue(item)"
              title="Copy value"
            >
              <Icon name="mdi-content-copy" size="16" />
            </Button>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Edit/Create/View Dialog -->
    <BaseEditDialog
      v-model="dialog"
      :title="formTitle"
      :subtitle="
        viewMode
          ? 'View secret details and value'
          : editedIndex === -1
            ? 'Create a new secret in the system'
            : 'Modify the existing secret configuration'
      "
      :header-icon="
        viewMode ? 'mdi-eye' : editedIndex === -1 ? 'mdi-plus' : 'mdi-pencil'
      "
      :loading="saving"
      :save-disabled="saving || !editedItem.name || !isJsonValid"
      :save-button-text="
        saving ? 'Saving...' : viewMode ? 'Close' : 'Save Secret'
      "
      @save="viewMode ? close() : save()"
      @close="close"
    >
      <template #content>
        <!-- Basic Information -->
        <div class="form-section">
          <div class="form-row">
            <div class="form-field">
              <label class="form-label">Secret Name</label>
              <Input
                v-model="editedItem.name"
                :placeholder="
                  currentStage
                    ? `Secret name (${currentStage}/ will be added automatically)`
                    : 'Enter secret name'
                "
                :readonly="editedIndex > -1 || viewMode"
              />
            </div>
            <div class="form-field">
              <label class="form-label">Description</label>
              <Input
                v-model="editedItem.description"
                placeholder="Optional description"
                :readonly="viewMode"
              />
            </div>
          </div>

          <div v-if="editedIndex === -1 && !viewMode" class="form-field">
            <label class="form-label">Copy from Template (Optional)</label>
            <Select
              v-model="selectedTemplate"
              :options="templateOptions"
              placeholder="Select an existing secret..."
              clearable
              @update:modelValue="loadTemplate"
            />
            <p class="form-hint">
              Use an existing secret as a starting template
            </p>
          </div>
        </div>

        <!-- Secret Value -->
        <div class="form-section">
          <label class="form-label">Secret Value</label>
          <div class="json-editor-modal-container">
            <JsonFormEditor
              v-model="editedItem"
              title="Secret JSON Editor"
              breadcrumb-root="Secrets"
              :export-filename="`secret_${editedItem.name || 'unnamed'}.json`"
            />
          </div>
        </div>
      </template>

      <template #actions-left>
        <Badge
          v-if="editedItem.versionId"
          variant="tonal"
          class="version-badge"
        >
          <Icon name="mdi-source-branch" size="12" class="mr-1" />
          v{{ editedItem.versionId.slice(-8) }}
        </Badge>
        <Button
          v-if="viewMode"
          variant="outline"
          @click="copyJsonToClipboard"
          class="copy-json-btn ml-2"
        >
          <Icon name="mdi-content-copy" size="16" class="mr-2" />
          Copy JSON
        </Button>
      </template>
    </BaseEditDialog>

    <!-- Snackbar for notifications -->
    <Snackbar
      v-model="snackbar"
      :timeout="timeout"
      :color="snackbar_color"
      :message="snackbar_message"
      location="top"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from "vue";
import { useSecretsApi } from "~/composables/api/useSecretsApi";
// Removed JsonFormEditor import for simpler approach
import { DateTime } from "luxon";

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import JsonFormEditor from "~/components/JsonFormEditor/index.vue";

// Define page meta
definePageMeta({
  layout: "dashboard",
});

// Composables
const {
  listSecrets,
  getSecret,
  createSecret,
  updateSecret,
} = useSecretsApi();

// State
const loading = ref(false);
const saving = ref(false);
const snackbar = ref(false);
const snackbar_message = ref("");
const snackbar_color = ref<"success" | "error" | "warning" | "info" | "default">("success");
const timeout = ref(5000);
const dialog = ref(false);
const viewMode = ref(false);
const editedIndex = ref(-1);
const editedItem = ref<any>({
  name: "",
  description: "",
  value: {},
});
const defaultItem = {
  name: "",
  description: "",
  value: {},
};
const search = ref("");
const items = ref<any[]>([]);
const currentStage = ref("");
const selectedTemplate = ref(null);
const templateOptions = ref<any[]>([]);
const jsonEditor = ref<any>(null);

// DataTable headers
const headers = [
  {
    title: "Secret Name",
    key: "name",
    sortable: true,
  },
  {
    title: "Description",
    key: "description",
    sortable: true,
  },
  {
    title: "Last Modified",
    key: "lastChangedDate",
    sortable: true,
  },
  {
    title: "Last Accessed",
    key: "lastAccessedDate",
    sortable: true,
  },
  {
    title: "Actions",
    key: "actions",
    sortable: false,
    align: "right" as const,
  },
];

// Computed
const formTitle = computed(() => {
  if (viewMode.value) return "View Secret";
  return editedIndex.value === -1 ? "New Secret" : "Edit Secret";
});


const filteredItems = computed(() => {
  let filtered = items.value;

  if (search.value) {
    const searchLower = search.value.toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.name.toLowerCase().includes(searchLower) ||
        (item.description &&
          item.description.toLowerCase().includes(searchLower))
    );
  }

  return filtered;
});

// Methods
const loadSecrets = async () => {
  loading.value = true;
  items.value = [];

  try {
    const response = await listSecrets();
    const secrets = response.data.secrets || [];
    currentStage.value = response.data.stage || "prod";
    items.value = secrets;

    if (!snackbar.value) {
      snackbar_message.value = `Loaded ${items.value.length} secrets`;
      snackbar_color.value = "success";
      snackbar.value = true;
    }
  } catch (error) {
    console.error("Error loading secrets:", error);
    snackbar_message.value = "Error loading secrets";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

const viewSecret = async (item: any) => {
  try {
    loading.value = true;
    const response = await getSecret(item.name);

    viewMode.value = true;
    editedIndex.value = -1;
    editedItem.value = {
      name: item.name.replace(`${currentStage.value}/`, ""),
      description: item.description || "",
      value: response.data.value || {},
      versionId: response.data.versionId,
    };
    

    dialog.value = true;
  } catch (error) {
    console.error("Error viewing secret:", error);
    snackbar_message.value = "Error retrieving secret value";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

const editSecret = async (item: any) => {
  try {
    loading.value = true;
    const response = await getSecret(item.name);

    viewMode.value = false;
    editedIndex.value = items.value.indexOf(item);
    editedItem.value = {
      // name: item.name.replace(`${currentStage.value}/`, ""),
      name: item.name,
      description: item.description || "",
      value: response.data.value || {},
      versionId: response.data.versionId,
    };
    

    dialog.value = true;
  } catch (error) {
    console.error("Error loading secret for edit:", error);
    snackbar_message.value = "Error loading secret details";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

const openNewDialog = () => {
  viewMode.value = false;
  editedIndex.value = -1;
  editedItem.value = Object.assign({}, defaultItem);
  selectedTemplate.value = null;
  

  // Populate template options
  templateOptions.value = items.value.map((item) => ({
    text: item.name,
    value: item.name,
  }));

  dialog.value = true;
};

const save = async () => {
  if (!editedItem.value.name) {
    snackbar_message.value = "Secret name is required";
    snackbar_color.value = "error";
    snackbar.value = true;
    return;
  }

  if (!isJsonValid.value) {
    snackbar_message.value = "Please fix JSON errors before saving";
    snackbar_color.value = "error";
    snackbar.value = true;
    return;
  }

  saving.value = true;

  try {
    if (editedIndex.value > -1) {
      // Update existing secret
      await updateSecret(
        editedItem.value.name,
        editedItem.value.value,
        editedItem.value.description
      );

      snackbar_message.value = `Secret ${editedItem.value.name} updated`;
      snackbar_color.value = "success";
      snackbar.value = true;
    } else {
      // Create new secret
      const secretName = currentStage.value + "/" + editedItem.value.name;
      await createSecret(
        secretName,
        editedItem.value.value,
        editedItem.value.description
      );

      snackbar_message.value = `Secret ${secretName} created`;
      snackbar_color.value = "success";
      snackbar.value = true;
    }

    close();
    await loadSecrets();
  } catch (error: any) {
    console.error("Error saving secret:", error);
    snackbar_message.value =
      error?.response?.data?.message || "Error saving secret";
    snackbar_color.value = "error";
    snackbar.value = true;
  } finally {
    saving.value = false;
  }
};

const loadTemplate = async () => {
  if (!selectedTemplate.value) {
    editedItem.value.value = {};
    return;
  }

  try {
    const response = await getSecret(selectedTemplate.value);
    editedItem.value.value = response.data.value || {};

    snackbar_message.value = `Template loaded from ${selectedTemplate.value}`;
    snackbar_color.value = "info";
    snackbar.value = true;
  } catch (error) {
    console.error("Error loading template:", error);
    snackbar_message.value = "Error loading template";
    snackbar_color.value = "error";
    snackbar.value = true;
  }
};

const copyJsonToClipboard = () => {
  const json = JSON.stringify(editedItem.value.value, null, 2);
  navigator.clipboard.writeText(json);

  snackbar_message.value = "JSON copied to clipboard";
  snackbar_color.value = "success";
  snackbar.value = true;

  setTimeout(() => close(), 500);
};

const copySecretValue = async (item: any) => {
  try {
    const response = await getSecret(item.name);
    const json = JSON.stringify(response.data.value, null, 2);
    navigator.clipboard.writeText(json);

    snackbar_message.value = "Secret value copied";
    snackbar_color.value = "success";
    snackbar.value = true;
  } catch (error) {
    console.error("Error copying secret:", error);
    snackbar_message.value = "Error retrieving secret value";
    snackbar_color.value = "error";
    snackbar.value = true;
  }
};

const copyName = (name: string) => {
  navigator.clipboard.writeText(name);
  snackbar_message.value = "Name copied";
  snackbar_color.value = "success";
  snackbar.value = true;
};

const close = () => {
  dialog.value = false;
  setTimeout(() => {
    editedItem.value = Object.assign({}, defaultItem);
    editedIndex.value = -1;
    viewMode.value = false;
    selectedTemplate.value = null;
  }, 300);
};

const exportSecrets = (customFilename?: string) => {
  try {
    const dataToExport = items.value;
    const jsonData = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    // Create filename - use custom filename if provided, otherwise use default
    let filename;
    if (customFilename) {
      filename = customFilename;
    } else {
      // Create more meaningful filename with timestamp and count
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0]; // YYYY-MM-DD
      const timeStr = now.toTimeString().split(" ")[0].replace(/:/g, "-"); // HH-MM-SS
      filename = `secrets_${currentStage.value}_${dateStr}_${timeStr}.json`;
    }

    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    snackbar_message.value = `Exported ${dataToExport.length} secrets`;
    snackbar_color.value = "success";
    snackbar.value = true;
  } catch (error) {
    console.error("Export Error:", error);
    snackbar_message.value = "Error exporting secrets";
    snackbar_color.value = "error";
    snackbar.value = true;
  }
};

const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    const date = DateTime.fromISO(dateString);
    if (date.isValid) {
      return date.toFormat("MMM dd, yyyy HH:mm");
    }
    return dateString;
  } catch (e) {
    return dateString;
  }
};

// JsonFormEditor validation
const isJsonValid = computed(() => {
  try {
    // For now, assume valid since JsonFormEditor should handle validation
    return true;
  } catch (error) {
    return false;
  }
});

// Lifecycle
onMounted(async () => {
  await loadSecrets();
});
</script>

<style scoped>
/* Clean styling like configuration.vue */

/* Control panel styling */
.control-panel {
  @apply bg-muted/30;
}

/* Card Header */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  @apply border-b border-border;
}

.card-title {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 500;
}

/* Data table enhancements */
.compact-table {
  font-size: 0.875rem;
}

/* Action icon buttons */
.action-icon-btn {
  transition: all 0.2s ease;
  opacity: 0.7;
}

.action-icon-btn:hover {
  transform: scale(1.15);
  opacity: 1;
}

/* Clean form styling */
.form-section {
  @apply mb-6;
}

.form-row {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.form-field {
  @apply space-y-2 text-foreground;
}

.form-label {
  @apply block text-sm font-medium text-foreground mb-2;
}

.form-hint {
  @apply text-sm text-muted-foreground mt-2;
  @apply px-3 py-2 bg-muted/30 rounded-md;
  border-left: 3px solid rgba(var(--primary) / 0.2);
}

/* Version badge and buttons */
.version-badge {
  @apply bg-primary/10 text-primary border-primary/20;
  @apply font-mono text-xs px-2 py-1;
}

.copy-json-btn {
  @apply bg-green-50 text-green-700 border-green-200;
  @apply hover:bg-green-100 hover:border-green-300;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .control-panel .flex {
    flex-direction: column;
    gap: 12px;
  }

  table {
    min-width: 600px;
  }
}

/* JsonFormEditor Modal Overrides */
.json-editor-modal-container {
  /* Override full-screen styling for modal use */
  border-radius: 8px;
  overflow: hidden;
}

.json-editor-modal-container :deep(.json-form-editor) {
  /* Remove full-screen height and background gradients */
  min-height: auto !important;
  background: rgb(var(--background)) !important;
  background-image: none !important;
  /* Remove the gradient classes entirely */
  background-color: rgb(var(--background)) !important;
}

/* Hide most of the fancy header but keep view toggle buttons */
.json-editor-modal-container :deep(.json-form-editor > div:first-child) {
  background: rgb(var(--background)) !important;
  background-image: none !important;
  border: none !important;
  padding: 0.5rem !important;
}

/* Hide the title and search sections but keep the view toggle */
.json-editor-modal-container :deep(.json-form-editor > div:first-child > div) {
  display: none !important;
}

.json-editor-modal-container
  :deep(.json-form-editor > div:first-child > div:last-child) {
  display: flex !important;
  justify-content: flex-end !important;
}

/* Show only the view toggle buttons */
.json-editor-modal-container :deep(.json-form-editor .flex.gap-1) {
  display: flex !important;
}

/* Hide any sticky header elements */
.json-editor-modal-container :deep(.sticky) {
  position: static !important;
}

/* Ensure main content area is clean */
.json-editor-modal-container :deep(.json-form-editor > div:not(:first-child)) {
  padding: 1rem !important;
  max-width: none !important;
  margin: 0 !important;
}

/* Style the actual JSON editing area */
.json-editor-modal-container :deep(.json-editor-content),
.json-editor-modal-container :deep(.json-view-content),
.json-editor-modal-container :deep(.form-view-content) {
  max-height: 500px !important;
  overflow-y: auto !important;
  border: 1px solid rgba(var(--border)) !important;
  border-radius: 6px !important;
  background: rgb(var(--background)) !important;
}

/* Remove any gradients and fancy styling from content areas */
.json-editor-modal-container :deep(*) {
  background-image: none !important;
}

/* Clean up any backdrop blur or glass effects */
.json-editor-modal-container :deep(.backdrop-blur-sm),
.json-editor-modal-container :deep(.bg-white\/60),
.json-editor-modal-container :deep(.bg-gray-900\/60) {
  backdrop-filter: none !important;
  background: rgb(var(--background)) !important;
}
</style>
