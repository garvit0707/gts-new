<template>
  <Dialog :open="dialog" @update:open="dialog = $event" persistent>
    <Card class="min-w-[80vw] max-h-[85vh] flex flex-col overflow-hidden nav-scrollbar border border-primary ">
      <!-- Header -->
      <div class="bg-background flex items-center justify-between p-4 text-accent-background bg-primary text-primary-foreground">
        <div class="header-content">
          <div class="bg-primary leading-none p-3 rounded-xl text-accent-foreground icon-badge">
            <Icon :name="isEditMode ? 'mdi-pencil' : 'mdi-plus-box'" size="20" />
          </div>
          <div class="header-text">
            <h3 class="header-title">
              {{ isEditMode ? 'Edit Template' : 'Create Template' }}
            </h3>
            <p class="header-subtitle">
              {{ templateData?.rkey || 'New template' }} - {{ getTemplateName(templateData?.type || templateType) }}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" @click="close" :disabled="loading" class="w-8 h-8">
          <Icon name="mdi-close" size="18" />
        </Button>
      </div>

      <Divider />

      <!-- Content -->
      <div class="dialog-content p-3 nav-scroller">
        <!-- Basic Information -->
        <div class="settings-section">
          <h4 class="section-title">Basic Information</h4>

          <div class="grid grid-cols-12 gap-4">
            <div class="col-span-12 md:col-span-4">
              <Input v-model="form.rkey" label="Template Key" placeholder="e.g., confirmation, reminder"
                :readonly="isEditMode">
              <template #prepend>
                <Icon name="mdi-key" size="16" class="" />
              </template>
              </Input>
            </div>
            <div class="col-span-12 md:col-span-4">
              <Select v-model="form.type" :options="templateTypeOptions" label="Template Type" :readonly="isEditMode">
                <template #prepend>
                  <Icon name="mdi-email-outline" />
                </template>
              </Select>
            </div>
            <div class="col-span-12 md:col-span-4">
              <Select v-model="form.domain" :options="domainOptions" label="Domain">
                <template #prepend>
                  <Icon name="mdi-web" />
                </template>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-12 gap-4 mt-4">
            <div class="col-span-12">
              <Input v-model="form.subject" label="Email Subject"
                placeholder="Subject line with variables like <%= variable %>">
              <template #prepend>
                <Icon name="mdi-email-edit" size="16" />
              </template>
              </Input>
            </div>
          </div>
        </div>

        <!-- Template Content -->
        <div class="settings-section text-accent-background mt-3">
          <div class="flex items-center justify-between">
            <h4 class="section-title pt-2">Template Content</h4>
            <div class="flex items-center gap-2">
              <Tooltip side="top">
                <Button :variant="showVariablePopover ? 'outline' : 'default'" size="sm" @click="insertVariable">
                  <Icon name="mdi-code-tags" size="16" class="mr-2" />
                  Insert Variable
                </Button>

                <template #content>
                  Click to show available variables for insertion
                </template>
              </Tooltip>
              <Tooltip>
                <Button :variant="'default'" size="sm" @click="formatTemplate">
                  <Icon name="mdi-format-text" size="16" class="mr-2" />
                  Format
                </Button>
                <template #content>
                  Format and clean up template content
                </template>
              </Tooltip>
            </div>
          </div>

          <div class="template-editor">
            <textarea v-model="form.template" class="template-textarea" :class="{ 'error-border': !templateValid }"
              rows="12" placeholder="Enter your email template content here...
              Use variables like:
              - <%= dateAndTime %>
              - <%= uid %>
              - <%= trackingNumber %>" @input="onTemplateInput" />

            <!-- Template Validation Error -->
            <div v-if="!templateValid && templateError" class="validation-error mt-2 leading-none">
              <Icon name="mdi-alert-circle" size="16" class="mr-2" />
              <span class="text-sm">{{ templateError }}</span>
            </div>

            <!-- Enhanced Variable Helper with Popover-like behavior -->
            <div v-if="commonVariables.length > 0" class="variable-helper mt-4"
              :class="{ 'variable-helper-active': showVariablePopover }">
              <div class="helper-header">
                <div class="flex items-center leading-none">
                  <Icon name="mdi-lightbulb-outline" size="16" class="mr-2" />
                  <span class="text-sm font-medium">Available Variables for {{ getTemplateName(form.type) }}</span>
                </div>
                <Button variant="ghost" size="sm" @click="showVariablePopover = false" v-if="showVariablePopover">
                  <Icon name="mdi-close" size="14" />
                </Button>
              </div>
              <div class="variable-chips">
                <div v-for="variable in commonVariables" :key="variable" class="variable-chip-enhanced"
                  @click="insertVariableAtCursor(variable)">
                  <div class="variable-chip-content">
                    <Icon name="mdi-code-tags" size="16" class="text-accent-background" />
                  </div>
                  <div class="variable-description">
                    <code class="variable-syntax">&lt;%= {{ variable }} %&gt;</code>
                    <span class="pt-1 ml-2">{{ getVariableDescription(variable) }}</span>
                  </div>
                </div>
              </div>
              <div v-if="showVariablePopover" class="helper-footer">
                <p class="text-xs text-muted-foreground">
                  <Icon name="mdi-cursor-text" size="12" class="mr-1" />
                  Click any variable to insert at cursor position
                </p>
              </div>
            </div>
          </div>
        </div>


        <!-- Preview -->
        <div class="settings-section">
          <h4 class="section-title">Preview</h4>

          <div class="preview-container">
            <div class="preview-email">
              <div class="email-header">
                <div class="email-meta">
                  <div class="meta-line">
                    <span class="meta-label">To:</span>
                    <span class="meta-value">recipient@example.com</span>
                  </div>
                  <div class="meta-line">
                    <span class="meta-label">Subject:</span>
                    <span class="meta-value">{{ previewSubject }}</span>
                  </div>
                </div>
              </div>

              <div class="email-body">
                <div class="preview-content" v-html="previewContent"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="dialog-actions gap-2">
        <Button v-if="isEditMode && !isCreateDuplicate" variant="ghost" @click="duplicateTemplate" :disabled="loading || (!templateValid && templateError)" class="leading-none">
          <Icon name="mdi-content-copy" class="mr-2" size="16"/>
          Duplicate
        </Button>
        <Spacer />
        <Button variant="ghost" @click="close" :disabled="loading">
          Cancel
        </Button>
        <Button v-if="isCreateDuplicate" variant="ghost" @click="save" :disabled="loading || (!templateValid && templateError)" class="leading-none">
          <Icon name="mdi-content-copy" class="mr-2" size="16"/>
          Duplicate Template
        </Button>
        <Button v-else variant="default" @click="save" :loading="loading" class="leading-none" :disabled="loading || (!templateValid && templateError)">
          <Icon name="mdi-content-save" class="mr-2"  size="16"/>
          {{ isEditMode ? 'Save Changes' : 'Create Template' }}
        </Button>
      </div>
    </Card>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import Dialog from '~/components/ui/Dialog.vue'
import Card from '~/components/ui/Card.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Divider from '~/components/ui/Divider.vue'
import Select from '~/components/ui/Select.vue'
import Input from '~/components/ui/Input.vue'
import Chip from '~/components/ui/Chip.vue'
import Spacer from '~/components/ui/Spacer.vue'
import Tooltip from '~/components/ui/Tooltip.vue'
import TooltipContent from '~/components/ui/TooltipContent.vue'

// Props & Emits
interface Props {
  modelValue: boolean
  templateData?: any
  templateType?: string
  mode?: 'create' | 'edit'
  isCreateDuplicate?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  templateData: null,
  templateType: '',
  mode: 'create',
  isCreateDuplicate: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'saved': [template: any]
  'duplicated': [template: any]
}>()

// Composables
const { $toast } = useNuxtApp()
const { saveTemplate } = useEmailTemplates()

// Refs  
const loading = ref(false)
const templateValid = ref(true)
const templateError = ref<string | null>(null)
const validateTimeout = ref<NodeJS.Timeout | null>(null)
const showVariablePopover = ref(false)

// Form data
const form = ref({
  rkey: '',
  type: '',
  subject: '',
  template: '',
  domain: 'global'
})

// Computed
const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const isEditMode = computed(() => props.mode === 'edit' && !!props.templateData)

// Options
const templateTypeOptions = [
  { label: 'Appointment Reminder', value: 'appointment_reminder' },
  { label: 'Product Receipt', value: 'product_receipt' },
  { label: 'Pickup Reminder', value: 'pickup_reminder' },
  { label: 'Inbound Label', value: 'inbound_label' },
  { label: 'IWP Confirmation', value: 'iwp_confirmation' },
  { label: 'Tracking Instructions', value: 'tracking_instructions' },
  { label: 'Payment Reminder', value: 'payment_reminder' }
]

const domainOptions = [
  { label: 'Global', value: 'global' },
  { label: 'GTS Premium', value: 'gtspremium.com' },
  { label: 'US Visa Renewals', value: 'usvisarenewals.com' }
]

// Get template-specific variables based on template type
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

const commonVariables = computed(() => {
  return getTemplateVariables(props.templateType || form.value.type)
})

// Get sample data based on template-specific variables
const getSampleData = () => {
  return {
    // Appointment variables
    'dateAndTime': 'February 15, 2024 at 10:00 AM',
    'uid': 'USR123456',
    
    // Product variables
    'product.uuid': 'PROD-789012',
    'product.amount': '$129.00',
    'address': '123 Main Street, New York, NY 10001',
    
    // Tracking variables
    'trackingNumber': 'TRK987654321',
    'daysSinceCreation': '3',
    'passportNumber': 'P123456789',
    'uuid': 'UUID-456789',
    
    // Consulate variables
    'consulate': 'New York Consulate',
    'url': 'https://gtspremium.com/track/TRK987654321',
    
    // Generic fallbacks for any other variables
    'recipient.name': 'John Doe',
    'appointment.date': '2024-02-15',
    'appointment.time': '10:00 AM',
    'company.name': 'GTS Premium'
  }
}

// Preview computed
const previewSubject = computed(() => {
  const sampleData = getSampleData()
  return form.value.subject.replace(/<%= (.*?) %>/g, (match, variable) => {
    return sampleData[variable.trim()] || `[${variable.trim()}]`
  })
})

const previewContent = computed(() => {
  const sampleData = getSampleData()
  let content = form.value.template.replace(/<%= (.*?) %>/g, (match, variable) => {
    const value = sampleData[variable.trim()]
    return value || `<span class="variable-placeholder">[${variable.trim()}]</span>`
  })
  
  // Convert line breaks to HTML
  content = content.replace(/\n/g, '<br>')
  
  return content
})

// Methods
const getTemplateName = (type: string) => {
  const option = templateTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}


// Template validation using basic EJS-like syntax checking
const validateTemplate = (template: string) => {
  try {
    // Basic EJS syntax validation
    const openTags = (template.match(/<%/g) || []).length
    const closeTags = (template.match(/%>/g) || []).length
    
    if (openTags !== closeTags) {
      return {
        valid: false,
        error: 'Mismatched EJS tags: found ' + openTags + ' opening tags and ' + closeTags + ' closing tags'
      }
    }
    
    // Check for common syntax errors
    const invalidPatterns = [
      { pattern: /<%\s*%>/, message: 'Empty EJS tag found' },
      { pattern: /<%[^%]*<%/, message: 'Nested EJS tags are not allowed' },
      { pattern: /<%.{0,2}if\s*\([^)]*\)\s*{[^}]*%>/, message: 'Unclosed if block - missing closing }' }
    ]
    
    for (const check of invalidPatterns) {
      if (check.pattern.test(template)) {
        return { valid: false, error: check.message }
      }
    }
    
    return { valid: true, error: null }
  } catch (error) {
    return { valid: false, error: 'Template validation error: ' + (error as Error).message }
  }
}

const validateTemplateOnly = () => {
  const result = validateTemplate(form.value.template)
  templateValid.value = result.valid
  templateError.value = result.error
}

const onTemplateInput = () => {
  // Debounced validation
  if (validateTimeout.value) {
    clearTimeout(validateTimeout.value)
  }
  validateTimeout.value = setTimeout(() => {
    validateTemplateOnly()
  }, 500)
}

const insertVariable = () => {
  // Show available variables for the current template type
  const variables = getTemplateVariables(form.value.type)
  if (variables.length === 0) {
    $toast?.add({
      color: 'warning',
      text: 'No variables available for this template type',
      icon: 'mdi-information'
    })
    return
  }
  
  // Focus the textarea so user can see where to insert
  const textarea = document.querySelector('.template-textarea') as HTMLTextAreaElement
  if (textarea) {
    textarea.focus()
    // Toggle the variable helper visibility instead of showing toast
    showVariablePopover.value = !showVariablePopover.value
    
    if (showVariablePopover.value) {
      $toast?.add({
        color: 'info',
        text: 'Select a variable below to insert at cursor position',
        icon: 'mdi-cursor-text'
      })
    }
  }
}

const insertVariableAtCursor = (variable: string) => {
  const textarea = document.querySelector('.template-textarea') as HTMLTextAreaElement
  if (textarea) {
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = form.value.template
    const before = text.substring(0, start)
    const after = text.substring(end)
    
    form.value.template = before + `<%= ${variable} %>` + after
    
    nextTick(() => {
      textarea.focus()
      // Position cursor after the inserted variable
      const newPosition = start + variable.length + 7
      textarea.setSelectionRange(newPosition, newPosition)
      
      // Hide the variable helper after insertion
      showVariablePopover.value = false
      
      // Show success feedback
      $toast?.add({
        color: 'success',
        text: `Variable "${variable}" inserted successfully`,
        icon: 'mdi-check'
      })
    })
  }
}

// Get variable description for better UX
const getVariableDescription = (variable: string) => {
  const descriptions = {
    'dateAndTime': 'Appointment date and time',
    'uid': 'User identifier', 
    'product.uuid': 'Product unique identifier',
    'product.amount': 'Product cost amount',
    'address': 'Delivery address',
    'trackingNumber': 'Package tracking number',
    'daysSinceCreation': 'Days since creation',
    'passportNumber': 'Passport number',
    'uuid': 'Universal unique identifier',
    'consulate': 'Consulate office name',
    'url': 'Tracking URL link'
  }
  return descriptions[variable] || 'Template variable'
}

const formatTemplate = () => {
  let formatted = form.value.template
  
  // Format EJS blocks for better readability
  formatted = formatted.replace(/<% if\s*\([^)]*\)\s*{/g, '<% if ($&) {\n  ')
  formatted = formatted.replace(/<% for\s*\([^)]*\)\s*{/g, '<% for ($&) {\n  ')
  formatted = formatted.replace(/<% } %>/g, '\n<% } %>')
  
  // Add spacing after sentences
  formatted = formatted.replace(/\.\s*(?=[A-Z])/g, '.\n\n')
  
  // Clean up multiple line breaks
  formatted = formatted.replace(/\n{3,}/g, '\n\n')
  
  // Trim whitespace
  formatted = formatted.trim()
  
  form.value.template = formatted
  
  // Trigger validation after formatting
  validateTemplateOnly()
  
  $toast?.add({
    color: 'success',
    text: 'Template formatted successfully',
    icon: 'mdi-format-text'
  })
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
    console.error('Failed to copy:', error)
  }
}

const close = () => {
  if (!loading.value) {
    dialog.value = false
    resetForm()
  }
}

const resetForm = () => {
  form.value = {
    rkey: '',
    type: props.templateType || '',
    subject: '',
    template: '',
    domain: 'global'
  }
  templateValid.value = true
  templateError.value = null
}

const save = async () => {
  loading.value = true
  
  try {
    if (!form.value.rkey || !form.value.subject || !form.value.template) {
      $toast?.add({
        color: 'error',
        text: 'Please fill in all required fields',
        icon: 'mdi-alert'
      })
      loading.value = false
      return
    }
    
    // Validate template before saving
    validateTemplateOnly()
    if (!templateValid.value) {
      $toast?.add({
        color: 'error',
        text: 'Template has syntax errors. Please fix them before saving.',
        icon: 'mdi-alert-circle'
      })
      loading.value = false
      return
    }
    
    const templateData = {
      ...form.value,
      hkey: `${form.value.type}__template_configuration`,
      variables: getTemplateVariables(form.value.type),
      updatedAt: new Date().toISOString(),
      updatedBy: 'admin'
    }
    
    const result = await saveTemplate(templateData)
    
    if (result.success) {
      emit('saved', templateData)
      $toast?.add({
        color: 'success',
        text: `Template ${isEditMode.value ? 'updated' : 'created'} successfully`,
        icon: 'mdi-check'
      })
      dialog.value = false
      resetForm()
    } else {
      throw new Error(result.error || 'Failed to save template')
    }
  } catch (error) {
    console.error('Error saving template:', error)
    $toast?.add({
      color: 'error',
      text: 'Failed to save template',
      icon: 'mdi-alert'
    })
  } finally {
    loading.value = false
  }
}

const duplicateTemplate = () => {
  if (props.templateData) {
    const duplicated = {
      ...form.value,
      rkey: `${form.value.rkey}_copy`,
      updatedAt: new Date().toISOString(),
      updatedBy: 'admin'
    }
    emit('duplicated', duplicated)
    $toast?.add({
      color: 'success',
      text: 'Template duplicated',
      icon: 'mdi-content-copy'
    })
  }
}

// Watch for template data changes
watch(() => props.templateData, (newData) => {
  if (newData && isEditMode.value) {
    form.value = {
      rkey: newData.rkey || '',
      type: newData.type || props.templateType || '',
      subject: newData.subject || '',
      template: newData.template || '',
      domain: newData.domain || 'global'
    }
    // Validate the loaded template
    nextTick(() => {
      validateTemplateOnly()
    })
  }
}, { immediate: true })

// Watch for template type changes
watch(() => props.templateType, (newType) => {
  if (newType && !isEditMode.value) {
    form.value.type = newType
  }
}, { immediate: true })

</script>

<style scoped>
.template-edit-dialog {
 
}

.dialog-header {
  @apply flex items-center justify-between p-4;
  @apply bg-gradient-to-r from-primary/5 to-transparent;
  @apply border-b border-primary/10;
}

.header-content {
  @apply flex items-center gap-3;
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
  @apply max-h-[70vh] overflow-y-auto;
}

.settings-section {
  @apply space-y-4 mt-3 text-accent-background;
}

.section-title {
  @apply text-base font-semibold text-accent-background pb-2;
  @apply border-b border-primary/50;
}

.template-editor {
  @apply space-y-4;
}

.template-textarea {
  @apply w-full p-4 border border-border rounded-lg bg-background;
  @apply text-sm font-mono resize-none;
  @apply focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary;
  @apply transition-colors duration-200;
}

.template-textarea.error-border {
  @apply border-red-500 focus:border-red-500 focus:ring-red-500/20;
}

.validation-error {
  @apply flex items-center text-red-600 bg-red-50 p-3 rounded-lg border border-red-200;
}

.dark .validation-error {
  @apply bg-red-900/20 border-red-800/30 text-red-400;
}

.variable-helper {
  @apply p-4 bg-background rounded-lg border border-border;
  @apply transition-all duration-300;
}

.variable-helper-active {
  @apply bg-primary/5 border-primary/20 shadow-lg;
  @apply transform scale-[1.01];
}

.helper-header {
  @apply flex items-center justify-between mb-3;
  @apply text-muted-foreground;
}

.variable-chips {
  @apply grid grid-cols-12 gap-2;
}

.variable-chip-enhanced {
  @apply p-3 border border-border rounded-md cursor-pointer col-span-12 md:col-span-6 flex flex-row gap-2 bg-card;
  @apply hover:bg-primary/10 hover:border-primary/30;
  @apply transition-all duration-200;
  @apply transform hover:scale-[1.02] hover:shadow-sm;
}

.variable-chip-enhanced:active {
  @apply scale-95;
}

.variable-chip-content {
  @apply flex items-center bg-background px-4 py-4 rounded-lg leading-none justify-center;
}

.variable-syntax {
  @apply text-xs font-semibold px-2 py-1 rounded font-mono;
  @apply text-accent-background;
}

.variable-description {
  @apply text-xs text-muted-foreground flex flex-col;
}

.helper-footer {
  @apply mt-3 pt-3 border-t border-border;
  @apply flex items-center justify-center;
}


.preview-container {
  @apply border border-border rounded-lg overflow-hidden;
}

.preview-email {
  @apply bg-background;
}

.email-header {
  @apply p-4 bg-card/50 border-b border-border;
}

.email-meta {
  @apply space-y-2;
}

.meta-line {
  @apply flex items-center text-sm;
}

.meta-label {
  @apply font-medium text-muted-foreground mr-2 min-w-16;
}

.meta-value {
  @apply font-mono;
}

.email-body {
  @apply p-6;
}

.preview-content {
  @apply text-sm leading-relaxed;
}

.preview-content :deep(.variable-placeholder) {
  @apply bg-yellow-100 text-yellow-800 px-1 rounded text-xs;
}

.dialog-actions {
  @apply flex items-center p-4 border-t border-border;
  @apply bg-muted/30;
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