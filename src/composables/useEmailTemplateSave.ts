import { ref, type Ref } from 'vue'

export interface EmailTemplateForm {
  rkey: string
  type: string
  subject: string
  template: string
  domain: string
}

export interface EmailTemplateData extends EmailTemplateForm {
  hkey?: string
  variables?: string[]
  updatedAt?: string
  updatedBy?: string
}

export function useEmailTemplateSave(
  form: Ref<EmailTemplateForm>,
  templateData: any,
  mode: 'create' | 'edit',
  isCreateDuplicate: boolean,
  templateType: string,
  onSuccess?: (template: EmailTemplateData) => void,
  onError?: (error: Error) => void
) {
  const { $toast } = useNuxtApp()
  const { saveTemplate } = useEmailTemplates()

  // Reactive refs
  const loading = ref(false)
  const templateValid = ref(true)
  const templateError = ref<string | null>(null)
  const validateTimeout = ref<NodeJS.Timeout | null>(null)

  // Get template-specific variables based on template type
  const getTemplateVariables = (type: string) => {
    const templateTypeMap: Record<string, string[]> = {
      'appointment_reminder': ['dateAndTime', 'uid'],
      'product_receipt': ['product.uuid', 'product.amount', 'address'],
      'pickup_reminder': ['trackingNumber', 'uid', 'daysSinceCreation'],
      'inbound_label': ['product.uuid', 'url', 'uid', 'consulate', 'trackingNumber'],
      'iwp_confirmation': [], // No specific variables defined in original
      'tracking_instructions': ['trackingNumber', 'uid', 'passportNumber', 'uuid'],
      'payment_reminder': ['consulate', 'uid', 'passportNumber']
    }
    return templateTypeMap[type] || []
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

  const save = async () => {
    loading.value = true
    try {
      if (!form.value.rkey || !form.value.subject || !form.value.template) {
        ($toast as any)?.add({
          color: 'error',
          text: 'Please fill in all required fields',
          icon: 'mdi-alert'
        })
        loading.value = false
        return new Error('Validation failed: Missing required fields')
      }

      // Validate template before saving
      validateTemplateOnly()
      if (!templateValid.value) {
        ($toast as any)?.add({
          color: 'error',
          text: 'Template has syntax errors. Please fix them before saving.',
          icon: 'mdi-alert-circle'
        })
        loading.value = false
        return new Error('Validation failed: Template syntax errors')
      }

      const templateDataToSave: EmailTemplateData = {
        ...form.value,
        hkey: `${form.value.type}__template_configuration`,
        variables: getTemplateVariables(form.value.type),
        updatedAt: new Date().toISOString(),
        updatedBy: 'admin'
      }

      const result = await saveTemplate(templateDataToSave)

      if (result.success) {
        if (typeof onSuccess === 'function') {
          onSuccess(templateDataToSave)
        }
        ($toast as any)?.add({
          color: 'success',
          text: `Template ${mode === 'edit' ? 'updated' : 'created'} successfully`,
          icon: 'mdi-check'
        })
      } else {
        throw new Error(result.error || 'Failed to save template')
      }
    } catch (error) {
      // console.error('Error saving template:', error)
      if (typeof onError === 'function') {
        onError(error as Error)
      }
      ($toast as any)?.add({
        color: 'error',
        text: 'Failed to save template',
        icon: 'mdi-alert'
      })
    } finally {
      loading.value = false
    }
  }

  const duplicateTemplate = () => {
    if (templateData) {
      const duplicated: EmailTemplateData = {
        ...form.value,
        rkey: `${form.value.rkey}_copy`,
        updatedAt: new Date().toISOString(),
        updatedBy: 'admin'
      };
      if (typeof onSuccess === 'function') {
        onSuccess(duplicated);
      }
      ($toast as any)?.add({
        color: 'success',
        text: 'Template duplicated',
        icon: 'mdi-content-copy'
      });
    }
  };

  return {
    loading,
    templateValid,
    templateError,
    validateTimeout,
    validateTemplateOnly,
    onTemplateInput,
    save,
    duplicateTemplate,
    getTemplateVariables
  }
}
