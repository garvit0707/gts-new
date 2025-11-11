<template>
  <Dialog :open="dialog" @update:open="dialog = $event" persistent>
    <Card class="max-w-7xl flex flex-col max-h-[700px]">
      <!-- Header -->
      <div class="bg-background flex items-center justify-between p-4 text-accent-background">
        <div class="header-content">
          <div class="bg-primary leading-none p-3 rounded-xl text-accent-foreground icon-badge">
            <Icon name="mdi-eye-outline" size="20" />
          </div>
          <div class="header-text">
            <h3 class="header-title">Template Preview</h3>
            <p class="header-subtitle">
              {{ templateData?.rkey || 'Template' }} - {{ getTemplateName(templateData?.type) }}
            </p>
          </div>
        </div>
        <div class="header-actions">
          <Button variant="ghost" size="icon" @click="close" :disabled="loading" class="w-8 h-8">
            <Icon name="mdi-close" size="18" />
          </Button>
        </div>
      </div>

      <Divider />

      <!-- Content -->
      <div class="dialog-content p-3">
        <Card class="bg-background p-3 mb-3">
          <Tabs v-model="activeTab" :tabs="tabOptions" density="compact" />
        </Card>
        <Card class="bg-background ">
          <Window v-model="activeTab" :items="['preview', 'source', 'variables', 'info']" class="p-0" :transition="false">
            <!-- Email Preview -->
            <template #window-preview>
              <div class="preview-section p-3 text-accent-background">
                <div class="preview-controls mb-0">
                  <div class="flex items-center justify-between">
                    <h4 class="section-title">Email Preview</h4>
                    <div class="flex items-center gap-2">
                      <Select v-model="previewMode" :options="previewModeOptions" size="sm" />
                      <Button variant="outline" size="sm" @click="refreshPreview">
                        <Icon name="mdi-refresh" size="16" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div class="email-preview-container bg-card mt-1">
                  <div class="email-preview bg-card" :class="`preview-${previewMode}`">
                    <!-- Email Header -->
                    <div class="email-header bg-card/90 text-accent-background">
                      <div class="email-meta">
                        <div class="meta-row">
                          <span class="meta-label">From:</span>
                          <span class="meta-value">{{ sampleData.company.name }} &lt;{{ sampleData.company.email
                            }}&gt;</span>
                        </div>
                        <div class="meta-row">
                          <span class="meta-label">To:</span>
                          <span class="meta-value">{{ sampleData.recipient.name }} &lt;{{ sampleData.recipient.email
                            }}&gt;</span>
                        </div>
                        <div class="meta-row">
                          <span class="meta-label">Subject:</span>
                          <span class="meta-value subject">{{ renderedSubject }}</span>
                        </div>
                        <div class="meta-row">
                          <span class="meta-label">Date:</span>
                          <span class="meta-value">{{ new Date().toLocaleString() }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Email Body -->
                    <div class="email-body bg-card text-accent-background">
                      <div class="email-content" v-html="renderedContent"></div>
                    </div>

                    <!-- Email Footer -->
                    <div class="email-footer bg-card/90 text-accent-background">
                      <div class="footer-content  ">
                        <p class="footer-text">
                          This is an automated email from {{ sampleData.company.name }}.
                          Please do not reply to this email.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Source Code -->
            <template #window-source>
              <div class="source-section p-3 text-accent-background ">
                <div class="flex items-center justify-between mb-0 border-b border-primary/50 pb-2 mb-2">
                  <h4 class="section-title">Template Source</h4>
                  <Button variant="outline" size="sm" @click="copySource">
                    <Icon name="mdi-content-copy" size="16" class="mr-2" />
                    Copy
                  </Button>
                </div>

                <div class="source-container text-accent-background ">
                  <div class="source-section-item">
                    <h5 class="source-title">Subject Template</h5>
                    <pre class="source-code">{{ templateData?.subject || '' }}</pre>
                  </div>

                  <div class="source-section-item">
                    <h5 class="source-title">Body Template</h5>
                    <pre
                      class="source-code nav-scroller whitespace-pre-wrap break-words">{{ templateData?.template || '' }}</pre>
                  </div>
                </div>
              </div>
            </template>

            <!-- Variables -->
            <template #window-variables>
              <div class="variables-section p-3 ">
                <h4 class="text-base font-semibold text-primary mb-4 pb-2 border-b border-primary/60">Template
                  Variables</h4>

                <div class="variables-content text-accent-background">
                  <div v-if="!templateVariables || templateVariables.length === 0" class="text-center py-8">
                    <Icon name="mdi-code-tags" size="48" class="mx-auto text-muted-foreground mb-4" />
                    <p class="text-muted-foreground">No variables found in this template</p>
                  </div>

                  <div v-else class="grid grid-cols-12 gap-4">
                    <div v-for="variable in templateVariables" :key="variable"
                      class="p-2 bg-card border border-border rounded-lg hover:bg-accent/20 transition-colors relative; md:col-span-6 col-span-12 flex items-center">
                      <div class="px-4 py-3 bg-primary/50 inline-block rounded mr-2">
                        <Icon name="mdi-code-tags" size="28" class="text-accent-background" />
                      </div>
                      <div class="leading-none">
                        <div class="text-xs bg-background rounded-lg px-2 py-2">
                          <code>&lt;%= {{ variable }} %&gt;</code>
                        </div>
                        <div class="text-xs mt-2 gap-4 flex items-center">
                          <span class="">Preview:</span>
                          <span class="bg-background rounded-lg p-1">{{ getVariablePreview(variable) }}</span>
                        </div>
                      </div>

                      <Button variant="ghost" size="sm" @click="copyVariable(variable)" class="copy-btn">
                        <Icon name="mdi-content-copy" size="14" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- Template Info -->
            <template #window-info>
              <div class="flex flex-col p-3 gap-2 text-accent-background">
                <h4 class="border-b pb-2 mb-2 border-primary/60">Template Information</h4>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pb-2">
                  <div class="p-4 border border-border rounded-lg bg-card pb-2">
                    <div class="text-sm font-medium text-muted-foreground mb-1">Template Key</div>
                    <div class="flex justify-end text-sm">
                      <span class="bg-background px-2 py-1 rounded-lg text-md">
                        {{ templateData?.rkey || 'N/A' }}</span>
                    </div>
                  </div>

                  <div class="p-4 border border-border rounded-lg bg-card">
                    <div class="text-sm font-medium text-muted-foreground mb-1">Template Type</div>
                    <div class="flex justify-end text-sm">
                      <Badge variant="outline">{{ getTemplateName(templateData?.type) }}</Badge>
                    </div>
                  </div>

                  <div class="p-4 border border-border rounded-lg bg-card">
                    <div class="text-sm font-medium text-muted-foreground mb-1">Domain</div>
                    <div class="flex justify-end text-sm">
                      <Badge variant="tonal">{{ templateData?.domain || 'global' }}</Badge>
                    </div>
                  </div>
                  <div class="p-4 border border-border rounded-lg bg-card">
                    <div class="text-sm font-medium text-muted-foreground mb-1">Variables Count</div>
                    <div class="flex justify-end text-sm">
                      <span class="bg-background px-2 py-1 rounded-lg text-md">
                        {{ templateVariables?.length || 0 }}</span>

                    </div>
                  </div>
                  <div class="p-4 border border-border rounded-lg bg-card">
                    <div class="text-sm font-medium text-muted-foreground mb-1">Last Updated</div>
                    <div class="flex justify-end text-sm">
                      <span class="bg-background px-2 py-1 rounded-lg text-md">
                        {{ formatDate(templateData?.updatedAt) }}</span>
                    </div>
                  </div>
                  <div class="p-4 border border-border rounded-lg bg-card">
                    <div class="text-sm font-medium text-muted-foreground mb-1">Updated By</div>
                    <div class="flex justify-end text-sm">
                      <span class="bg-background px-2 py-1 rounded-lg text-md">
                        {{ templateData?.updatedBy || 'System' }}</span>
                    </div>
                  </div>
                </div>

                <!-- Template Stats -->
                <div class="pt-3 text-md ">
                  <h4 class="border-b pb-2 mb-2 border-primary/60">Template Statistics</h4>
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                    <div class="flex items-center gap-3 p-3  bg-card border border-border rounded-lg">
                      <div class="px-2 py-1 bg-primary/50 inline-block rounded text-accent-foreground">
                        <Icon name="mdi-format-letter-case" size="20" class="text-accent-foreground" />
                      </div>
                      <div class="stat-info">
                        <div class="stat-label">Characters</div>
                        <div class="text-sm font-medium">{{ templateStats.characters }}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
                      <div class="px-2 py-1 bg-primary/50 inline-block rounded text-accent-foreground">
                        <Icon name="mdi-format-paragraph" size="20" class="text-accent-foreground" />
                      </div>
                      <div class="stat-info">
                        <div class="stat-label">Words</div>
                        <div class="text-sm font-medium">{{ templateStats.words }}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
                      <div class="px-2 py-1 bg-primary/50 inline-block rounded text-accent-foreground">
                        <Icon name="mdi-format-line-spacing" size="20" class="text-accent-foreground" />
                      </div>
                      <div class="stat-info">
                        <div class="stat-label">Lines</div>
                        <div class="text-sm font-medium">{{ templateStats.lines }}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 p-3 bg-card border border-border rounded-lg">
                      <div class="px-2 py-1 bg-primary/50 inline-block rounded text-accent-foreground">
                        <Icon name="mdi-code-tags" size="20" class="text-accent-foreground" />
                      </div>
                      <div class="stat-info">
                        <div class="stat-label">Variables</div>
                        <div class="text-sm font-medium">{{ templateStats.variables }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </Window>
        </Card>
      </div>

      <!-- Actions -->
      <div class="flex items-center p-4 border-t border-border gap-2">
        <Button variant="ghost" @click="duplicateTemplate" :disabled="loading" class="leading-none">
          <Icon name="mdi-content-copy" class="mr-2" size="16"/>
          Duplicate
        </Button>
        <Spacer />
        <Button variant="outline" @click="editTemplate" :disabled="loading" class="leading-none">
          <Icon name="mdi-pencil" class="mr-2" size="16"/>
          Edit Template
        </Button>
        <Button variant="ghost" @click="close" :disabled="loading">
          Close
        </Button>
      </div>
    </Card>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Dialog from '~/components/ui/Dialog.vue'
import Card from '~/components/ui/Card.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Divider from '~/components/ui/Divider.vue'
import Tabs from '~/components/ui/Tabs.vue'
import Window from '~/components/ui/Window.vue'
import Select from '~/components/ui/Select.vue'
import Badge from '~/components/ui/Badge.vue'
import Spacer from '~/components/ui/Spacer.vue'

// Props & Emits
interface Props {
  modelValue: boolean
  templateData?: any
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  templateData: null
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'edit': [template: any]
  'duplicate': [template: any]
}>()

// Composables
const { $toast } = useNuxtApp()
const { extractVariables } = useEmailTemplates()

// Refs
const activeTab = ref('preview')
const loading = ref(false)
const previewMode = ref('desktop')

// Computed
const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

// Tab options
const tabOptions = [
  { label: 'Preview', value: 'preview', icon: 'mdi-eye-outline' },
  { label: 'Source', value: 'source', icon: 'mdi-code-tags' },
  { label: 'Variables', value: 'variables', icon: 'mdi-code-array' },
  { label: 'Info', value: 'info', icon: 'mdi-information-outline' }
]

const previewModeOptions = [
  { label: 'Desktop', value: 'desktop' },
  { label: 'Tablet', value: 'tablet' },
  { label: 'Mobile', value: 'mobile' }
]

// Template types
const templateTypeOptions = [
  { label: 'Appointment Reminder', value: 'appointment_reminder' },
  { label: 'Product Receipt', value: 'product_receipt' },
  { label: 'Pickup Reminder', value: 'pickup_reminder' },
  { label: 'Inbound Label', value: 'inbound_label' },
  { label: 'IWP Confirmation', value: 'iwp_confirmation' },
  { label: 'Tracking Instructions', value: 'tracking_instructions' },
  { label: 'Payment Reminder', value: 'payment_reminder' }
]

// Get template-specific variables from original Vue2 file
const getTemplateVariables = (templateType) => {
  const templateTypeMap = {
    'appointment_reminder': ['dateAndTime', 'uid'],
    'product_receipt': ['product.uuid', 'product.amount', 'address'],
    'pickup_reminder': ['trackingNumber', 'uid', 'daysSinceCreation'],
    'inbound_label': ['product.uuid', 'url', 'uid', 'consulate', 'trackingNumber'],
    'iwp_confirmation': [], // No specific variables defined in original
    'tracking_instructions': ['trackingNumber', 'uid', 'passportNumber', 'uuid'],
    'payment_reminder': ['consulate', 'uid', 'passportNumber']
  }
  return templateTypeMap[templateType] || []
}

// Sample data based on actual template variables
const sampleData = {
  // Template-specific variables from original Vue2 file
  'dateAndTime': 'February 15, 2024 at 10:00 AM',
  'uid': 'USR123456',
  'product.uuid': 'PROD-789012',
  'product.amount': '$129.00',
  'address': '123 Main Street, New York, NY 10001',
  'trackingNumber': 'TRK987654321',
  'daysSinceCreation': '3',
  'passportNumber': 'P123456789',
  'uuid': 'UUID-456789',
  'consulate': 'New York Consulate',
  'url': 'https://gtspremium.com/track/TRK987654321',

  // Legacy structured data for backwards compatibility
  recipient: {
    name: 'John Doe',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com'
  },
  appointment: {
    date: '2024-02-15',
    time: '10:00 AM',
    location: 'Downtown Office, 123 Main St',
    type: 'Passport Application',
    documents: ['Passport Photo', 'Birth Certificate', 'ID Card']
  },
  company: {
    name: 'GTS Premium Services',
    phone: '+1 (555) 123-4567',
    email: 'support@gtspremium.com',
    website: 'www.gtspremium.com'
  },
  tracking: {
    number: 'TRK123456789',
    carrier: 'Express Delivery',
    estimatedDelivery: '2024-02-16'
  }
}

// Computed properties
const templateVariables = computed(() => {
  if (!props.templateData?.template) return []
  return extractVariables(props.templateData.template)
})

const renderedSubject = computed(() => {
  if (!props.templateData?.subject) return ''
  return renderTemplate(props.templateData.subject)
})

const renderedContent = computed(() => {
  if (!props.templateData?.template) return ''
  let content = renderTemplate(props.templateData.template)
  // Convert line breaks to HTML
  content = content.replace(/\n/g, '<br>')
  return content
})

const templateStats = computed(() => {
  const template = props.templateData?.template || ''
  return {
    characters: template.length,
    words: template.split(/\s+/).filter(word => word.length > 0).length,
    lines: template.split('\n').length,
    variables: templateVariables.value.length
  }
})

// Methods
const getTemplateName = (type: string) => {
  const option = templateTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const renderTemplate = (template: string) => {
  return template.replace(/<%= (.*?) %>/g, (match, variable) => {
    return getVariableValue(variable.trim())
  })
}

const getVariableValue = (variable: string) => {
  // First check if it's a direct template variable
  if (variable in sampleData) {
    const value = sampleData[variable]
    if (Array.isArray(value)) {
      return value.join(', ')
    }
    return String(value)
  }

  // Fall back to nested object lookup for legacy variables
  const keys = variable.split('.')
  let value: any = sampleData

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key]
    } else {
      return `[${variable}]`
    }
  }

  if (Array.isArray(value)) {
    return value.join(', ')
  }

  return String(value)
}

const getVariablePreview = (variable: string) => {
  return getVariableValue(variable)
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'Unknown'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const refreshPreview = () => {
  // Force re-render by changing tab temporarily
  const currentTab = activeTab.value
  activeTab.value = 'source'
  nextTick(() => {
    activeTab.value = currentTab
  })
}

const copySource = async () => {
  try {
    const source = `Subject: ${props.templateData?.subject || ''}\n\n${props.templateData?.template || ''}`
    await navigator.clipboard.writeText(source)
    $toast?.add({
      color: 'success',
      text: 'Template source copied to clipboard',
      icon: 'mdi-check'
    })
  } catch (error) {
    console.error('Failed to copy source:', error)
  }
}

const copyVariable = async (variable: string) => {
  try {
    await navigator.clipboard.writeText(`<%= ${variable} %>`)
    $toast?.add({
      color: 'success',
      text: 'Variable copied to clipboard',
      icon: 'mdi-check'
    })
  } catch (error) {
    console.error('Failed to copy variable:', error)
  }
}

const editTemplate = () => {
  emit('edit', props.templateData)
}

const duplicateTemplate = () => {
  emit('duplicate', props.templateData)
}

const close = () => {
  if (!loading.value) {
    dialog.value = false
  }
}
</script>

<style scoped>
.dialog-header {
  @apply flex items-center justify-between p-4;
  @apply bg-gradient-to-r from-primary/5 to-transparent;
  @apply border-b border-primary/10;
}

.header-content {
  @apply flex items-center gap-3;
}

.header-actions {
  @apply flex items-center gap-2;
}

.icon-badge {
  @apply w-10 h-10 flex items-center justify-center;
  @apply bg-gradient-to-br from-primary/10 to-primary/5;
  @apply rounded-lg;
}

.header-text {
  @apply flex flex-col justify-center;
}

.header-title {
  @apply text-lg font-semibold m-0;
}

.header-subtitle {
  @apply text-sm text-muted-foreground m-0;
}

.dialog-content {
  @apply min-h-[70vh] min-w-[1200px] overflow-y-auto;
}



/* Email Preview Styles */
.email-preview-container {
  @apply border border-border rounded-lg overflow-hidden;
}

.email-preview {
  @apply bg-white text-gray-900;
}

.preview-desktop {
  @apply max-w-full;
}

.preview-tablet {
  @apply max-w-2xl mx-auto;
}

.preview-mobile {
  @apply max-w-sm mx-auto;
}

.email-header {
  @apply p-4 border-b;
}

.email-meta {
  @apply space-y-2;
}

.meta-row {
  @apply flex text-sm;
}

.meta-label {
  @apply font-medium text-muted-foreground mr-2 min-w-16;
}

.meta-value {
  @apply font-mono flex-1;
}

.meta-value.subject {
  @apply font-semibold ;
}

.email-body {
  @apply p-6;
}

.email-content {
  @apply text-sm leading-relaxed;
}

.email-footer {
  @apply p-4  border-t ;
}

.footer-content {
  @apply text-center;
}

.footer-text {
  @apply text-xs;
}

/* Source Code Styles */
.source-container {
  @apply space-y-6;
}

.source-section-item {
  @apply space-y-2;
}

.source-title {
  @apply text-sm font-medium text-muted-foreground;
}

.source-code {
  @apply p-4 bg-card rounded-lg;
  @apply text-sm font-mono;
  @apply border border-border;
  @apply overflow-x-auto;
}

/* Variables Styles */



.variable-header {
  @apply flex items-center gap-2 mb-2;
}

.variable-name {
  @apply font-mono text-sm bg-muted px-2 py-1 rounded;
}

.variable-preview {
  @apply flex items-center gap-2 text-sm;
}

.preview-label {
  @apply text-muted-foreground;
}

.preview-value {
  @apply font-medium;
}

.copy-btn {
  @apply absolute top-2 right-2 opacity-0;
  @apply transition-opacity;
}

.variable-card:hover .copy-btn {
  @apply opacity-100;
}

.stat-icon {
  @apply text-primary;
}

.stat-info {
  @apply flex-1;
}

.stat-label {
  @apply text-xs text-muted-foreground;
}


/* Custom scrollbar */
.dialog-content::-webkit-scrollbar {
  @apply w-2;
}

.dialog-content::-webkit-scrollbar-track {
  @apply bg-muted/30;
}

.dialog-content::-webkit-scrollbar-thumb {
  @apply bg-muted-foreground/30 rounded-full;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  @apply bg-muted-foreground/50;
}
</style>