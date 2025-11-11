<template>
  <div v-if="consulate" id="pageTable" class="min-h-screen bg-background">
    <!-- Snackbar -->
    <div v-if="snackbar" class="fixed top-4 right-4 z-50">
      <div
        :class="['px-4 py-3 rounded-md text-white shadow-lg', snackbar_color === 'success' ? 'bg-green-500' : snackbar_color === 'orange' ? 'bg-orange-500' : 'bg-red-500']">
        {{ snackbar_message }}
      </div>
    </div>

    <Card class="mb-3 p-3">
      <PageHeader :title="`Create Batch for ${consulate}`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants">
        <div class="flex gap-2 items-center">
          <Button variant="default" size="default" @click="initialize()" :loading="loadingApplicants"
            class="leading-none" :disabled="loadingApplicants">
            <Icon name="refresh" size="16" :class="{ 'animate-spin': loadingApplicants }"
              class="text-accent-foreground mr-2" />
            Load Batch
          </Button>
          <Button v-if="allApplicantsLoaded && total_applicants > 0" variant="default" size="default"
            class="leading-none" @click="downloadAndExport()" :loading="loadingApplicants"
            :disabled="loadingApplicants">
            <Icon name="mdi-download" size="16" class="mr-2" />
            Download And Mark Fullfilled
          </Button>
          <Button v-else-if="allApplicantsLoaded && unbatchedApplicants.length > 0" variant="default" size="default"
            @click="exportUnbatched()" :loading="loadingApplicants" :disabled="loadingApplicants">
            <Icon name="mdi-download" size="16" class="mr-2" />
            Download
          </Button>
          <Button v-if="unbatchedApplicants.length > 0" variant="outline" size="default" @click="toggleUnbatched()">
            {{ showUnbatched ? "Batched" : "Unbatched" }}
          </Button>
          <Button variant="default" @click="router.push('/dashboard')"
            class="text-sm flex items-center justify-center leading-none gap-2">
            <Icon name="mdi-backburger" size="16" />
          </Button>
        </div>
      </PageHeader>
    </Card>

    <div v-if="allApplicantsLoaded || true" class="flex justify-end w-full items-center mb-3">
      <div class="flex items-center gap-2">
        <Chip variant="outline" size="small">
          {{ total_applicants }}&nbsp;out of&nbsp;{{ currentApplicant }}
        </Chip>
      </div>
    </div>

    <DataTable v-if="!showUnbatched" :headers="headers" :items="allApplicants"
      :loading="allApplicants.length == 0 && loadingApplicants" :showHeader="false" :items-per-page="10" expandable
      item-key="hkey" class="mb-4">
      <template #expansion="{ item }">
        <JSONViewer :data="item" />
      </template>
    </DataTable>

    <!-- Unbatched Applicants Table -->
    <DataTable v-else :headers="unbatchedHeaders" :items="unbatchedApplicants"
      :loading="unbatchedHeaders.length == 0 && loadingApplicants" :showHeader="false" :items-per-page="10" expandable
      item-key="hkey" class="mb-4">
      <template #expansion="{ item }">
        <JSONViewer :data="item" />
      </template>
      <template #item.applicant.Email="{ item }">
        <a @click.stop="handleEmailClick(item.applicant)" class="cursor-pointer text-primary">
          <Chip variant="outline" size="small">
            <Icon name="mdi-email-fast-outline " class="text-primary mr-1 group-hover:text-white transition-colors"
              size="16" />&nbsp;{{ item.applicant.Email }}
          </Chip>
        </a>
      </template>
    </DataTable>

  </div>
  <div v-else id="pageTable" class="min-h-screen bg-background">
    <Card class="p-3 mb-3">
      <PageHeader :title="`Select a Consulate to Create Batch`" iconName="mdi-package-variant-closed"
        description="Process and manage batch applicants"></PageHeader>
    </Card>
    <Card class="p-3">
      <ConsulateSelector :isDirect="true"
      />
    </Card>
  </div>
</template>

<script setup lang="ts">
// Page meta for dashboard layout
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { useAtlasApi, useUtilApi, useSearchApi } from '~/composables/api'
import { useToast } from '~/composables/useToast'
import { useProcessPassportsBase } from '~/composables/useProcessPassportsBase'
import { useGenerateLabel } from '~/composables/useGenerateLabel'
// Components are auto-imported by Nuxt from ~/components/ui/
import JSONViewer from '~/components/JSONViewer.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const atlasApi = useAtlasApi()
const { generateLabel } = useGenerateLabel()

// Use the process passports base composable
const {
  applicant,
  premiumApplicant,
  dbRecord,
  productRecord,
  primaryApplicant,
  otherApplicants,
  loadApplicant,
  consulate
} = useProcessPassportsBase()

const snackbar = ref(false)
const snackbar_message = ref('')
const snackbar_color = ref('success')

const loadingApplicants = ref(false)
const allApplicantsLoaded = ref(false)
const allApplicants = ref<any[]>([])
const unbatchedApplicants = ref<any[]>([])
const showUnbatched = ref(false)
const currentApplicant = ref(0)
const productMap = ref<Record<string, any>>({})

const headers = [
  { key: 'refid', title: 'CGI UID', sortable: true },
  { key: 'hkey', title: 'UUID', sortable: true },
  { key: 'paid', title: 'Paid', sortable: true }
]

const unbatchedHeaders = [
  { key: 'uid', title: 'CGI UID', sortable: true },
  { key: 'passport_number', title: 'Passport Number', sortable: true },
  { key: 'applicant.Name', title: 'Name', sortable: true },
  { key: 'applicant.Email', title: 'Email', sortable: false },
  { key: 'applicant.MobilePhone', title: 'Phone', sortable: true },
  { key: 'updatedAt', title: 'Origination Scan Date', sortable: true }
]

const total_applicants = computed(() => allApplicants.value.length)

// Batch configuration for different consulates
const batch_config = ref({
  Bratislava: {
    fields: {
      Name1: "name1",
      Name2: "name2",
      "Passport Number": "Passport_Number__c",
      UID: "UID__c",
      Street1: "street1",
      Street2: "street2",
      City: "city",
      PostalCode: "zip",
      Email: "email",
      Phone: "phone",
    },
  },
  Auckland: {
    fields: {
      ReceiverQuickName: "",
      ReceiverCustomerReference: "UID__c",
      ReceiverDeliveryInstructions: "",
      ReceiverContact: "",
      ReceiverCompany: function (a: any, product: any = {}) {
        return `${a.FirstName} ${a.LastName}`;
      },
      ReceiverAddress1: "",
      ReceiverAddress2: "",
      ReceiverAddress3: "MailingStreet",
      ReceiverAddressType: "",
      ReceiverAddressTown: "MailingCity",
      ReceiverReceiverAddressSuburbQuickName: "",
      ReceiverQuiReceiverRuralDeliveryAddressckName: "",
      ReceiverAddressPostalCode: "MailingPostalCode",
      ReceiverAddressPhone: "MobilePhone",
      ReceiverAddressMobile: "",
      ReceiverAddressEmail: "Email",
      ReceiverAddressFax: "",
      SendConfirmationEmails: "",
      ReceiverCostCentre: "",
      SignatureRequired: "",
    },
  },
  Stockholm: {
    fields: {
      "Passport Number": "Passport_Number__c",
      UID: "UID__c",
      StreetName: function (address: any, product: any = {}) {
        return address.servicePoint.deliveryAddress.streetName;
      },
      StreetNumber: function (address: any, product: any = {}) {
        return address.servicePoint.deliveryAddress.streetNumber;
      },
      City: function (address: any, product: any = {}) {
        return address.servicePoint.deliveryAddress.city;
      },
      PostalCode: function (address: any, product: any = {}) {
        return address.servicePoint.deliveryAddress.postalCode;
      },
      Name1: "name1",
      Name2: "name2",
      Email: "email",
      Phone: "phone",
      "TelNo.": "mobile",
    },
  },
  Oslo: {
    fields: {
      "Passport Number": "Passport_Number__c",
      UID: "uid",
      "First Name": "firstname",
      "Last Name": "lastname",
      "Mailing Street": "mailingstreet",
      "Mailing Zip/Postal Code": "zipcode",
      "Mailing City": "mailingcity",
      Mobile: "mobile",
      Email: "email",
      Product: function (address: any, product: any = {}) {
        return product ? product.productName : "Unknown";
      },
    },
  },
  Sofia: {
    seperator: "|",
    fields: {
      Barcode: "Passport_Number__c",
      Date: function (address: any, product: any = {}) {
        return new Date()
          .toLocaleString()
          .split(/\D/)
          .slice(0, 3)
          .map((num) => num.padStart(2, "0"))
          .join("/");
      }, // DD/MM/YYYY
      "ReferenceNo.": "uid",
      ApplicantName: function (address: any, product: any = {}) {
        return `${address.firstname}  ${address.lastname}`;
      },
      Address: function (address: any, product: any) {
        return product ? product.mailingstreet : address.mailingstreet;
      },
      City: function (address: any, product: any) {
        return product ? product.mailingcity : address.mailingcity;
      },
      Pincode: function (address: any, product: any) {
        return product ? product.zipcode : address.zipcode;
      },
      "TelNo.": "mobile",
      OutletName: function (address: any, product: any) {
        return product ? product.outlet_name : "Pick Up";
      },
    },
  },
  Bucharest: {
    seperator: "|",
    fields: {
      Barcode: "Passport_Number__c",
      Date: function (address: any, product: any = {}) {
        return new Date()
          .toLocaleString()
          .split(/\D/)
          .slice(0, 3)
          .map((num) => num.padStart(2, "0"))
          .join("/");
      }, // DD/MM/YYYY
      "ReferenceNo.": "uid",
      ApplicantName: function (address: any, product: any = {}) {
        return `${address.firstname}  ${address.lastname}`;
      },
      Address: function (address: any, product: any) {
        return product ? product.mailingstreet : address.mailingstreet;
      },
      City: function (address: any, product: any) {
        return product ? product.mailingcity : address.mailingcity;
      },
      Pincode: function (address: any, product: any) {
        return product ? product.zipcode : address.zipcode;
      },
      "TelNo.": "mobile",
      OutletName: function (address: any, product: any) {
        return product ? product.outlet_name : "Pick Up";
      },
    },
  },
  Default: {
    seperator: ",",
    fields: {
      Barcode: "Passport_Number__c",
      Date: function (address: any, product: any = {}) {
        return new Date()
          .toLocaleString()
          .split(/\D/)
          .slice(0, 3)
          .map((num) => num.padStart(2, "0"))
          .join("/");
      }, // DD/MM/YYYY
      "ReferenceNo.": "uid",
      FULL_ADDRESS: {},
    },
  },
})

// Computed properties for batch configuration
const batchConfiguration = computed(() => {
  return batch_config.value[consulate.value] || batch_config.value["Default"];
})

const seperator = computed(() => {
  return batchConfiguration.value.seperator || ",";
})

function export_records(unbatched = false) {
  console.log(
    `in export_records for ${consulate.value} and unbatched is ${unbatched}`
  );
  let results: any[] = [];

  let obj = batchConfiguration.value.fields;
  let array = Object.keys(obj);
  let applicantArray = unbatched
    ? unbatchedApplicants.value
    : allApplicants.value;

  console.log(applicantArray);
  applicantArray.forEach((a: any) => {
    console.log(a);

    let r: any = {};
    let product = productMap.value[a.hkey];
    array.forEach((key: string) => {
      console.log("key is :", key);
      let value = obj[key];
      let address = a.address || a;

      if (key === "FULL_ADDRESS") {
        // Handle FULL_ADDRESS by iterating over all address attributes
        console.log(
          "Processing FULL_ADDRESS - iterating over address attributes"
        );
        if (address && typeof address === "object") {
          Object.keys(address).forEach((addressKey: string) => {
            r[addressKey] = address[addressKey];
          });
        }
      } else if (value === "") {
        r[key] = "";
      } else if (typeof value === 'function') {
        console.log(
          `value is a function, result is ${value(address, product)}`
        );
        r[key] = value(address, product);
      } else {
        console.log("value is:", value);
        r[key] = address[value];
      }
    });

    //20220426 DE requested a 221G field
    r["221G"] = route.query.is221G === 'true';

    console.log(r);
    results.push(r);
  });
  return results;
}

function emailLink(contactObj: any) {
  let contact = contactObj['Contact__r'] || contactObj
  return `mailto:${contact['Email']}?subject=UID ${contact['UID__c']}: Please register for delivery`
}

function handleEmailClick(item: any) {
  const mailto = emailLink(item)
  window.location.href = mailto
}

function toggleUnbatched() {
  showUnbatched.value = !showUnbatched.value
}

async function doSearchInAtlas(val: string) {
  console.log(`in doSearchInAtlas val: ${val}`)

  let result

  let items = await atlasApi.doSearchInAtlas(val, 'uid', route.query.atlas360 === 'true')
  result = items.data

  applicant.value = result.applicant
  primaryApplicant.value = result.primary_applicant
  otherApplicants.value = result.other_applicants
}

function mapBatchApplicantToAddress(applicant: any) {
  if (!applicant) return {}

  return {
    // Capital field names (from Atlas API)
    FirstName: applicant.FirstName || '',
    LastName: applicant.LastName || '',
    MailingStreet: applicant.MailingStreet || '',
    MailingCity: applicant.MailingCity || '',
    MailingPostalCode: applicant.MailingPostalCode || '',
    MobilePhone: applicant.MobilePhone || applicant.Phone || '',
    Email: applicant.Email || '',

    // Lowercase variants for compatibility with different consulate configs
    firstname: applicant.FirstName || '',
    lastname: applicant.LastName || '',
    mailingstreet: applicant.MailingStreet || '',
    mailingcity: applicant.MailingCity || '',
    zipcode: applicant.MailingPostalCode || '',
    mobile: applicant.MobilePhone || applicant.Phone || '',
    email: applicant.Email || '',
    phone: applicant.Phone || applicant.MobilePhone || '',

    // Additional fields for various consulates
    name1: applicant.FirstName || '',
    name2: applicant.LastName || '',
    street1: applicant.MailingStreet || '',
    street2: applicant.MailingStreet2 || '',
    city: applicant.MailingCity || '',
    zip: applicant.MailingPostalCode || '',

    // Standard fields
    Passport_Number__c: applicant.Passport_Number__c || '',
    UID__c: applicant.UID__c || '',
    uid: applicant.UID__c || ''
  }
}

async function initializeFromBatch(applicants: any[]) {
  console.log(JSON.stringify(applicants))

  applicants.forEach((element) => {
    unbatchedApplicants.value.push(element)
    currentApplicant.value += 1
  })

  showUnbatched.value = true
  loadingApplicants.value = false
  allApplicantsLoaded.value = true
}

async function initialize() {
  loadingApplicants.value = true
  allApplicants.value = []
  unbatchedApplicants.value = []
  showUnbatched.value = false
  currentApplicant.value = 0
  allApplicantsLoaded.value = false

  try {
    let status = null
    if (route.query.is221G === 'true') {
      status = 'In Transit To Post'
    }
    const batchId = route.query.batch_id as string
    let results = await atlasApi.doProcessBatch(batchId, status)

    if (route.query.use_batch === 'true') {
      return initializeFromBatch(results.data)
    }

    for (const element of results.data) {
      try {
        if (route.query.use_batch_address === 'true' && element.applicant) {
          // Use batch applicant data directly
          applicant.value = element.applicant
          primaryApplicant.value = element.primary_applicant || null
          otherApplicants.value = element.other_applicants || []
        } else {
          // Original logic - call Atlas API
          await doSearchInAtlas(element.uid)
        }

        // Load applicant logic here
        await loadApplicant(applicant.value, route.query.is221G === 'true')

        if (premiumApplicant.value || (route.query.is221G === 'true' && dbRecord.value && dbRecord.value.paid)) {
          if (route.query.use_batch_address === 'true' && element.applicant) {
            dbRecord.value.address = mapBatchApplicantToAddress(element.applicant)
          } else {
            dbRecord.value.address.Passport_Number__c = applicant.value?.Passport_Number__c
            dbRecord.value.address.UID__c = element.uid

            if (dbRecord.value.address.uid) {
              dbRecord.value.address.uid = element.uid
            }
          }

          if (dbRecord.value.refid != element.uid) {
            dbRecord.value.refid = element.uid
          }

          allApplicants.value.push(dbRecord.value)

          if (productRecord.value) {
            productMap.value[dbRecord.value.hkey] = productRecord.value
          }
        } else {
          unbatchedApplicants.value.push(element)
        }
      } catch (error) {
        unbatchedApplicants.value.push(element)
      }
      currentApplicant.value++
    }
  } catch (error) {
    console.error(error)
  } finally {
    loadingApplicants.value = false
    allApplicantsLoaded.value = true
  }
}

async function download() {
  // Implement download logic similar to Vue 2 create_batch.vue

  console.log("in download");
  let uidsToUnbatch: string[] = [];

  for (let index = 0; index < allApplicants.value.length; index++) {
    const element = allApplicants.value[index];

    // TODO for now do not generate label again for is221G
    // TODO support multiple countries for this one? Is it really tied to norway
    if (!route.query.is221G) {
      // Deep clone element to avoid mutation
      const clonedElement = JSON.parse(JSON.stringify(element));

      // Assuming generateLabel is a composable or utility function available
      // You may need to import or implement generateLabel composable
      try {
        const result = await generateLabel(
          clonedElement,
          clonedElement,
          premiumApplicant.value,
          process.env.commonLabelUrl || ''
        );
        // After label generation, mark for unbatching
        uidsToUnbatch.push(element.refid);

        console.log(result);
      } catch (error) {
        console.error("Error generating label:", error);
      }
    }
  }

  // Unbatch applicants after processing
  try {
    await atlasApi.doRemoveFromBatch({
      uids: uidsToUnbatch,
      batch_id: route.query.batch_id as string,
      action: 'remove'
    });
  } catch (error) {
    console.error("Error removing from batch:", error);
  }

  // Clear allApplicants list after download
  allApplicants.value = [];
}

async function removeAllFromBatch() {
  let uids: string[] = [];

  unbatchedApplicants.value.forEach((a: any) => {
    uids.push(a.UID__c);
  });

  try {
    await atlasApi.doRemoveFromBatch({
      uids,
      batch_id: route.query.batch_id as string,
      action: 'remove'
    });
  } catch (error) {
    console.error("Error removing all from batch:", error);
  }
}

onMounted(() => {
  consulate.value && initialize()
})

async function downloadAndExport() {
  await download()
  // After download, export CSV
  const data = export_records(false)
  exportToCsv(data, `batch_${consulate.value}_${new Date().toISOString()}.csv`)
}

function exportUnbatched() {
  const data = export_records(true)
  exportToCsv(data, `unbatched_${consulate.value}_${new Date().toISOString()}.csv`)
}

function exportToCsv(data: any[], filename: string) {
  if (!data || !data.length) {
    toast.error('No data available for export')
    return
  }

  // Convert JSON array to worksheet
  const worksheet = XLSX.utils.json_to_sheet(data)
  // Create a new workbook and append the worksheet
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
  // Generate buffer
  const wbout = XLSX.write(workbook, { bookType: 'csv', type: 'array' })
  // Create Blob from buffer
  const blob = new Blob([wbout], { type: 'text/csv;charset=utf-8;' })
  // Save file
  saveAs(blob, filename)
}
</script>

<style scoped>
.compact-table :deep(table) {
  font-size: 0.875rem;
}
</style>
