<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
    <!-- Header -->
    <div class="bg-white dark:bg-gray-900 border-b shadow-sm">
      <div class="container mx-auto max-w-6xl px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="h-10 w-10 rounded-lg bg-green-600 flex items-center justify-center">
              <Icon name="mdi-code-json" size="20" class="text-white" />
            </div>
            <div>
              <h1 class="text-xl font-semibold text-gray-900 dark:text-white">JSON Form Editor Test</h1>
              <p class="text-sm text-gray-500 dark:text-gray-400">Testing and improving the JSON configuration editor</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <Button variant="outline" size="sm" @click="resetToSample">
              <Icon name="mdi-refresh" size="16" class="mr-2" />
              Reset Sample
            </Button>
            <Button variant="outline" size="sm" @click="loadFromConfiguration">
              <Icon name="mdi-download" size="16" class="mr-2" />
              Load Real Config
            </Button>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto max-w-6xl px-6 py-6">
      <!-- JSON Form Editor Test -->
      <div class="bg-white dark:bg-gray-900 rounded-xl border shadow-sm p-6">
        <div class="mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            JSON Configuration Editor
          </h2>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            This is a test environment for the JsonFormEditor component. Try editing the configuration below.
          </p>
        </div>

        <JsonFormEditor
          v-model="testConfig"
          title="Test Configuration"
          breadcrumb-root="Test Root"
          :read-only="false"
        />
        
        <!-- Debug Panel -->
        <div class="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div class="flex items-center gap-2 mb-3">
            <Icon name="mdi-bug" size="16" class="text-gray-600" />
            <h3 class="font-medium text-gray-900 dark:text-white">Debug Panel</h3>
          </div>
          <div class="text-sm">
            <p class="text-gray-600 dark:text-gray-400 mb-2">Current JSON value:</p>
            <pre class="bg-white dark:bg-gray-900 p-3 rounded border text-xs overflow-x-auto">{{ JSON.stringify(testConfig, null, 2) }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// UI Components
// Components are auto-imported by Nuxt from ~/components/ui/
import JsonFormEditor from '~/components/JsonFormEditor/index.vue'

// Sample configuration data
const testConfig = ref({
  version: 2,
  defaultCourier: "aramex",
  returnLabel: true,
  countryCode: "ae",
  return: true,
  settings: {
    enableNotifications: true,
    maxRetries: 3,
    timeout: 30000,
    features: {
      tracking: true,
      insurance: false,
      signature: true
    }
  },
  couriers: [
    {
      name: "aramex",
      enabled: true,
      config: {
        apiKey: "test-key-123",
        environment: "sandbox"
      }
    },
    {
      name: "dhl",
      enabled: false,
      config: {
        apiKey: "dhl-key-456",
        environment: "production"
      }
    }
  ],
  emailTemplates: {
    confirmation: "Thank you for your order",
    tracking: "Your package is on the way",
    delivery: "Package delivered successfully"
  },
  tags: ["shipping", "logistics", "api"],
  supportedCountries: ["ae", "us", "uk", "de"],
  rates: [1.5, 2.0, 3.5],
  features: ["tracking", "insurance", "signature_required"]
})

// Sample configurations
const sampleConfigs = {
  simple: {
    version: 1,
    enabled: true,
    name: "Simple Config"
  },
  complex: {
    version: 2,
    defaultCourier: "aramex",
    returnLabel: true,
    countryCode: "ae",
    return: true,
    settings: {
      enableNotifications: true,
      maxRetries: 3,
      timeout: 30000,
      features: {
        tracking: true,
        insurance: false,
        signature: true
      }
    },
    couriers: [
      {
        name: "aramex",
        enabled: true,
        config: {
          apiKey: "test-key-123",
          environment: "sandbox"
        }
      }
    ]
  }
}

// Methods
const resetToSample = () => {
  testConfig.value = { ...sampleConfigs.complex }
}

const loadFromConfiguration = () => {
  // This would normally load from the actual configuration API
  console.log('Loading from real configuration API...')
  testConfig.value = { ...sampleConfigs.simple }
}
</script>

<style scoped>
.group:hover .group-hover\:opacity-100 {
  opacity: 1;
}
</style>