<template>
  <div>
    <!-- Success Response -->
    <Card v-if="responseData && !isErrorResponse" class="halo-card compact mb-4 text-foreground">
      <CardHeader class="compact-header">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <Icon name="mdi-check-circle" size="20" class="text-success mr-2" />
            <h4 class="text-sm font-medium text-accent-background">Courier Response - Success</h4>
          </div>
          <div class="flex items-center gap-2">
            <Button
              v-if="getResponseItem().rawResponse"
              variant="ghost"
              size="sm"
              @click="copyToClipboard(getResponseItem().rawResponse)"
              class="h-7"
            >
              <Icon name="mdi-code-braces" size="14" />
            </Button>
            <Button
              v-if="getResponseItem().requestObject"
              variant="ghost"
              size="sm"
              @click="copyToClipboard(JSON.stringify(getResponseItem().requestObject, null, 2))"
              class="h-7"
            >
              <Icon name="mdi-send" size="14" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              @click="copyToClipboard(JSON.stringify(getResponseItem(), null, 2))"
              class="h-7"
            >
              <Icon name="mdi-content-copy" size="14" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent class="compact-content">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Key Information -->
          <div>
            <h5 class="text-sm font-medium mb-3 text-accent-background">Key Information</h5>
            <div class="space-y-2">
              <div v-if="getResponseItem().gts?.trackingNumber" class="info-row">
                <span class="info-label">Tracking Number:</span>
                <HaloCopyField :value="getResponseItem().gts.trackingNumber" class="font-medium" />
              </div>
              <div v-if="getResponseItem().billing?.invoiceNumber" class="info-row">
                <span class="info-label">Invoice Number:</span>
                <HaloCopyField :value="getResponseItem().billing.invoiceNumber" class="font-medium" />
              </div>
              <div v-if="getResponseItem().gts?.labelBase64 && getResponseItem().gts?.labelFormat" class="info-row">
                <span class="info-label">Label:</span>
                <Button
                  size="sm"
                  variant="default"
                  @click="viewLabelInline(getResponseItem().gts.labelBase64, `application/${getResponseItem().gts.labelFormat}`)"
                  class="h-6"
                >
                  <Icon name="mdi-eye" size="14" class="mr-1" />
                  View
                </Button>
              </div>
              <div v-if="getResponseItem().billing?.uid" class="info-row">
                <span class="info-label">Billing UID:</span>
                <span class="font-medium text-foreground">{{ getResponseItem().billing.uid }}</span>
              </div>
              <div v-if="getResponseItem().billing?.paidAt" class="info-row">
                <span class="info-label">Paid At:</span>
                <span class="font-medium text-foreground">{{ formatDate(getResponseItem().billing.paidAt) }}</span>
              </div>
              <div v-if="getResponseItem().billing?.consulate" class="info-row">
                <span class="info-label">Consulate:</span>
                <span class="font-medium text-foreground">{{ getResponseItem().billing.consulate }}</span>
              </div>
            </div>
          </div>

          <!-- Additional Data -->
          <div>
            <h5 class="text-sm font-medium mb-3 text-accent-background">Additional Information</h5>
            <div class="space-y-2">
              <div v-if="getResponseItem().courier" class="info-row">
                <span class="info-label">Courier:</span>
                <span class="text-foreground">{{ getResponseItem().courier }}</span>
              </div>
              <div v-if="getResponseItem().createdAt" class="info-row">
                <span class="info-label">Created:</span>
                <span class="text-foreground">{{ formatDate(getResponseItem().createdAt) }}</span>
              </div>
              <div v-if="getResponseItem().data?.success !== undefined" class="info-row">
                <span class="info-label">Success:</span>
                <Chip
                  :variant="getResponseItem().data.success ? 'success' : 'destructive'"
                  size="small"
                >
                  {{ getResponseItem().data.success ? 'Yes' : 'No' }}
                </Chip>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Error Response -->
    <Card v-if="errorData || isErrorResponse" class="halo-card compact mb-4 text-foreground">
      <CardHeader class="compact-header">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <Icon name="mdi-alert-circle" size="20" class="text-destructive mr-2" />
            <h4 class="text-sm font-medium text-accent-background">Courier Response - Error</h4>
          </div>
          <div class="flex items-center gap-2">
            <Button
              v-if="getErrorItem().rawResponse"
              variant="ghost"
              size="sm"
              @click="copyToClipboard(getErrorItem().rawResponse)"
              class="h-7"
            >
              <Icon name="mdi-code-braces" size="14" />
            </Button>
            <Button
              v-if="getErrorItem().requestObject"
              variant="ghost"
              size="sm"
              @click="copyToClipboard(JSON.stringify(getErrorItem().requestObject, null, 2))"
              class="h-7"
            >
              <Icon name="mdi-send" size="14" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              @click="copyToClipboard(JSON.stringify(getErrorItem() || getResponseItem(), null, 2))"
              class="h-7"
            >
              <Icon name="mdi-content-copy" size="14" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent class="compact-content">
        <Alert v-if="getErrorDefinition()" variant="destructive" class="mb-4">
          <Icon name="mdi-alert" size="16" class="mr-2" />
          <div>
            <strong>Error:</strong> {{ getErrorDefinition() }}<br />
            <strong>Code:</strong> {{ getErrorCode() }}
          </div>
        </Alert>

        <!-- Error Response Details -->
        <div v-if="getErrorItem().response" class="mb-4">
          <Collapsible v-model="responseDataExpanded">
            <CollapsibleTrigger class="w-full">
              <div class="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                <span class="text-sm font-medium">View Response ({{ isResponseXML() ? 'XML' : 'JSON' }})</span>
                <div class="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    @click.stop="copyToClipboard(getErrorItem().response)"
                    class="h-6"
                  >
                    <Icon name="mdi-content-copy" size="12" />
                  </Button>
                  <Icon :name="responseDataExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="20" />
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div class="mt-2 p-3 bg-muted/10 rounded-lg">
                <pre class="error-content">{{ formatErrorResponse() }}</pre>
                <div class="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" @click="copyToClipboard(getErrorItem().response)">
                    Copy Raw Response
                  </Button>
                  <Button size="sm" variant="outline" @click="copyToClipboard(formatErrorResponse())">
                    Copy Formatted Response
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>

        <!-- Request Data -->
        <div v-if="getRequestData()">
          <Collapsible v-model="requestDataExpanded">
            <CollapsibleTrigger class="w-full">
              <div class="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                <span class="text-sm font-medium">View Request ({{ isRequestXML() ? 'XML' : 'JSON' }})</span>
                <div class="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    @click.stop="copyToClipboard(getRequestData())"
                    class="h-6"
                  >
                    <Icon name="mdi-content-copy" size="12" />
                  </Button>
                  <Icon :name="requestDataExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="20" />
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div class="mt-2 p-3 bg-muted/10 rounded-lg">
                <pre class="request-content">{{ formatRequestData() }}</pre>
                <div class="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" @click="copyToClipboard(getRequestData())">
                    Copy Raw Request
                  </Button>
                  <Button size="sm" variant="outline" @click="copyToClipboard(formatRequestData())">
                    Copy Formatted Request
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useToast } from '~/composables/useToast'

// UI Components
import Card from '~/components/ui/Card.vue'
import CardHeader from '~/components/ui/CardHeader.vue'
import CardContent from '~/components/ui/CardContent.vue'
import Button from '~/components/ui/Button.vue'
import Icon from '~/components/ui/Icon.vue'
import Chip from '~/components/ui/Chip.vue'
import Alert from '~/components/ui/Alert.vue'
import Collapsible from '~/components/ui/Collapsible.vue'
import CollapsibleTrigger from '~/components/ui/CollapsibleTrigger.vue'
import CollapsibleContent from '~/components/ui/CollapsibleContent.vue'
import HaloCopyField from '~/components/ui/HaloCopyField.vue'

interface Props {
  responseData?: any
  errorData?: any
}

const props = defineProps<Props>()
const { showToast } = useToast()

// State
const requestDataExpanded = ref(false)
const responseDataExpanded = ref(false)

// Computed
const isErrorResponse = computed(() => {
  return (
    props.responseData?.response?.ErrorDefinition ||
    props.responseData?.response?.ErrorCode ||
    props.responseData?.data?.success === false ||
    props.responseData?.Item?.response?.success === false ||
    props.responseData?.Item?.response?.ErrorDefinition ||
    props.responseData?.Item?.response?.ErrorCode
  )
})

// Methods
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    showToast({ message: 'Copied to clipboard!', type: 'success' })
  } catch (err) {
    console.error('Failed to copy:', err)
    showToast({ message: 'Failed to copy', type: 'error' })
  }
}

const viewLabelInline = (base64Data: string, type: string) => {
  const byteCharacters = atob(base64Data)
  const byteNumbers = new Array(byteCharacters.length)
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i)
  }
  const byteArray = new Uint8Array(byteNumbers)
  const blob = new Blob([byteArray], { type })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleString()
  } catch (e) {
    return dateString
  }
}

const getErrorDefinition = () => {
  return (
    props.errorData?.response?.ErrorDefinition ||
    props.responseData?.response?.ErrorDefinition ||
    props.errorData?.data?.errorDescription ||
    props.responseData?.data?.errorDescription ||
    getErrorItem()?.response?.ErrorDefinition ||
    getErrorItem()?.response?.errorDescription
  )
}

const getErrorCode = () => {
  return (
    props.errorData?.response?.ErrorCode ||
    props.responseData?.response?.ErrorCode ||
    props.errorData?.data?.errorCode ||
    props.responseData?.data?.errorCode ||
    getErrorItem()?.response?.ErrorCode ||
    getErrorItem()?.response?.errorCode
  )
}

const getErrorResponse = () => {
  return (
    props.errorData?.response ||
    props.responseData?.response ||
    getErrorItem()?.response
  )
}

const getRequestData = () => {
  return (
    props.errorData?.request ||
    props.responseData?.request ||
    getErrorItem()?.request
  )
}

const isRequestXML = () => {
  const request = getRequestData()
  return (
    request &&
    typeof request === 'string' &&
    request.trim().startsWith('<?xml')
  )
}

const isResponseXML = () => {
  const response = getErrorResponse()
  return (
    response &&
    typeof response === 'string' &&
    response.trim().startsWith('<?xml')
  )
}

const formatRequestData = () => {
  const request = getRequestData()
  if (!request) return ''

  if (isRequestXML()) {
    return formatXML(request)
  } else {
    try {
      if (typeof request === 'string') {
        return JSON.stringify(JSON.parse(request), null, 2)
      }
      return JSON.stringify(request, null, 2)
    } catch (e) {
      return request
    }
  }
}

const formatErrorResponse = () => {
  const errorResponse = getErrorResponse()
  if (!errorResponse) return ''

  if (isResponseXML()) {
    return formatXML(errorResponse)
  } else {
    try {
      return JSON.stringify(errorResponse, null, 2)
    } catch (e) {
      return errorResponse
    }
  }
}

const formatXML = (xml: string) => {
  try {
    const formatted = xml.replace(/></g, '>\n<')
    const lines = formatted.split('\n')
    let indent = 0
    const indentedLines = lines.map((line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('</')) {
        indent--
      }
      const indentedLine = '  '.repeat(Math.max(0, indent)) + trimmed
      if (
        trimmed.startsWith('<') &&
        !trimmed.startsWith('</') &&
        !trimmed.endsWith('/>')
      ) {
        indent++
      }
      return indentedLine
    })
    return indentedLines.join('\n')
  } catch (e) {
    return xml
  }
}

const getResponseItem = () => {
  if (props.responseData && props.responseData.Item) {
    return props.responseData.Item
  }
  return props.responseData || {}
}

const getErrorItem = () => {
  if (props.errorData && props.errorData.Item) {
    return props.errorData.Item
  }
  if (props.responseData && props.responseData.Item && isErrorResponse.value) {
    return props.responseData.Item
  }
  return props.errorData || {}
}
</script>

<style scoped>
/* Compact styles */
.halo-card.compact {
  @apply border-0 shadow-sm;
}

.compact-header {
  @apply py-3 px-4 bg-muted/10;
}

.compact-content {
  @apply p-4;
}

/* Info rows */
.info-row {
  @apply flex items-center justify-between;
}

.info-label {
  @apply text-xs text-accent-background font-medium min-w-[100px];
}

/* Code content */
.error-content,
.request-content {
  @apply bg-muted/20 p-3 rounded-md font-mono text-xs;
  @apply max-h-[400px] overflow-auto;
  white-space: pre-wrap;
  word-break: break-all;
}

/* Dark mode adjustments */
.dark .error-content,
.dark .request-content {
  @apply bg-gray-900/50;
}
</style>