<template>
  <v-container fluid class="pa-0">
    <!-- Ultra-Compact Magic Header -->
    <div class="magic-header">
      <div class="header-content">
        <div class="icon-badge">
          <v-icon size="20">mdi-email-fast</v-icon>
        </div>
        <div class="header-text">
          <h1 class="header-title">Email Applicants 1.0</h1>
          <span class="header-subtitle"
            >Target unpaid applicants for appointments</span
          >
        </div>
        <v-spacer />
        <div class="header-actions">
          <v-chip
            v-if="totalApplicants > 0"
            size="small"
            color="primary"
            variant="tonal"
          >
            {{ totalApplicants }} Applicants
          </v-chip>
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <v-container v-if="items.length > 0" class="py-4">
      <v-row dense>
        <v-col cols="12" sm="6" md="4">
          <v-card elevation="1" class="stat-card">
            <v-card-text class="d-flex align-center">
              <div class="stat-icon-wrapper indigo">
                <v-icon size="24" color="white">mdi-account-group</v-icon>
              </div>
              <div class="ml-4">
                <div class="stat-value">{{ totalApplicants }}</div>
                <div class="stat-label">Total Applicants</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4">
          <v-card elevation="1" class="stat-card">
            <v-card-text class="d-flex align-center">
              <div class="stat-icon-wrapper green">
                <v-icon size="24" color="white">mdi-cash-check</v-icon>
              </div>
              <div class="ml-4">
                <div class="stat-value">{{ totalPaid }}</div>
                <div class="stat-label">Paid</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4">
          <v-card elevation="1" class="stat-card">
            <v-card-text class="d-flex align-center">
              <div class="stat-icon-wrapper orange">
                <v-icon size="24" color="white">mdi-target</v-icon>
              </div>
              <div class="ml-4">
                <div class="stat-value">{{ totalNotPaid }}</div>
                <div class="stat-label">To Target</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <v-container>
      <!-- Compact Control Panel -->
      <v-card class="mb-4 control-panel" elevation="1">
        <v-card-text class="pa-4">
          <v-row align="center" dense>
            <v-col cols="12" md="3">
              <v-select
                v-model="consulate"
                :items="consulateOptions"
                label="Country"
                variant="outlined"
                density="compact"
                prepend-inner-icon="mdi-earth"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="3">
              <v-text-field
                v-model="beginDate"
                label="Beginning Date"
                type="date"
                variant="outlined"
                density="compact"
                prepend-inner-icon="mdi-calendar-start"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="3">
              <v-text-field
                v-model="endDate"
                label="Ending Date"
                type="date"
                variant="outlined"
                density="compact"
                prepend-inner-icon="mdi-calendar-end"
                hide-details
              />
            </v-col>

            <v-col cols="12" md="3" class="d-flex justify-end ga-2">
              <v-btn
                v-if="loadingApplicants"
                color="error"
                size="small"
                icon="mdi-stop"
                @click="stopLoadingApplicants()"
                title="Stop Loading"
              />
              <v-btn
                v-else
                color="primary"
                size="small"
                icon="mdi-cloud-download"
                @click="doMyLoadAppointments"
                :loading="loadingApplicants"
                title="Load Appointments"
              />

              <v-btn
                v-if="totalNotPaid > 0 && !loadingApplicants"
                color="success"
                size="small"
                icon="mdi-cloud-upload"
                @click="doSaveAppointments"
                :loading="savingAppointments"
                :disabled="savingAppointments"
                title="Save Target Appointments"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- Data Table with enhanced styling -->
      <v-card elevation="1" class="data-table-card">
        <div class="table-header">
          <div class="table-title">
            <v-icon size="small" class="mr-2">mdi-table</v-icon>
            <span>Appointment Requests</span>
            <v-chip
              v-if="items.length > 0"
              size="x-small"
              class="ml-2"
              variant="tonal"
            >
              {{ items.length }}
            </v-chip>
          </div>
          <v-text-field
            v-model="search"
            prepend-inner-icon="mdi-magnify"
            placeholder="Search requests..."
            variant="outlined"
            density="compact"
            hide-details
            single-line
            clearable
            class="table-search"
          />
        </div>

        <v-data-table
          :headers="headers"
          :items="items"
          :search="search"
          :loading="loadingApplicants"
          :items-per-page="25"
          :items-per-page-options="itemsPerPageOptions"
          class="elevation-0"
          density="compact"
        >
          <template #loading>
            <v-skeleton-loader
              v-for="i in 5"
              :key="i"
              type="table-row"
              class="mb-1"
            />
          </template>

          <template #item="{ item }">
            <tr
              @click="
                expandedRows[item.Request__c] = !expandedRows[item.Request__c]
              "
              class="clickable-row"
            >
              <td>
                <v-icon size="small">
                  {{
                    expandedRows[item.Request__c]
                      ? "mdi-chevron-down"
                      : "mdi-chevron-right"
                  }}
                </v-icon>
              </td>
              <td>
                <code class="text-caption">{{ item.Request__c }}</code>
              </td>
              <td>
                <code class="text-caption">{{ item.uid }}</code>
              </td>
              <td>
                <v-chip
                  size="small"
                  :color="getDeliveryColor(item.Document_Delivery_Option__c)"
                  variant="tonal"
                  density="comfortable"
                >
                  {{ item.Document_Delivery_Option__c }}
                </v-chip>
              </td>
              <td>
                <v-chip
                  size="small"
                  :color="item.paid > 0 ? 'success' : 'default'"
                  variant="tonal"
                >
                  {{ item.paid }}
                </v-chip>
              </td>
              <td>{{ item.groupSize }}</td>
              <td>
                <v-icon
                  size="small"
                  :color="item.target ? 'warning' : 'success'"
                >
                  {{ item.target ? "mdi-target" : "mdi-check-circle" }}
                </v-icon>
              </td>
            </tr>

            <!-- Expanded Row Content -->
            <tr v-if="expandedRows[item.Request__c]">
              <td :colspan="headers.length + 1" class="pa-0">
                <v-container class="pa-4 expanded-content">
                  <div class="text-subtitle-2 mb-3">
                    Applicants ({{ item.applicants.length }})
                  </div>
                  <v-row dense>
                    <v-col
                      v-for="(applicant, index) in item.applicants"
                      :key="index"
                      cols="12"
                      sm="6"
                      md="4"
                      lg="3"
                    >
                      <v-card variant="outlined" density="compact">
                        <v-card-text class="pa-3">
                          <div class="d-flex align-center mb-2">
                            <v-icon size="small" class="mr-2"
                              >mdi-account</v-icon
                            >
                            <span class="font-weight-medium">{{
                              applicant.post
                            }}</span>
                          </div>
                          <div class="applicant-details">
                            <div class="detail-row">
                              <span class="detail-label">UID:</span>
                              <code class="detail-value">{{
                                applicant.uid
                              }}</code>
                            </div>
                            <div class="detail-row">
                              <span class="detail-label">Paid:</span>
                              <v-chip
                                size="x-small"
                                :color="
                                  applicant.paid > 0 ? 'success' : 'error'
                                "
                                variant="tonal"
                              >
                                {{ applicant.paid }}
                              </v-chip>
                            </div>
                            <div class="detail-row">
                              <span class="detail-label">Email:</span>
                              <span class="detail-value text-truncate">{{
                                applicant.email
                              }}</span>
                            </div>
                          </div>
                        </v-card-text>
                      </v-card>
                    </v-col>
                  </v-row>
                </v-container>
              </td>
            </tr>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <!-- Snackbar -->
    <v-snackbar
      v-model="snackbar"
      :timeout="timeout"
      :color="snackbarColor"
      location="top"
    >
      {{ snackbarMessage }}
      <template v-slot:actions>
        <v-btn variant="text" @click="snackbar = false"> Close </v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useSearchApi, useAtlasApi, useUtilApi } from "~/composables/api";
import { useAuthStore } from "~/stores/auth";
import { DateTime } from "luxon";

// Types
interface Applicant {
  post: string;
  uid: string;
  paid: number;
  deliveryType: string;
  email: string;
  appointmentDate: string;
  request: string;
  country: string;
}

interface AppointmentRequest {
  uid: string;
  Request__c: string;
  Document_Delivery_Option__c: string;
  paid: number;
  groupSize: number;
  applicants: Applicant[];
  target: boolean;
}

// Composables
const { doSearch: apiDoSearch } = useSearchApi();
const { doLoadAppointments: apiDoLoadAppointments } = useAtlasApi();
const { doSaveAppointments: apiDoSaveAppointments } = useUtilApi();
const authStore = useAuthStore();

// State
const loading = ref(false);
const loadingApplicants = ref(false);
const savingAppointments = ref(false);
const forceStopLoadingApplicants = ref(false);
const snackbar = ref(false);
const snackbarMessage = ref("");
const snackbarColor = ref("success");
const timeout = ref(5000);
const search = ref("");
const expandedRows = ref<Record<string, boolean>>({});

// Form data
const consulate = ref("");
const beginDate = ref(DateTime.now().plus({ days: 1 }).toISODate());
const endDate = ref(DateTime.now().plus({ days: 2 }).toISODate());

// Data
const items = ref<AppointmentRequest[]>([]);
const totalApplicants = ref(0);
const totalPaid = ref(0);
const totalNotPaid = ref(0);

// Constants
const itemsPerPageOptions = [
  { value: 10, title: "10" },
  { value: 25, title: "25" },
  { value: 50, title: "50" },
  { value: -1, title: "All" },
];

const headers = [
  { title: "", key: "expand", sortable: false, width: "40px" },
  { title: "Request ID", key: "Request__c" },
  { title: "UID", key: "uid" },
  { title: "Selected Option", key: "Document_Delivery_Option__c" },
  { title: "# Paid/Registered", key: "paid" },
  { title: "Group Size", key: "groupSize" },
  { title: "Target", key: "target" },
];

// Computed
const consulateOptions = computed(() => {
  const adminResults = [
    "Denmark",
    "Germany",
    "Austria",
    "Australia",
    "Norway",
    "Sweden",
    "Switzerland",
    "Czech Republic",
  ];

  const groups = authStore.user?.["cognito:groups"] || [];
  const formattedGroups = groups.map((name: string) => {
    const lowerAndSpaces = name.toLowerCase().replace(/_/g, " ");
    return lowerAndSpaces
      .split(" ")
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  });

  if (formattedGroups.includes("Admin")) {
    return adminResults.sort();
  } else {
    return formattedGroups.sort();
  }
});

// Methods
const getDeliveryColor = (option: string) => {
  if (option?.includes("Premium")) return "primary";
  if (option?.includes("Pick")) return "secondary";
  return "default";
};

const showMessage = (message: string, color: string = "success") => {
  snackbarMessage.value = message;
  snackbarColor.value = color;
  snackbar.value = true;
};

const stopLoadingApplicants = () => {
  forceStopLoadingApplicants.value = true;
  showMessage("Stopping applicant loading...", "info");
};

const processRequest = async (applicants: any[]) => {
  if (forceStopLoadingApplicants.value) return;

  let totalPaidInRequest = 0;
  const promises: Promise<void>[] = [];
  const processedApplicants: Applicant[] = [];

  // Look to see if any of these applicants have paid
  applicants.forEach((element) => {
    promises.push(
      apiDoSearch(element.Contact__r.UID__c).then((items) => {
        let myPaid = 0;
        if (items.data.Items) {
          items.data.Items.forEach((element: any) => {
            if (element.paid && !element.fulfilled && element.cart) {
              totalPaidInRequest += element.cart.quantity;
              myPaid += element.cart.quantity;
            } else if (element?.product?.product?.paid_offline) {
              totalPaidInRequest += 1;
              myPaid += 1;
            }
          });
        }

        // In dev, use test email
        if (import.meta.env.DEV) {
          element.Contact__r.Email = "donotreply@gtspremium.com";
        }

        // Push paid applicants to the front of the list
        const applicant: Applicant = {
          post: element.Post_Name__c,
          uid: element.Contact__r.UID__c,
          paid: myPaid,
          deliveryType: element.Request__r.Document_Delivery_Option__c,
          email: element.Contact__r.Email,
          appointmentDate: element.Date_And_Time__c,
          request: element.Request__c,
          country: consulate.value,
        };

        if (myPaid > 0) {
          processedApplicants.unshift(applicant);
        } else {
          processedApplicants.push(applicant);
        }
      })
    );
  });

  await Promise.all(promises);

  let target = false;
  totalPaid.value += totalPaidInRequest;

  // For some reason certain applicants appear to have paid too many times
  if (totalPaidInRequest < applicants.length) {
    target = true;
    totalNotPaid.value += applicants.length - totalPaidInRequest;
  }

  items.value.push({
    uid: applicants[0].Contact__r.UID__c,
    Request__c: applicants[0].Request__c,
    Document_Delivery_Option__c:
      applicants[0].Request__r.Document_Delivery_Option__c,
    paid: totalPaidInRequest,
    groupSize: applicants[0].Number_of_Applicants_Together__c,
    applicants: processedApplicants,
    target,
  });
};

const doMyLoadAppointments = async () => {
  if (!consulate.value) {
    showMessage("Please select a country", "warning");
    return;
  }

  if (!beginDate.value || !endDate.value) {
    showMessage("Please select date range", "warning");
    return;
  }

  items.value = [];
  loadingApplicants.value = true;
  totalApplicants.value = 0;
  totalPaid.value = 0;
  totalNotPaid.value = 0;
  forceStopLoadingApplicants.value = false;

  try {
    const response = await apiDoLoadAppointments(
      consulate.value,
      beginDate.value,
      endDate.value
    );

    if (!response.data || response.data.length === 0) {
      showMessage("No appointments found for the selected criteria", "info");
      return;
    }

    // Group by request
    let initialRequest: string | null = null;
    let applicants: any[] = [];

    totalApplicants.value = response.data.length;

    for (let index = 0; index < response.data.length; index++) {
      const element = response.data[index];

      if (initialRequest === element.Request__c) {
        applicants.push(element);
      } else {
        // We have a change
        if (applicants.length > 0 && !forceStopLoadingApplicants.value) {
          await processRequest(applicants);
        }
        initialRequest = element.Request__c;
        applicants = [element];
      }
    }

    // Process the last group
    if (applicants.length > 0 && !forceStopLoadingApplicants.value) {
      await processRequest(applicants);
    }

    showMessage(`Loaded ${items.value.length} appointment requests`, "success");
  } catch (error) {
    console.error("Error loading appointments:", error);
    showMessage("Error loading appointments", "error");
  } finally {
    loadingApplicants.value = false;
    forceStopLoadingApplicants.value = false;
  }
};

const doSaveAppointments = async () => {
  savingAppointments.value = true;

  const targetArray: any[] = [];

  items.value.forEach((element) => {
    if (element.target) {
      console.log(`Adding ${element.Request__c} to target array`);
      targetArray.push(element);
    }
  });

  if (targetArray.length === 0) {
    showMessage("No targets to save", "info");
    savingAppointments.value = false;
    return;
  }

  try {
    await apiDoSaveAppointments(targetArray);
    showMessage(
      `Successfully saved ${targetArray.length} target appointments`,
      "success"
    );
  } catch (error) {
    console.error("Error saving appointments:", error);
    showMessage("Error saving appointments", "error");
  } finally {
    savingAppointments.value = false;
  }
};

// Lifecycle
onMounted(() => {
  // Set default consulate if user has only one group
  const groups = authStore.user?.["cognito:groups"] || [];
  if (groups.length === 1 && !groups.includes("Admin")) {
    consulate.value = consulateOptions.value[0];
  }
});
</script>

<style scoped>
/* Magic Header Styles */
.magic-header {
  background: linear-gradient(
    135deg,
    var(--gradient-start),
    var(--gradient-end)
  );
  padding: 20px 24px;
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-badge {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-badge .v-icon {
  color: white !important;
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 24px;
  font-weight: 600;
  color: white;
  line-height: 1.2;
  margin: 0;
}

.header-subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.3;
}

/* Statistics Cards */
.stat-card {
  height: 100%;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-wrapper.indigo {
  background: linear-gradient(135deg, #5c6bc0, #3f51b5);
}

.stat-icon-wrapper.green {
  background: linear-gradient(135deg, #66bb6a, #4caf50);
}

.stat-icon-wrapper.orange {
  background: linear-gradient(135deg, #ffa726, #ff9800);
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
  color: var(--v-theme-on-surface);
}

.stat-label {
  font-size: 12px;
  color: var(--v-theme-on-surface-variant);
  margin-top: 4px;
}

/* Control Panel */
.control-panel {
  border-radius: 12px;
}

/* Data Table */
.data-table-card {
  border-radius: 12px;
  overflow: hidden;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgba(var(--v-theme-surface-variant), 0.4);
}

.table-title {
  display: flex;
  align-items: center;
  font-weight: 500;
  color: var(--v-theme-on-surface);
}

.table-search {
  max-width: 300px;
}

.clickable-row {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.clickable-row:hover {
  background-color: rgba(var(--v-theme-primary), 0.04);
}

/* Expanded Content */
.expanded-content {
  background-color: rgba(var(--v-theme-surface-variant), 0.3);
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.applicant-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-label {
  color: var(--v-theme-on-surface-variant);
  font-weight: 500;
  min-width: 40px;
}

.detail-value {
  color: var(--v-theme-on-surface);
}

/* Theme Variables */
:root {
  --gradient-start: #6a11cb;
  --gradient-end: #2575fc;
}

/* Neumorphic Theme */
.v-theme--neumorphic {
  --gradient-start: #e0e5ec;
  --gradient-end: #e0e5ec;
}

.v-theme--neumorphic .magic-header {
  background: #e0e5ec;
}

.v-theme--neumorphic .header-title,
.v-theme--neumorphic .header-subtitle {
  color: #4a5568;
}

.v-theme--neumorphic .icon-badge {
  background: #e0e5ec;
  box-shadow:
    9px 9px 16px #a3b1c6,
    -9px -9px 16px #ffffff;
}

/* Glassmorphic Theme */
.v-theme--glassmorphic .magic-header {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.05)
  );
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

/* Futuristic Theme */
.v-theme--futuristic {
  --gradient-start: #00d2ff;
  --gradient-end: #3a7bd5;
}

/* Dark Theme Adjustments */
.v-theme--dark .stat-icon-wrapper {
  background-filter: brightness(0.8);
}

code {
  background-color: rgba(var(--v-theme-surface-variant), 0.5);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.875em;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

/* Mobile Responsiveness */
@media (max-width: 600px) {
  .magic-header {
    padding: 16px;
  }

  .header-title {
    font-size: 20px;
  }

  .table-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .table-search {
    max-width: 100%;
  }
}
</style>
