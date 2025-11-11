<template>
  <div class="min-h-screen bg-background">
    <!-- Page Header -->
    <Card class="mb-3 p-3">
      <PageHeader
        title="Print Divider Labels"
        description="Create and print bin or divider labels"
        iconName="mdi-label"
        :showStatus="false"
        :showRefresh="false"
      />
    </Card>

    <!-- Printer Selection (if available) -->
    <Card v-if="jspmStatus" class="mb-3 p-3">
      <div class="space-y-2">
        <div class="flex items-center gap-2">
          <Icon name="mdi-printer" size="16" class="text-muted-foreground" />
          <label class="text-sm font-medium text-muted-foreground">
            Printing (Beta)
          </label>
        </div>
        <Select
          v-model="selectedPrinter"
          :options="printers"
          placeholder="Select printer"
        />
      </div>
    </Card>

    <!-- Print Info (when JSPrintManager is not available) -->
    <Card v-else-if="!jspmStatus && printers.length === 0" class="mb-3 p-3 bg-muted/30">
      <div class="flex items-start gap-3">
        <Icon name="mdi-information-outline" size="20" class="text-muted-foreground flex-shrink-0 mt-0.5" />
        <div class="text-sm space-y-1">
          <p class="font-medium text-foreground">Print functionality unavailable</p>
          <p class="text-muted-foreground">
            JSPrintManager is not installed or not running. Labels will be downloaded as PDF files instead.
          </p>
        </div>
      </div>
    </Card>

    <!-- Label Configuration -->
    <Card class="p-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <!-- Label Type -->
        <div>
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Label Type
          </label>
          <div class="inline-flex rounded-md shadow-sm w-full" role="group">
            <Button
              @click="bin = 'Bin'"
              :variant="bin === 'Bin' ? 'default' : 'outline'"
              class="flex-1 rounded-r-none"
            >
              Bin
            </Button>
            <Button
              @click="bin = 'Divider'"
              :variant="bin === 'Divider' ? 'default' : 'outline'"
              class="flex-1 rounded-l-none -ml-px"
            >
              Divider
            </Button>
          </div>
        </div>

        <!-- City Code -->
        <div>
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            City Code
          </label>
          <Input
            v-model="city"
            placeholder="Enter city code"
          />
        </div>

        <!-- Count -->
        <div>
          <label class="text-sm font-medium text-muted-foreground block mb-2">
            Count
          </label>
          <Input
            v-model.number="count"
            type="number"
            :min="1"
            :max="999"
            placeholder="Label count"
          />
        </div>

        <!-- Print Button -->
        <div>
          <Button
            @click="print"
            :disabled="!canPrint"
            variant="default"
            size="sm"
            class="w-full"
          >
            <Icon name="mdi-printer" size="16" class="mr-2" />
            Print
          </Button>
        </div>
      </div>

      <!-- Preview Info -->
      <div v-if="canPrint" class="mt-4 p-3 bg-muted rounded-lg border border-border flex items-center gap-2">
        <Icon name="mdi-information-outline" size="16" class="text-muted-foreground" />
        <span class="text-sm text-muted-foreground">
          Will generate {{ count }} {{ bin.toLowerCase() }} label{{ count > 1 ? 's' : '' }}
          for <strong class="text-foreground">{{ labelPrefix }}</strong>
        </span>
      </div>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Card from '~/components/ui/Card.vue'
import Button from '~/components/ui/Button.vue'
import Input from '~/components/ui/Input.vue'
import Icon from '~/components/ui/Icon.vue'
import PageHeader from '~/components/ui/PageHeader.vue'
import Select from '~/components/ui/Select.vue'
import DivLabelCreator from '~/utils/labels/div_label_creator'
import { usePrintManager } from '~/composables/usePrintManager'

// Page metadata
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

// Composables
const { jspmStatus, printers, selectedPrinter } = usePrintManager()

// State
const bin = ref('Bin')
const city = ref('MUN')
const count = ref(1)

// Computed
const labelPrefix = computed(() => {
  const binOrDivider = bin.value === 'Bin' ? 'BIN' : 'DIV'
  return `${binOrDivider}${city.value}`
})

const canPrint = computed(() => {
  return city.value && count.value > 0 && (printers.value.length === 0 || selectedPrinter.value)
})

// Methods
const print = async () => {
  if (!canPrint.value) return

  const labelCount = Number(count.value)
  const binOrDivider = bin.value === 'Bin' ? 'BIN' : 'DIV'

  for (let index = 1; index < labelCount + 1; index++) {
    const labelCreator = new DivLabelCreator('landscape')

    const name = `${binOrDivider}${city.value}${index
      .toString()
      .padStart(3, '0')}`

    labelCreator.addLabelFromElement(name)
    labelCreator.save()
  }
}
</script>
