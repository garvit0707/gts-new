<template >
  <div id="configurationSettings" class=" bg-card pt-3">
    <!-- Header -->
     <Card class="mx-3 mb-3 p-3">
     <PageHeader title="Configuration Settings" class="" iconName="mdi-cog"/>
     </Card>

    <!-- Main Content -->
    <div class="mx-auto max-h-[91svh] px-4 py-2 pb-4 overflow-y-auto space-y-2">

        <!-- Boolean Configuration Options -->
        <div v-for="key in queryKeys" :key="key" class="bg-background rounded-lg border
        p-3 flex justify-between border-b items-center">
          <h3 class="text-md  text-accent-background">
            {{ formatKeyLabel(key) }}
          </h3>
           <Switch 
             v-model="switchValues[key]" 
             size="sm" 
             @click.stop
             @update:modelValue="updateQueryParam(key, $event ? 'true' : 'false')" 
           />
        </div>

        <!-- Free/Premium Configuration Options -->
        <div v-for="key in freePremiumKeys" :key="key" class="bg-background rounded-lg border p-3">
          <h3 class="text-md  text-accent-background mb-2">
            {{ formatKeyLabel(key) }}
          </h3>
          <Select
            :modelValue="$route.query[key] || ''"
            :options="[
              { label: 'Select option', value: '' },
              { label: 'Free', value: 'free' },
              { label: 'Premium', value: 'premium' },
              { label: 'Both', value: 'both' },
              { label: 'None', value: 'none' }
            ]"
            placeholder="Select option"
            className="bg-card"
            @update:modelValue="updateQueryParam(key, $event)"
          />
        </div>

        <!-- Text Configuration Options -->
        <div v-for="key in textQueryKeys" :key="key" class="bg-background rounded-lg border p-3">
          <h3 class="text-md  text-accent-background mb-2">
            {{ formatKeyLabel(key) }}
          </h3>
          <Input
            v-model="inputValues[key]"
            class="w-full max-w-md bg-card"
            :placeholder="`Enter ${formatKeyLabel(key).toLowerCase()}`"
            @update:modelValue="updateQueryParam(key, $event)"
          />
        </div>

        <!-- No Configuration Options Message -->
        <div v-if="queryKeys.length === 0 && freePremiumKeys.length === 0 && textQueryKeys.length === 0" class="bg-white rounded-lg shadow-md p-6">
          <p class="text-gray-600 text-center py-8">
            No configuration options found in the URL parameters.
            Add query parameters to see configuration options here.
          </p>
        </div>

    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Card from './ui/Card.vue'
import PageHeader from './ui/PageHeader.vue'
import Switch from './ui/Switch.vue'
import Select from './ui/Select.vue'
import Input from './ui/Input.vue'

// Composables
const route = useRoute()
const router = useRouter()

// Reactive data
const queryKeys = ref([])
const textQueryKeys = ref([])
const freePremiumKeys = ref([])
const queryParams = ref([])

// Computed property for switch values
const switchValues = computed(() => {
  const values = {}
  queryKeys.value.forEach(key => {
    values[key] = route.query[key] === 'true'
  })
  return values
})

// Computed property for input values
const inputValues = computed(() => {
  const values = {}
  textQueryKeys.value.forEach(key => {
    values[key] = route.query[key] || ''
  })
  return values
})

// Predefined configuration options for consistent handling
const knownConfigs = {
  boolean: [
    "atlas360",
    "update_atlas",
    "ignore_atlas_status",
    "skip_unpaid",
    "email_unpaid",
    "isHaloOnly",
    "useHal",
    "auto",
    "no_legacy",
    "product",
    "isInboundBatch"
  ],
  freePremium: [
    "printNow",
    "createNow"
  ],
  text: [
    "sort_by",
    "use_courier",
    "batch_id",
    "consulate",
    "country",
    "productId",
    "paidAfter",
    "product_prefix"
  ]
}

// Methods
const init = () => {
  console.log(`Configuration query params: ${JSON.stringify(route.query)}`)

  const queryKeysList = Object.keys(route.query)
  queryKeys.value = []
  textQueryKeys.value = []
  freePremiumKeys.value = []

  // First, add known configuration options that are present in the query
  for (let index = 0; index < queryKeysList.length; index++) {
    const key = queryKeysList[index]

    // Check if it's a known configuration
    if (knownConfigs.boolean.includes(key)) {
      if (!queryKeys.value.includes(key)) {
        queryKeys.value.push(key)
      }
    } else if (knownConfigs.freePremium.includes(key)) {
      if (!freePremiumKeys.value.includes(key)) {
        freePremiumKeys.value.push(key)
      }
    } else if (knownConfigs.text.includes(key)) {
      if (!textQueryKeys.value.includes(key)) {
        textQueryKeys.value.push(key)
      }
    } else {
      // Handle unknown keys based on their values
      switch (route.query[key]) {
        case "true":
        case "false":
          if (!queryKeys.value.includes(key)) {
            queryKeys.value.push(key)
          }
          break
        case "free":
        case "premium":
        case "both":
        case "none":
          if (!freePremiumKeys.value.includes(key)) {
            freePremiumKeys.value.push(key)
          }
          break
        default:
          if (!textQueryKeys.value.includes(key)) {
            textQueryKeys.value.push(key)
          }
          break
      }
    }
  }

  // Add important known configs even if not in query (for easy access)
  // Add printNow and createNow if not already present
  if (!freePremiumKeys.value.includes("printNow") && !queryKeysList.includes("printNow")) {
    freePremiumKeys.value.push("printNow")
  }
  if (!freePremiumKeys.value.includes("createNow") && !queryKeysList.includes("createNow")) {
    freePremiumKeys.value.push("createNow")
  }

  // Add atlas360 if not present
  if (!queryKeys.value.includes("atlas360") && !queryKeysList.includes("atlas360")) {
    queryKeys.value.push("atlas360")
  }

  queryParams.value = route.query
}

const updateQueryParam = (key, value) => {
  const query = { ...route.query }

  if (value === null || value === undefined || value === "" || value === "none") {
    delete query[key]
  } else {
    query[key] = value
  }

  // Update local queryParams to keep in sync
  queryParams.value = query

  router.push({ path: route.path, query })
}

const formatKeyLabel = (key) => {
  // Special cases
  const labelMap = {
    'atlas360': 'Atlas 360',
    'update_atlas': 'Update Atlas',
    'ignore_atlas_status': 'Ignore Atlas Status',
    'skip_unpaid': 'Skip Unpaid',
    'email_unpaid': 'Email Unpaid',
    'isHaloOnly': 'HALO Only',
    'useHal': 'Use HAL',
    'no_legacy': 'No Legacy',
    'isInboundBatch': 'Inbound Batch',
    'sort_by': 'Sort By',
    'use_courier': 'Use Courier',
    'batch_id': 'Batch ID',
    'productId': 'Product ID',
    'paidAfter': 'Paid After',
    'product_prefix': 'Product Prefix',
    'printNow': 'Print Now',
    'createNow': 'Create Now',
    'auto': 'Auto Mode'
  }

  if (labelMap[key]) {
    return labelMap[key]
  }

  // Default formatting: replace underscores with spaces and capitalize
  return key.replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

// Lifecycle
onMounted(() => {
  init()
})

// Watchers
watch(
  () => route.query,
  (newQuery) => {
    console.log("Route query changed:", newQuery)
    init()
  },
  { deep: true }
)
</script>

<style scoped>
/* Custom styles for enhanced appearance */

</style>
