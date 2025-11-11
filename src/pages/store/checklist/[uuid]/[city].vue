<template>
  <!-- HALO Magic Header -->
  <div class="magic-header">
    <div class="header-content">
      <div class="icon-badge shimmer">
        <v-icon size="20" class="icon-rotate">mdi-clipboard-check</v-icon>
      </div>
      <div class="header-text">
        <h1 class="header-title">Store Checklist</h1>
        <span class="header-subtitle">{{ city }} - Document Verification Process</span>
      </div>
      <v-spacer />
      <div class="header-actions">
        <v-btn
          icon="mdi-refresh"
          size="small"
          variant="text"
          @click="refreshPage"
          class="refresh-btn"
        />
      </div>
    </div>
  </div>

  <!-- Control Panel -->
  <v-card class="mb-4 control-panel" elevation="1">
    <v-card-text class="pa-4">
      <v-row align="center" dense>
        <v-col cols="auto">
          <v-chip size="small" variant="tonal" color="primary">
            <v-icon start size="small">mdi-map-marker</v-icon>
            {{ city.toUpperCase() }}
          </v-chip>
        </v-col>
        <v-col cols="auto">
          <v-chip size="small" variant="tonal" color="secondary">
            <v-icon start size="small">mdi-identifier</v-icon>
            UUID: {{ uuid.slice(0, 8) }}...
          </v-chip>
        </v-col>
        <v-col cols="auto" v-if="currentStep">
          <v-chip size="small" variant="tonal" :color="getStepColor()">
            <v-icon start size="small">{{ getStepIcon() }}</v-icon>
            Step {{ e6 }}: {{ currentStep }}
          </v-chip>
        </v-col>
        <v-spacer />
        <v-col cols="auto">
          <v-progress-linear
            :model-value="(e6 / 6) * 100"
            height="6"
            rounded
            color="primary"
            class="progress-indicator"
          />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>

  <!-- Main Content -->
  <v-card elevation="1" class="data-table-card">
    <v-card-text class="pa-6">
      <v-stepper v-model="e6" alt-labels class="compact-stepper">
        <v-stepper-header>
          <v-stepper-item
            :complete="e6 > 1"
            :value="1"
            title="Applicant Details"
            subtitle="UID and Name"
          >
            <template #icon>
              <v-icon>mdi-account-search</v-icon>
            </template>
          </v-stepper-item>
          
          <v-divider />
          
          <v-stepper-item
            :complete="e6 > 2"
            :value="2"
            title="Personal Details"
            subtitle="Passport & Visa"
          >
            <template #icon>
              <v-icon>mdi-account-details</v-icon>
            </template>
          </v-stepper-item>
          
          <v-divider />
          
          <v-stepper-item
            :complete="e6 > 3"
            :value="3"
            title="Documents"
            subtitle="Required Files"
          >
            <template #icon>
              <v-icon>mdi-file-document-multiple</v-icon>
            </template>
          </v-stepper-item>
          
          <v-divider />
          
          <v-stepper-item
            :complete="e6 > 4"
            :value="4"
            title="Applicant Signature"
            subtitle="Client Sign"
          >
            <template #icon>
              <v-icon>mdi-draw</v-icon>
            </template>
          </v-stepper-item>
          
          <v-divider />
          
          <v-stepper-item
            :complete="e6 > 5"
            :value="5"
            title="Employee Signature"
            subtitle="Staff Sign"
          >
            <template #icon>
              <v-icon>mdi-account-check</v-icon>
            </template>
          </v-stepper-item>
          
          <v-divider />
          
          <v-stepper-item :value="6" title="Submit" subtitle="Complete">
            <template #icon>
              <v-icon>mdi-check-circle</v-icon>
            </template>
          </v-stepper-item>
        </v-stepper-header>

        <v-stepper-window>
          <v-stepper-window-item :value="1">
            <div class="step-content">
              <div class="step-header">
                <v-icon color="primary" size="large">mdi-account-search</v-icon>
                <h3 class="step-title">Applicant Lookup</h3>
                <p class="step-description">Enter the applicant's UID and last name to verify their information</p>
              </div>
              
              <v-row justify="center" class="form-section">
                <v-col cols="12" sm="8" md="6">
                  <v-text-field
                    label="UID Number"
                    v-model="uid"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    prepend-inner-icon="mdi-identifier"
                    autofocus
                    :rules="[v => !!v || 'UID is required']"
                    class="mb-3"
                  />
                  
                  <v-text-field
                    label="Last Name"
                    v-model="lastName"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    prepend-inner-icon="mdi-account"
                    :rules="[v => !!v || 'Last name is required']"
                    class="mb-4"
                  />
                  
                  <div class="step-actions">
                    <v-btn
                      :loading="showLookupLoader"
                      color="primary"
                      size="large"
                      @click="lookupRecord()"
                      :disabled="!uid || !lastName"
                      class="primary-action"
                    >
                      <v-icon start>mdi-magnify</v-icon>
                      Lookup Applicant
                    </v-btn>
                    <v-btn
                      variant="text"
                      size="large"
                      @click="refreshPage"
                      class="ml-2"
                    >
                      <v-icon start>mdi-refresh</v-icon>
                      Reset
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-stepper-window-item>

          <v-stepper-window-item :value="2">
            <div class="step-content">
              <div class="step-header">
                <v-icon color="primary" size="large">mdi-account-details</v-icon>
                <h3 class="step-title">Personal Details</h3>
                <p class="step-description">Verify and complete personal information</p>
              </div>
              
              <v-row justify="center" class="form-section">
                <v-col cols="12" sm="8" md="6">
                  <v-row dense>
                    <v-col cols="12" md="6">
                      <v-text-field
                        label="Passport Number"
                        v-model="passportNumber"
                        density="compact"
                        variant="outlined"
                        hide-details="auto"
                        prepend-inner-icon="mdi-passport"
                        class="mb-3"
                      />
                    </v-col>
                    <v-col cols="12" md="6">
                      <v-text-field
                        label="DS160 Confirmation"
                        v-model="ds160"
                        density="compact"
                        variant="outlined"
                        hide-details="auto"
                        prepend-inner-icon="mdi-form-select"
                        class="mb-3"
                      />
                    </v-col>
                  </v-row>
                  
                  <v-text-field
                    label="Email Address"
                    v-model="email"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    prepend-inner-icon="mdi-email"
                    type="email"
                    class="mb-3"
                  />
                  
                  <v-select
                    :items="visaClassOptions"
                    v-model="visaClass"
                    item-title="visaClass"
                    item-value="visaClass"
                    label="Visa Class"
                    density="compact"
                    variant="outlined"
                    hide-details="auto"
                    prepend-inner-icon="mdi-card-account-details"
                    return-object
                    class="mb-4"
                  />
                  
                  <div class="step-actions">
                    <v-btn
                      color="primary"
                      size="large"
                      @click="next()"
                      :disabled="!visaClass.visaClass"
                      class="primary-action"
                    >
                      <v-icon start>mdi-arrow-right</v-icon>
                      Continue
                    </v-btn>
                    <v-btn
                      variant="text"
                      size="large"
                      @click="previous"
                      class="ml-2"
                    >
                      <v-icon start>mdi-arrow-left</v-icon>
                      Back
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-stepper-window-item>

          <v-stepper-window-item :value="3">
            <div class="step-content">
              <div class="step-header">
                <v-icon color="primary" size="large">mdi-file-document-multiple</v-icon>
                <h3 class="step-title">Document Verification</h3>
                <p class="step-description">Check off all documents that have been submitted and verified</p>
              </div>
              
              <v-row justify="center" class="form-section">
                <v-col cols="12" sm="10" md="8">
                  <!-- Global Documents -->
                  <div v-if="globalDocuments.length" class="document-section mb-4">
                    <h4 class="section-title mb-3">
                      <v-icon start color="secondary">mdi-file-document</v-icon>
                      Global Documents
                    </h4>
                    <v-card variant="outlined" class="document-card">
                      <v-card-text class="pa-3">
                        <v-row dense>
                          <v-col
                            v-for="(doc, i) in globalDocuments"
                            :key="i"
                            cols="12" sm="6" md="4"
                          >
                            <v-checkbox
                              v-model="doc.value"
                              :label="doc.name"
                              density="compact"
                              hide-details
                              color="secondary"
                              class="document-checkbox"
                            />
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                  </div>
                  
                  <!-- Visa Class Documents -->
                  <div v-if="visaClass.documents?.length" class="document-section mb-4">
                    <h4 class="section-title mb-3">
                      <v-icon start color="primary">mdi-card-account-details</v-icon>
                      {{ visaClass.visaClass }} Documents
                    </h4>
                    <v-card variant="outlined" class="document-card">
                      <v-card-text class="pa-3">
                        <v-row dense>
                          <v-col
                            v-for="(doc, i) in visaClass.documents"
                            :key="`visaclass${i}`"
                            cols="12" sm="6" md="4"
                          >
                            <v-checkbox
                              v-model="doc.value"
                              :label="doc.name"
                              density="compact"
                              hide-details
                              color="primary"
                              class="document-checkbox"
                            />
                          </v-col>
                        </v-row>
                      </v-card-text>
                    </v-card>
                  </div>
                  
                  <!-- Progress Summary -->
                  <v-card class="progress-summary" variant="tonal" color="info">
                    <v-card-text class="pa-3">
                      <div class="d-flex align-center">
                        <v-icon color="info" class="mr-2">mdi-progress-check</v-icon>
                        <span class="text-body-2">
                          Progress: {{ checkedDocuments }} of {{ totalDocuments }} documents verified
                        </span>
                        <v-spacer />
                        <v-progress-circular
                          :model-value="documentProgress"
                          size="24"
                          width="3"
                          color="info"
                        >
                          <span class="text-caption">{{ Math.round(documentProgress) }}%</span>
                        </v-progress-circular>
                      </div>
                    </v-card-text>
                  </v-card>
                  
                  <div class="step-actions mt-4">
                    <v-btn
                      color="primary"
                      size="large"
                      @click="e6 = 4"
                      class="primary-action"
                    >
                      <v-icon start>mdi-arrow-right</v-icon>
                      Continue to Signatures
                    </v-btn>
                    <v-btn
                      variant="text"
                      size="large"
                      @click="previous"
                      class="ml-2"
                    >
                      <v-icon start>mdi-arrow-left</v-icon>
                      Back
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-stepper-window-item>

          <v-stepper-window-item :value="4">
            <div class="step-content">
              <div class="step-header">
                <v-icon color="primary" size="large">mdi-draw</v-icon>
                <h3 class="step-title">Applicant Signature</h3>
                <p class="step-description">Please have the applicant sign in the box below</p>
              </div>
              
              <v-row justify="center" class="form-section">
                <v-col cols="12" md="8" lg="6">
                  <v-card class="signature-card" variant="outlined">
                    <v-card-title class="signature-card-title">
                      <v-icon start>mdi-account</v-icon>
                      Applicant Signature
                    </v-card-title>
                    <v-card-text class="pa-4">
                      <div class="signature-container">
                        <VueSignaturePad
                          :custom-style="signatureStyle"
                          :options="{
                            onBegin: () => {
                              applicantSignaturePad.value?.resizeCanvas();
                            },
                          }"
                          ref="applicantSignaturePad"
                          class="signature-pad"
                        />
                      </div>
                      <div class="signature-actions mt-3">
                        <v-btn
                          variant="outlined"
                          size="small"
                          @click="undoSignature(applicantSignaturePad)"
                          class="mr-2"
                        >
                          <v-icon start size="small">mdi-undo</v-icon>
                          Clear
                        </v-btn>
                        <v-chip size="small" variant="tonal" color="info">
                          <v-icon start size="small">mdi-information</v-icon>
                          Sign with finger or stylus
                        </v-chip>
                      </div>
                    </v-card-text>
                  </v-card>
                  
                  <div class="step-actions mt-4">
                    <v-btn
                      color="primary"
                      size="large"
                      @click="e6 = 5"
                      class="primary-action"
                    >
                      <v-icon start>mdi-arrow-right</v-icon>
                      Continue to Employee Signature
                    </v-btn>
                    <v-btn
                      variant="text"
                      size="large"
                      @click="previous"
                      class="ml-2"
                    >
                      <v-icon start>mdi-arrow-left</v-icon>
                      Back
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-stepper-window-item>

          <v-stepper-window-item :value="5">
            <div class="step-content">
              <div class="step-header">
                <v-icon color="primary" size="large">mdi-account-check</v-icon>
                <h3 class="step-title">Employee Signature</h3>
                <p class="step-description">Employee verification signature required</p>
              </div>
              
              <v-row justify="center" class="form-section">
                <v-col cols="12" md="8" lg="6">
                  <v-card class="signature-card" variant="outlined">
                    <v-card-title class="signature-card-title">
                      <v-icon start>mdi-account-tie</v-icon>
                      Employee Signature
                    </v-card-title>
                    <v-card-text class="pa-4">
                      <div class="signature-container">
                        <VueSignaturePad
                          :custom-style="signatureStyle"
                          :options="{
                            onBegin: () => {
                              employeeSignaturePad.value?.resizeCanvas();
                            },
                          }"
                          ref="employeeSignaturePad"
                          class="signature-pad"
                        />
                      </div>
                      <div class="signature-actions mt-3">
                        <v-btn
                          variant="outlined"
                          size="small"
                          @click="undoSignature(employeeSignaturePad)"
                          class="mr-2"
                        >
                          <v-icon start size="small">mdi-undo</v-icon>
                          Clear
                        </v-btn>
                        <v-chip size="small" variant="tonal" color="warning">
                          <v-icon start size="small">mdi-shield-check</v-icon>
                          Staff verification required
                        </v-chip>
                      </div>
                    </v-card-text>
                  </v-card>
                  
                  <div class="step-actions mt-4">
                    <v-btn
                      color="primary"
                      size="large"
                      @click="e6 = 6"
                      class="primary-action"
                    >
                      <v-icon start>mdi-arrow-right</v-icon>
                      Continue to Submit
                    </v-btn>
                    <v-btn
                      variant="text"
                      size="large"
                      @click="previous"
                      class="ml-2"
                    >
                      <v-icon start>mdi-arrow-left</v-icon>
                      Back
                    </v-btn>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-stepper-window-item>

          <v-stepper-window-item :value="6">
            <div class="step-content">
              <div class="step-header">
                <v-icon color="success" size="large">mdi-check-circle</v-icon>
                <h3 class="step-title">Submit Application</h3>
                <p class="step-description">Review and submit the completed checklist</p>
              </div>
              
              <v-row justify="center" class="form-section">
                <v-col cols="12" md="8" lg="6">
                  <!-- Summary Card -->
                  <v-card class="summary-card mb-4" variant="outlined">
                    <v-card-title class="summary-title">
                      <v-icon start>mdi-clipboard-check</v-icon>
                      Application Summary
                    </v-card-title>
                    <v-card-text class="pa-4">
                      <v-row dense>
                        <v-col cols="6">
                          <div class="summary-item">
                            <span class="summary-label">UID:</span>
                            <span class="summary-value">{{ uid }}</span>
                          </div>
                        </v-col>
                        <v-col cols="6">
                          <div class="summary-item">
                            <span class="summary-label">Name:</span>
                            <span class="summary-value">{{ lastName }}</span>
                          </div>
                        </v-col>
                        <v-col cols="6">
                          <div class="summary-item">
                            <span class="summary-label">Visa Class:</span>
                            <span class="summary-value">{{ visaClass.visaClass }}</span>
                          </div>
                        </v-col>
                        <v-col cols="6">
                          <div class="summary-item">
                            <span class="summary-label">Documents:</span>
                            <span class="summary-value">{{ checkedDocuments }}/{{ totalDocuments }}</span>
                          </div>
                        </v-col>
                      </v-row>
                    </v-card-text>
                  </v-card>
                  
                  <!-- Actions -->
                  <v-card class="actions-card" variant="tonal" color="success">
                    <v-card-text class="pa-4">
                      <div class="action-buttons">
                        <v-btn
                          color="success"
                          size="x-large"
                          @click="submit"
                          :disabled="isSubmitted"
                          :loading="showLookupLoader && !pdfUrl"
                          class="submit-btn mb-2"
                          block
                        >
                          <v-icon start>mdi-send</v-icon>
                          {{ isSubmitted ? 'Application Submitted' : 'Submit Application' }}
                        </v-btn>
                        
                        <!-- PDF Actions -->
                        <div v-if="pdfUrl" class="pdf-actions mt-3">
                          <v-row dense>
                            <v-col cols="12" sm="6">
                              <v-btn
                                color="primary"
                                @click="emailPDF"
                                :disabled="isEmailed"
                                :loading="showLookupLoader && pdfUrl"
                                variant="outlined"
                                size="large"
                                block
                              >
                                <v-icon start>mdi-email</v-icon>
                                {{ isEmailed ? 'PDF Emailed' : 'Email PDF' }}
                              </v-btn>
                            </v-col>
                            <v-col cols="12" sm="6">
                              <v-btn
                                color="secondary"
                                @click="savePDF"
                                variant="outlined"
                                size="large"
                                block
                              >
                                <v-icon start>mdi-download</v-icon>
                                Save PDF
                              </v-btn>
                            </v-col>
                          </v-row>
                        </div>
                        
                        <v-btn
                          color="warning"
                          @click="refreshPage"
                          variant="text"
                          size="large"
                          class="mt-3"
                          block
                        >
                          <v-icon start>mdi-refresh</v-icon>
                          Start New Checklist
                        </v-btn>
                      </div>
                    </v-card-text>
                  </v-card>
                </v-col>
              </v-row>
            </div>
          </v-stepper-window-item>
        </v-stepper-window>
      </v-stepper>
    </v-card-text>
  </v-card>

  <!-- Floating Action Button -->
  <div class="floating-actions">
    <transition name="fab-scale">
      <div v-show="fabOpen" class="speed-dial-actions">
        <v-btn
          icon="mdi-refresh"
          size="small"
          color="warning"
          @click="refreshPage"
          class="speed-dial-item"
        />
        <v-btn
          icon="mdi-help-circle"
          size="small"
          color="info"
          @click="showHelp = true"
          class="speed-dial-item"
        />
        <v-btn
          icon="mdi-printer"
          size="small"
          color="secondary"
          @click="savePDF"
          v-if="pdfUrl"
          class="speed-dial-item"
        />
        <v-btn
          icon="mdi-email-fast"
          size="small"
          color="primary"
          @click="emailPDF"
          v-if="pdfUrl && !isEmailed"
          class="speed-dial-item"
        />
      </div>
    </transition>
    <v-btn
      icon="mdi-dots-vertical"
      size="large"
      color="primary"
      class="fab-main"
      @click="fabOpen = !fabOpen"
    />
  </div>

  <!-- Loading Dialog -->
  <v-dialog
    v-model="showLookupLoader"
    persistent
    width="400"
  >
    <v-card class="loading-dialog">
      <v-card-text class="pa-6 text-center">
        <v-progress-circular
          indeterminate
          color="primary"
          size="48"
          width="4"
          class="mb-4"
        />
        <h4 class="loading-title">{{ dialogText }}</h4>
        <p class="loading-subtitle">Please wait while we process your request...</p>
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- Help Dialog -->
  <v-dialog v-model="showHelp" max-width="600">
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon start>mdi-help-circle</v-icon>
        Checklist Help
      </v-card-title>
      <v-card-text>
        <div class="help-content">
          <h4>How to use the Store Checklist:</h4>
          <ol class="mt-3">
            <li>Enter the applicant's UID and last name to look up their information</li>
            <li>Verify and complete their personal details including passport and visa information</li>
            <li>Check off all required documents that have been submitted</li>
            <li>Have the applicant sign in the designated area</li>
            <li>Add your employee signature to verify completion</li>
            <li>Submit the application and optionally email or save the PDF</li>
          </ol>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn color="primary" @click="showHelp = false">Got it</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Snackbar -->
  <v-snackbar
    v-model="snackbar"
    :timeout="timeout"
    :color="snackbar_color"
    location="top"
    class="custom-snackbar"
  >
    <div class="d-flex align-center">
      <v-icon
        :color="snackbar_color === 'red' ? 'white' : 'current'"
        start
      >
        {{ snackbar_color === 'red' ? 'mdi-alert-circle' : 'mdi-check-circle' }}
      </v-icon>
      {{ snackbar_message }}
    </div>
  </v-snackbar>
</template>

<script setup lang="ts">
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import VueSignaturePad from 'vue-signature-pad';
import { useStoreApi } from '~/composables/useStoreApi';

// Define page meta
definePageMeta({
  layout: 'dashboard',
  auth: false
});

// Route params
const route = useRoute();
const uuid = route.params.uuid as string;
const city = route.params.city as string;

// API access
const { setupIwp } = useStoreApi();
const { $config } = useNuxtApp();

// Refs
const applicantSignaturePad = ref<any>(null);
const employeeSignaturePad = ref<any>(null);

// UI State
const fabOpen = ref(false);
const showHelp = ref(false);
const isSubmitted = ref(false);
const isEmailed = ref(false);
const pdfUrl = ref<string | null>(null);
const e6 = ref(1);
const snackbar = ref(false);
const snackbar_message = ref("");
const snackbar_color = ref("green");
const timeout = ref(5000);
const showLookupLoader = ref(false);
const dialogText = ref("Loading...");

// Form Data
const passportNumber = ref("");
const uid = ref("");
const lastName = ref("");
const ds160 = ref("");
const email = ref("");
const visaClass = ref<any>({});
const visaClassOptions = ref<any[]>([]);
const globalDocuments = ref<any[]>([]);

// Computed Properties
const currentStep = computed(() => {
  const steps = [
    '',
    'Applicant Details',
    'Personal Details', 
    'Document Verification',
    'Applicant Signature',
    'Employee Signature',
    'Submit Application'
  ];
  return steps[e6.value] || '';
});

const getStepColor = () => {
  if (e6.value <= 2) return 'primary';
  if (e6.value <= 4) return 'secondary';
  if (e6.value === 5) return 'warning';
  return 'success';
};

const getStepIcon = () => {
  const icons = {
    1: 'mdi-account-search',
    2: 'mdi-account-details',
    3: 'mdi-file-document-multiple',
    4: 'mdi-draw',
    5: 'mdi-account-check',
    6: 'mdi-check-circle'
  };
  return icons[e6.value] || 'mdi-help';
};

const totalDocuments = computed(() => {
  return globalDocuments.value.length + (visaClass.value.documents?.length || 0);
});

const checkedDocuments = computed(() => {
  const globalChecked = globalDocuments.value.filter(doc => doc.value).length;
  const visaChecked = visaClass.value.documents?.filter((doc: any) => doc.value).length || 0;
  return globalChecked + visaChecked;
});

const documentProgress = computed(() => {
  if (totalDocuments.value === 0) return 0;
  return (checkedDocuments.value / totalDocuments.value) * 100;
});

const signatureStyle = computed(() => ({
  border: '2px solid rgba(var(--v-theme-primary), 0.3)',
  borderRadius: '8px',
  backgroundColor: 'rgba(var(--v-theme-surface), 1)'
}));

// Methods
const undoSignature = (signaturePad: any) => {
  signaturePad.value?.undoSignature();
};

const refreshPage = () => {
  // Close FAB and show confirmation
  fabOpen.value = false;
  if (confirm('Are you sure you want to reset the checklist? All progress will be lost.')) {
    window.location.reload();
  }
};

const next = () => {
  e6.value += 1;
};

const previous = () => {
  e6.value -= 1;
};

const showSnackbar = (message: string, color: string = 'success') => {
  snackbar_message.value = message;
  snackbar_color.value = color;
  snackbar.value = true;
};

const emailPDF = async () => {
  if (!pdfUrl.value) {
    showSnackbar('No PDF available to email', 'error');
    return;
  }
  
  showLookupLoader.value = true;
  dialogText.value = 'Emailing PDF...';
  fabOpen.value = false;
  
  try {
    const pdfBase64 = base64PDF();
    const { $apiClient } = useNuxtApp();
    
    await $apiClient.put(
      pdfUrl.value,
      { data: pdfBase64 },
      { headers: { "Content-Type": "application/pdf" } }
    );
    
    isEmailed.value = true;
    showSnackbar('PDF emailed successfully!', 'success');
  } catch (error) {
    console.error('Email PDF error:', error);
    showSnackbar('Failed to email PDF. Please try again.', 'error');
  } finally {
    showLookupLoader.value = false;
  }
};

const submit = async () => {
  if (!uid.value || !lastName.value || !visaClass.value.visaClass) {
    showSnackbar('Please complete all required fields', 'error');
    return;
  }
  
  pdfUrl.value = null;
  showLookupLoader.value = true;
  dialogText.value = 'Submitting application...';
  
  const params = {
    uuid: uuid,
    city: city.toLowerCase(),
    uid: uid.value,
    lastName: lastName.value,
    ds160: ds160.value,
    email: email.value,
    passportNumber: passportNumber.value,
    visaClass: visaClass.value.visaClass,
  };

  try {
    const response = await setupIwp(params);
    
    if (response.data.pdfUrl) {
      pdfUrl.value = response.data.pdfUrl;
    }

    isSubmitted.value = true;
    showSnackbar('Application submitted successfully!', 'success');
  } catch (error) {
    console.error('Submit error:', error);
    showSnackbar('Failed to submit application. Please try again.', 'error');
  } finally {
    showLookupLoader.value = false;
  }
};

const base64PDF = () => {
  try {
    const doc = generatePDF(uid.value);
    const arrayBuffer = doc.output("arraybuffer");
    const base64 = btoa(
      new Uint8Array(arrayBuffer).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        ""
      )
    );
    return base64;
  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error('Failed to generate PDF');
  }
};

const savePDF = () => {
  if (!uid.value) {
    showSnackbar('No checklist data available to save', 'error');
    return;
  }
  
  try {
    const doc = generatePDF(uid.value);
    const now = new Date();
    const nowStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    doc.save(`${uid.value}_${city}_checklist_${nowStr}.pdf`);
    
    fabOpen.value = false;
    showSnackbar('PDF saved successfully!', 'success');
  } catch (error) {
    console.error('Save PDF error:', error);
    showSnackbar('Failed to save PDF. Please try again.', 'error');
  }
};

const generatePDF = (password: string) => {
  let params: any = {};
  if (password) {
    params = {
      encryption: {
        userPassword: password,
        userPermissions: ["print", "modify", "copy", "annot-forms"],
      },
    };
  }
  
  const doc = new jsPDF(params);
  
  // Header
  doc.setFontSize(16);
  doc.text('Store Checklist', 105, 20, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`${city.toUpperCase()} - ${new Date().toLocaleDateString()}`, 105, 28, { align: 'center' });
  
  // Applicant info table
  autoTable(doc, {
    startY: 35,
    head: [["UID", "Last Name", "Passport Number", "Visa Class"]],
    body: [[
      uid.value,
      lastName.value,
      passportNumber.value,
      visaClass.value.visaClass,
    ]],
    theme: 'grid',
    headStyles: { fillColor: [25, 118, 210] }
  });

  // Global documents
  if (globalDocuments.value.length > 0) {
    const globalBody = globalDocuments.value.map(doc => [
      doc.value ? "✓" : "✗", 
      doc.name
    ]);

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [["Status", "Global Documents"]],
      body: globalBody,
      theme: 'striped',
      headStyles: { fillColor: [76, 175, 80] }
    });
  }

  // Visa class documents
  if (visaClass.value.documents?.length > 0) {
    const visaBody = visaClass.value.documents.map((doc: any) => [
      doc.value ? "✓" : "✗", 
      doc.name
    ]);

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [["Status", `${visaClass.value.visaClass} Documents`]],
      body: visaBody,
      theme: 'striped',
      headStyles: { fillColor: [156, 39, 176] }
    });
  }

  const yStart = (doc as any).lastAutoTable.finalY + 20;
  
  // Signatures section
  doc.setFontSize(14);
  doc.text('Signatures', 20, yStart);
  
  // Employee signature
  const employeeSignature = employeeSignaturePad.value?.saveSignature();
  if (employeeSignature?.data) {
    doc.addImage(employeeSignature.data, "PNG", 20, yStart + 10, 80, 40);
  }
  
  // Applicant signature
  const applicantSignature = applicantSignaturePad.value?.saveSignature();
  if (applicantSignature?.data) {
    doc.addImage(applicantSignature.data, "PNG", 110, yStart + 10, 80, 40);
  }
  
  // Signature labels
  doc.setFontSize(10);
  doc.text("Employee Signature", 45, yStart + 55);
  doc.text("Applicant Signature", 135, yStart + 55);
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Generated on ${new Date().toLocaleString()} - Page ${i} of ${pageCount}`,
      105, 285, 
      { align: 'center' }
    );
  }

  return doc;
};

const lookupRecord = async () => {
  if (!uid.value || !lastName.value) {
    showSnackbar('Please enter both UID and last name', 'error');
    return;
  }
  
  showLookupLoader.value = true;
  dialogText.value = 'Looking up applicant...';
  visaClassOptions.value = [];
  
  const params = {
    uuid: uuid,
    city: city.toLowerCase(),
    uid: uid.value,
    lastName: lastName.value,
  };

  try {
    const response = await setupIwp(params);
    
    const { ds160: responseDs160, result, email: responseEmail, configuration, passportNumber: responsePPT } = response.data;
    
    if (result) {
      // Populate form with retrieved data
      ds160.value = responseDs160 || '';
      email.value = responseEmail || '';
      passportNumber.value = responsePPT || '';
      
      // Set up global documents
      globalDocuments.value = configuration.globalDocuments.map((doc: any) => ({
        ...doc,
        value: false // Initialize as unchecked
      }));

      // Process visa class configurations
      delete configuration.globalDocuments;
      const visaClasses = Object.keys(configuration);
      
      visaClassOptions.value = [];
      for (const key of visaClasses) {
        key.split(',').forEach((elementKey) => {
          const documents = configuration[key]
            .filter((document: any) => {
              if (!document.classes) return true;
              return document.classes.indexOf(elementKey) !== -1;
            })
            .map((doc: any) => ({ ...doc, value: false })); // Initialize as unchecked

          visaClassOptions.value.push({
            visaClass: elementKey.trim(),
            documents,
          });
        });
      }

      showSnackbar('Applicant found successfully!', 'success');
      next();
    } else {
      showSnackbar(`${uid.value} is not a valid UID for ${city.toUpperCase()}`, 'error');
    }
  } catch (error) {
    console.error('Lookup error:', error);
    showSnackbar('Failed to lookup applicant. Please check the UID and try again.', 'error');
  } finally {
    showLookupLoader.value = false;
  }
};
// Watchers
watch(e6, (newStep) => {
  // Close FAB when step changes
  fabOpen.value = false;
  
  // Update dialog text based on step
  if (newStep === 1) dialogText.value = 'Looking up applicant...';
  else if (newStep === 6) dialogText.value = 'Submitting application...';
  else dialogText.value = 'Processing...';
});

// Cleanup on unmount
onUnmounted(() => {
  fabOpen.value = false;
});
</script>

<style scoped>
/* HALO Design System Styles */

/* Magic Header */
.magic-header {
  height: 44px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(var(--v-theme-primary), 0.1);
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-primary), 0.03) 0%, 
    rgba(var(--v-theme-primary), 0.08) 100%);
  position: relative;
  overflow: hidden;
}

.magic-header::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 1px;
  width: 100px;
  background: linear-gradient(90deg, transparent, rgba(var(--v-theme-primary), 0.6), transparent);
  animation: borderBeam 3s linear infinite;
}

@keyframes borderBeam {
  0% { transform: translateX(-100px); }
  100% { transform: translateX(calc(100vw + 100px)); }
}

.header-content {
  display: flex;
  align-items: center;
  height: 20px;
}

.icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  position: relative;
  overflow: hidden;
}

.shimmer::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255,255,255,0.4), transparent);
  transform: rotate(45deg) translateX(-100%);
  transition: transform 0.6s ease;
}

.icon-badge:hover .shimmer::before {
  transform: rotate(45deg) translateX(100%);
}

.header-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
  color: rgba(var(--v-theme-on-surface), 1);
}

.header-subtitle {
  font-size: 0.875rem;
  opacity: 0.7;
  line-height: 1.2;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.refresh-btn {
  transition: transform 0.2s ease;
}

.refresh-btn:hover {
  transform: rotate(180deg);
}

/* Control Panel */
.control-panel {
  border: 1px solid rgba(var(--v-theme-primary), 0.1);
  background: rgba(var(--v-theme-surface), 1);
}

.progress-indicator {
  width: 120px;
  border-radius: 4px;
}

/* Compact Stepper */
.compact-stepper {
  background: transparent;
  box-shadow: none;
}

.compact-stepper :deep(.v-stepper-header) {
  box-shadow: none;
  border-bottom: 1px solid rgba(var(--v-theme-primary), 0.1);
  padding: 16px 0;
}

.compact-stepper :deep(.v-stepper-item) {
  padding: 8px 16px;
}

.compact-stepper :deep(.v-stepper-item__avatar) {
  margin-right: 12px;
}

/* Step Content */
.step-content {
  padding: 24px 0;
}

.step-header {
  text-align: center;
  margin-bottom: 32px;
}

.step-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 12px 0 8px;
  color: rgba(var(--v-theme-on-surface), 1);
}

.step-description {
  font-size: 0.95rem;
  opacity: 0.8;
  margin: 0;
  color: rgba(var(--v-theme-on-surface), 0.8);
}

.form-section {
  margin-top: 24px;
}

.step-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 24px;
}

.primary-action {
  min-width: 160px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.primary-action:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.3);
}

/* Document Sections */
.document-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 1);
  margin-bottom: 12px;
}

.document-card {
  border: 1px solid rgba(var(--v-theme-primary), 0.1);
  background: rgba(var(--v-theme-surface), 1);
}

.document-checkbox {
  font-size: 0.9rem;
}

.progress-summary {
  border: 1px solid rgba(var(--v-theme-info), 0.2);
}

/* Signature Cards */
.signature-card {
  border: 2px solid rgba(var(--v-theme-primary), 0.1);
  transition: border-color 0.3s ease;
}

.signature-card:hover {
  border-color: rgba(var(--v-theme-primary), 0.3);
}

.signature-card-title {
  font-size: 1rem;
  font-weight: 500;
  padding: 12px 16px;
  background: rgba(var(--v-theme-primary), 0.05);
  border-bottom: 1px solid rgba(var(--v-theme-primary), 0.1);
}

.signature-container {
  min-height: 200px;
  border: 2px dashed rgba(var(--v-theme-primary), 0.2);
  border-radius: 8px;
  background: rgba(var(--v-theme-surface), 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.signature-pad {
  width: 100%;
  height: 180px;
}

.signature-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Summary Cards */
.summary-card {
  border: 1px solid rgba(var(--v-theme-success), 0.2);
  background: rgba(var(--v-theme-success), 0.02);
}

.summary-title {
  font-size: 1.1rem;
  font-weight: 500;
  padding: 12px 16px;
  background: rgba(var(--v-theme-success), 0.05);
  border-bottom: 1px solid rgba(var(--v-theme-success), 0.1);
}

.summary-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;
}

.summary-label {
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  opacity: 0.7;
  margin-bottom: 2px;
}

.summary-value {
  font-size: 0.9rem;
  font-weight: 500;
}

.actions-card {
  border: 1px solid rgba(var(--v-theme-success), 0.2);
}

.submit-btn {
  font-size: 1.1rem;
  font-weight: 600;
  min-height: 48px;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(var(--v-theme-success), 0.4);
}

.pdf-actions {
  border-top: 1px solid rgba(var(--v-theme-success), 0.1);
  padding-top: 16px;
}

/* Floating Actions */
.floating-actions {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.speed-dial-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.speed-dial-item {
  opacity: 0;
  transform: scale(0) rotate(-180deg);
  animation: speedDialIn 0.3s ease forwards;
}

.speed-dial-item:nth-child(1) { animation-delay: 0.1s; }
.speed-dial-item:nth-child(2) { animation-delay: 0.2s; }
.speed-dial-item:nth-child(3) { animation-delay: 0.3s; }
.speed-dial-item:nth-child(4) { animation-delay: 0.4s; }

@keyframes speedDialIn {
  to {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

.fab-main {
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-primary), 1) 0%, 
    rgba(var(--v-theme-primary), 0.8) 100%);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.4);
  transition: all 0.3s ease;
}

.fab-main:hover {
  transform: scale(1.1) rotate(90deg);
  box-shadow: 0 6px 16px rgba(var(--v-theme-primary), 0.5);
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

/* Loading Dialog */
.loading-dialog {
  border-radius: 12px;
}

.loading-title {
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 8px;
}

.loading-subtitle {
  font-size: 0.9rem;
  opacity: 0.7;
  margin: 0;
}

/* Help Content */
.help-content ol {
  padding-left: 20px;
}

.help-content li {
  margin-bottom: 8px;
  line-height: 1.5;
}

/* Custom Snackbar */
.custom-snackbar {
  margin-top: 60px;
}

/* Mobile Responsiveness */
@media (max-width: 600px) {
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
  
  .step-content {
    padding: 16px 0;
  }
  
  .step-header {
    margin-bottom: 24px;
  }
  
  .step-title {
    font-size: 1.3rem;
  }
  
  .signature-container {
    min-height: 150px;
  }
  
  .signature-pad {
    height: 130px;
  }
  
  .primary-action {
    min-width: 140px;
  }
}

/* Theme-specific styles */
.v-theme--haloDawn {
  .magic-header {
    background: linear-gradient(135deg, 
      rgba(25, 118, 210, 0.03) 0%, 
      rgba(25, 118, 210, 0.08) 100%);
  }
  
  .icon-badge {
    background: rgba(25, 118, 210, 0.1);
  }
}

.v-theme--haloNight {
  .magic-header {
    background: linear-gradient(135deg, 
      rgba(144, 202, 249, 0.08) 0%, 
      rgba(144, 202, 249, 0.15) 100%);
  }
  
  .icon-badge {
    background: rgba(144, 202, 249, 0.1);
  }
}

.v-theme--haloNexus {
  .magic-header {
    background: linear-gradient(135deg, 
      rgba(0, 137, 123, 0.03) 0%, 
      rgba(0, 137, 123, 0.08) 100%);
  }
  
  .icon-badge {
    background: rgba(0, 137, 123, 0.1);
  }
}

.v-theme--haloLegacy {
  .magic-header {
    background: linear-gradient(135deg, 
      rgba(57, 73, 171, 0.03) 0%, 
      rgba(57, 73, 171, 0.08) 100%);
  }
  
  .icon-badge {
    background: rgba(57, 73, 171, 0.1);
  }
}
</style>