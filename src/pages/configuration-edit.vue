<template>
  <div class="min-h-screen bg-background">

    <Card class="mx-0 mb-3 p-3">
      <PageHeader :title="isNewItem ? 'New Configuration' : 'Edit Configuration'"
        :description="isNewItem ? 'Create a new configuration item' : `Editing: ${editedItem?.hkey || `Configuration Item`}`"
        iconName="mdi-pencil" :showStatus="false" :showRefresh="false">
        <div class="flex items-center gap-2">
          <Button variant="outline" @click="goBack">
            <Icon name="mdi-close" size="16" class="mr-2 leading-none" />
            Cancel
          </Button>
          <Button @click="saveConfiguration" :disabled="saving || !editedItem?.hkey"
            class="bg-green-600 hover:bg-green-700 leading-none">
            <Icon name="mdi-content-save" size="16" class="mr-2" />
            {{ saving ? 'Saving...' : 'Save Configuration' }}
          </Button>
        </div>
      </PageHeader>
    </Card>
    <Card class=" mx-0 mb-3 p-3">
      <div class="grid grid-cols-12 gap-4 text-accent-background">
        <div class="col-span-12 md:col-span-3">
          <label class="text-sm font-medium px-1">
            Hash Key (Required)
          </label>
          <Input v-model="editedItem.hkey" placeholder="Hash Key (Required)" class="mt-1">
          <template #prepend>
            <div class="mt-1">
              <Icon name="mdi-key" size="16" />
            </div>
          </template>
          </Input>
        </div>
        <div class="col-span-12 md:col-span-3">
          <label class="text-sm font-medium px-1">
            Range Key
          </label>
          <Input v-model="editedItem.rkey" placeholder="Range Key" :readonly="!isNewItem" class="mt-1">
          <template #prepend>
            <div class="mt-1">
              <Icon name="mdi-identifier" size="16" />
            </div>
          </template>
          </Input>
        </div>
        <div class="col-span-12 md:col-span-1">
          <span>&nbsp;</span>
          <Button v-if="isNewItem" variant="outline" @click="generateUUID" class="mt-2">
            Generate UUID
          </Button>
        </div>
      </div>

      <!-- Courier Email Configuration  -->
      <div v-if="configPrefix === 'courier' && editedItem.rkey" class="mt-4">
        <EmailRuleEditor v-model="editedItem.sendEmailRule" :sendEmailImmediately="editedItem.sendEmailImmediately"
          @update:sendEmailImmediately="editedItem.sendEmailImmediately = $event"
          @delete:sendEmailRule="handleDeleteSendEmailRule" />
      </div>
    </Card>

    <JsonFormEditor v-model="editedItem" title="Configuration Editor" breadcrumb-root="Configuration"
      :read-only="false" />


    <!-- Enhanced Snackbar -->
    <Snackbar v-model="snackbar" :timeout="5000" :color="snackbarColor" :message="snackbarMessage" location="top" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import { useRoute, useRouter } from 'vue-router'
import { useConfigurationApi } from '~/composables/api'

// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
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
  hkey: configPrefix || '',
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