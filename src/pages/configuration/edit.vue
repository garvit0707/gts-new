<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
    <!-- Header -->
    <div class="bg-white dark:bg-gray-900 border-b shadow-sm">
      <div class="container mx-auto max-w-6xl px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <Button
              variant="ghost"
              @click="goBack"
              class="h-10 w-10 p-0"
            >
              <Icon name="mdi-arrow-left" size="20" />
            </Button>
            <div class="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <Icon name="mdi-pencil" size="20" class="text-white" />
            </div>
            <div>
              <h1 class="text-xl font-semibold text-gray-900 dark:text-white">
                {{ isNewItem ? 'New Configuration' : 'Edit Configuration' }}
              </h1>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ isNewItem ? 'Create a new configuration item' : `Editing: ${editedItem?.hkey || 'Configuration Item'}` }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <Button variant="outline" @click="goBack">
              <Icon name="mdi-close" size="16" class="mr-2" />
              Cancel
            </Button>
            <Button 
              @click="saveConfiguration" 
              :disabled="saving || !editedItem?.hkey"
              class="bg-green-600 hover:bg-green-700"
            >
              <Icon name="mdi-content-save" size="16" class="mr-2" />
              {{ saving ? 'Saving...' : 'Save Configuration' }}
            </Button>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto max-w-6xl px-6 py-6">
      <!-- Configuration Form -->
      <div class="bg-white dark:bg-gray-900 rounded-xl border shadow-sm p-6 mb-6">
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Hash Key (Required)
              </label>
              <Input
                v-model="editedItem.hkey"
                placeholder="Hash Key (Required)"
                class="w-full"
              >
                <template #prepend>
                  <Icon name="mdi-key" size="16" />
                </template>
              </Input>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Range Key
              </label>
              <div class="flex gap-2">
                <Input
                  v-model="editedItem.rkey"
                  placeholder="Range Key"
                  :readonly="!isNewItem"
                  class="flex-1"
                >
                  <template #prepend>
                    <Icon name="mdi-identifier" size="16" />
                  </template>
                </Input>
                <Button 
                  v-if="isNewItem" 
                  variant="outline" 
                  @click="generateUUID"
                >
                  Generate UUID
                </Button>
              </div>
            </div>
          </div>

          <!-- Courier Email Configuration -->
          <div v-if="configPrefix === 'courier' && editedItem.rkey" class="mt-8">
            <div class="border-t pt-6">
              <div class="flex items-center gap-2 mb-4">
                <Icon name="mdi-email-clock" size="20" />
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Email Configuration</h3>
              </div>
              <EmailRuleEditor
                v-model="editedItem.sendEmailRule"
                :sendEmailImmediately="editedItem.sendEmailImmediately"
                @update:sendEmailImmediately="editedItem.sendEmailImmediately = $event"
                @delete:sendEmailRule="handleDeleteSendEmailRule"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- JSON Form Editor -->
      <div class="bg-white dark:bg-gray-900 rounded-xl border shadow-sm p-6">
        <div class="flex items-center gap-2 mb-6">
          <Icon name="mdi-code-json" size="20" />
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">JSON Configuration</h3>
        </div>
        
        <JsonFormEditor
          v-model="editedItem"
          title="Configuration Editor"
          breadcrumb-root="Configuration"
          :read-only="false"
        />
      </div>
    </div>

    <!-- Enhanced Snackbar -->
    <Snackbar
      v-model="snackbar"
      :timeout="5000"
      :color="snackbarColor"
      :message="snackbarMessage"
      location="top"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import { useRoute, useRouter } from 'vue-router'
import { useConfigurationApi } from '~/composables/api'

// UI Components
// Components are auto-imported by Nuxt from ~/components/ui/
import JsonFormEditor from '~/components/JsonFormEditor/index.vue'
import EmailRuleEditor from '~/components/EmailRuleEditor.vue'

// Define page meta
definePageMeta({
  layout: 'dashboard',
})

// Composables
const route = useRoute()
const router = useRouter()
const { doUpdateConfiguration, doLoadConfiguration } = useConfigurationApi()

// State
const saving = ref(false)
const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('green')

// Get configuration data from route query
const configPrefix = computed(() => route.query.prefix as string || 'courier')
const itemRkey = computed(() => route.query.rkey as string)
const isNewItem = computed(() => !itemRkey.value)

const editedItem = ref<any>({
  hkey: '',
  rkey: '',
})

// Methods
const goBack = () => {
  router.push('/configuration')
}

const generateUUID = () => {
  editedItem.value.rkey = uuidv4()
}

const handleDeleteSendEmailRule = () => {
  if (editedItem.value && 'sendEmailRule' in editedItem.value) {
    delete editedItem.value.sendEmailRule
  }
}

const saveConfiguration = async () => {
  if (!editedItem.value.hkey) {
    snackbarMessage.value = 'Error: Hash Key is required.'
    snackbarColor.value = 'error'
    snackbar.value = true
    return
  }

  saving.value = true

  try {
    if (isNewItem.value) {
      delete editedItem.value.version
      if (!editedItem.value.rkey) {
        editedItem.value.rkey = uuidv4()
      }
    }

    await doUpdateConfiguration(editedItem.value)
    snackbarMessage.value = `${editedItem.value.hkey} successfully saved`
    snackbarColor.value = 'success'
    snackbar.value = true
    
    // Navigate back after a short delay
    setTimeout(() => {
      goBack()
    }, 1500)
  } catch (error: any) {
    console.error('Error saving configuration:', error)
    snackbarMessage.value = error?.response?.data?.message || 'Error saving configuration'
    snackbarColor.value = 'error'
    snackbar.value = true
  } finally {
    saving.value = false
  }
}

const loadExistingItem = async () => {
  if (!itemRkey.value || !configPrefix.value) return

  try {
    const response = await doLoadConfiguration(configPrefix.value, itemRkey.value)
    const records = response.data || []
    
    if (records.length > 0) {
      editedItem.value = { ...records[0] }
    }
  } catch (error) {
    console.error('Error loading configuration item:', error)
    snackbarMessage.value = 'Error loading configuration item'
    snackbarColor.value = 'error'
    snackbar.value = true
  }
}

// Lifecycle
onMounted(async () => {
  if (!isNewItem.value) {
    await loadExistingItem()
  }
})
</script>

<style scoped>
.group:hover .group-hover\:opacity-100 {
  opacity: 1;
}
</style>