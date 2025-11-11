<template>

  <Card class="p-3">
    <PageHeader :title="'JSON Configuration Editor'"
      :description="'Professional configuration management with live validation'" iconName="mdi-code-json"
      :showStatus="false" :showRefresh="false" class="mb-3">
      <div class="flex items-center gap-2">
        <Chip size="small" variant="outline"
          class="mr-2 leading-none text-accent-background hover:text-accent-background  p-5 rounded-lg  hover:bg-background"
          :class="{
        'border-green-600': isValidConfiguration,
        'border-red-600': !isValidConfiguration,
      }">
          <Icon :name="isValidConfiguration ? 'mdi-check-circle' : 'mdi-alert-circle'
        " size="20" :class="{
          'text-green-600': isValidConfiguration,
          'text-red-600': !isValidConfiguration,
        }" class="mr-2" />
          <span class="font-medium">
            {{
            isValidConfiguration
            ? "Configuration is valid"
            : "Configuration has validation errors"
            }}
          </span>
        </Chip>
        <div class="relative">
          <Input v-model="searchQuery" placeholder="Search configuration fields...">
          <template #prepend>
            <Icon name="mdi-magnify" size="16" />
          </template>
          </Input>
        </div>
        <Button variant="outline" size="sm" @click="exportConfiguration">
          <Icon name="mdi-download" size="16" />
          Export
        </Button>
        <div class="bg-background border backdrop-blur-sm rounded-lg p-2 flex gap-1">
          <Button :variant="viewMode === 'form' ? 'secondary' : 'default'" size="sm" @click="viewMode = 'form'">
            Form View
          </Button>
          <Button :variant="viewMode === 'json' ? 'secondary' : 'default'" size="sm" @click="viewMode = 'json'">
            JSON View
          </Button>
        </div>

      </div>
    </PageHeader>
    <Divider class="my-3" />

    <Card class="p-3 bg-background">
      <!-- Form View -->
      <div v-if="viewMode === 'form'" class="p-0">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h2 class="text-xl font-semibold text-accent-background">
              <Icon name="mdi-table" size='22' class="mr-2" />
              Configuration Fields
            </h2>
            <p class="text-sm text-muted-foreground">
              Edit your configuration using the form controls below
            </p>
          </div>
          <div v-if="!loading" class="flex gap-4">
            <Button v-if="currentPath.length > 0" @click="backToPrevious" :disabled="readOnly" variant="danger"
              class="relative overflow-hidden group">
              <!-- Overlay (pulse effect) -->
              <div
                class="absolute inset-0 rounded-lg bg-white/20 opacity-0 group-hover:opacity-100 animate-pulse transition-opacity z-0">
              </div>

              <!-- Content -->
              <Icon name="mdi-arrow-left" size="18" class="mr-2 relative z-10" />
              <span class="relative z-10">Back</span>
            </Button>
            <Button v-if="isObject(currentObject)" @click="showAddFieldDialog = true" :disabled="readOnly"
              class="group relative bg-blue-500 hover:bg-blue-600 text-white font-medium px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
              <div
                class="absolute inset-0 rounded-lg bg-white/20 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity">
              </div>
              <Icon name="mdi-plus" size="18" class="mr-2 z-10" />
              <span class="relative z-10">Add Root Field</span>
            </Button>

            <Button v-if="!readOnly" @click="saveConfiguration"
              class="bg-green-500 hover:bg-green-600 text-white font-medium px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200">
              <Icon name="mdi-content-save" size="18" class="mr-2" />
              Save Changes
            </Button>
          </div>

        </div>
        <Divider class="my-3" />
        <!-- Enhanced Loading State -->
        <div v-if="loading" class="flex items-center justify-center py-16">
          <div class="flex flex-col items-center gap-4">
            <div class="relative">
              <div class="h-12 w-12 rounded-full border-4 border-blue-200 dark:border-blue-800"></div>
              <div
                class="absolute inset-0 h-12 w-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin">
              </div>
              <div
                class="absolute inset-2 h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 animate-pulse">
              </div>
            </div>
            <div class="text-center">
              <p class="text-base font-medium text-gray-900 dark:text-white">
                Loading Configuration
              </p>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Please wait while we prepare your editor...
              </p>
            </div>
          </div>
        </div>

        <!-- Premium Empty State -->
        <div v-else-if="isEmptyObject" class="flex flex-col items-center justify-center py-16 text-center">
          <div class="relative mb-6">
            <div
              class="h-20 w-20 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center shadow-lg">
              <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
              </div>
              <Icon name="mdi-database-outline" size="36" class="text-gray-400 dark:text-gray-500 z-10" />
            </div>
          </div>
          <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-3">
            Start Building Your Configuration
          </h3>
          <p class="text-base text-gray-600 dark:text-gray-300 mb-8 max-w-md leading-relaxed">
            Your configuration is currently empty. Create your first field to
            begin structuring your data with our powerful editor.
          </p>

          <Button @click="showAddFieldDialog = true" variant="default" class="relative overflow-hidden">
            <span class="absolute inset-0 rounded-lg bg-white/20 z-0"></span>
            <Icon name="mdi-plus" size="18" class="mr-2 relative z-10" />
            <span class="relative z-10">Create First Field</span>
          </Button>
        </div>

        <!-- Configuration Fields -->
        <template v-else>
          <div class="max-h-[700px] w-100 overflow-y-auto">
            <TransitionGroup name="json-field" tag="div" class="grid grid-cols-12 gap-4 w-100">
              <JsonFieldRenderer v-for="(value, key) in filteredFields" :key="`${currentPathString}-${key}`"
                :field-key="key as string" :field-value="value" :path="[...currentPath, key as string]"
                :level="currentPath.length" :read-only="readOnly" :expanded="expandedObjects.has(
                  [...currentPath, key as string].join('.')
                )
                  " @update="updateField" @remove="removeField" @clone="cloneField" @navigate="navigateToPath"
                @rename-key="renameField" @toggle-expand="(path) => toggleExpanded(path.join('.'))"
                class="col-span-12 xl:col-span-6" />
            </TransitionGroup>
          </div>

          <!-- Action Bar -->

        </template>
      </div>
      <!-- JSON View -->
      <div v-else-if="viewMode === 'json'" class="">
        <div class="flex justify-between items-center">
          <div>
            <h2 class="text-xl font-semibold text-accent-background">
              <Icon name="mdi-code-json" size='22' class="mr-2" />
              Configure JSON
            </h2>
            <p class="text-sm text-muted-foreground">
              Edit your configuration using the JSON below
            </p>
          </div>
          <div class="flex items-center gap-3">

            <div class="flex items-center gap-3">
              <Badge variant="secondary"
                class="bg-primary text-accent-foreground dark:bg-blue-900 dark:text-blue-200 font-semibold px-3 py-1.5">
                {{ jsonSize }}
              </Badge>
              <Badge v-if="jsonValidationError" variant="destructive" class="bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-300 font-semibold px-3 py-1.5 leading-none 
                animate-strong-pulse hover:bg-red-300 dark:hover:bg-red-800 rounded-md shadow-md">
                <Icon name="mdi-alert-circle" size="14" class="mr-1.5" />
                Validation Error
              </Badge>
              <Badge v-else-if="editableJsonText && !jsonValidationError"
                class="bg-green-100 text-green-700 font-semibold px-3 py-1.5 hover:bg-green-200 dark:bg-green-900 dark:text-green-300 dark:hover:bg-green-800">
                <Icon name="mdi-check-circle" size="14" class="mr-1.5" />
                Valid JSON
              </Badge>
              <Button variant="success" size="sm" @click="applyJsonChanges" :disabled="!hasJsonChanges || !!jsonValidationError || readOnly
                " class="relative 
">
                <div
                  class="absolute inset-0 rounded-md bg-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity">
                </div>
                <Icon name="mdi-check" size="16" class="mr-2 z-10" />
                <span class="relative z-10">Apply Changes</span>
              </Button>
              <Button variant="outline" size="sm" @click="revertJsonChanges" :disabled="!hasJsonChanges"
                class="bg-white/80  text-orange-700  font-medium px-4 py-2 backdrop-blur-sm transition-all duration-200">
                <Icon name="mdi-undo" size="16" class="mr-2" />
                Revert
              </Button>
              <Button variant="outline" size="sm" @click="copyJson" :disabled="copying"
                class="bg-white/80 text-blue-700  border-blue-500  font-medium px-4 py-2 backdrop-blur-sm transition-all duration-200">
                <Icon name="mdi-content-copy" size="16" class="mr-2" />
                {{ copyButtonText }}
              </Button>
            </div>
          </div>
        </div>
        <Divider class="my-3" />
        <div>
          <!-- Premium JSON Editor -->
          <div class="relative">
            <div class="rounded-lg border-2 border-primary overflow-hidden transition-all duration-300 shadow-lg"
              :class="{
              'border-red-400 dark:border-red-600 bg-gradient-to-br from-red-50 via-white to-red-50/50 dark:from-red-900/20 dark:via-gray-900 dark:to-red-900/10 shadow-red-200/50 dark:shadow-red-900/20':
                !!jsonValidationError,
              'border-green-400 dark:border-green-600 bg-gradient-to-br from-green-50 via-white to-green-50/50 dark:from-green-900/20 dark:via-gray-900 dark:to-green-900/10 shadow-green-200/50 dark:shadow-green-900/20':
                !jsonValidationError && editableJsonText && hasJsonChanges,
              'border-gray-300 dark:border-gray-600 bg-gradient-to-br from-white via-gray-50/30 to-white dark:from-gray-900 dark:via-gray-900/50 dark:to-gray-950':
                !jsonValidationError &&
                (!editableJsonText || !hasJsonChanges),
            }">
              <!-- Editor Header -->
              <div class="bg-primary px-4 py-3 border-b border-gray-700">
                <div class="flex items-center gap-2">
                  <div class="flex gap-1.5">
                    <div class="h-3 w-3 rounded-full bg-red-500"></div>
                    <div class="h-3 w-3 rounded-full bg-yellow-400"></div>
                    <div class="h-3 w-3 rounded-full bg-green-600"></div>
                  </div>
                  <span class="text-xs font-mono text-accent-foreground ml-2">config.json</span>
                </div>
              </div>

              <Textarea :value="editableJsonText" @input="
                (e) => {
                  editableJsonText = e.target.value;
                  validateJson();
                }
              " :key="`json-editor-${viewMode}`" :readonly="readOnly" rows="22"
                class="font-mono text-sm leading-relaxed bg-card text-accent-background border-none resize-none focus:ring-0 focus:outline-none w-full p-6 selection:bg-blue-500/30 rounded-none"
                placeholder="Enter valid JSON configuration here..." />
            </div>

            <!-- Enhanced Status Messages -->
            <div v-if="jsonValidationError"
              class="mt-6 p-5 bg-gradient-to-r from-red-50 to-red-100/50 dark:from-red-900/30 dark:to-red-800/20 border-l-4 border-red-500 rounded-r-xl shadow-sm">
              <div class="flex items-start gap-4">
                <div
                  class="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center flex-shrink-0">
                  <Icon name="mdi-alert-circle" size="20" class="text-red-600 dark:text-red-400" />
                </div>
                <div class="flex-1">
                  <p class="text-base font-semibold text-red-800 dark:text-red-200 mb-2">
                    JSON Validation Error
                  </p>
                  <p class="text-sm text-red-700 dark:text-red-300 leading-relaxed">
                    {{ jsonValidationError }}
                  </p>
                  <p class="text-xs text-red-600 dark:text-red-400 mt-2 italic">
                    Please fix the syntax errors above to continue
                  </p>
                </div>
              </div>
            </div>

            <div v-else-if="
              editableJsonText && !jsonValidationError && hasJsonChanges
            "
              class="mt-6 p-5 bg-gradient-to-r from-green-50 to-emerald-100/50 dark:from-green-900/30 dark:to-emerald-800/20 border-l-4 border-green-500 rounded-r-xl shadow-sm">
              <div class="flex items-center gap-4">
                <div
                  class="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center flex-shrink-0">
                  <Icon name="mdi-check-circle" size="20" class="text-green-600 dark:text-green-400" />
                </div>
                <div class="flex-1">
                  <p class="text-base font-semibold text-green-800 dark:text-green-200">
                    Configuration Ready
                  </p>
                  <p class="text-sm text-green-700 dark:text-green-300 mt-1">
                    Your JSON is valid and ready to apply
                  </p>
                  <p class="text-xs text-green-600 dark:text-green-400 mt-2 italic">
                    Click "Apply Changes" to save your modifications
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
    <!-- Add Field Dialog -->
    <JsonAddField v-model="showAddFieldDialog" :existing-keys="Object.keys(currentObject || {})" @add="addNewField" />
    <!-- Snackbar for notifications -->
    <Snackbar v-model="snackbar" :timeout="3000" :color="snackbarColor" :message="snackbarMessage"
      location="bottom-right" />
  </Card>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from "vue";
import {
  getValueAtPath,
  setValueAtPath,
  removeValueAtPath,
  cloneFieldWithUniqueName,
  formatBytes,
} from "./utils/jsonHelpers";

// Components
import JsonBreadcrumb from "./components/JsonBreadcrumb.vue";
import JsonFieldRenderer from "./components/JsonFieldRenderer.vue";
import JsonAddField from "./components/JsonAddField.vue";

// UI Components
import Button from "~/components/ui/Button.vue";
import Input from "~/components/ui/Input.vue";
import Textarea from "~/components/ui/Textarea.vue";
import Badge from "~/components/ui/Badge.vue";
import Icon from "~/components/ui/Icon.vue";
import Snackbar from "~/components/ui/Snackbar.vue";
import Card from "../ui/Card.vue";
import PageHeader from "../ui/PageHeader.vue";
import Chip from "../ui/Chip.vue";
import Divider from "../ui/Divider.vue";

interface Props {
  modelValue: Record<string, any> | any[];
  title?: string;
  breadcrumbRoot?: string;
  readOnly?: boolean;
  exportFilename?: string;
}

interface Emits {
  (e: "update:modelValue", value: Record<string, any> | any[]): void;
}

const props = withDefaults(defineProps<Props>(), {
  title: "",
  breadcrumbRoot: "Root",
  readOnly: false,
});

const emit = defineEmits<Emits>();

// State
const internalValue = ref<any>(null);
const viewMode = ref<"form" | "json">("form");
const currentPath = ref<string[]>([]);
const loading = ref(false);
const showAddFieldDialog = ref(false);
const snackbar = ref(false);
const snackbarMessage = ref("");
const snackbarColor = ref<"success" | "error" | "warning" | "info">("success");
const copying = ref(false);
const copyButtonText = ref("Copy");
const editableJsonText = ref("");
const jsonValidationError = ref<string | null>(null);
const originalJsonText = ref("");
const searchQuery = ref("");
const expandedObjects = ref<Set<string>>(new Set());

// Computed
const currentObject = computed(() => {
  if (!internalValue.value) return {};
  if (currentPath.value.length === 0) return internalValue.value;
  return getValueAtPath(internalValue.value, currentPath.value);
});

const currentPathString = computed(() => {
  return currentPath.value.join(".");
});

const isEmptyObject = computed(() => {
  return (
    isObject(currentObject.value) &&
    Object.keys(currentObject.value).length === 0
  );
});

const formattedJson = computed(() => {
  try {
    return JSON.stringify(internalValue.value, null, 2);
  } catch (e) {
    return "{}";
  }
});

const jsonSize = computed(() => {
  const bytes = new TextEncoder().encode(formattedJson.value).length;
  return formatBytes(bytes);
});

const hasJsonChanges = computed(() => {
  return editableJsonText.value !== originalJsonText.value;
});

const isValidConfiguration = computed(() => {
  try {
    if (!internalValue.value) return false;
    JSON.stringify(internalValue.value);
    return !jsonValidationError.value;
  } catch {
    return false;
  }
});

const filteredFields = computed(() => {
  if (!searchQuery.value || !currentObject.value) return currentObject.value;

  const query = searchQuery.value.toLowerCase();
  const filtered = {};

  for (const [key, value] of Object.entries(currentObject.value)) {
    if (
      key.toLowerCase().includes(query) ||
      (typeof value === "string" && value.toLowerCase().includes(query))
    ) {
      filtered[key] = value;
    }
  }

  return filtered;
});

// Methods
const isObject = (value: any): boolean => {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};

const navigateTo = (path: string[]) => {
  currentPath.value = [...path];
};

const backToPrevious = () => {
  if (currentPath.value.length === 0) return;
  currentPath.value.pop();
};

const navigateToPath = (path: string[]) => {
  currentPath.value = [...path];
};

const updateField = ({ path, value }: { path: string[]; value: any }) => {
  const newValue = JSON.parse(JSON.stringify(internalValue.value));
  setValueAtPath(newValue, path, value);
  internalValue.value = newValue;
};

const removeField = (key: string) => {
  const fullPath = [...currentPath.value, key];
  const newValue = JSON.parse(JSON.stringify(internalValue.value));
  removeValueAtPath(newValue, fullPath);
  internalValue.value = newValue;
  showNotification(`Field "${key}" removed`, "info");
};

const cloneField = (key: string) => {
  const obj = currentObject.value;
  const { newKey, value } = cloneFieldWithUniqueName(obj, key);

  const newInternalValue = JSON.parse(JSON.stringify(internalValue.value));
  const targetObj =
    currentPath.value.length === 0
      ? newInternalValue
      : getValueAtPath(newInternalValue, currentPath.value);

  targetObj[newKey] = value;
  internalValue.value = newInternalValue;

  showNotification(`Cloned "${key}" as "${newKey}"`, "success");
};

const addNewField = ({
  key,
  type,
  value,
}: {
  key: string;
  type: string;
  value: any;
}) => {
  const newInternalValue = JSON.parse(JSON.stringify(internalValue.value));
  const targetObj =
    currentPath.value.length === 0
      ? newInternalValue
      : getValueAtPath(newInternalValue, currentPath.value);

  targetObj[key] = value;
  internalValue.value = newInternalValue;

  showNotification(`Added field "${key}"`, "success");
};

const renameField = ({
  oldKey,
  newKey,
}: {
  oldKey: string;
  newKey: string;
}) => {
  if (oldKey === newKey) return;

  const newInternalValue = JSON.parse(JSON.stringify(internalValue.value));
  const targetObj =
    currentPath.value.length === 0
      ? newInternalValue
      : getValueAtPath(newInternalValue, currentPath.value);

  // Check if new key already exists
  if (targetObj.hasOwnProperty(newKey)) {
    showNotification(`Key "${newKey}" already exists`, "error");
    return;
  }

  // Move value from old key to new key
  const value = targetObj[oldKey];
  delete targetObj[oldKey];
  targetObj[newKey] = value;

  internalValue.value = newInternalValue;
  showNotification(`Renamed "${oldKey}" to "${newKey}"`, "success");
};

const renameBreadcrumbKey = ({
  oldKey,
  newKey,
}: {
  oldKey: string;
  newKey: string;
}) => {
  if (oldKey === newKey) return;

  // For breadcrumb, we need to rename the key at the parent level of the current path
  const newInternalValue = JSON.parse(JSON.stringify(internalValue.value));
  const parentPath = currentPath.value.slice(0, -1);
  const targetObj =
    parentPath.length === 0
      ? newInternalValue
      : getValueAtPath(newInternalValue, parentPath);

  // Check if new key already exists
  if (targetObj.hasOwnProperty(newKey)) {
    showNotification(`Key "${newKey}" already exists`, "error");
    return;
  }

  // Move value from old key to new key
  const value = targetObj[oldKey];
  delete targetObj[oldKey];
  targetObj[newKey] = value;

  internalValue.value = newInternalValue;

  // Update current path to reflect the new key
  const newPath = [...parentPath, newKey];
  currentPath.value = newPath;

  showNotification(`Renamed "${oldKey}" to "${newKey}"`, "success");
};

const copyJson = async () => {
  copying.value = true;
  try {
    const textToCopy =
      viewMode.value === "json" ? editableJsonText.value : formattedJson.value;
    await navigator.clipboard.writeText(textToCopy);
    copyButtonText.value = "Copied!";
    setTimeout(() => {
      copyButtonText.value = "Copy";
    }, 2000);
  } catch (error) {
    showNotification("Failed to copy to clipboard", "error");
  } finally {
    copying.value = false;
  }
};

const showNotification = (
  message: string,
  color: "success" | "error" | "warning" | "info" = "success"
) => {
  snackbarMessage.value = message;
  snackbarColor.value = color;
  snackbar.value = true;
};

const expandAll = () => {
  const allObjectPaths = [];
  const findObjectPaths = (obj: any, path: string[] = []) => {
    if (isObject(obj) || Array.isArray(obj)) {
      allObjectPaths.push(path.join("."));
      for (const [key, value] of Object.entries(obj)) {
        findObjectPaths(value, [...path, key]);
      }
    }
  };
  findObjectPaths(internalValue.value);
  expandedObjects.value = new Set(allObjectPaths);
  showNotification("All objects expanded", "info");
};

const collapseAll = () => {
  expandedObjects.value.clear();
  showNotification("All objects collapsed", "info");
};

const exportConfiguration = async () => {
  try {
    const jsonString = JSON.stringify(internalValue.value, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;

    // Use custom filename if provided, otherwise use default
    const filename = props.exportFilename || "configuration.json";
    a.download = filename;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification("Configuration exported successfully", "success");
  } catch (error) {
    showNotification("Failed to export configuration", "error");
  }
};

const toggleExpanded = (path: string) => {
  if (expandedObjects.value.has(path)) {
    expandedObjects.value.delete(path);
  } else {
    expandedObjects.value.add(path);
  }
};

const saveConfiguration = () => {
  // Emit the updated configuration - parent component will handle saving
  emit("update:modelValue", internalValue.value);
  showNotification("Configuration saved successfully", "success");
};

// JSON editing methods
const updateEditableJsonText = () => {
  try {
    editableJsonText.value = JSON.stringify(internalValue.value, null, 2);
    originalJsonText.value = editableJsonText.value;
    jsonValidationError.value = null;
  } catch (error) {
    editableJsonText.value = "{}";
    originalJsonText.value = editableJsonText.value;
    jsonValidationError.value = null;
  }
};

const validateJson = () => {
  if (!editableJsonText.value.trim()) {
    jsonValidationError.value = "JSON cannot be empty";
    return false;
  }

  try {
    JSON.parse(editableJsonText.value);
    jsonValidationError.value = null;
    return true;
  } catch (error) {
    jsonValidationError.value = `Invalid JSON: ${(error as Error).message}`;
    return false;
  }
};

const applyJsonChanges = () => {
  if (!validateJson()) {
    showNotification("Cannot apply invalid JSON", "error");
    return;
  }

  try {
    const newValue = JSON.parse(editableJsonText.value);
    internalValue.value = newValue;
    originalJsonText.value = editableJsonText.value;
    currentPath.value = []; // Reset navigation to root
    showNotification("JSON changes applied successfully", "success");
  } catch (error) {
    showNotification("Failed to apply JSON changes", "error");
  }
};

const revertJsonChanges = () => {
  editableJsonText.value = originalJsonText.value;
  jsonValidationError.value = null;
  showNotification("JSON changes reverted", "info");
};

// Public methods for parent components
const getValue = () => {
  return internalValue.value;
};

const isValid = () => {
  try {
    JSON.stringify(internalValue.value);
    return true;
  } catch {
    return false;
  }
};

const reset = () => {
  internalValue.value = JSON.parse(JSON.stringify(props.modelValue || {}));
  currentPath.value = [];
  updateEditableJsonText();
  showNotification("Editor reset", "info");
};

// Expose methods
defineExpose({
  getValue,
  isValid,
  reset,
});

// Initialize JSON text on mount
onMounted(() => {
  // Ensure we have data before updating
  if (internalValue.value) {
    updateEditableJsonText();
  }
  // Also trigger after a slight delay to handle async initialization
  nextTick(() => {
    if (internalValue.value) {
      updateEditableJsonText();
    }
  });
});

// Watchers
watch(
  () => props.modelValue,
  (newVal) => {
    // Only update if the value actually changed
    const newValueStr = JSON.stringify(newVal || {});
    const currentValueStr = JSON.stringify(internalValue.value || {});
    if (newValueStr !== currentValueStr) {
      internalValue.value = JSON.parse(newValueStr);
      nextTick(() => {
        updateEditableJsonText();
      });
    }
  },
  { immediate: true, deep: true }
);

watch(
  internalValue,
  (newVal) => {
    // Only emit if the value actually changed
    const newValueStr = JSON.stringify(newVal);
    const currentValueStr = JSON.stringify(props.modelValue || {});
    if (newValueStr !== currentValueStr) {
      emit("update:modelValue", newVal);
    }
    // Update editable JSON text when internal value changes
    updateEditableJsonText();
    nextTick(() => {
      updateEditableJsonText();
    });
  },
  { deep: true, immediate: true }
);

watch(
  viewMode,
  (newMode) => {
    if (newMode === "json") {
      // Switching to JSON view - sync the editable text immediately
      updateEditableJsonText();
      nextTick(() => {
        updateEditableJsonText();
      });
    } else if (newMode === "form") {
      // Switching to form view - check if there are unsaved JSON changes
      if (hasJsonChanges.value && validateJson()) {
        showNotification(
          "You have unsaved JSON changes. Switch to JSON view to apply or revert them.",
          "warning"
        );
      }
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.json-form-editor {
  min-height: 400px;
}

/* Field animations */
.json-field-enter-active,
.json-field-leave-active {
  transition: all 0.3s ease;
}

.json-field-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.json-field-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

/* Scrollbar styling */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: hsl(var(--muted));
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: hsl(var(--muted-foreground) / 0.3);
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: hsl(var(--muted-foreground) / 0.5);
}
</style>
