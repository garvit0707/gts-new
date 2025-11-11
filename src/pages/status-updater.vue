<template>
  <div v-if="route.query.consulate" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Status Updater for ${consulate} `" description="Update Shipment Tracking Information"
        iconName="mdi-train-car" :showRefresh="true" @refresh="refreshData">
        <Button variant="default" class="leading-none" @click="router.push('/dashboard')">
          <Icon name="mdi-backburger mr-1" size="18" /> Back to Consulate
        </Button>
      </PageHeader>
    </Card>
    <Card class="p-3 px-2 mb-3 flex justify-between items-center">
      <div class="header-actions">
        <Chip size="small" variant="secondary" class="ml-2">Applicant Length : {{ applicants.length }}</Chip>
        <Chip v-if="applicantsUpdatedLength" size="small" variant="success" class="mr-2">
          <Icon name="mdi-check-circle" size="sm" class="mr-1" />
          {{ applicantsUpdatedLength }} Updated
        </Chip>
        <Chip v-if="invalidApplicantsLength" size="small" variant="error" class="mr-2">
          <Icon name="mdi-alert-circle" size="sm" class="mr-1" />
          {{ invalidApplicantsLength }} Errors
        </Chip>
      </div>
      <div class="flex  gap-2">
        <Button @click="downloadTemplate" size="sm" class="hover-lift leading-none" variant="warning">
          <Icon name="mdi-file-download" size="16" class="mr-2" /> <span class="">Download Template</span>
        </Button>
        <!-- Upload File -->
        <Button @click="uploadFile" size="sm" class="hover-lift leading-none">
          <Icon name="mdi-upload" size="16" class="mr-2" /> <span class="">Upload File</span>
        </Button>
        <!-- Update All -->
        <Button @click="updateAll" size="sm" :disabled="!canUpdateAll" class="hover-lift leading-none"
          variant="success">
          <Icon name="mdi-check-all" size="16" class="mr-2" /> <span class="">Update All</span>
        </Button>
        <Menu v-model="fabOpen" placement="bottom-start" class="relative">
          <template #trigger>
            <Button variant="ghost" size="sm" title="Export">
              Export
              <Icon name="mdi-chevron-down" size="18" class="ml-1" />
            </Button>
          </template>
          <template #content>
            <button :disabled="!applicantsUpdatedLength"
              class="menu-item w-full text-left px-3 py-2 hover:bg-accent rounded-md border-b text-accent-background"
              @click="exportSuccess(); fabOpen = false">
              Success
            </button>
            <button :disabled="!invalidApplicantsLength"
              class="menu-item w-full text-left px-3 py-2 hover:bg-accent rounded-md border-b text-accent-background"
              @click="exportErrors(); fabOpen = false">
              Pending
            </button>
          </template>
        </Menu>
      </div>
    </Card>

    <Card v-if="showLoadingScreen" class="p-3">
      <div class="loading-container">
        <Progress :model-value="0" indeterminate color="primary" size="lg" class="w-12 mx-auto" />
        <p class="mt-3 text-muted-foreground">Processing updates...</p>
      </div>
    </Card>
    <DataTable v-else :headers="headers" :items="filteredApplicants" :items-per-page="itemsPerPage" :show-header="false"
      :paginated="true" class="compact-table pb-3">
      <template v-slot:item="{ item, index }">
        <TableRow :class="{ 'updated-row': item.updated }">
          <TableCell class="p-2">
            <Input v-model="item.trackingNumber" size="sm" :disabled="item.updated" placeholder="Tracking #"
              class="compact-field" />
          </TableCell>
          <TableCell class="p-2">
            <Input v-model="item.uid" size="sm" :disabled="item.updated" placeholder="UID" class="compact-field" />
          </TableCell>
          <TableCell class="p-2">
            <Input v-model="item.passport" size="sm" :disabled="item.updated" placeholder="Passport"
              class="compact-field" />
          </TableCell>
          <TableCell class="p-2">
            <Select v-model="item.status" :options="statusOptions" size="sm" :disabled="item.updated"
              class="compact-field" />
          </TableCell>
          <TableCell class="p-2 text-center flex items-center  gap-1">
            <Button v-if="!item.updated" size="sm" color="default" @click="updateStatus(item)" :loading="item.loading"
              class="hover-lift">
              Update
            </Button>
            <Button v-else variant="success" size="sm">
              <Icon name="mdi-check-circle" size="small" /> Updated Successfully
            </Button>
            <Button v-if="!item.updated" size="sm" variant="danger" @click="deleteRow(item)" :loading="item.loading"
              class="hover-lift">
              <!-- <Icon name="mdi-delete" size="small" class="cursor-pointer text-accent-foreground" /> -->
              Delete
            </Button>
            <Button v-if="index == filteredApplicants.length - 1" size="sm" variant="secondary" @click="addNewRow">
              Add New Row
            </Button>
          </TableCell>
        </TableRow>
      </template>
    </DataTable>


    <!-- Hidden File Input -->
    <input type="file" ref="fileInput" @change="handleFileUpload" accept=".xml,.xlsx,.xls" style="display: none" />

    <!-- Snackbar for notifications -->
    <Snackbar v-model="snackbar" :timeout="timeout" :color="snackbar_color" position="top" class="rounded-full">
      <div class="flex items-center">
        <Icon v-if="snackbar_color === 'success'" name="mdi-check-circle" class="mr-2" />
        <Icon v-else-if="snackbar_color === 'error'" name="mdi-alert-circle" class="mr-2" />
        <span>{{ snackbar_message }}</span>
      </div>
    </Snackbar>
  </div>
  <div v-else id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Select a Consulate to Start Batch`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants"></PageHeader>
    </Card>
    <Card class="p-3">
      <ConsulateSelector :isDirect="true" />
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import * as XLSX from "xlsx";
import { useAtlasApi } from '~/composables/api';
import { useProcessPassportsBase } from '~/composables/useProcessPassportsBase';
import { useCsvExport } from '~/composables/useCsvExport';
import { useAcsUid } from '~/composables/useAcsUid';
// Components are auto-imported by Nuxt from ~/components/ui/
import { definePageMeta } from '#imports';


const router  = useRouter()

// Define page meta
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
});

// Composables
const route = useRoute();
const { doMarkDocumentTracker: apiDoMarkDocumentTracker, doSearchInAtlas: apiDoSearchInAtlas, doMarkDocumentTrackers: apiDoMarkDocumentTrackers } = useAtlasApi();
const baseComposable = useProcessPassportsBase();
const { exportToCSV } = useCsvExport();

// State from base composable
const { consulate, isAtlas360, country } = baseComposable;
const { isAcs } = useAcsUid();

// Local state
const showLoadingScreen = ref(false);
const defaultStatus = ref(route.params.defaultStatus || null);
const snackbar = ref(false);
const snackbar_message = ref('');
const timeout = ref(3000);
const snackbar_color = ref('success');
const updatedApplicants = ref<any[]>([]);
const updatedApplicantsWithDetails = ref<any[]>([]);
const invalidApplicants = ref<any[]>([]);
const applicants = ref<any[]>([
  {
    trackingNumber: '',
    uid: '',
    passport: '',
    status: defaultStatus.value,
    updated: false,
    loading: false,
  },
]);

// New state for enhanced UI
const search = ref('');
const filteredApplicants = ref<any[]>([]);
const fabOpen = ref(false);
const itemsPerPage = ref(25);

// Status options
const statusOptions = [
  'Origination Scan',
  'In Transit From Post',
  'Ready For Pickup',
  'Picked Up',
  'Delivered To Post',
  'In Transit To Post',
  'Returned To Post',
];

// Headers for data table
const headers = ref([
  {
    title: 'Tracking Number',
    align: 'left' as const,
    key: 'trackingNumber',
    sortable: true,
  },
  {
    title: 'UID',
    align: 'left' as const,
    key: 'uid',
    sortable: true,
  },
  {
    title: 'Passport',
    align: 'left' as const,
    key: 'passport',
    sortable: true,
  },
  {
    title: 'Status',
    align: 'left' as const,
    key: 'status',
    sortable: false,
  },
  {
    title: 'Actions',
    align: 'center' as const,
    key: 'actions',
    sortable: false,
  },
]);
const fileInput = ref<HTMLInputElement>();

// Computed
const invalidApplicantsLength = computed(() => {
  return invalidApplicants.value.length;
});

const applicantsUpdatedLength = computed(() => {
  return updatedApplicants.value.length;
});

const exportDetails = computed(() => {
  return route.query.exportDetails === "true";
});

const canUpdateAll = computed(() => {
  return applicants.value.length > 1 ||
    (applicants.value.length === 1 && applicants.value[0].status);
});

// Methods
const updateStatus = async (item: any) => {
  const hasValidUID =
    item.uid && (String(item.uid).length == 8 || String(item.uid).length == 9);
  if (!item.status || !hasValidUID) {
    snackbar_message.value =
      "Please provide a valid UID (8/9 digits) and select a status. If you searched by passport, the UID should be automatically populated.";
    snackbar_color.value = "error";
    snackbar.value = true;
    return;
  }

  item.loading = true;

  try {
    await apiDoMarkDocumentTracker(
      item.trackingNumber,
      item.uid,
      item.status,
      isAtlas360.value,
      isAcs.value
    );

    item.updated = true;
    updatedApplicants.value.push(item);
    snackbar_message.value = `${item.uid} updated`;
    snackbar_color.value = "success";
    snackbar.value = true;
  } catch (error) {
    snackbar_message.value = `Failed to update ${item.uid}`;
    snackbar_color.value = "error";
    snackbar.value = true;
    console.error(error);
  } finally {
    item.loading = false;
  }
};

const uploadFile = () => {
  fileInput.value?.click();
};

const handleFileUpload = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();
    if (fileExtension === "xml") {
      processXMLFile(file);
    } else if (fileExtension === "xlsx" || fileExtension === "xls") {
      processExcelFile(file);
    } else {
      alert("Please upload a valid XML or Excel file.");
    }

    (event.target as HTMLInputElement).value = "";
  }
};

const processXMLFile = (file: File) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const xmlString = e.target?.result as string;
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "application/xml");

    const parserError = xmlDoc.getElementsByTagName("parsererror");
    if (parserError.length > 0) {
      alert("Error parsing XML file.");
      return;
    }

    const applicantsNodes = xmlDoc.getElementsByTagName("ROWS");
    if (applicantsNodes.length === 0) {
      alert("No data found in XML.");
      return;
    }

    for (let i = 0; i < applicantsNodes.length; i++) {
      const applicant = applicantsNodes[i];
      const trackingNumberNode = applicant.getElementsByTagName("stdessuid")[0];
      const uidNode = applicant.getElementsByTagName("stdessuid")[0];
      const statusNode = applicant.getElementsByTagName("stdesssts")[0];

      const trackingNumber = trackingNumberNode
        ? trackingNumberNode.textContent?.trim() || ''
        : '';
      const uid = uidNode ? uidNode.textContent?.trim() || '' : '';
      const status = statusNode
        ? capitalizeWords(statusNode.textContent?.trim() || '')
        : defaultStatus.value;

      applicants.value.push({
        trackingNumber,
        uid,
        passport: '',
        status,
        updated: false,
      });
    }
  };
  reader.readAsText(file);
};

const capitalizeWords = (str: string) => {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
};

const processExcelFile = (file: File) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const data = new Uint8Array(e.target?.result as ArrayBuffer);
    const workbook = XLSX.read(data, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    jsonData.forEach((row: any) => {
      const status = row["Status"]
        ? capitalizeWords(row["Status"])
        : defaultStatus.value;
      applicants.value.push({
        trackingNumber: row["Tracking Number"] || "",
        uid: row["UID"] || "",
        passport: row["Passport"] || "",
        status,
        updated: false,
      });
    });
  };
  reader.readAsArrayBuffer(file);
};

const downloadTemplate = () => {
  const headers = ["Tracking Number", "UID", "Passport", "Status"];
  const worksheet = XLSX.utils.aoa_to_sheet([headers]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
  XLSX.writeFile(workbook, "template.xlsx");
};

const updatedApplicantRecords = () => {
  const updatedAt = new Date().toISOString();
  let theArray = exportDetails.value
    ? [...updatedApplicantsWithDetails.value, ...updatedApplicants.value]
    : updatedApplicants.value;

  return theArray.map((obj) => ({
    ...obj,
    updatedAt,
  }));
};

const chunk = <T>(array: T[], size: number): T[][] => {
  const chunked = [];
  for (let i = 0; i < array.length; i += size) {
    chunked.push(array.slice(i, i + size));
  }
  return chunked;
};

const lookupApplicants = async (dtArray: any[]) => {
  const searchArray: string[] = [];
  const returnedArray: string[] = [];

  const hasPassportData = dtArray.some(
    (element) => element.passport && element.passport.trim()
  );
  const searchField = hasPassportData ? "passport" : "uid";

  dtArray.forEach((element) => {
    if (searchField === "passport") {
      searchArray.push(`${element.passport}`);
    } else {
      searchArray.push(`${element.uid}`);
    }
  });

  const response = await apiDoSearchInAtlas(
    searchArray,
    searchField,
    isAtlas360.value
  );

  response.data.applicants.forEach(({ applicant }: any) => {
    if (
      applicant &&
      (!applicant.TrueAccount__r ||
        applicant["TrueAccount__r"]["Name"].toLowerCase() ===
        country.value.toLowerCase())
    ) {

      const searchValue =
        searchField === "passport"
          ? `${applicant.Passport_Number__c || ""}`
          : `${applicant.UID__c}`;
      try {
        if (searchArray.indexOf(searchValue) !== -1) {
          applicant["TrueAccount__r"] = country.value.toLowerCase();
          returnedArray.push(searchValue);
          updatedApplicantsWithDetails.value.push(applicant);

          if (searchField === "passport") {
            const matchingItem = dtArray.find(
              (item) => item.passport === searchValue
            );
            if (matchingItem && applicant.UID__c) {
              matchingItem.uid = `${applicant.UID__c}`;
            }
          }
        } else {
          invalidApplicants.value.push({ [searchField]: searchValue });
        }
      } catch (error) {
        console.log(error);
      }
    }
  });

  const missing = searchArray.filter(
    (item) => !returnedArray.includes(item)
  );
  missing.forEach((i) => {
    invalidApplicants.value.push({ [searchField]: i });
  });
};

const updateAll = async () => {
  let index = 0;
  let batchSize = 20;
  updatedApplicantsWithDetails.value = [];
  invalidApplicants.value = [];
  updatedApplicants.value = [];

  showLoadingScreen.value = true;

  if (applicants.value.length > 0 && !applicants.value[0].status) {
    applicants.value.shift();
  }
  if (isAtlas360.value) {
    const batches = chunk(applicants.value, batchSize);

    for (let index = 0; index < batches.length; index++) {
      const myArray = batches[index];

      updatedApplicants.value.push(...myArray);

      try {
        if (exportDetails.value) {
          snackbar_message.value = `looking up ${myArray.length} records in Atlas`;
          snackbar.value = true;

          await lookupApplicants(myArray);
        }
      } catch (error) {
        console.log(error);

        const message = `1. CGI API occurred at ${new Date().toUTCString()} batch index ${index} first uid is ${myArray[0].uid
          }`;

        confirm(message);
      }

      try {
        snackbar_message.value = `updating status for ${myArray.length} records in Atlas`;
        snackbar.value = true;

        const updates = myArray.map((item) => ({
          trackingNumber: item.trackingNumber,
          uid: item.uid,
          newStatus: item.status,
        }));
        await apiDoMarkDocumentTrackers(updates);

        myArray.forEach((element) => {
          element.updated = true;
        });

        applicants.value = applicants.value.slice(batchSize);
      } catch (error) {
        console.log(error);

        const message = `2. CGI API occurred at ${new Date().toUTCString()} batch index ${index} first uid is ${myArray[0].uid
          }`;

        confirm(message);
      }
    }
  } else {
    const updateNext = () => {
      if (index < applicants.value.length) {
        const item = applicants.value[index];

        if (!item.updated) {
          updateStatus(item);
        }
        index++;
        setTimeout(updateNext, 50);
      }
    };
    updateNext();
  }

  showLoadingScreen.value = false;
};

// New methods for enhanced UI
const filterItems = () => {
  if (!search.value) {
    filteredApplicants.value = applicants.value;
    return;
  }

  const searchLower = search.value.toLowerCase();
  filteredApplicants.value = applicants.value.filter(item =>
    item.trackingNumber?.toLowerCase().includes(searchLower) ||
    item.uid?.toLowerCase().includes(searchLower) ||
    item.passport?.toLowerCase().includes(searchLower) ||
    item.status?.toLowerCase().includes(searchLower)
  );
};

const refreshData = () => {
  // Reset to initial state
  applicants.value = [
    {
      trackingNumber: '',
      uid: '',
      passport: '',
      status: defaultStatus.value,
      updated: false,
      loading: false,
    },
  ];
  updatedApplicants.value = [];
  updatedApplicantsWithDetails.value = [];
  invalidApplicants.value = [];
  search.value = '';
  filterItems();
  fabOpen.value = false;
};

const exportSuccess = () => {
  const dataToExport = updatedApplicantRecords();
  exportToCSV(dataToExport, 'status_updates');
  fabOpen.value = false;
};

const exportErrors = () => {
  if (invalidApplicants.value.length > 0) {
    exportToCSV(invalidApplicants.value, 'errors');
  }
  fabOpen.value = false;
};

const deleteRow = (item: any) => {
  const index = applicants.value.indexOf(item);
  if (index > -1) {
    if (applicants.value.length === 1) {
      // Clear the content and add a new row
      applicants.value[0] = {
        trackingNumber: '',
        uid: '',
        passport: '',
        status: defaultStatus.value,
        updated: false,
        loading: false,
      };
      applicants.value.push({
        trackingNumber: '',
        uid: '',
        passport: '',
        status: defaultStatus.value,
        updated: false,
        loading: false,
      });
    } else {
      applicants.value.splice(index, 1);
    }
  }
};

const addNewRow = () => {
  applicants.value.push({
    trackingNumber: '',
    uid: '',
    passport: '',
    status: defaultStatus.value,
    updated: false,
    loading: false,
  });
};

// Lifecycle hooks
onMounted(() => {
  // Initialize filtered applicants
  filterItems();
});

// Watch for changes in applicants to update filtered list
watch(applicants, () => {
  filterItems();
}, { deep: true });
</script>

<style scoped>
/* Status Updater Page */
.status-updater-page {
  @apply min-h-screen bg-background;
}

.container-fluid {
  @apply w-full px-4 sm:px-6 lg:px-8;
}

/* Ultra-Compact Header (44px) */
.magic-header {
  @apply h-11 px-4 relative overflow-hidden;
  @apply bg-gradient-to-br from-primary/5 to-primary/10;
  @apply border-b border-primary/10;

}

.header-content {
  @apply flex items-center h-full relative z-10;
}

.icon-badge {
  @apply w-8 h-8 flex items-center justify-center;
  @apply rounded-lg mr-3 relative overflow-hidden;
  @apply transition-transform duration-300;
  @apply bg-primary/10 text-primary;
}

.icon-badge:hover {
  transform: rotate(10deg) scale(1.1);
}

.header-text {
  @apply flex flex-col justify-center;
}

.header-title {
  @apply text-xl font-semibold leading-tight m-0;
}

.header-subtitle {
  @apply text-sm opacity-70 leading-tight;
}

.header-actions {
  @apply flex items-center gap-2;
}

/* Border beam effect */
.magic-header::after {
  content: '';
  @apply absolute -bottom-px left-0 h-px w-[100px];
  background: linear-gradient(90deg, transparent, currentColor, transparent);
  animation: borderBeam 3s linear infinite;
}

/* Custom Table Header */
.table-header {
  @apply h-10 px-4 flex items-center justify-between;
  @apply border-b border-border;
}

.table-title {
  @apply flex items-center font-medium text-sm;
}

.table-actions {
  @apply flex items-center gap-2;
}

.table-search {
  @apply max-w-[300px];
}

/* Data Table Styling */
.data-table-card {
  @apply rounded-lg overflow-hidden;
}

.compact-table {
  @apply text-sm;
}

.compact-field {
  @apply w-full;
}

.updated-row {
  /* @apply opacity-60 bg-success/5; */
}

/* Loading Container */
.loading-container {
  @apply flex flex-col items-center justify-center min-h-[300px];
}

.loading-container p {
  @apply text-sm;
}

/* Floating Action Button */
.floating-actions {
  @apply fixed bottom-6 right-6 z-[999];
}

.fab-main {
  @apply shadow-lg transition-all duration-300;
  @apply hover:-translate-y-0.5 hover:shadow-xl;
}

.speed-dial-actions {
  @apply absolute bottom-[70px] right-0;
  @apply flex flex-col-reverse gap-3;
}

.speed-dial-item {
  @apply flex items-center justify-end gap-2;
}

.speed-dial-label {
  @apply bg-background px-3 py-1 rounded-full;
  @apply text-xs whitespace-nowrap shadow-md;
  @apply opacity-0 translate-x-2.5;
  animation: slideIn 0.3s ease forwards;
}

/* Hover lift effect */
.hover-lift {
  @apply transition-all duration-200;
  @apply hover:-translate-y-px hover:shadow-md;
}

/* Shimmer effect */
.shimmer {
  @apply relative overflow-hidden;
}

.shimmer::before {
  content: '';
  @apply absolute -top-1/2 -left-1/2;
  @apply w-[200%] h-[200%];
  background: linear-gradient(45deg,
      transparent,
      rgba(255, 255, 255, 0.3),
      transparent);
  transform: rotate(45deg) translateX(-100%);
  transition: transform 600ms ease-in-out;
}

.shimmer:hover::before {
  transform: rotate(45deg) translateX(100%);
}

/* Theme-specific styles */
.theme-dawn .icon-badge {
  @apply bg-blue-100/50 text-blue-700;
}

.theme-dawn .magic-header {
  @apply bg-gradient-to-br from-blue-50/30 to-blue-100/50;
}

.theme-dawn .speed-dial-label {
  @apply border border-blue-200/50;
}

.theme-night .icon-badge {
  @apply bg-blue-400/20 text-blue-300;
}

.theme-night .magic-header {
  @apply bg-gradient-to-br from-blue-900/20 to-blue-800/30;
}

.theme-night .speed-dial-label {
  @apply border border-blue-400/30;
}

.theme-nexus .icon-badge {
  @apply bg-teal-100/50 text-teal-700;
}

.theme-nexus .magic-header {
  @apply bg-gradient-to-br from-teal-50/30 to-teal-100/50;
}

.theme-nexus .speed-dial-label {
  @apply border border-teal-200/50;
}

.theme-legacy .icon-badge {
  @apply bg-indigo-100/50 text-indigo-700;
}

.theme-legacy .magic-header {
  @apply bg-gradient-to-br from-indigo-50/30 to-indigo-100/50;
}

.theme-legacy .speed-dial-label {
  @apply border border-indigo-200/50;
}

/* Animations */
@keyframes borderBeam {
  0% {
    transform: translateX(-100px);
  }

  100% {
    transform: translateX(calc(100vw + 100px));
  }
}

@keyframes slideIn {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* FAB scale animation */
.fab-scale-enter-active,
.fab-scale-leave-active {
  @apply transition-all duration-300 ease-in-out;
}

.fab-scale-enter-from,
.fab-scale-leave-to {
  @apply opacity-0 scale-0;
  transform: scale(0) rotate(-180deg);
}

/* Mobile responsiveness */
@media (max-width: 640px) {
  .magic-header {
    @apply px-3 py-2;
  }

  .header-subtitle {
    @apply hidden;
  }

  .table-search {
    @apply max-w-[200px];
  }

  .floating-actions {
    @apply bottom-4 right-4;
  }

  .header-actions {
    @apply hidden;
  }
}
</style>