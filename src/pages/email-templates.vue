<template>
  <div class="min-h-screen bg-background">
    <!-- Header -->
    <Card class="mx-0 mb-3 p-3">
      <PageHeader title="Email Templates" description="Manage and configure email templates" iconName="mdi-email-edit"
        :loading="loading" @refresh="refreshTemplates" :showStatus="false" :showRefresh="false">
        <div class="flex items-center gap-4">
          <Select v-model="selectedTemplate" :options="templateOptions" placeholder="Select template type..."
            class="w-64" />
          <Button variant="default" size="sm" @click="createTemplate" :disabled="!selectedTemplate">
            <Icon name="mdi-plus" size="16" class="mr-2" />
            Create Template
          </Button>
        </div>
      </PageHeader>
    </Card>
    <!-- No Template Selected State -->
    <Card v-if="!selectedTemplate" class="p-3">
      <div class="text-center py-12">
        <Icon name="mdi-email-outline" size="48" class="mx-auto text-muted-foreground mb-4" />
        <h3 class="text-lg font-medium mb-2">Select a template type</h3>
        <p class="text-muted-foreground mb-4">
          Choose a template type from the dropdown above to view and manage templates
        </p>
      </div>
    </Card>
    <!-- Templates DataTable -->
    <div v-else>
      <DataTable :items="templates" :title="getTemplateName(selectedTemplate) || 'Email Templates'"
        :subTitle="getTemplateSubTitle(selectedTemplate) || ''" :headers="tableHeaders" :loading="loading"
        :searchable="true" :paginated="true" :items-per-page="20" :show-header="true"
        search-placeholder="Search templates by name, subject, or domain..." header-icon="mdi-email-multiple"
        @refresh="loadTemplatesData" @import="handleImport" :exportable="true" :importable="true" :totalLength="templates.length" exportType="json">
        <!-- Custom Item Slot for Table Body -->
        <template #item="{ item, index }">
          <TableRow class="border-b  border-border transition-all duration-200  rounded-full"
            :style="{ animationDelay: `${index * 50}ms` }">
            <TableCell>
              <div class="flex items-center">
                <div class="template-icon-badge">
                  <Icon name="mdi-email-edit" size="16"
                    class="text-primary transition-transform group-hover:scale-110" />
                </div>
                <div>
                  <span class="font-medium text-foreground">{{ item.rkey }}</span>
                  <div class="flex items-center gap-2 mt-1">
                    <div class="variable-indicator leading-none">
                      <div class="bg-primary/10 text-primary rounded p-0.5 mr-1 flex items-center">
                        <Icon name="mdi-code-tags" size="12" class="" />
                      </div>
                      <span class="text-xs">{{ (item.variables || []).length }} variables</span>
                    </div>
                  </div>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div class="max-w-md truncate text-sm" :title="item.subject">
                {{ item.subject || 'No subject' }}
              </div>
            </TableCell>
            <TableCell>
              <Badge :variant="item.domain === 'global' ? 'default' : 'outline'" size="sm"
                class="transition-all duration-200 hover:scale-105">
                {{ item.domain || 'global' }}
              </Badge>
            </TableCell>
            <TableCell>
              <div class="text-sm text-foreground">{{ formatDate(item.updatedAt) }}</div>
              <div class="text-xs text-muted-foreground flex items-center mt-1 leading-none">
                <Icon name="mdi-account" size="12" class="mr-1" />
                {{ item.updatedBy || 'System' }}
              </div>
            </TableCell>
            <TableCell class="text-right">
              <div
                class="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity duration-200">
                <Button variant="ghost" size="sm" @click="editTemplate(item)" class="action-btn edit-btn"
                  title="Edit template">
                  <Icon name="mdi-pencil" size="14" />
                </Button>
                <Button variant="ghost" size="sm" @click="previewTemplate(item)" class="action-btn preview-btn"
                  title="Preview template">
                  <Icon name="mdi-eye" size="14" />
                </Button>
                <Button variant="ghost" size="sm" @click="duplicateTemplate(item)" class="action-btn copy-btn"
                  title="Duplicate template">
                  <Icon name="mdi-content-copy" size="14" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </template>
      </DataTable>
    </div>
    <!-- Edit/Create Dialog -->
    <EmailTemplateEditDialog v-model="editDialog" :template-data="selectedTemplateForAction"
      :template-type="selectedTemplate" :mode="editMode" @saved="onTemplateSaved" @duplicated="onTemplateDuplicated"
      :isCreateDuplicate="duplicateMode" />

    <!-- Preview Dialog -->
    <EmailTemplatePreviewDialog v-model="previewDialog" :template-data="selectedTemplateForAction" @edit="onPreviewEdit"
      @duplicate="onPreviewDuplicate" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
// Components are auto-imported by Nuxt from ~/components/ui/

// Import non-UI components
import EmailTemplateEditDialog from '~/components/EmailTemplateEditDialog.vue'
import EmailTemplatePreviewDialog from '~/components/EmailTemplatePreviewDialog.vue'
import { useEmailTemplateSave } from '~/composables/useEmailTemplateSave'

// Define page meta for dashboard layout
definePageMeta({
  layout: 'dashboard'
})

const { loadTemplates, saveTemplate, extractVariables } = useEmailTemplates()
// const { $toast } = useNuxtApp()
const toast = useToast()

// Reactive state
const loading = ref(false)
const selectedTemplate = ref('appointment_reminder')
const templates = ref<any[]>([])

// Modal states
const editDialog = ref(false)
const previewDialog = ref(false)
const selectedTemplateForAction = ref<any>(null)
const editMode = ref<'create' | 'edit'>('create')
const duplicateMode = ref(false)

// DataTable headers
const tableHeaders = [
  {
    key: 'rkey',
    title: 'Template',
    sortable: true
  },
  {
    key: 'subject',
    title: 'Subject',
    sortable: true
  },
  {
    key: 'domain',
    title: 'Domain',
    sortable: true
  },
  {
    key: 'updatedAt',
    title: 'Updated',
    sortable: true,
    format: (value: string) => {
      if (!value) return 'Unknown'
      return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
]

// Real template options from original system
const templateOptions = ref([
  {
    label: 'Appointment Reminder',
    value: 'appointment_reminder',
    subTitle: 'Remind customers of upcoming appointments'
  },
  {
    label: 'Product Receipt',
    value: 'product_receipt',
    subTitle: 'Send product receipt after purchase'
  },
  {
    label: 'Pickup Reminder',
    value: 'pickup_reminder',
    subTitle: 'Notify customers to pick up their orders'
  },
  {
    label: 'Inbound Label',
    value: 'inbound_label',
    subTitle: 'Send inbound shipping labels to customers'
  },
  {
    label: 'IWP Confirmation',
    value: 'iwp_confirmation',
    subTitle: 'Confirm international warranty program enrollment'
  },
  {
    label: 'Tracking Instructions',
    value: 'tracking_instructions',
    subTitle: 'Provide shipping tracking instructions'
  },
  {
    label: 'Payment Reminder',
    value: 'payment_reminder',
    subTitle: 'Remind customers of pending payments'
  }
])

const getTemplateName = (type: string) => {
  const option = templateOptions.value.find(opt => opt.value === type)
  return option?.label || type
}

const getTemplateSubTitle = (type: string) => {
  const option = templateOptions.value.find(opt => opt.value === type)
  return option?.subTitle || type
}
// Watch for template type changes
watch(selectedTemplate, () => {
  if (selectedTemplate.value) {
    console.log(selectedTemplate.value)
    loadTemplatesData()
  } else {
    templates.value = []
  }
})

// Load templates on mount
onMounted(() => {
  console.log('[Email Templates] Component mounted')
  if (selectedTemplate.value) {
    loadTemplatesData()
  }
})

// Methods
const refreshTemplates = async () => {
  await loadTemplatesData()
}

const loadTemplatesData = async () => {
  if (!selectedTemplate.value) {
    templates.value = []
    return
  }

  loading.value = true
  try {
    console.log(`Loading templates for type: ${selectedTemplate.value}`)
    const result = await loadTemplates(selectedTemplate.value, '')

    if (result.success && result.data) {
      templates.value = result.data.map((template: any) => ({
        ...template,
        variables: extractVariables(template.template || '')
      }))
      console.log(`Loaded ${templates.value.length} templates`)
    } else {
      templates.value = []
      console.error('Failed to load templates:', result.error)
    }
  } catch (error) {
    console.error('Error loading templates:', error)
    templates.value = []
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'Unknown'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const createTemplate = () => {
  console.log('Create new template for type:', selectedTemplate.value)
  selectedTemplateForAction.value = null
  editMode.value = 'create'
  editDialog.value = true
  duplicateMode.value = false

}

const editTemplate = (template: any) => {
  console.log('Edit template:', template)
  selectedTemplateForAction.value = template
  selectedTemplateForAction.value.type = selectedTemplate.value
  duplicateMode.value = false
  editMode.value = 'edit'
  editDialog.value = true
}

const previewTemplate = (template: any) => {
  console.log('Preview template:', template.rkey)
  selectedTemplateForAction.value = template
  selectedTemplateForAction.value.type = selectedTemplate.value
  duplicateMode.value = false
  previewDialog.value = true
}

const duplicateTemplate = (template: any) => {
  console.log('Duplicate template:', template.rkey)
  // Create a copy with modified key
  const duplicated = {
    ...template,
    rkey: `${template.rkey}_copy`,
    updatedAt: new Date().toISOString(),
    updatedBy: 'admin'
  }
  selectedTemplateForAction.value = duplicated
  selectedTemplateForAction.value.type = selectedTemplate.value
  duplicateMode.value = true
  editMode.value = 'edit'
  editDialog.value = true
}

// Modal event handlers
const onTemplateSaved = async (templateData: any) => {
  console.log('Template saved:', templateData)
  // Refresh the templates list
  await loadTemplatesData()
}

const onTemplateDuplicated = (templateData: any) => {
  console.log('Template duplicated:', templateData)
  selectedTemplateForAction.value = templateData
  editMode.value = 'create'
  editDialog.value = true
}

const onPreviewEdit = (template: any) => {
  previewDialog.value = false
  selectedTemplateForAction.value = template
  editMode.value = 'edit'
  editDialog.value = true
}

const onPreviewDuplicate = (template: any) => {
  previewDialog.value = false
  duplicateTemplate(template)
}

const handleImport = async () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async (event) => {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const jsonData = JSON.parse(e.target?.result as string)
          console.log('Imported JSON data:', jsonData)

          if (!Array.isArray(jsonData)) {
            console.error('Imported data is not an array')
            return
          }

          let successCount = 0
          let failCount = 0

          for (const item of jsonData) {
            try {
              const form = ref(item)
              const { save } = useEmailTemplateSave(
                form,
                null,
                'create',
                false,
                item.type || selectedTemplate.value,
                () => {
                  successCount++
                  console.log(`Template ${item.rkey} uploaded successfully`)
                  toast.success(`Template ${item.rkey} uploaded successfully`)
                },
                (error) => {
                  failCount++
                  console.error(`Failed to upload template ${item.rkey}:`, error.message)
                  toast.error(`Failed to upload template ${item.rkey}: ${error.message}`)
                }
              )
              await save()
            } catch (error: any) {
              failCount++
              console.error(`Error uploading template ${item.rkey}:`, error)
              toast.error(`Error uploading template ${item.rkey}: ${error.message || error}`)
            }
          }

          // Refresh the templates list
          await loadTemplatesData()
          toast.success(`Import ${successCount} templates successful`)
          // console.log(`Import completed: ${successCount} successful, ${failCount} failed`)
        } catch (error) {
          console.error('Error parsing JSON:', error)
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}
</script>

<style scoped>
/* HALO Design System Dashboard Styles */

.magic-header {
  height: 44px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  @apply bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20;
}

.header-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  position: relative;
  @apply bg-primary/10 text-primary;
}

.shimmer-icon {
  position: relative;
  z-index: 2;
}

.header-text {
  flex: 1;
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
}

.header-subtitle {
  font-size: 0.875rem;
  opacity: 0.7;
  line-height: 1.2;
}

.dashboard-content {
  padding: 0 16px 24px;
}

.compact-card {
  border-radius: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.compact-card:hover {
  transform: translateY(-1px);
}

.control-panel {
  @apply bg-muted/30;
}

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

.icon-badge::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transform: rotate(45deg) translateX(-100%);
  transition: transform 0.6s ease;
}

.magic-header:hover .icon-badge::before {
  transform: rotate(45deg) translateX(100%);
}

/* Enhanced Table Styles */
.template-row {
  animation: fadeInUp 0.3s ease forwards;
  opacity: 0;
  transform: translateY(10px);
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.template-icon-badge {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  @apply bg-primary/10 transition-all duration-200;
}

.group:hover .template-icon-badge {
  @apply bg-primary/20;
}

.variable-indicator {
  display: flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 4px;
  @apply bg-muted/50 text-muted-foreground transition-colors duration-200;
}

.group:hover .variable-indicator {
  @apply bg-muted text-foreground;
}

/* Enhanced Action Buttons */
.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  @apply transition-all duration-200 hover:scale-110;
}

.edit-btn:hover {
  @apply bg-blue-100 text-blue-600;
}

.preview-btn:hover {
  @apply bg-green-100 text-green-600;
}

.copy-btn:hover {
  @apply bg-orange-100 text-orange-600;
}

/* Dark mode support for action buttons */
.dark .edit-btn:hover {
  @apply bg-blue-900/30 text-blue-400;
}

.dark .preview-btn:hover {
  @apply bg-green-900/30 text-green-400;
}

.dark .copy-btn:hover {
  @apply bg-orange-900/30 text-orange-400;
}

/* Enhanced Pagination Styles */
.pagination-btn {
  @apply font-medium;
}

.pagination-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.page-btn {
  border-radius: 8px;
  @apply font-medium;
}

.active-page {
  @apply shadow-md ring-2 ring-primary/20;
}

.page-btn:not(.active-page):hover {
  @apply bg-primary/10 text-primary;
}

/* Micro-interactions */
.template-row:hover {
  @apply transform-gpu;
}

.action-btn:active {
  @apply scale-95;
}

.pagination-btn:active,
.page-btn:active {
  @apply scale-95;
}

/* Enhanced Badge Styling */
.badge-hover:hover {
  @apply shadow-sm ring-1 ring-primary/20;
}

/* Mobile Responsive Improvements */
@media (max-width: 600px) {
  .magic-header {
    padding: 8px 12px;
  }

  .header-subtitle {
    display: none;
  }

  .template-row td {
    padding: 12px 8px;
  }

  .action-btn {
    width: 28px;
    height: 28px;
  }

  .pagination-btn {
    font-size: 0.8rem;
    padding: 6px 8px;
  }
}
</style>